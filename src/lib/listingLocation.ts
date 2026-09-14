/** Accept Google Maps share links without resolving or changing the selected pin. */
export function normalizeGoogleMapsUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const link = value.trim();
  if (!link || /\s/.test(link)) return null;
  try {
    const url = new URL(link);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    const host = url.hostname.toLowerCase();
    const path = url.pathname;
    const hasDestination = path.replace(/\/+$/, '') !== '';
    if (host === 'maps.app.goo.gl' && hasDestination) return link;
    if (host === 'goo.gl' && /^\/maps\/.+/.test(path)) return link;

    // Google country domains used by Maps, including google.lk and google.co.uk.
    const googleDomain = /^(?:(?:www|maps)\.)?google\.(?:com|[a-z]{2}|com\.[a-z]{2}|co\.[a-z]{2})$/;
    if (!googleDomain.test(host)) return null;
    const mapsHost = host.startsWith('maps.');
    const mapsPath = /^\/maps(?:\/|$)/.test(path);
    if (!mapsHost && !mapsPath) return null;
    const destinationPath = mapsPath ? path.replace(/^\/maps\/?/, '') : path.replace(/^\//, '');
    const destinationQuery = ['q', 'query', 'destination', 'll', 'cid', 'query_place_id']
      .some((key) => Boolean(url.searchParams.get(key)?.trim()));
    return (destinationPath && !/^(?:search|place|dir)\/?$/.test(destinationPath)) || destinationQuery
      ? link : null;
  } catch {
    return null;
  }
}

export function googleMapsUrlError(value: string): string | undefined {
  if (!value.trim()) return 'Google Maps pin link is required.';
  if (!normalizeGoogleMapsUrl(value)) return 'Paste a valid HTTPS Google Maps link to your exact location.';
  return undefined;
}
