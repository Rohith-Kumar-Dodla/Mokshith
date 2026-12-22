import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function ApplicationContact() {
  const [contact, setContact] = useState(null);
  useEffect(() => {
    let current = true;
    api.get('/settings/public/config').then(({ data }) => {
      if (current) setContact(data?.data ?? data);
    }).catch(() => {});
    return () => { current = false; };
  }, []);
  const email = contact?.supportEmail;
  const phone = contact?.supportPhone?.replace(/[^+0-9]/g, '');
  if (!email && !phone) return null;
  return <div className="vc-auth-actions" aria-label="Application support">
    {email && <a className="vc-link" href={'mailto:' + email}>Email support</a>}
    {phone && <a className="vc-link" href={'tel:' + phone}>Call support</a>}
  </div>;
}
