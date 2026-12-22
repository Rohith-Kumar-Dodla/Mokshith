import { useEffect, useId, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { FiBell, FiChevronDown, FiChevronRight, FiLogOut, FiMenu, FiSettings, FiUser } from 'react-icons/fi';
import PortalSidebar from '../components/common/PortalSidebar';
import { useLogoutConfirm } from '../hooks/useLogoutConfirm';
import { useMobileSidebar } from '../hooks/useMobileSidebar';
import './superAdmin.css';
import './operational.css';

export function OperationalNavLink({ to, icon: Icon, label, showLabels, close, active, className = '' }) {
  return <Link to={to} onClick={close} aria-label={label} title={showLabels ? undefined : label}
    className={`op-nav-link ${className}`} aria-current={active ? 'page' : undefined}>
    <Icon size={18} aria-hidden="true" />{showLabels && <span>{label}</span>}
  </Link>;
}

export default function OperationalLayout({
  workspace, sidebarId, home, page, groups, renderNavigation, user, accountLabel = workspace, accountDetail = accountLabel,
  profileTo, settingsTo, profileLabel = 'Profile', settingsLabel = 'Settings',
  unreadCount = 0, notificationsTo, renderNotifications, renderNotificationDrawer, className = '',
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openPanel, setOpenPanel] = useState(null);
  const { mobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useMobileSidebar();
  const { requestLogout, LogoutConfirmDialog } = useLogoutConfirm();
  const { pathname, search } = useLocation();
  const controls = useRef(null);
  const profileButton = useRef(null);
  const noticeButton = useRef(null);
  const panelId = useId();
  const name = user?.name?.trim() || accountLabel;
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const notificationLabel = unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications';
  const closePanel = () => setOpenPanel(null);

  useEffect(() => { setOpenPanel(null); }, [pathname, search]);

  useEffect(() => {
    if (!openPanel || (openPanel === 'notifications' && renderNotificationDrawer)) return;
    const dismiss = (event) => {
      if (!controls.current?.contains(event.target)) setOpenPanel(null);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [openPanel, renderNotificationDrawer]);

  function closeOnEscape(event) {
    if (event.key !== 'Escape' || !openPanel) return;
    event.stopPropagation();
    closePanel();
    (openPanel === 'profile' ? profileButton : noticeButton).current?.focus();
  }

  function renderLinks(showLabels) {
    function close() {
      closeMobileMenu();
      closePanel();
    }
    return <div className="op-navigation" data-compact={!showLabels}>
      {renderNavigation ? renderNavigation(showLabels, close) : groups.map(([heading, items]) =>
        <section key={heading} className="op-nav-group" aria-label={heading}>
          {showLabels && <p className="op-nav-caption">{heading}</p>}
          {items.map(([to, label, Icon, aliases = []]) =>
            <OperationalNavLink key={to} to={to} icon={Icon} label={label} showLabels={showLabels} close={close}
              active={pathname === to || (to !== home && pathname.startsWith(to + '/')) || aliases.includes(pathname)} />)}
        </section>)}
    </div>;
  }

  const bell = <><FiBell size={19} aria-hidden="true" />{unreadCount > 0 &&
    <span className="op-unread" aria-hidden="true">{unreadCount > 99 ? '99+' : unreadCount}</span>}</>;

  return <div className={`op-shell ${className}`}>
    <PortalSidebar id={sidebarId} brandSubtitle={workspace} sidebarOpen={sidebarOpen} mobileMenuOpen={mobileMenuOpen}
      onMobileClose={closeMobileMenu} onLogoutClick={requestLogout} renderNavigation={renderLinks} />
    <div className="op-frame" data-compact={!sidebarOpen}>
      <header className="op-topbar">
        <div className="op-topbar-inner">
          <div className="op-location">
            <button type="button" className="op-icon-button op-mobile-toggle" aria-label="Open menu"
              aria-expanded={mobileMenuOpen} aria-controls={sidebarId} aria-hidden={mobileMenuOpen || undefined}
              tabIndex={mobileMenuOpen ? -1 : undefined} onClick={() => { closePanel(); toggleMobileMenu(); }}>
              <FiMenu size={20} aria-hidden="true" />
            </button>
            <button type="button" className="op-icon-button op-desktop-toggle" aria-label="Toggle sidebar"
              aria-expanded={sidebarOpen} aria-controls={sidebarId} onClick={() => setSidebarOpen((value) => !value)}>
              <FiMenu size={20} aria-hidden="true" />
            </button>
            <nav className="op-breadcrumb" aria-label="Breadcrumb">
              <Link to={home}>{workspace}</Link><FiChevronRight aria-hidden="true" />
              <span aria-current="page">{page}</span>
            </nav>
          </div>
          <div className="op-top-actions" ref={controls} onKeyDown={closeOnEscape}>
            {notificationsTo && <Link to={notificationsTo} className="op-icon-button" aria-label={notificationLabel}>{bell}</Link>}
            {(renderNotifications || renderNotificationDrawer) && <>
              <button type="button" ref={noticeButton} className="op-icon-button" aria-label={notificationLabel}
                aria-expanded={openPanel === 'notifications'} aria-controls={openPanel === 'notifications' ? panelId + '-notifications' : undefined}
                onClick={() => setOpenPanel(openPanel === 'notifications' ? null : 'notifications')}>{bell}</button>
              {renderNotifications?.({ open: openPanel === 'notifications', close: closePanel, id: panelId + '-notifications' })}
            </>}
            <button type="button" ref={profileButton} className="op-profile-button" aria-label="Profile menu"
              aria-expanded={openPanel === 'profile'} aria-controls={openPanel === 'profile' ? panelId : undefined}
              onClick={() => setOpenPanel(openPanel === 'profile' ? null : 'profile')}>
              <span className="op-avatar">{user?.profileImage ? <img alt="" src={user.profileImage} /> : initials}</span>
              <span className="op-profile-name">{name}<small>{accountLabel}</small></span>
              <FiChevronDown size={15} aria-hidden="true" className="op-profile-caret" />
            </button>
            {openPanel === 'profile' && <div className="op-popover op-profile-menu" id={panelId}>
              <p>{name}<small>{accountDetail}</small></p>
              {profileTo && <Link to={profileTo} onClick={closePanel}><FiUser aria-hidden="true" />{profileLabel}</Link>}
              {settingsTo && <Link to={settingsTo} onClick={closePanel}><FiSettings aria-hidden="true" />{settingsLabel}</Link>}
              <button type="button" onClick={() => { closePanel(); profileButton.current?.focus(); requestLogout(); }}>
                <FiLogOut aria-hidden="true" />Logout
              </button>
            </div>}
          </div>
        </div>
      </header>
      <main className="op-content"><Outlet /></main>
    </div>
    {renderNotificationDrawer?.({ open: openPanel === 'notifications', close: closePanel, id: panelId + '-notifications' })}
    <LogoutConfirmDialog />
  </div>;
}
