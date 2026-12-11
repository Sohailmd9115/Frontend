import { useLocation } from 'react-router-dom';

// The Results and Candidate pages are shared by Admin and Super Admin.
// Links built from this base keep the user inside the portal they are in.
export const usePortalBase = () => (useLocation().pathname.startsWith('/admin') ? '/admin' : '/super-admin');