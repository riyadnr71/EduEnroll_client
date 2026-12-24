const appOrigin = "https://eduenroll.invalid";

/** Return a same-origin internal path, or null for unsafe destinations. */
export function safeInternalPath(value) {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//")
  )
    return null;
  if (value.includes("\\") || /[\u0000-\u001f]/.test(value)) return null;

  try {
    const destination = new URL(value, appOrigin);
    if (destination.origin !== appOrigin) return null;
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return null;
  }
}
