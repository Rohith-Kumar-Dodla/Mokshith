import { Link } from 'react-router-dom';
import BrandMark from '../../components/BrandMark';
import '../../layouts/vendor.css';
import './account.css';

export default function AccountFrame({ title, description, children, aside, variant, alternate = '/login', alternateLabel = 'Sign in' }) {
  return <div className={`vc-shell vc-public-account${variant ? ` vc-auth-${variant}` : ''}`}>
    <header className="vc-header">
      <div className="vc-auth-wrap vc-auth-header">
        <Link to="/" className="vc-brand" aria-label="DailyDropp home"><BrandMark /></Link>
        <Link to={alternate} className="vc-link">{alternateLabel}</Link>
      </div>
    </header>
    <main className="vc-auth-wrap vc-auth-layout">
      <section className="vc-panel vc-auth-card" aria-labelledby="account-heading">
        <header className="vc-heading"><h1 id="account-heading">{title}</h1>{description && <p>{description}</p>}</header>
        {children}
      </section>
      {aside && <aside className="vc-auth-aside">{aside}</aside>}
    </main>
  </div>;
}
