import { useAuth } from '@/features/auth/authContext';
import { DEMO_DASHBOARDS } from '@/mocks/demoDashboards';

export default function DashboardPage() {
  const { user, company } = useAuth();
  const data = DEMO_DASHBOARDS[user.role];
  const firstName = user.full_name.split(' ')[0];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-[28px] font-bold text-ink">{data.title}</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Welcome back, {firstName}.{' '}
        {company ? `Showing data for ${company.name}.` : 'Showing platform-wide data.'}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.stats.map(({ label, value }) => (
          <div key={label} className="rounded-card border border-line bg-surface p-5">
            <p className="text-sm text-ink-soft">{label}</p>
            <p className="mt-1 text-[28px] font-bold text-ink">{value}</p>
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-card border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">Recent activity</h2>
        <ul className="mt-3 divide-y divide-line">
          {data.activity.map(({ text, time }) => (
            <li key={text} className="flex items-center justify-between gap-4 py-3">
              <span className="text-sm text-ink">{text}</span>
              <span className="shrink-0 text-xs text-ink-soft">{time}</span>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-4 text-xs text-ink-soft">Sample data for development.</p>
    </main>
  );
}