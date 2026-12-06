// Backend base URL (no trailing slash). Set NEXT_PUBLIC_API_URL in Vercel.
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/+$/, "")
