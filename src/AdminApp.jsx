import { useEffect, useState } from 'react';
import { store } from './lib/store.js';
import AdminLogin from './screens/AdminLogin.jsx';
import Coordinator from './screens/Coordinator.jsx';
import { t } from './lib/i18n.js';
import { ErrorText, LangButton, Logo, useAction } from './ui.jsx';

// Who may read and change what is enforced by firestore.rules, not by this page.
export default function AdminApp() {
  const [user, setUser] = useState(undefined);
  const [run, error] = useAction();
  useEffect(() => store.onUser(setUser), []);

  if (user === undefined) return <p className="loading">{t('Loading…')}</p>;
  if (user?.role !== 'coordinator') {
    return (
      <>
        {error && <div className="wrap"><ErrorText error={error} /></div>}
        <AdminLogin user={user} run={run} />
      </>
    );
  }
  return (
    <>
      <header className="topbar admin-bar">
        <div className="wrap">
          <span className="home"><Logo /> <em className="status">{t('Admin')}</em></span>
          <LangButton />
          <button className="ghost" onClick={() => run(store.signOut)}>{t('Sign out')}</button>
        </div>
      </header>
      <main className="wrap dashboard">
        <div className="banner coordinator">
          <h1>{t('Admin desk')}</h1>
          <p className="lead">{t('Verify volunteers and match food with families.')}</p>
        </div>
        <ErrorText error={error} />
        <Coordinator />
      </main>
      <footer><div className="wrap">{t('MealMile team only')}</div></footer>
    </>
  );
}
