export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(
  /\/+$/,
  ""
);

/**
 * Prefixes local /public asset URLs with NEXT_PUBLIC_BASE_PATH (e.g. "/NewYearGreetings"
 * on GitHub Pages) while leaving external URLs and already-prefixed paths untouched.
 */
export function assetPath(path: string): string {
  if (!path) return path;
  if (/^(?:https?:)?\/\//.test(path) || path.startsWith("data:")) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (BASE_PATH && normalized.startsWith(`${BASE_PATH}/`)) return normalized;
  return `${BASE_PATH}${normalized}`;
}
