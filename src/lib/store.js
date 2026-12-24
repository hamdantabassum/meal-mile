import local from './local.js';
import createFirebase from './firebase.js';

const env = import.meta.env;
export const store = env.VITE_FIREBASE_API_KEY ? createFirebase(env) : local;
