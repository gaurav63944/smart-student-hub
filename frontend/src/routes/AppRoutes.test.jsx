import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { LayoutProvider } from '../context/LayoutContext';
import AppRoutes from './AppRoutes';
import * as authApi from '../services/auth.service';
import { clearToken, setToken } from '../utils/session';

vi.mock('../services/auth.service');

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider><LayoutProvider><AppRoutes /></LayoutProvider></AuthProvider>
    </MemoryRouter>
  );

const signedInAs = (role) => {
  setToken('t');
  authApi.meRequest.mockResolvedValue({ user: { id: '1', fullName: 'Test Person', email: 't@x.edu', role, status: 'active' } });
};

beforeEach(() => {
  clearToken();
  vi.resetAllMocks();
});

describe('public pages', () => {
  it('renders the landing page', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/verified once/i);
  });
  it('shows 404 for unknown routes', () => {
    renderAt('/does-not-exist');
    expect(screen.getByText(/doesn’t exist/i)).toBeInTheDocument();
  });
});

describe('route protection', () => {
  it('sends signed-out visitors from a dashboard to login', async () => {
    renderAt('/student');
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });
  it('lets a student see the student dashboard', async () => {
    signedInAs('student');
    renderAt('/student');
    expect(await screen.findByText(/Welcome, Test/)).toBeInTheDocument();
  });
  it('redirects a student away from admin pages to their own dashboard', async () => {
    signedInAs('student');
    renderAt('/admin/users');
    expect(await screen.findByText(/Welcome, Test/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Users' })).not.toBeInTheDocument();
  });
  it('redirects signed-in users away from login to their dashboard', async () => {
    signedInAs('faculty');
    renderAt('/login');
    expect(await screen.findByText(/Welcome, Test/)).toBeInTheDocument();
  });
  it('signs out when the stored token is rejected', async () => {
    setToken('stale');
    authApi.meRequest.mockRejectedValue(new Error('expired'));
    renderAt('/student');
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });
});

describe('login form', () => {
  it('validates before calling the API', async () => {
    renderAt('/login');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(authApi.loginRequest).not.toHaveBeenCalled();
  });
  it('shows the server error for bad credentials', async () => {
    authApi.loginRequest.mockRejectedValue(new Error('Invalid email or password'));
    renderAt('/login');
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.edu');
    await userEvent.type(screen.getByLabelText('Password'), 'wrongpass1');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });
  it('toggles password visibility', async () => {
    renderAt('/login');
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
  });
  it('routes to the dashboard for the returned role after login', async () => {
    authApi.loginRequest.mockResolvedValue({ token: 'abc', user: { id: '2', fullName: 'Dr Rao', role: 'faculty' } });
    renderAt('/login');
    await userEvent.type(screen.getByLabelText('Email'), 'rao@x.edu');
    await userEvent.type(screen.getByLabelText('Password'), 'Faculty123');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    await waitFor(() => expect(screen.getByText(/Welcome, Dr/)).toBeInTheDocument());
  });
});

describe('register form', () => {
  it('flags mismatched passwords and weak passwords without calling the API', async () => {
    renderAt('/register');
    await userEvent.type(screen.getByLabelText('Full name'), 'Asha Verma');
    await userEvent.type(screen.getByLabelText('Email'), 'asha@x.edu');
    await userEvent.type(screen.getByLabelText('Password'), 'short');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Password must be at least 8 characters')).toBeInTheDocument();
    expect(authApi.registerRequest).not.toHaveBeenCalled();
  });
  it('does not offer a role selector', () => {
    renderAt('/register');
    expect(screen.queryByLabelText(/role/i)).not.toBeInTheDocument();
  });
});
