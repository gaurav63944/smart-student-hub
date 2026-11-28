import { RefreshCw } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusPill from '../../components/ui/StatusPill';
import { ErrorState, LoadingState } from '../../components/ui/Feedback';
import useApiHealth from '../../hooks/useApiHealth';

export default function SystemStatus() {
  const { loading, data, error, refresh } = useApiHealth();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">System status</h1>
      <Card
        title="Backend connection"
        description="Live check of the API and its database."
        action={<Button variant="secondary" onClick={refresh} loading={loading}><RefreshCw className="h-4 w-4" aria-hidden="true" />Check again</Button>}
      >
        {loading && !data && <LoadingState label="Contacting the API…" />}
        {error && <ErrorState message={error} onRetry={refresh} />}
        {data && (
          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-ink-500">API</dt>
              <dd className="mt-1"><StatusPill tone={data.status === 'ok' ? 'ok' : 'warn'}>{data.status === 'ok' ? 'Reachable' : 'Degraded'}</StatusPill></dd>
            </div>
            <div>
              <dt className="text-ink-500">Database</dt>
              <dd className="mt-1"><StatusPill tone={data.database === 'connected' ? 'ok' : 'bad'}>{data.database === 'connected' ? 'Connected' : 'Not connected'}</StatusPill></dd>
            </div>
            <div>
              <dt className="text-ink-500">Uptime</dt>
              <dd className="mt-1 font-medium">{data.uptimeSeconds != null ? `${data.uptimeSeconds} seconds` : 'Unknown'}</dd>
            </div>
          </dl>
        )}
      </Card>
    </div>
  );
}
