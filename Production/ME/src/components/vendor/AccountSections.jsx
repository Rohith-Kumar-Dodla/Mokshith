import { NavLink } from 'react-router-dom';

export default function AccountSections() {
  return <nav className="vc-panel vc-account-sections" aria-label="Account sections">
    <NavLink to="/vendor/profile">Business profile</NavLink>
    <NavLink to="/vendor/settings">Settings</NavLink>
    <NavLink to="/vendor/notifications">Notifications</NavLink>
    <NavLink to="/vendor/support">Support</NavLink>
  </nav>;
}
