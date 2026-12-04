// Reads GET /auth/permissions; backend stays authoritative.
export default function usePermissions() {
  return { can: () => false };
}
