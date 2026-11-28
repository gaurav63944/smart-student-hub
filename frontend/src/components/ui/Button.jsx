import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-ink-900 text-white hover:bg-ink-800 disabled:bg-ink-300',
  seal: 'bg-seal-500 text-ink-950 hover:bg-seal-600 hover:text-white disabled:bg-ink-100 disabled:text-ink-500',
  secondary: 'bg-white text-ink-900 border border-ink-300 hover:bg-ink-50 disabled:text-ink-300',
  ghost: 'text-ink-700 hover:bg-ink-100 disabled:text-ink-300',
};

export default function Button({ as, to, variant = 'primary', loading = false, disabled, className = '', children, ...rest }) {
  const base = `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${variants[variant]} ${className}`;
  if (to) return <Link to={to} className={base} {...rest}>{children}</Link>;
  const Tag = as || 'button';
  return (
    <Tag className={base} disabled={disabled || loading} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </Tag>
  );
}
