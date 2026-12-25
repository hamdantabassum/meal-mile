import { t } from '../lib/i18n.js';

const ROLES = [
  ['#/donate', '🍲', 'I have extra food', 'Weddings, restaurants and homes can post food in a minute.'],
  ['#/deliver', '🛵', 'I can deliver', 'Claim a nearby pickup and carry it to a family.'],
  ['#/help', '🏠', 'I need help', 'Ask for food or medical help in private.'],
];
const STEPS = [
  ['Post', 'A donor shares what is left, with a pickup time.'],
  ['Match', 'Gemini suggests the closest suitable request.'],
  ['Claim', 'A verified volunteer takes the pickup.'],
  ['Deliver', 'The status is tracked until the food arrives.'],
];

export default function Landing({ onSignUp }) {
  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <p className="eyebrow">{t('Food and welfare · Karachi')}</p>
          <h1>{t('Your extra,')}<br />{t('their next meal.')}</h1>
          <p className="lead">{t('MealMile links donors, volunteers and families so good food reaches a home nearby instead of a bin.')}</p>
          {onSignUp
            ? <button className="big" onClick={onSignUp}>{t('Sign up with Google')}</button>
            : <a className="button big" href="#/donate">{t('Donate food')}</a>}{' '}
          <a className="button big outline" href="#/help">{t('I need help')}</a>
        </div>
      </section>

      <section className="wrap block">
        <h2>{t('How will you take part?')}</h2>
        <div className="grid three">
          {ROLES.map(([href, icon, title, text]) => (
            <a className="tile" key={href} href={href}>
              <span className="icon" aria-hidden="true">{icon}</span>
              <strong>{t(title)}</strong>
              <span>{t(text)}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="wrap block">
        <h2>{t('How it works')}</h2>
        <ol className="grid four steps">
          {STEPS.map(([title, text]) => (
            <li className="card" key={title}><strong>{t(title)}</strong><span>{t(text)}</span></li>
          ))}
        </ol>
      </section>

      <section className="wrap block">
        <div className="band">
          <h2>{t('Help with dignity')}</h2>
          <p>{t("A family's name, phone and address are never public. A coordinator sees them, and a volunteer sees them only while delivering.")}</p>
        </div>
      </section>
    </main>
  );
}
