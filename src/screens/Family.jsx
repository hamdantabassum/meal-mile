import { useState } from 'react';
import { store } from '../lib/store.js';
import { place } from '../lib/geo.js';
import { t } from '../lib/i18n.js';
import { AreaSelect, Empty, ErrorText, Progress, Status, useAction, useCollection } from '../ui.jsx';

export default function Family({ user }) {
  const { items, error: loadError } = useCollection('requests', 'familyId', user.uid);
  const donations = useCollection('donations').items;
  const [run, error, busy] = useAction();
  const [editing, setEditing] = useState(null); // { id, contact }
  // Only a request that is still waiting can be changed or withdrawn.
  const current = items.find((r) => r.id === editing?.id && r.status === 'open');
  const old = current ? editing.contact : {};

  const startEdit = (r) =>
    run(async () => {
      setEditing({ id: r.id, contact: (await store.get(`requests/${r.id}/private/contact`)) ?? {} });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

  const cancel = (r) =>
    window.confirm(t('Cancel this request?')) &&
    run(() => store.write([
      { path: `requests/${r.id}/private/contact`, remove: true },
      { path: `requests/${r.id}`, remove: true },
    ]));

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    const f = Object.fromEntries(new FormData(form));
    const ok = await run(async () => {
      const id = current?.id ?? store.newId('requests');
      const fields = { type: f.type, people: Number(f.people), ...place(f.area) };
      await store.write([
        current
          ? { path: `requests/${id}`, data: fields, merge: true }
          : {
              path: `requests/${id}`,
              data: { familyId: user.uid, ...fields, status: 'open', donationId: null, createdAt: Date.now() },
            },
        {
          path: `requests/${id}/private/contact`,
          data: { name: f.name.trim(), phone: f.phone.trim(), address: f.address.trim(), details: f.details.trim() },
        },
      ]);
    });
    if (ok) {
      form.reset();
      setEditing(null);
    }
  }

  return (
    <div className="split">
      <form className="card" onSubmit={submit} key={current?.id ?? 'new'}>
        <h2>{t(current ? 'Edit request' : 'Ask for help, privately')}</h2>
        <small>{t('Your name, phone, address and details are not shown publicly. A coordinator sees them; a volunteer sees them only while delivering to you.')}</small>
        <label>{t('Type of help')}
          <select name="type" defaultValue={current?.type ?? 'food'}><option value="food">{t('Food')}</option><option value="medical">{t('Medical')}</option></select>
        </label>
        <label>{t('People in family')}<input name="people" type="number" min="1" max="50" required defaultValue={current?.people} /></label>
        <AreaSelect defaultValue={current?.area} />
        <label>{t('Name')}<input name="name" required maxLength="80" defaultValue={old.name} /></label>
        <label>{t('Phone')}<input name="phone" type="tel" dir="ltr" required maxLength="20" defaultValue={old.phone} /></label>
        <label>{t('Address')}<input name="address" required maxLength="200" defaultValue={old.address} /></label>
        <label>{t('Anything we should know?')}<textarea name="details" maxLength="500" defaultValue={old.details} /></label>
        <ErrorText error={error} />
        <button disabled={busy}>{t(current ? 'Save changes' : 'Send request')}</button>
        {current && <button type="button" className="ghost" onClick={() => setEditing(null)}>{t('Stop editing')}</button>}
      </form>
      <section>
      <h2>{t('Your requests')}</h2>
      <ErrorText error={loadError} />
      {items.length === 0 && <Empty>{t('No requests yet.')}</Empty>}
      {items.map((r) => {
        const donation = donations.find((d) => d.id === r.donationId);
        return (
          <article className="card" key={r.id}>
            <Status value={donation?.status === 'delivered' ? 'delivered' : r.status} />
            <h3>{t(r.type === 'food' ? 'Food help · {n} people' : 'Medical help · {n} people', { n: r.people })}</h3>
            {donation && <><p>{donation.food}</p><Progress value={donation.status} /></>}
            {r.status === 'open' && (
              <div className="actions">
                <button className="ghost" disabled={busy} onClick={() => startEdit(r)}>{t('Edit')}</button>
                <button className="ghost danger" disabled={busy} onClick={() => cancel(r)}>{t('Cancel request')}</button>
              </div>
            )}
          </article>
        );
      })}
      </section>
    </div>
  );
}
