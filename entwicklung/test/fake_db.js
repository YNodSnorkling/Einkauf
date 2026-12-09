// Nachbau des claude.ai-db bzw. Firestore für Tests: mehrere Seiten teilen sich den Speicher über BroadcastChannel.
// Optional (window.__fakeRules = true) prüft er dieselben Zugriffsregeln wie firestore.rules – mit dem Konto aus window.__fakeUid().
(() => {
  const ch = new BroadcastChannel('fake-db');
  const store = new Map();           // path -> data
  const docL = new Map();            // path -> [{cb, err}]
  const colL = new Map();            // col -> [{cb, err, seen:Map}]
  let ready = false; const waiting = [];
  const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
  const colOf = p => p.split('/').slice(0, -1).join('/');
  const snapDoc = (p, pending) => ({ id: p.split('/').pop(), exists: store.has(p), data: () => clone(store.get(p)), metadata: { fromCache: false, hasPendingWrites: !!pending } });
  const denied = () => ({ code: 'permission_denied', message: 'Missing or insufficient permissions.' });

  // ---- Regeln (Spiegel von firestore.rules) ----
  const LEGACY = ['rows', 'plan', 'recipes', 'pantry', 'config', 'meta'];
  function allowed(op, p, data, after) {
    if (!window.__fakeRules) return true;
    const uid = window.__fakeUid ? window.__fakeUid() : null;
    if (!uid) return false;
    const S = store, A = after || store;
    const boot = A.get('system/bootstrap');
    const isAdmin = S.has('admins/' + uid);
    const mem = S.get('members/' + uid);
    const isMember = h => !!mem && mem.hid === h;
    const seg = p.split('/');
    if (p === 'system/bootstrap') return op === 'get' || (op === 'create' && data && data.admin === uid);
    if (seg[0] === 'system') return false;
    if (seg[0] === 'admins') return op === 'get' ? seg[1] === uid : op === 'create' && seg[1] === uid && !!boot && boot.admin === uid && !S.has('system/bootstrap');
    if (seg[0] === 'members') {
      if (op === 'get') return seg[1] === uid || isAdmin;
      if (op === 'list') return isAdmin;
      if (op === 'create') {
        if (seg[1] !== uid) return false;
        if (data.role === 'member') { const inv = S.get('invites/' + data.code); return !!inv && inv.hid === data.hid && inv.expires > Date.now(); }
        if (data.role === 'admin') return A.has('admins/' + uid) && !S.has('system/bootstrap');
        return false;
      }
      return op === 'delete' && isAdmin;
    }
    if (seg[0] === 'invites') {
      if (op === 'get') return true;
      if (op === 'list') return isAdmin;
      if (op === 'create') return data.createdBy === uid && (isAdmin || isMember(data.hid) || A.has('admins/' + uid));
      return op === 'delete' && isAdmin;
    }
    if (seg[0] === 'households') {
      const hid = seg[1];
      if (seg.length === 2) {
        if (op === 'get') return isMember(hid) || isAdmin;
        if (op === 'list') return isAdmin;
        if (op === 'create') return isAdmin || (!!boot && boot.hid === hid && boot.admin === uid);
        if (op === 'update') return isAdmin;
        return false;
      }
      if (isMember(hid)) return true;
      return (op === 'create' || op === 'update') && isAdmin;
    }
    if (LEGACY.includes(seg[0])) return op === 'get' || op === 'list' ? (!!window.__fakeLegacyOpen || isAdmin) : !!window.__fakeLegacyOpen;
    return false;
  }
  const writeOp = p => store.has(p) ? 'update' : 'create';
  window.__fakeAllowed = allowed;

  function emit(p, pending) {
    for (const l of docL.get(p) || []) if (allowed('get', p)) l.cb(snapDoc(p, pending));
    for (const l of colL.get(colOf(p)) || []) emitCol(colOf(p), l, pending);
  }
  function emitCol(col, l, pending) {
    if (!allowed('list', col + '/x')) { if (!l.started) { l.started = true; l.err && l.err(denied()); } return; }
    const docs = [...store.keys()].filter(k => colOf(k) === col).sort().map(k => snapDoc(k, pending));
    const changes = [];
    for (const d of docs) { const s = JSON.stringify(d.data()); const old = l.seen.get(d.id); if (old === undefined) changes.push({ type: 'added', doc: d }); else if (old !== s) changes.push({ type: 'modified', doc: d }); l.seen.set(d.id, s); }
    for (const [id, s] of [...l.seen]) if (!docs.some(d => d.id === id)) { changes.push({ type: 'removed', doc: { id, exists: true, data: () => JSON.parse(s), metadata: { fromCache: false, hasPendingWrites: false } } }); l.seen.delete(id); }
    if (!changes.length && l.started) return;
    l.started = true;
    l.cb({ docs, size: docs.length, empty: !docs.length, docChanges: () => changes, metadata: { fromCache: false, hasPendingWrites: !!pending } });
  }
  ch.onmessage = e => {
    const m = e.data;
    if (m.t === 'hello') ch.postMessage({ t: 'all', all: [...store.entries()] });
    if (m.t === 'all' && !ready) { for (const [k, v] of m.all) store.set(k, v); }
    if (m.t === 'set') { store.set(m.p, m.d); emit(m.p, false); }
    if (m.t === 'del') { store.delete(m.p); emit(m.p, false); }
  };
  ch.postMessage({ t: 'hello' });
  setTimeout(() => { ready = true; waiting.splice(0).forEach(f => f()); }, 250);
  const whenReady = f => ready ? f() : waiting.push(f);
  window.__fakeStore = store;
  const put = (p, d) => { store.set(p, clone(d)); emit(p, true); setTimeout(() => emit(p, false), 5); ch.postMessage({ t: 'set', p, d: clone(d) }); };
  const docRef = p => ({
    id: p.split('/').pop(), path: p,
    get: async () => { if (!allowed('get', p)) throw denied(); return snapDoc(p); },
    set: async d => {
      if (JSON.stringify(d).length > 262144) { const e = { code: 'invalid_argument', message: 'too big' }; throw e; }
      if (!allowed(writeOp(p), p, d)) throw denied();
      put(p, d);
    },
    delete: async () => { if (!allowed('delete', p)) throw denied(); store.delete(p); emit(p, false); ch.postMessage({ t: 'del', p }); },
    acquire: async () => ({ acquired: true }),
    onSnapshot: (cb, err) => {
      (docL.get(p) || docL.set(p, []).get(p)).push({ cb, err });
      whenReady(() => { if (allowed('get', p)) cb(snapDoc(p)); else err && err(denied()); });
      return () => {};
    },
  });
  const db = {
    doc: docRef,
    batch: async ops => {
      const after = new Map(store);
      for (const o of ops) { if (o.op === 'delete') after.delete(o.path); else after.set(o.path, clone(o.data)); }
      for (const o of ops) if (!allowed(o.op === 'delete' ? 'delete' : writeOp(o.path), o.path, o.data, after)) throw denied();
      for (const o of ops) { if (o.op === 'delete') { store.delete(o.path); emit(o.path, false); ch.postMessage({ t: 'del', p: o.path }); } else put(o.path, o.data); }
    },
    collection: col => ({
      path: col, doc: id => docRef(col + '/' + id),
      getAll: async () => { if (!allowed('list', col + '/x')) throw denied(); return [...store.keys()].filter(k => colOf(k) === col).sort().map(k => snapDoc(k)); },
      onSnapshot: (cb, err) => { const l = { cb, err, seen: new Map() }; (colL.get(col) || colL.set(col, []).get(col)).push(l); whenReady(() => emitCol(col, l, false)); return () => {}; },
    }),
  };
  window.__fakeDb = db;
  if (!window.__noClaude) window.claude = { use: async name => name === 'db' ? db : null };
})();
