export function Seal({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#14213d" />
      <circle cx="16" cy="16" r="8" fill="none" stroke="#f2a900" strokeWidth="2.5" />
      <path d="M12.5 16.2l2.4 2.4 4.8-5" fill="none" stroke="#f2a900" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Logo({ light = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Seal />
      <span className={`font-display text-lg font-bold ${light ? 'text-white' : 'text-ink-900'}`}>Smart Student Hub</span>
    </span>
  );
}
