export default function Logo({ inverted = false, className = "" }) {
  return (
    <img
      src={inverted ? "/hireiq-logo-inverted.svg" : "/hireiq-logo.svg"}
      alt="HireIQ"
      className={`h-10 w-auto object-contain ${className}`}
      draggable="false"
    />
  );
}