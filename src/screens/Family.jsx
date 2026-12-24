import { store } from '../lib/store.js';
import { place } from '../lib/geo.js';
import { AreaSelect, Empty, ErrorText, Progress, Status, useAction, useCollection } from '../ui.jsx';

export default function Family({ user }) {
  const { items, error: loadError } = useCollection('requests', 'familyId', user.uid);
  const donations = useCollection('donations').items;
  const [run, error, busy] = useAction();

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    const f = Object.fromEntries(new FormData(form));
    const ok = await run(async () => {
      const id = store.newId('requests');
      await store.write([
        {
          path: `requests/${id}`,
          data: {
            familyId: user.uid, type: f.type, people: Number(f.people), ...place(f.area),
            status: 'open', donationId: null, createdAt: Date.now(),
          },
        },
        {
          path: `requests/${id}/private/contact`,
          data: { name: f.name.trim(), phone: f.phone.trim(), address: f.address.trim(), details: f.details.trim() },
        },
      ]);
    });
    if (ok) form.reset();
  }

  return (
    <div className="split">
      <form className="card" onSubmit={submit}>
        <h2>Ask for help, privately</h2>
        <small>Your name, phone, address and details are not shown publicly. A coordinator sees them; a volunteer sees them only while delivering to you.</small>
        <label>Type of help
          <select name="type"><option value="food">Food</option><option value="medical">Medical</option></select>
        </label>
        <label>People in family<input name="people" type="number" min="1" max="50" required /></label>
        <AreaSelect />
        <label>Name<input name="name" required maxLength="80" /></label>
        <label>Phone<input name="phone" type="tel" required maxLength="20" /></label>
        <label>Address<input name="address" required maxLength="200" /></label>
        <label>Anything we should know?<textarea name="details" maxLength="500" /></label>
        <ErrorText error={error} />
        <button disabled={busy}>Send request</button>
      </form>
      <section>
      <h2>Your requests</h2>
      <ErrorText error={loadError} />
      {items.length === 0 && <Empty>No requests yet.</Empty>}
      {items.map((r) => {
        const donation = donations.find((d) => d.id === r.donationId);
        return (
          <article className="card" key={r.id}>
            <Status value={donation?.status === 'delivered' ? 'delivered' : r.status} />
            <h3>{r.type === 'food' ? 'Food' : 'Medical'} help · {r.people} people</h3>
            {donation && <><p>{donation.food}</p><Progress value={donation.status} /></>}
          </article>
        );
      })}
      </section>
    </div>
  );
}
