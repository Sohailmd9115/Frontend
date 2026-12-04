export default function Logo({ inverted = false }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-base font-bold text-white"
      >
        H
      </span>
      <span className={`text-xl font-bold ${inverted ? 'text-white' : 'text-ink'}`}>HireIQ</span>
    </span>
  );
}