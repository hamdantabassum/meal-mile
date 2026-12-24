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

export default function Landing() {
  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <p className="eyebrow">Food and welfare · Karachi</p>
          <h1>Your extra,<br />their next meal.</h1>
          <p className="lead">MealMile links donors, volunteers and families so good food reaches a home nearby instead of a bin.</p>
          <a className="button big" href="#/donate">Donate food</a>{' '}
          <a className="button big outline" href="#/help">I need help</a>
        </div>
      </section>

      <section className="wrap block">
        <h2>How will you take part?</h2>
        <div className="grid three">
          {ROLES.map(([href, icon, title, text]) => (
            <a className="tile" key={href} href={href}>
              <span className="icon" aria-hidden="true">{icon}</span>
              <strong>{title}</strong>
              <span>{text}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="wrap block">
        <h2>How it works</h2>
        <ol className="grid four steps">
          {STEPS.map(([title, text]) => (
            <li className="card" key={title}><strong>{title}</strong><span>{text}</span></li>
          ))}
        </ol>
      </section>

      <section className="wrap block">
        <div className="band">
          <h2>Help with dignity</h2>
          <p>A family's name, phone and address are never public. A coordinator sees them, and a volunteer sees them only while delivering.</p>
        </div>
      </section>
    </main>
  );
}
