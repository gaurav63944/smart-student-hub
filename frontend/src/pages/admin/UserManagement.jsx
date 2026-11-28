import { useCallback, useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusPill from '../../components/ui/StatusPill';
import TextField from '../../components/ui/TextField';
import PasswordField from '../../components/ui/PasswordField';
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/Feedback';
import { createUser, listUsers, setUserStatus } from '../../services/adminUsers.service';
import { useAuth } from '../../context/AuthContext';
import { ROLE_LABEL } from '../../utils/roles';
import { validateNewUser } from '../../utils/validators';

const tone = { active: 'ok', pending: 'warn', suspended: 'bad' };
const blank = { fullName: '', email: '', password: '', role: 'faculty', department: '', institutionId: '', idNumber: '' };

function CreateUserForm({ onCreated, onCancel }) {
  const [values, setValues] = useState(blank);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setServerError('');
    const found = validateNewUser(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await createUser({ ...values, fullName: values.fullName.trim(), email: values.email.trim() });
      onCreated();
    } catch (err) {
      if (err.status === 409) setErrors({ email: 'This email or ID number is already in use' });
      else setServerError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title="Create a user" description="Accounts created here are active immediately.">
      {serverError && <p role="alert" className="mb-4 rounded-lg bg-bad-100 px-3 py-2 text-sm text-bad-600">{serverError}</p>}
      <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <TextField id="nu-name" label="Full name" value={values.fullName} onChange={set('fullName')} error={errors.fullName} />
        <TextField id="nu-email" label="Email" type="email" value={values.email} onChange={set('email')} error={errors.email} />
        <TextField id="nu-role" label="Role" as="select" value={values.role} onChange={set('role')} error={errors.role}>
          {Object.entries(ROLE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </TextField>
        <TextField id="nu-dept" label="Department" value={values.department} onChange={set('department')} />
        <TextField id="nu-inst" label="Institution code" value={values.institutionId} onChange={set('institutionId')} />
        <TextField id="nu-id" label="Employee or enrolment ID" value={values.idNumber} onChange={set('idNumber')} />
        <div className="sm:col-span-2"><PasswordField id="nu-pass" label="Temporary password" value={values.password} onChange={set('password')} error={errors.password} /></div>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" loading={saving}>Create user</Button>
          <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        </div>
      </form>
    </Card>
  );
}

export default function UserManagement() {
  const { user: me } = useAuth();
  const [filters, setFilters] = useState({ q: '', role: '', status: '' });
  const [query, setQuery] = useState(filters);
  const [state, setState] = useState({ loading: true, error: '', users: [], total: 0 });
  const [showForm, setShowForm] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [actionError, setActionError] = useState('');

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const params = Object.fromEntries(Object.entries(query).filter(([, v]) => v));
      const d = await listUsers(params);
      setState({ loading: false, error: '', users: d.users, total: d.total });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message }));
    }
  }, [query]);

  useEffect(() => { load(); }, [load]);

  async function toggle(u) {
    setActionError('');
    setBusyId(u.id);
    try {
      await setUserStatus(u.id, u.status === 'suspended' ? 'active' : 'suspended');
      await load();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Users</h1>
        {!showForm && <Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4" aria-hidden="true" />Create user</Button>}
      </div>

      {showForm && <CreateUserForm onCancel={() => setShowForm(false)} onCreated={() => { setShowForm(false); load(); }} />}

      <Card>
        <form className="mb-4 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setQuery(filters); }}>
          <div className="min-w-48 flex-1">
            <label htmlFor="q" className="block text-sm font-medium">Search</label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-300" aria-hidden="true" />
              <input id="q" className="block w-full rounded-lg border border-ink-300 bg-white py-2 pl-9 pr-3" placeholder="Name or email" value={filters.q} onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))} />
            </div>
          </div>
          <div>
            <label htmlFor="f-role" className="block text-sm font-medium">Role</label>
            <select id="f-role" className="mt-1 rounded-lg border border-ink-300 bg-white px-3 py-2" value={filters.role} onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value }))}>
              <option value="">All roles</option>
              {Object.entries(ROLE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="f-status" className="block text-sm font-medium">Status</label>
            <select id="f-status" className="mt-1 rounded-lg border border-ink-300 bg-white px-3 py-2" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
              <option value="">Any status</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
          <Button type="submit" variant="secondary">Apply</Button>
        </form>

        {actionError && <p role="alert" className="mb-3 rounded-lg bg-bad-100 px-3 py-2 text-sm text-bad-600">{actionError}</p>}
        {state.loading && <LoadingState label="Loading users…" />}
        {state.error && <ErrorState message={state.error} onRetry={load} />}
        {!state.loading && !state.error && state.users.length === 0 && (
          <EmptyState title="No users match" description="Change the filters or create a new user." />
        )}
        {!state.loading && !state.error && state.users.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="border-b border-ink-100 text-ink-500">
                <tr><th className="py-2 pr-4 font-medium">Name</th><th className="py-2 pr-4 font-medium">Role</th><th className="py-2 pr-4 font-medium">Department</th><th className="py-2 pr-4 font-medium">Status</th><th className="py-2 font-medium"><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {state.users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4"><p className="font-medium">{u.fullName}</p><p className="text-ink-500">{u.email}</p></td>
                    <td className="py-3 pr-4">{ROLE_LABEL[u.role]}</td>
                    <td className="py-3 pr-4">{u.department || '—'}</td>
                    <td className="py-3 pr-4"><StatusPill tone={tone[u.status]}>{u.status[0].toUpperCase() + u.status.slice(1)}</StatusPill></td>
                    <td className="py-3 text-right">
                      {u.id !== me.id && (
                        <Button variant="secondary" loading={busyId === u.id} onClick={() => toggle(u)}>
                          {u.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-sm text-ink-500">{state.total} user{state.total === 1 ? '' : 's'}</p>
          </div>
        )}
      </Card>
    </div>
  );
}
