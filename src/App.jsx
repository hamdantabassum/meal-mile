import { useEffect, useState } from 'react';
import { store } from './lib/store.js';
import Landing from './screens/Landing.jsx';
import Donor from './screens/Donor.jsx';
import Volunteer from './screens/Volunteer.jsx';
import Family from './screens/Family.jsx';
import { ErrorText, Logo, useAction } from './ui.jsx';

const PAGES = {
  '#/donate': { nav: 'Donate food', role: 'donor', Screen: Donor, title: 'Share your extra food', lead: 'Post what is left over and a volunteer will pick it up.' },
  '#/deliver': { nav: 'Deliver', role: 'volunteer', Screen: Volunteer, title: 'Deliver a meal', lead: 'Claim a pickup and keep its status up to date.' },
  '#/help': { nav: 'Get help', role: 'family', Screen: Family, title: 'Ask for help', lead: 'Food or medical help. Your request stays private.' },
};

function useRoute() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onChange = () => {
      setHash(window.location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

export default function App() {
  const [user, setUser] = useState(undefined);
  const [run, error] = useAction();
  const route = useRoute();
  const page = PAGES[route];
  const demo = store.mode === 'demo';
  // A real coordinator can open every page without changing role.
  const isBoss = !demo && user?.role === 'coordinator';
  useEffect(() => store.onUser(setUser), []);

  // Give the account the role this page needs.
  const syncRole = () => {
    if (!page || user === undefined || isBoss) return;
    if ((demo || user) && user?.role !== page.role) run(() => store.setRole(user, page.role));
  };
  // Only on opening a page or returning to its tab. Reacting to every role change
  // made two open tabs keep overwriting each other, and the page flickered.
  useEffect(syncRole, [route, user === undefined, user?.uid]);
  useEffect(() => {
    window.addEventListener('focus', syncRole);
    return () => window.removeEventListener('focus', syncRole);
  });

  const signOut = () => {
    window.location.hash = '#/';
    run(store.signOut);
  };

  let content;
  if (user === undefined) content = <p className="loading">Loading…</p>;
  else if (!page) content = <Landing />;
  else {
    const { Screen } = page;
    let body = <p className="loading">Loading…</p>;
    if (!user && !demo) {
      body = (
        <section className="card narrow">
          <p>Sign in to use this page.</p>
          <button onClick={() => run(store.signIn)}>Sign in with Google</button>
        </section>
      );
    } else if (user && (!demo || user.role === page.role)) {
      body = <Screen key={user.uid} user={user} />;
    }
    content = (
      <main className="wrap dashboard">
        <div className={`banner ${page.role}`}>
          <h1>{page.title}</h1>
          <p className="lead">{page.lead}</p>
        </div>
        {body}
      </main>
    );
  }

  return (
    <>
      <header className="topbar">
        <div className="wrap">
          <a href="#/" className="home"><Logo /></a>
          <nav>
            {[['#/', 'Home'], ...Object.entries(PAGES).map(([href, p]) => [href, p.nav])].map(([href, label]) => (
              <a key={href} href={href} className={(page ? route : '#/') === href ? 'active' : ''}>{label}</a>
            ))}
          </nav>
          {user
            ? <button className="ghost" onClick={signOut}>Sign out</button>
            : !demo && <button onClick={() => run(store.signIn)}>Sign in</button>}
        </div>
      </header>
      {error && <div className="wrap"><ErrorText error={error} /></div>}
      {content}
      <footer>
        <div className="wrap">MealMile · Built at CodeStorm, Hack Day Karachi 2026{demo && ' · Demo mode: data stays in this browser'}</div>
      </footer>
    </>
  );
}
