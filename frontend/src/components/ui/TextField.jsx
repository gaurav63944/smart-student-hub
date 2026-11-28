export default function TextField({ label, error, id, hint, as = 'input', children, ...rest }) {
  const Tag = as;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <Tag
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`mt-1 block w-full rounded-lg border bg-white px-3 py-2 ${error ? 'border-bad-600' : 'border-ink-300'}`}
        {...rest}
      >
        {children}
      </Tag>
      {error ? <p id={`${id}-error`} className="mt-1 text-sm text-bad-600">{error}</p>
        : hint ? <p id={`${id}-hint`} className="mt-1 text-sm text-ink-500">{hint}</p> : null}
    </div>
  );
}
