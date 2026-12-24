import { useEffect, useState } from 'react';
import { store } from './lib/store.js';
import { AREAS } from './lib/geo.js';

export function useCollection(col, field, value) {
  const [state, setState] = useState({ items: [], error: null });
  useEffect(
    () =>
      store.watch(
        col,
        field ? [field, value] : null,
        (items) => setState({ items, error: null }),
        (error) => setState({ items: [], error }),
      ),
    [col, field, value],
  );
  return state;
}

export function useAction() {
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = async (fn) => {
    setError(null);
    setBusy(true);
    try {
      await fn();
      return true;
    } catch (err) {
      setError(err);
      return false;
    } finally {
      setBusy(false);
    }
  };
  return [run, error, busy];
}

const FRIENDLY = {
  'permission-denied': 'Your account is not allowed to do this. Refresh the page and try again.',
  'auth/popup-closed-by-user': 'Sign-in was closed before it finished.',
  'auth/popup-blocked': 'The browser blocked the sign-in window. Allow pop-ups and try again.',
};
export const ErrorText = ({ error }) =>
  error ? <p className="error" role="alert">{FRIENDLY[error.code] ?? error.message}</p> : null;

export const AreaSelect = () => (
  <label>
    Area
    <select name="area" required defaultValue="">
      <option value="" disabled>Choose your area</option>
      {Object.keys(AREAS).map((a) => <option key={a}>{a}</option>)}
    </select>
  </label>
);

const LABELS = {
  posted: 'Waiting for volunteer',
  claimed: 'Volunteer on the way',
  picked_up: 'Picked up',
  delivered: 'Delivered',
  open: 'Received',
  matched: 'Food matched',
  handled: 'Handled',
};
export const Status = ({ value }) => <span className={`status ${value}`}>{LABELS[value] ?? value}</span>;

export const when = (iso) => new Date(iso).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' });

export const Logo = () => (
  <span className="logo">
    <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#1f7a45" />
      <path d="M7 17h18a9 9 0 0 1-18 0Z" fill="#fff" />
      <path d="M12 7c-2 3 2 3 0 6M17 7c-2 3 2 3 0 6M22 7c-2 3 2 3 0 6" stroke="#ddf0c8" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
    MealMile
  </span>
);

const STAGES = [['posted', 'Posted'], ['claimed', 'Claimed'], ['picked_up', 'Picked up'], ['delivered', 'Delivered']];
export const Progress = ({ value }) => {
  const at = STAGES.findIndex(([key]) => key === value);
  return (
    <ol className="progress" aria-label="Delivery progress">
      {STAGES.map(([key, label], i) => <li key={key} className={i <= at ? 'done' : ''}>{label}</li>)}
    </ol>
  );
};

export const Empty = ({ children }) => <p className="empty">{children}</p>;

export const Stats = ({ items }) => (
  <div className="stats">
    {items.map(([label, value]) => (
      <div className="card" key={label}><b>{value}</b><span>{label}</span></div>
    ))}
  </div>
);
