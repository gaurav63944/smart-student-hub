import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import { AppHeader } from '../components/layout/Header';

export default function AppLayout() {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="lg:pl-64">
        <AppHeader />
        <main className="mx-auto max-w-6xl p-4 sm:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
