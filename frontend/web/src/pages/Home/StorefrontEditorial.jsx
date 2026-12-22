import { EntryLink } from './StorefrontAccess';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Boxes, ClipboardList, FileText, PackageCheck, Store, Tag } from 'lucide-react';
import { catalogLink, heroImage } from './catalog';

const art = '/storefront/';

function Photo({ name }) {
  return <img src={art + name + '.webp'} alt="" width="660" height="440" loading="lazy" decoding="async" />;
}

function CollectionLink({ to, children, className = 'dd-text-link' }) {
  return <EntryLink className={className} to={to}>{children}<ArrowUpRight size={16} aria-hidden="true" /></EntryLink>;
}

export function StorefrontHero() {
  return (
    <section className="dd-editorial-hero" aria-labelledby="homepage-title">
      <div className="dd-hero-lead">
        <picture>
          <source media={heroImage.media} srcSet={heroImage.small} />
          <img src={heroImage.large} alt="" width="1200" height="800" fetchpriority="high" />
        </picture>
        <div className="dd-lead-copy">
          <p className="dd-kicker">The wholesale marketplace</p>
          <h1 id="homepage-title">Stock smarter.<br />Grow stronger.</h1>
          <p>Find everyday essentials and buy in the quantities your business needs.</p>
          <EntryLink to={catalogLink()} className="dd-button dd-button-primary">Browse products <ArrowRight size={17} aria-hidden="true" /></EntryLink>
        </div>
      </div>
      <div className="dd-hero-side">
        <CollectionLink className="dd-hero-tile dd-tile-bulk" to="/#bulk">
          <Photo name="bulk" /><span><strong>Buy in bulk</strong><small>Explore wholesale packs</small></span>
        </CollectionLink>
        <CollectionLink className="dd-hero-tile dd-tile-pantry" to="/#categories">
          <Photo name="pantry" /><span><strong>Everyday essentials</strong><small>Shop by department</small></span>
        </CollectionLink>
      </div>
    </section>
  );
}

const advantages = [
  { Icon: Boxes, text: 'Bulk ordering', detail: 'Pack sizes and minimum quantities' },
  { Icon: Tag, text: 'Quantity-based pricing', detail: 'Available tiers on eligible products' },
  { Icon: PackageCheck, text: 'Order tracking', detail: 'Follow orders from your dashboard' },
  { Icon: FileText, text: 'Invoice access', detail: 'Find invoices under your account' },
];

export function AdvantageStrip() {
  return (
    <ul className="dd-advantages" aria-label="Shopping advantages">
      {advantages.map(({ Icon, text, detail }) => (
        <li key={text}><Icon size={22} aria-hidden="true" /><div><strong>{text}</strong><small>{detail}</small></div></li>
      ))}
    </ul>
  );
}

export function Discovery({ category }) {
  return (
    <section className="dd-section" id="collections" aria-labelledby="collections-title">
      <div className="dd-section-heading"><h2 id="collections-title">Make your next stock run count</h2></div>
      <div className="dd-discovery">
        <EntryLink to="/#bulk" className="dd-discovery-tile dd-discovery-dark">
          <Photo name="resupply" />
          <span><small>Wholesale packs</small><strong>Stock up for the week ahead</strong><span>Explore bulk buying <ArrowUpRight size={16} aria-hidden="true" /></span></span>
        </EntryLink>
        <EntryLink to={category ? catalogLink({ categoryId: category.id }) : catalogLink()} className="dd-discovery-tile dd-discovery-light">
          <Photo name="supplies" />
          <span><small>Browse the catalog</small><strong>{category?.name || 'Find your essentials'}</strong><span>Shop the range <ArrowUpRight size={16} aria-hidden="true" /></span></span>
        </EntryLink>
      </div>
    </section>
  );
}

export function BusinessNeeds({ categories }) {
  const needs = [
    { title: 'Restock in volume', copy: 'Start with products with order minimums or quantity tiers.', to: '/#bulk' },
    ...[
      { title: 'Refresh pantry stock', match: /grain|staple|pantry|food|rice/i },
      { title: 'Replenish operating supplies', match: /packag|suppl|clean/i },
    ].flatMap(({ title, match }) => {
      const category = categories.find((row) => match.test(row.name));
      return category ? [{ title, copy: category.name, to: catalogLink({ categoryId: category.id }) }] : [];
    }),
  ];

  return (
    <section className="dd-section dd-needs" id="business-needs" aria-labelledby="business-needs-title">
      <h2 id="business-needs-title">Shop by business needs</h2>
      <ul>{needs.map(({ title, copy, to }) => (
        <li key={title}><CollectionLink to={to} className="dd-need-link">
          <span><strong>{title}</strong><small>{copy}</small></span>
        </CollectionLink></li>
      ))}</ul>
    </section>
  );
}

const steps = [
  ['Register your business', 'Submit your business and delivery details for account review.'],
  ['Find what you need', 'Search the catalog or browse departments and compare pack sizes.'],
  ['Build your order', 'Choose quantities that meet the product minimum, then review your cart.'],
  ['Track your purchase', 'Follow your order and find available invoices in your account.'],
];

const questions = [
  ['Who is DailyDropp for?', 'DailyDropp is a wholesale marketplace for businesses. You can browse the catalog before signing in.'],
  ['How do I register my business?', 'Use the business registration form to enter your details and delivery address. Account approval may be required before you can order.'],
  ['Where can I find minimum order quantities?', 'Each product card shows the minimum quantity for that item. Available stock can affect how much you can add.'],
  ['How does bulk pricing work?', 'Some products have quantity-based price tiers. Change the quantity while signed in to see applicable catalog tiers, and review the final price in your cart.'],
  ['Where can I track orders and find invoices?', 'Sign in and open Orders to track a purchase. Available invoices appear under Invoices & Billing.'],
];

export function BusinessSections({ isAuthenticated, informationOnly = false }) {
  return (
    <>
      {informationOnly && <><section className="dd-story dd-section" id="features" aria-labelledby="why-title">
        <Photo name="shopkeeper" />
        <div>
          <p className="dd-kicker">Why DailyDropp?</p>
          <h2 id="why-title">More time for the business you run.</h2>
          <p>Plan your stock before you buy. Compare packs, check order minimums and keep your purchases and invoices in one business account.</p>
          <Link className="dd-text-link" to="/#how-it-works">See how it works <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="dd-section dd-workflow" id="how-it-works" aria-labelledby="workflow-title">
        <div className="dd-section-heading"><h2 id="workflow-title">How DailyDropp works</h2></div>
        <ol>{steps.map(([title, copy], index) => (
          <li key={title}><span className="dd-step" aria-hidden="true">{index + 1}</span><h3>{title}</h3><p>{copy}</p></li>
        ))}</ol>
      </section>

      <section className="dd-solutions dd-section" id="solutions" aria-labelledby="solutions-title">
        <div><p className="dd-kicker">Business solutions</p><h2 id="solutions-title">From ordering to recordkeeping.</h2></div>
        <div>
          <EntryLink to="/#bulk"><Boxes aria-hidden="true" /> <span><strong>Wholesale buying</strong><small>Find multi-unit packs and quantity tiers</small></span><ArrowUpRight aria-hidden="true" /></EntryLink>
          <EntryLink to="/vendor/orders"><ClipboardList aria-hidden="true" /><span><strong>Order management</strong><small>Review and track purchases in your account</small></span><ArrowUpRight aria-hidden="true" /></EntryLink>
          <EntryLink to="/vendor/invoices"><FileText aria-hidden="true" /><span><strong>Invoices and billing</strong><small>Find documents for completed purchases</small></span><ArrowUpRight aria-hidden="true" /></EntryLink>
        </div>
      </section>

      </>}
      <section className="dd-faq dd-section" id="faq" aria-labelledby="faq-title">
        <div><p className="dd-kicker">Shopping help</p><h2 id="faq-title">Frequently asked questions</h2></div>
        <div>{questions.map(([question, answer]) => (
          <details key={question}><summary>{question}</summary><p>{answer}</p></details>
        ))}</div>
      </section>

      <section className="dd-signup dd-section" aria-labelledby="onboarding-title">
        <Photo name="registration" />
        <div>
          <Store size={24} aria-hidden="true" />
          <h2 id="onboarding-title">Your next business order starts here.</h2>
          <div className="dd-onboarding-actions">
            {isAuthenticated ? <EntryLink className="dd-button dd-button-light">
              Go to dashboard <ArrowRight size={17} aria-hidden="true" />
            </EntryLink> : <Link to="/register" className="dd-button dd-button-light">
              Register your business <ArrowRight size={17} aria-hidden="true" />
            </Link>}
            {!isAuthenticated && <EntryLink className="dd-hero-link">Sign in <ArrowUpRight size={16} aria-hidden="true" /></EntryLink>}
          </div>
        </div>
      </section>
    </>
  );
}
