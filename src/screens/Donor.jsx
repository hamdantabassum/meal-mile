import { store } from '../lib/store.js';
import { place } from '../lib/geo.js';
import { AreaSelect, Empty, ErrorText, Progress, Stats, Status, useAction, useCollection, when } from '../ui.jsx';

// local time in the format a datetime-local input expects
const hoursFromNow = (hours) => {
  const d = new Date(Date.now() + hours * 36e5);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export default function Donor({ user }) {
  const { items, error: loadError } = useCollection('donations', 'donorId', user.uid);
  const [run, error, busy] = useAction();

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    const f = Object.fromEntries(new FormData(form));
    const ok = await run(async () => {
      if (new Date(f.bestBefore) <= new Date()) throw new Error('"Good until" must be in the future.');
      if (new Date(f.pickupAt) > new Date(f.bestBefore)) throw new Error('Pickup must be before the food goes bad.');
      await store.write([{
        path: `donations/${store.newId('donations')}`,
        data: {
          donorId: user.uid, donorName: user.name, food: f.food.trim(), servings: Number(f.servings),
          address: f.address.trim(), ...place(f.area), pickupAt: f.pickupAt, bestBefore: f.bestBefore,
          status: 'posted', volunteerId: null, requestId: null, createdAt: Date.now(),
        },
      }]);
    });
    if (ok) form.reset();
  }

  return (
    <>
      <Stats items={[['Posted', items.length], ['In progress', items.filter((d) => ['claimed', 'picked_up'].includes(d.status)).length], ['Delivered', items.filter((d) => d.status === 'delivered').length]]} />
      <div className="split">
      <form className="card" onSubmit={submit}>
        <h2>Post extra food</h2>
        <label>What food?<input name="food" required maxLength="120" /></label>
        <label>Feeds how many?<input name="servings" type="number" min="1" max="1000" required /></label>
        <AreaSelect />
        <label>Pickup address<input name="address" required maxLength="200" /></label>
        <label>Pickup time<input name="pickupAt" type="datetime-local" required defaultValue={hoursFromNow(1)} /></label>
        <label>Good until<input name="bestBefore" type="datetime-local" required defaultValue={hoursFromNow(5)} /></label>
        <ErrorText error={error} />
        <button disabled={busy}>Post donation</button>
      </form>
      <section>
      <h2>Your donations</h2>
      <ErrorText error={loadError} />
      {items.length === 0 && <Empty>Nothing posted yet. Your donations will appear here.</Empty>}
      {items.map((d) => (
        <article className="card" key={d.id}>
          <Status value={d.status} />
          <h3>{d.food} · {d.servings} servings</h3>
          <p>{d.area} · pickup {when(d.pickupAt)}</p>
          <Progress value={d.status} />
        </article>
      ))}
      </section>
      </div>
    </>
  );
}
