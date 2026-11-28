import { Outlet } from 'react-router-dom';
import { PublicHeader } from '../components/layout/Header';

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="flex-1"><Outlet /></main>
      <footer className="border-t border-ink-100 bg-white py-6 text-center text-sm text-ink-500">
        Smart Student Hub
      </footer>
    </div>
  );
}
