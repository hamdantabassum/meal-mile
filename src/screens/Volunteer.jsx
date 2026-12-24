import { useEffect, useState } from 'react';
import { store } from '../lib/store.js';
import { isExpired } from '../lib/match.js';
import { Empty, ErrorText, Progress, Stats, Status, useAction, useCollection, when } from '../ui.jsx';

// Family contact is readable only while this volunteer is delivering to them.
function DropOff({ requestId }) {
  const [contact, setContact] = useState(null);
  const [run, error] = useAction();
  useEffect(() => {
    run(async () => setContact(await store.get(`requests/${requestId}/private/contact`)));
  }, [requestId]);
  if (error) return <ErrorText error={error} />;
  if (!contact) return <p>Loading drop-off…</p>;
  return (
    <p className="private">
      Deliver to <b>{contact.name}</b><br />{contact.address}<br />
      <a href={`tel:${contact.phone}`}>{contact.phone}</a>
      {contact.details && <><br />Note: {contact.details}</>}
    </p>
  );
}

export default function Volunteer({ user }) {
  const { items, error: loadError } = useCollection('donations');
  const [run, error, busy] = useAction();
  const mine = items.filter((d) => d.volunteerId === user.uid);
  const open = items.filter((d) => d.status === 'posted' && !isExpired(d));
  const move = (d, status) => run(() => store.write([{ path: `donations/${d.id}`, data: { status }, merge: true }]));

  if (!user.verified && user.role !== 'coordinator') {
    return <section className="card">Your account is waiting for a coordinator to verify it.</section>;
  }

  const card = (d, actions) => (
    <article className="card" key={d.id}>
      <Status value={d.status} />
      <h3>{d.food} · {d.servings} servings</h3>
      <p>{d.address}, {d.area}<br />Pickup {when(d.pickupAt)} · good until {when(d.bestBefore)}</p>
      <Progress value={d.status} />
      {actions}
    </article>
  );

  return (
    <>
      <ErrorText error={error || loadError} />
      <Stats items={[['Available', open.length], ['My active', mine.filter((d) => d.status !== 'delivered').length], ['My delivered', mine.filter((d) => d.status === 'delivered').length]]} />
      <div className="columns">
      <section>
      <h2>Available pickups</h2>
      {open.length === 0 && <Empty>No pickups right now. Check back soon.</Empty>}
      {open.map((d) => card(d, <button disabled={busy} onClick={() => run(() => store.claim(d.id, user.uid))}>Claim pickup</button>))}
      </section>
      <section>
      <h2>My deliveries</h2>
      {mine.length === 0 && <Empty>You have not claimed anything yet.</Empty>}
      {mine.map((d) =>
        card(d, (
          <>
            {d.status !== 'delivered' && (d.requestId
              ? <DropOff requestId={d.requestId} />
              : <p>{isExpired(d) ? 'This food has expired. Please do not deliver it.' : 'Drop-off will appear once the coordinator matches a family.'}</p>)}
            {d.status === 'claimed' && <button disabled={busy} onClick={() => move(d, 'picked_up')}>Mark picked up</button>}
            {d.status === 'picked_up' && <button disabled={busy || !d.requestId} onClick={() => move(d, 'delivered')}>Mark delivered</button>}
          </>
        )),
      )}
      </section>
      </div>
    </>
  );
}
