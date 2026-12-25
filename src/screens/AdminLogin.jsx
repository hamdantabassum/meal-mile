import { store } from '../lib/store.js';
import { t } from '../lib/i18n.js';
import { LangButton, Logo } from '../ui.jsx';

export default function AdminLogin({ user, run }) {
  const demo = store.mode === 'demo';
  return (
    <main className="admin-login">
      <section className="card">
        <Logo />
        <h1>{t('Admin login')}</h1>
        {demo ? (
          <>
            <p>{t('Demo mode has no password. This opens the admin desk with made-up data.')}</p>
            <button onClick={() => run(() => store.signIn('coordinator'))}>{t('Open admin desk')}</button>
          </>
        ) : !user ? (
          <>
            <p>{t('Only for the MealMile team. Sign in with your admin Google account.')}</p>
            <button onClick={() => run(store.signIn)}>{t('Sign in with Google')}</button>
          </>
        ) : (
          <>
            <p className="error">{t('{name} is not an admin account.', { name: user.name })}</p>
            <button onClick={() => run(store.signOut)}>{t('Use another account')}</button>
          </>
        )}
        <a href="./">{t('Back to the public site')}</a>
        <LangButton />
      </section>
    </main>
  );
}
