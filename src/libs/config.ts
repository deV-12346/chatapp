// Backend base URL (no trailing slash).
// Override with NEXT_PUBLIC_API_URL; otherwise production builds use the
// Render backend and local development uses localhost.
const DEFAULT_API_URL =
  process.env.NODE_ENV === "production"
    ? "https://chatapp-bff.onrender.com"
    : "http://localhost:5000"

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL
).replace(/\/+$/, "")
