import { api } from './mobileApi';
import type { SponsoredAd } from './types';

/** Standard listings per page across all listing views */
export const ITEMS_PER_PAGE = 20;

/** Default ad placement positions within a 20-listing page (after listing #5 and #15) */
export const DEFAULT_AD_POSITIONS = [5, 15] as const;

// Module-level random offset  evaluated once per app session / module load
let _adOffset = Math.floor(Math.random() * 997);

/**
 * Returns the current session ad offset.
 */
export function getPageLoadAdOffset(): number {
  return _adOffset;
}

/**
 * Reshuffles the ad offset (e.g. during pull-to-refresh or navigation).
 */
export function regenerateAdOffset(): number {
  _adOffset = Math.floor(Math.random() * 997);
  return _adOffset;
}

export const PAGE_LOAD_AD_OFFSET = _adOffset;

let _adsCache: SponsoredAd[] | null = null;

/**
 * Fetches active sponsored ads with caching.
 */
export async function fetchAds(forceRefresh = false): Promise<SponsoredAd[]> {
  if (_adsCache !== null && !forceRefresh) return _adsCache;
  try {
    const activeAds = await api.ads.getAll();
    _adsCache = activeAds;
    return _adsCache;
  } catch {
    return [];
  }
}

/**
 * Clears the in-memory ads cache.
 */
export function clearAdsCache(): void {
  _adsCache = null;
}

export type FeedItem<T> =
  | { kind: 'listing'; value: T }
  | { kind: 'ad'; value: SponsoredAd };

export interface InterleaveOptions {
  itemsPerPage?: number;
  adPositions?: number[];
  offset?: number;
  pageIndex?: number;
}

/**
 * Interleaves sponsored ads into a list of items based on pagination chunks
 * and the randomized session ad offset.
 *
 * Supports both:
 * 1. Infinite scroll feeds (accumulated listings array)
 * 2. Single-page slices (with `pageIndex`)
 */
export function interleaveAds<T>(
  items: T[],
  ads: SponsoredAd[],
  options?: InterleaveOptions | number
): FeedItem<T>[] {
  if (!items.length) return [];
  if (!ads.length) {
    return items.map((value) => ({ kind: 'listing', value }));
  }

  const opts: InterleaveOptions = typeof options === 'number'
    ? { pageIndex: options }
    : (options || {});

  const itemsPerPage = opts.itemsPerPage ?? ITEMS_PER_PAGE;
  const adPositions = (opts.adPositions && opts.adPositions.length > 0)
    ? opts.adPositions
    : [...DEFAULT_AD_POSITIONS];
  const offset = opts.offset ?? _adOffset;

  // Single-page mode (matching website's pageIndex signature)
  if (typeof opts.pageIndex === 'number') {
    const pageFeed: FeedItem<T>[] = items.map((value) => ({ kind: 'listing', value }));
    const sortedPositions = [...adPositions].sort((a, b) => a - b);
    let inserted = 0;

    sortedPositions.forEach((pos, slotIdx) => {
      if (items.length >= pos) {
        const adIndex = (opts.pageIndex! * adPositions.length + slotIdx + offset) % ads.length;
        const ad = ads[adIndex];
        const insertAt = pos + inserted;
        pageFeed.splice(insertAt, 0, {
          kind: 'ad',
          value: {
            ...ad,
            id: `${ad.id}-p${opts.pageIndex}-s${slotIdx}`,
          },
        });
        inserted++;
      }
    });

    return pageFeed;
  }

  // Infinite scroll / multi-page mode
  const result: FeedItem<T>[] = [];
  const totalPages = Math.ceil(items.length / itemsPerPage);
  let adSlotCounter = 0;

  for (let page = 0; page < totalPages; page++) {
    const pageItems = items.slice(page * itemsPerPage, (page + 1) * itemsPerPage);
    const pageFeed: FeedItem<T>[] = pageItems.map((value) => ({ kind: 'listing', value }));
    const sortedPositions = [...adPositions].sort((a, b) => a - b);
    let inserted = 0;

    sortedPositions.forEach((pos) => {
      if (pageItems.length >= pos) {
        const adIndex = (adSlotCounter + offset) % ads.length;
        const ad = ads[adIndex];
        adSlotCounter++;
        const insertAt = pos + inserted;
        pageFeed.splice(insertAt, 0, {
          kind: 'ad',
          value: {
            ...ad,
            id: `${ad.id}-p${page}-pos${pos}`,
          },
        });
        inserted++;
      }
    });

    result.push(...pageFeed);
  }

  return result;
}
