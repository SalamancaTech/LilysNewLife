/**
 * Resolves a public/ asset path against Vite's configured BASE_URL so assets
 * load reliably both at domain root (/) and on GitHub Pages subpaths (/RepoName/).
 */
export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}
