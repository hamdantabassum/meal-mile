import { useEffect, useState } from 'react';
import { store } from '../lib/store.js';
import { isExpired, isMissed, rankRequests } from '../lib/match.js';
import { suggestMatch } from '../lib/gemini.js';
import { Empty, ErrorText, Stats, Status, useAction, useCollection } from '../ui.jsx';

function Match({ donation, requests }) {
  const [suggestion, setSuggestion] = useState(null);
  const [run, error, busy] = useAction();
  const ranked = rankRequests(donation, requests);
  const chosen = ranked.find((r) => r.id === suggestion?.requestId);

  const approve = () =>
    run(() => store.write([
      { path: `donations/${donation.id}`, data: { requestId: chosen.id }, merge: true },
      { path: `requests/${chosen.id}`, data: { status: 'matched', donationId: donation.id }, merge: true },
    ]));

  return (
    <article className="card">
      <Status value={donation.status} />
      <h3>{donation.food} · {donation.servings} servings · {donation.area}</h3>
      {ranked.length === 0 ? <p>No open food requests.</p> : (
        <button disabled={busy} onClick={() => run(async () => setSuggestion(await suggestMatch(donation, ranked)))}>
          {busy ? 'Working…' : 'Suggest a match'}
        </button>
      )}
      {chosen && (
        <div className="private">
          <p><b>{chosen.area}</b> · {chosen.people} people · {chosen.km.toFixed(1)} km<br />{suggestion.reason} <small>({suggestion.by})</small></p>
          <button disabled={busy} onClick={approve}>Approve match</button>
        </div>
      )}
      <ErrorText error={error} />
    </article>
  );
}

// Puts the family back in the queue so they can get other food.
function Missed({ donation }) {
  const [run, error, busy] = useAction();
  const reopen = () =>
    run(() => store.write([
      { path: `requests/${donation.requestId}`, data: { status: 'open', donationId: null }, merge: true },
      { path: `donations/${donation.id}`, data: { requestId: null }, merge: true },
    ]));
  return (
    <article className="card">
      <h3>{donation.food} · {donation.area}</h3>
      <p>This food expired before pickup, so the family is still waiting.</p>
      <button disabled={busy} onClick={reopen}>Put family back in the queue</button>
      <ErrorText error={error} />
    </article>
  );
}

function Medical({ request }) {
  const [contact, setContact] = useState(null);
  const [run, error] = useAction();
  useEffect(() => {
    run(async () => setContact(await store.get(`requests/${request.id}/private/contact`)));
  }, [request.id]);
  return (
    <article className="card">
      <h3>Medical help · {request.people} people · {request.area}</h3>
      {contact && <p className="private">{contact.name} · <a href={`tel:${contact.phone}`}>{contact.phone}</a><br />{contact.address}<br />{contact.details}</p>}
      <button onClick={() => run(() => store.write([{ path: `requests/${request.id}`, data: { status: 'handled' }, merge: true }]))}>
        Mark handled
      </button>
      <ErrorText error={error} />
    </article>
  );
}

function Volunteers() {
  const { items } = useCollection('users', 'role', 'volunteer');
  const [run, error] = useAction();
  const waiting = items.filter((u) => !u.verified);
  if (waiting.length === 0) return null;
  return (
    <>
      <h2>Volunteers to verify</h2>
      <ErrorText error={error} />
      {waiting.map((u) => (
        <article className="card" key={u.id}>
          <h3>{u.name}</h3>
          <button onClick={() => run(() => store.write([{ path: `users/${u.id}`, data: { verified: true }, merge: true }]))}>Verify</button>
        </article>
      ))}
    </>
  );
}

export default function Coordinator() {
  const donations = useCollection('donations');
  const requests = useCollection('requests');
  const unmatched = donations.items.filter((d) => !d.requestId && d.status !== 'delivered' && !isExpired(d));
  const missed = donations.items.filter((d) => isMissed(d));
  const medical = requests.items.filter((r) => r.type === 'medical' && r.status === 'open');
  const count = (list, fn) => list.filter(fn).length;

  return (
    <>
      <ErrorText error={donations.error || requests.error} />
      <Stats items={[['Donations', donations.items.length], ['Requests waiting', count(requests.items, (r) => r.status === 'open')], ['Delivered', count(donations.items, (d) => d.status === 'delivered')]]} />
      <Volunteers />
      {missed.length > 0 && <h2>Missed pickups</h2>}
      {missed.map((d) => <Missed key={d.id} donation={d} />)}
      <div className="columns">
      <section>
      <h2>Donations to match</h2>
      {unmatched.length === 0 && <Empty>Nothing to match.</Empty>}
      {unmatched.map((d) => <Match key={d.id} donation={d} requests={requests.items} />)}
      </section>
      <section>
      <h2>Medical requests</h2>
      {medical.length === 0 && <Empty>None waiting.</Empty>}
      {medical.map((r) => <Medical key={r.id} request={r} />)}
      </section>
      </div>
    </>
  );
}
