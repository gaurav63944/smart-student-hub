import Button from '../../components/ui/Button';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <p className="font-display text-6xl font-bold text-ink-300">404</p>
      <h1 className="mt-3 text-2xl font-bold">This page doesn’t exist</h1>
      <p className="mt-2 text-ink-700">The link may be broken or the page may have moved.</p>
      <Button to="/" className="mt-6">Back to home</Button>
    </div>
  );
}
