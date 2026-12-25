// Demo backend: localStorage for data, sessionStorage for the signed-in role,
// so two tabs can act as two different people.
import { sampleData } from './sample.js';

const KEY = 'mealmile-demo';
const listeners = new Set();
if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(sampleData()));
const load = () => JSON.parse(localStorage.getItem(KEY) || '{}');
const emit = () => listeners.forEach((fn) => fn());
const save = (db) => {
  localStorage.setItem(KEY, JSON.stringify(db));
  emit();
};
window.addEventListener('storage', (e) => e.key === KEY && emit());

const DEMO_USERS = {
  donor: { uid: 'demo-donor', name: 'Demo Donor' },
  volunteer: { uid: 'demo-volunteer', name: 'Demo Volunteer' },
  family: { uid: 'demo-family', name: 'Demo Family' },
  coordinator: { uid: 'demo-coordinator', name: 'Demo Coordinator' },
};

const authListeners = new Set();
const current = () => {
  const role = sessionStorage.getItem('khidmat-role');
  return role ? { ...DEMO_USERS[role], role, verified: true } : null;
};
const setRole = (role) => {
  if (role) sessionStorage.setItem('khidmat-role', role);
  else sessionStorage.removeItem('khidmat-role');
  authListeners.forEach((fn) => fn(current()));
};

function subscribe(read, cb) {
  const fn = () => cb(read());
  listeners.add(fn);
  fn();
  return () => listeners.delete(fn);
}

export default {
  mode: 'demo',
  onUser(cb) {
    authListeners.add(cb);
    cb(current());
    return () => authListeners.delete(cb);
  },
  signIn: async (role) => setRole(role),
  setRole: async (user, role) => setRole(role),
  signOut: async () => setRole(null),
  newId: () => crypto.randomUUID(),
  watch(col, filter, cb) {
    return subscribe(
      () =>
        Object.entries(load())
          .filter(([path]) => path.startsWith(`${col}/`) && path.split('/').length === 2)
          .map(([path, data]) => ({ id: path.split('/')[1], ...data }))
          .filter((d) => !filter || d[filter[0]] === filter[1])
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
      cb,
    );
  },
  get: async (path) => load()[path] ?? null,
  async write(ops) {
    const db = load();
    for (const { path, data, merge, remove } of ops) {
      if (remove) delete db[path];
      else db[path] = merge ? { ...db[path], ...data } : data;
    }
    save(db);
  },
  async claim(id, uid) {
    const db = load();
    const d = db[`donations/${id}`];
    if (d?.status !== 'posted') throw new Error('Someone else has already claimed this pickup.');
    if (d.donorId === uid) throw new Error('You posted this food, so another volunteer has to deliver it.');
    db[`donations/${id}`] = { ...d, status: 'claimed', volunteerId: uid };
    save(db);
  },
};
