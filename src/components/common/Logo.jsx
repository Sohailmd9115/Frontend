export default function Logo({ inverted = false, className = "" }) {
  return (
    <img
      src="/hireiq-logo.svg"
      alt="HireIQ"
      className={`h-10 w-auto object-contain ${className}`}
      draggable="false"
    />
  );
}