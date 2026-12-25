import { useState } from 'react';
import { store } from '../lib/store.js';
import { place } from '../lib/geo.js';
import { t } from '../lib/i18n.js';
import { shrinkPhoto } from '../lib/photo.js';
import { AreaSelect, Empty, ErrorText, Photo, Progress, Stats, Status, useAction, useCollection, when } from '../ui.jsx';

// local time in the format a datetime-local input expects
const hoursFromNow = (hours) => {
  const d = new Date(Date.now() + hours * 36e5);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

// Once a volunteer or a family depends on a donation, the donor can no longer change it.
const editable = (d) => d.status === 'posted' && !d.requestId;

export default function Donor({ user }) {
  const { items, error: loadError } = useCollection('donations', 'donorId', user.uid);
  const [run, error, busy] = useAction();
  const [editing, setEditing] = useState(null); // { id, phone }
  const current = items.find((d) => d.id === editing?.id && editable(d));

  const startEdit = (d) =>
    run(async () => {
      const contact = await store.get(`donations/${d.id}/private/contact`);
      setEditing({ id: d.id, phone: contact?.phone ?? '' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

  const cancel = (d) =>
    window.confirm(t('Cancel this donation?')) &&
    run(() => store.write([
      { path: `donations/${d.id}/private/contact`, remove: true },
      { path: `donations/${d.id}`, remove: true },
    ]));

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    const file = data.get('photo');
    const f = Object.fromEntries(data);
    const ok = await run(async () => {
      if (new Date(f.bestBefore) <= new Date()) throw new Error('"Good until" must be in the future.');
      if (new Date(f.pickupAt) > new Date(f.bestBefore)) throw new Error('Pickup must be before the food goes bad.');
      const phone = f.phone.trim();
      let photo = current?.photo ?? '';
      if (f.removePhoto) photo = '';
      if (file?.size) photo = await shrinkPhoto(file);
      const id = current?.id ?? store.newId('donations');
      const fields = {
        food: f.food.trim(), servings: Number(f.servings), address: f.address.trim(), ...place(f.area),
        pickupAt: f.pickupAt, bestBefore: f.bestBefore, photo,
      };
      const ops = [current
        ? { path: `donations/${id}`, data: fields, merge: true }
        : {
            path: `donations/${id}`,
            data: {
              donorId: user.uid, donorName: user.name, ...fields,
              status: 'posted', volunteerId: null, requestId: null, createdAt: Date.now(),
            },
          }];
      if (phone) ops.push({ path: `donations/${id}/private/contact`, data: { phone } });
      else if (current && editing.phone) ops.push({ path: `donations/${id}/private/contact`, remove: true });
      await store.write(ops);
    });
    if (ok) {
      form.reset();
      setEditing(null);
    }
  }

  return (
    <>
      <Stats items={[[t('Posted'), items.length], [t('In progress'), items.filter((d) => ['claimed', 'picked_up'].includes(d.status)).length], [t('Delivered'), items.filter((d) => d.status === 'delivered').length]]} />
      <div className="split">
      <form className="card" onSubmit={submit} key={current?.id ?? 'new'}>
        <h2>{t(current ? 'Edit donation' : 'Post extra food')}</h2>
        <label>{t('What food?')}<input name="food" required maxLength="120" defaultValue={current?.food} /></label>
        <label>{t('Feeds how many?')}<input name="servings" type="number" min="1" max="1000" required defaultValue={current?.servings} /></label>
        <AreaSelect defaultValue={current?.area} />
        <label>{t('Pickup address')}<input name="address" required maxLength="200" defaultValue={current?.address} /></label>
        <label>{t('Pickup time')}<input name="pickupAt" type="datetime-local" required defaultValue={current?.pickupAt ?? hoursFromNow(1)} /></label>
        <label>{t('Good until')}<input name="bestBefore" type="datetime-local" required defaultValue={current?.bestBefore ?? hoursFromNow(5)} /></label>
        <label>{t('WhatsApp number (optional)')}
          <input name="phone" type="tel" dir="ltr" maxLength="20" placeholder="03XX XXXXXXX" defaultValue={current ? editing.phone : ''} />
          <small>{t('Only the volunteer who claims this can see it.')}</small>
        </label>
        <label>{t('Food photo (optional)')}<input name="photo" type="file" accept="image/*" /></label>
        {current?.photo && (
          <>
            <Photo src={current.photo} alt={current.food} />
            <label className="check"><input name="removePhoto" type="checkbox" />{t('Remove photo')}</label>
          </>
        )}
        <ErrorText error={error} />
        <button disabled={busy}>{t(current ? 'Save changes' : 'Post donation')}</button>
        {current && <button type="button" className="ghost" onClick={() => setEditing(null)}>{t('Stop editing')}</button>}
      </form>
      <section>
      <h2>{t('Your donations')}</h2>
      <ErrorText error={loadError} />
      {items.length === 0 && <Empty>{t('Nothing posted yet. Your donations will appear here.')}</Empty>}
      {items.map((d) => (
        <article className="card" key={d.id}>
          <Status value={d.status} />
          <Photo src={d.photo} alt={d.food} />
          <h3>{t('{food} · {n} servings', { food: d.food, n: d.servings })}</h3>
          <p>{t('{area} · pickup {time}', { area: d.area, time: when(d.pickupAt) })}</p>
          <Progress value={d.status} />
          {editable(d) && (
            <div className="actions">
              <button className="ghost" disabled={busy} onClick={() => startEdit(d)}>{t('Edit')}</button>
              <button className="ghost danger" disabled={busy} onClick={() => cancel(d)}>{t('Cancel donation')}</button>
            </div>
          )}
        </article>
      ))}
      </section>
      </div>
    </>
  );
}
