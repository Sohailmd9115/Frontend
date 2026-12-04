import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/ui/Button';

function ErrorPage({ code, title, message }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-base font-semibold text-primary">{code}</p>
      <h1 className="text-[28px] font-bold text-ink">{title}</h1>
      <p className="max-w-md text-sm text-ink-soft">{message}</p>
      <Link to="/" className={buttonClasses('primary', 'mt-2')}>
        Back to home
      </Link>
    </main>
  );
}

export const ForbiddenPage = () => (
  <ErrorPage
    code="403"
    title="You don’t have access to this page"
    message="Your account doesn’t have permission to view it. Contact your administrator if you think this is a mistake."
  />
);

export const NotFoundPage = () => (
  <ErrorPage
    code="404"
    title="Page not found"
    message="The page you’re looking for doesn’t exist or has moved."
  />
);