import { Link } from 'react-router-dom';
import { FiBell, FiBox, FiCreditCard, FiFolder, FiShare2, FiShoppingBag, FiTruck, FiUser } from 'react-icons/fi';

const icons = { ORDER: FiShoppingBag, SUPPLIER: FiShare2, LOGISTICS: FiTruck, INVENTORY: FiBox, PAYMENT: FiCreditCard, CATALOG: FiFolder, USER: FiUser };
const allowedRoutes = /^\/admin\/(dashboard|orders|returns|delivery-assignment|supplier-allocation|settings|support|inventory|products|categories|discounts)(?=\/|\?|$)/;

export default function NotificationEntry({ item, busy, onRead, onOpen }) {
  const Icon = icons[item.category] || FiBell;
  const hasLink = allowedRoutes.test(item.actionUrl || '') && !item.actionUrl.includes('\\');
  return <li className="dd-notice" data-unread={!item.isRead}>
    <span className="dd-notice-icon" data-category={item.category}><Icon size={17} aria-hidden="true" /></span>
    <div className="dd-notice-body">
      <h3>{item.title}</h3>
      <p>{item.message}</p>
      <div className="dd-notice-meta"><time dateTime={item.createdAt}>{item.time}</time><span>{item.category}</span><span>{item.isRead ? 'Read' : 'Unread'}</span></div>
      {(hasLink || !item.isRead) && <div className="dd-notice-actions">
        {hasLink && <Link className="sa-link" to={item.actionUrl} onClick={onOpen}>Open related record<span className="sr-only"> for {item.title}</span></Link>}
        {!item.isRead && <button type="button" className="sa-link" disabled={busy} onClick={onRead}>Mark as read<span className="sr-only"> · {item.title}</span></button>}
      </div>}
    </div>
  </li>;
}
