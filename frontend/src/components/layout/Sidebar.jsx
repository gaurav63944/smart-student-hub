import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import Logo from '../common/Logo';
import { useLayout } from '../../context/LayoutContext';
import { useAuth } from '../../context/AuthContext';
import { getNavigation } from '../../utils/navigation';

function NavItems({ onNavigate }) {
  const { user } = useAuth();
  return (
    <nav aria-label="Primary" className="flex flex-col gap-1 px-3">
      {getNavigation(user?.role).map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive ? 'bg-ink-700 text-white' : 'text-ink-100 hover:bg-ink-800'
            }`
          }
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function Sidebar() {
  const { sidebarOpen, closeSidebar } = useLayout();
  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col gap-6 bg-ink-900 py-5 lg:flex">
        <div className="px-5"><Logo light /></div>
        <NavItems />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button type="button" className="absolute inset-0 bg-ink-950/50" onClick={closeSidebar} aria-label="Close navigation" />
          <aside className="relative flex h-full w-64 flex-col gap-6 bg-ink-900 py-5">
            <div className="flex items-center justify-between px-5">
              <Logo light />
              <button type="button" onClick={closeSidebar} className="rounded-lg p-1.5 text-ink-100 hover:bg-ink-800" aria-label="Close navigation">
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavItems onNavigate={closeSidebar} />
          </aside>
        </div>
      )}
    </>
  );
}
