import { useEffect, useState } from 'react';
import { store } from '../lib/store.js';
import { isExpired } from '../lib/match.js';
import { t } from '../lib/i18n.js';
import { Empty, ErrorText, Photo, Progress, Stats, Status, useAction, useCollection, WhatsApp, when } from '../ui.jsx';

// Family contact is readable only while this volunteer is delivering to them.
function DropOff({ requestId }) {
  const [contact, setContact] = useState(null);
  const [run, error] = useAction();
  useEffect(() => {
    run(async () => setContact(await store.get(`requests/${requestId}/private/contact`)));
  }, [requestId]);
  if (error) return <ErrorText error={error} />;
  if (!contact) return <p>{t('Loading drop-off…')}</p>;
  return (
    <div className="private">
      <p>
        {t('Deliver to')} <b>{contact.name}</b><br />{contact.address}<br />
        <a href={`tel:${contact.phone}`} dir="ltr">{contact.phone}</a>
        {contact.details && <><br />{t('Note:')} {contact.details}</>}
      </p>
      <WhatsApp phone={contact.phone} label={t('WhatsApp family')} message={t('Assalam o alaikum, this is MealMile about your help request.')} />
    </div>
  );
}

// The donor's number is optional, so there may be nothing to show.
function DonorContact({ donation }) {
  const [contact, setContact] = useState(null);
  const [run] = useAction();
  useEffect(() => {
    run(async () => setContact(await store.get(`donations/${donation.id}/private/contact`)));
  }, [donation.id]);
  if (!contact) return null;
  return (
    <WhatsApp phone={contact.phone} label={t('WhatsApp donor')} message={t('Assalam o alaikum, I am your MealMile volunteer for: {food}', { food: donation.food })} />
  );
}

export default function Volunteer({ user }) {
  const { items, error: loadError } = useCollection('donations');
  const [run, error, busy] = useAction();
  const mine = items.filter((d) => d.volunteerId === user.uid);
  const open = items.filter((d) => d.status === 'posted' && !isExpired(d));
  const move = (d, status) => run(() => store.write([{ path: `donations/${d.id}`, data: { status }, merge: true }]));
  const release = (d) =>
    window.confirm(t('Give this pickup back so another volunteer can take it?')) &&
    run(() => store.write([{ path: `donations/${d.id}`, data: { status: 'posted', volunteerId: null }, merge: true }]));

  if (!user.verified && user.role !== 'coordinator') {
    return <section className="card">{t('Your account is waiting for a coordinator to verify it.')}</section>;
  }

  const card = (d, actions) => (
    <article className="card" key={d.id}>
      <Status value={d.status} />
      <Photo src={d.photo} alt={d.food} />
      <h3>{t('{food} · {n} servings', { food: d.food, n: d.servings })}</h3>
      <p>{d.address}, {d.area}<br />{t('Pickup {from} · good until {to}', { from: when(d.pickupAt), to: when(d.bestBefore) })}</p>
      <Progress value={d.status} />
      {actions}
    </article>
  );

  return (
    <>
      <ErrorText error={error || loadError} />
      <Stats items={[[t('Available'), open.length], [t('My active'), mine.filter((d) => d.status !== 'delivered').length], [t('My delivered'), mine.filter((d) => d.status === 'delivered').length]]} />
      <div className="columns">
      <section>
      <h2>{t('Available pickups')}</h2>
      {open.length === 0 && <Empty>{t('No pickups right now. Check back soon.')}</Empty>}
      {open.map((d) => card(d, d.donorId === user.uid
        ? <p>{t('You posted this food, so another volunteer has to deliver it.')}</p>
        : <button disabled={busy} onClick={() => run(() => store.claim(d.id, user.uid))}>{t('Claim pickup')}</button>))}
      </section>
      <section>
      <h2>{t('My deliveries')}</h2>
      {mine.length === 0 && <Empty>{t('You have not claimed anything yet.')}</Empty>}
      {mine.map((d) =>
        card(d, (
          <>
            {d.status !== 'delivered' && <DonorContact donation={d} />}
            {d.status !== 'delivered' && (d.requestId
              ? <DropOff requestId={d.requestId} />
              : <p>{t(isExpired(d) ? 'This food has expired. Please do not deliver it.' : 'Drop-off will appear once the coordinator matches a family.')}</p>)}
            {d.status === 'claimed' && (
              <div className="actions">
                <button disabled={busy} onClick={() => move(d, 'picked_up')}>{t('Mark picked up')}</button>
                <button className="ghost danger" disabled={busy} onClick={() => release(d)}>{t('Give up this pickup')}</button>
              </div>
            )}
            {d.status === 'picked_up' && <button disabled={busy || !d.requestId} onClick={() => move(d, 'delivered')}>{t('Mark delivered')}</button>}
          </>
        )),
      )}
      </section>
      </div>
    </>
  );
}
