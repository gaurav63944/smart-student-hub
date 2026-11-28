import { LogOut, Menu } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../common/Logo';
import { useLayout } from '../../context/LayoutContext';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';
import { ROLE_LABEL, homeFor } from '../../utils/roles';

export function PublicHeader() {
  const { user } = useAuth();
  return (
    <header className="border-b border-ink-100 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" aria-label="Smart Student Hub home"><Logo /></Link>
        <nav aria-label="Main" className="flex items-center gap-2">
          {user ? (
            <Button to={homeFor(user.role)}>Go to dashboard</Button>
          ) : (
            <>
              <Button to="/login" variant="ghost">Log in</Button>
              <Button to="/register">Create account</Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function AppHeader() {
  const { toggleSidebar } = useLayout();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function onLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-ink-100 bg-white px-4 lg:px-6">
      <button type="button" onClick={toggleSidebar} className="rounded-lg p-2 text-ink-700 hover:bg-ink-100 lg:hidden" aria-label="Open navigation">
        <Menu className="h-5 w-5" />
      </button>
      <span className="font-display font-bold lg:hidden">Smart Student Hub</span>
      <div className="ml-auto flex items-center gap-3">
        <div className="hidden text-right leading-tight sm:block">
          <p className="text-sm font-semibold">{user?.fullName}</p>
          <p className="text-xs text-ink-500">{ROLE_LABEL[user?.role]}</p>
        </div>
        <Button variant="secondary" onClick={onLogout}><LogOut className="h-4 w-4" aria-hidden="true" />Log out</Button>
      </div>
    </header>
  );
}
