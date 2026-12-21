export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '/newportfolio';

export function assetPath(path: string): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;
}
