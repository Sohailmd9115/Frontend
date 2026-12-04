import { Loader2 } from 'lucide-react';

export default function FullPageLoader({ label = 'Loading' }) {
  return (
    <div role="status" className="flex min-h-screen items-center justify-center bg-canvas">
      <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}