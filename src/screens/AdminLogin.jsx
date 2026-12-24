import { store } from '../lib/store.js';
import { Logo } from '../ui.jsx';

export default function AdminLogin({ user, run }) {
  const demo = store.mode === 'demo';
  return (
    <main className="admin-login">
      <section className="card">
        <Logo />
        <h1>Admin login</h1>
        {demo ? (
          <>
            <p>Demo mode has no password. This opens the admin desk with made-up data.</p>
            <button onClick={() => run(() => store.signIn('coordinator'))}>Open admin desk</button>
          </>
        ) : !user ? (
          <>
            <p>Only for the MealMile team. Sign in with your admin Google account.</p>
            <button onClick={() => run(store.signIn)}>Sign in with Google</button>
          </>
        ) : (
          <>
            <p className="error">{user.name} is not an admin account.</p>
            <button onClick={() => run(store.signOut)}>Use another account</button>
          </>
        )}
        <a href="./">Back to the public site</a>
      </section>
    </main>
  );
}
