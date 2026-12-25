import { useEffect, useRef } from 'react';
import { t } from './lib/i18n.js';

const CHOICES = [
  ['#/donate', '🍲', 'Donate food'],
  ['#/deliver', '🛵', 'Deliver meals'],
  ['#/help', '🏠', 'Get help'],
];

// Shown once, right after signing up.
export default function Welcome({ name, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} className="welcome" onClose={onClose} aria-labelledby="welcome-title">
      <span className="icon" aria-hidden="true">🎉</span>
      <h2 id="welcome-title">{t('Welcome, {name}!', { name })}</h2>
      <p>{t('Your account is ready. What would you like to do first?')}</p>
      {CHOICES.map(([href, icon, label]) => (
        <a className="button" key={href} href={href} onClick={onClose}>{icon} {t(label)}</a>
      ))}
      <button className="ghost" onClick={onClose}>{t('Maybe later')}</button>
    </dialog>
  );
}
