import Card from '../ui/Card';
import { EmptyState } from '../ui/Feedback';
import { useAuth } from '../../context/AuthContext';
import { ROLE_LABEL } from '../../utils/roles';

export default function DashboardShell({ blurb }) {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {user.fullName.split(' ')[0]}</h1>
        <p className="text-sm text-ink-500">Signed in as {ROLE_LABEL[user.role]}{user.department ? ` · ${user.department}` : ''}</p>
      </div>
      <Card title="Your dashboard">
        <EmptyState title="Nothing to show yet" description={blurb} />
      </Card>
    </div>
  );
}
