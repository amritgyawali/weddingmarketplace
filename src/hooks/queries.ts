import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { api, type VenueQuery } from '@/services/api';
import type { IdeaCategory } from '@/types';

/** React Query cache keys for every catalogue read, so queries and invalidations share one shape. */
export const queryKeys = {
  venues: (q: VenueQuery) => ['venues', q] as const,
  venue: (id: string) => ['venue', id] as const,
  similarVenues: (id: string) => ['venue', id, 'similar'] as const,
  collections: (city: string) => ['collections', city] as const,
  vendors: (p: object) => ['vendors', p] as const,
  vendor: (id: string) => ['vendor', id] as const,
  featuredVendors: (city: string, categoryId: string) => ['vendors', 'featured', city, categoryId] as const,
  ideas: (p: object) => ['ideas', p] as const,
  idea: (id: string) => ['idea', id] as const,
  stories: ['stories'] as const,
  story: (id: string) => ['story', id] as const,
  realWeddings: ['realWeddings'] as const,
  realWedding: (id: string) => ['realWedding', id] as const,
  search: (q: string, city: string) => ['search', q, city] as const,
  shortlist: (kind: string, ids: string[]) => ['shortlist', kind, ids] as const,
};

/** Venue search results for a filter set; keeps the previous page while a new filter loads. */
export const useVenues = (q: VenueQuery) =>
  useQuery({ queryKey: queryKeys.venues(q), queryFn: () => api.getVenues(q), placeholderData: keepPreviousData });

/** One venue by id; waits until an id is given. */
export const useVenue = (id: string) =>
  useQuery({ queryKey: queryKeys.venue(id), queryFn: () => api.getVenue(id), enabled: !!id });

/** Venues similar to the given one; waits until that venue has loaded. */
export const useSimilarVenues = (id: string) => {
  const venue = useVenue(id);
  return useQuery({
    queryKey: queryKeys.similarVenues(id),
    queryFn: () => api.getSimilarVenues(venue.data!),
    enabled: !!venue.data,
  });
};

/** The curated venue collections for a city. */
export const useCollections = (city: string) =>
  useQuery({ queryKey: queryKeys.collections(city), queryFn: () => api.getCollections(city) });

/** Vendor listings for a category/city filter; keeps the previous results while loading. */
export const useVendors = (p: Parameters<typeof api.getVendors>[0]) =>
  useQuery({ queryKey: queryKeys.vendors(p), queryFn: () => api.getVendors(p), placeholderData: keepPreviousData });

/** One vendor by id; waits until an id is given. */
export const useVendor = (id: string) =>
  useQuery({ queryKey: queryKeys.vendor(id), queryFn: () => api.getVendor(id), enabled: !!id });

/** Featured vendors of a category in a city; waits until both are set. */
export const useFeaturedVendors = (city: string, categoryId: string) =>
  useQuery({
    queryKey: queryKeys.featuredVendors(city, categoryId),
    queryFn: () => api.getFeaturedVendors(city, categoryId),
    enabled: !!city && !!categoryId,
  });

/** Inspiration ideas filtered by search text and category. */
export const useIdeas = (p: { query?: string; category?: IdeaCategory | null }) =>
  useQuery({ queryKey: queryKeys.ideas(p), queryFn: () => api.getIdeas(p), placeholderData: keepPreviousData });

/** One inspiration idea by id. */
export const useIdea = (id: string) =>
  useQuery({ queryKey: queryKeys.idea(id), queryFn: () => api.getIdea(id), enabled: !!id });

/** The editorial stories list. */
export const useStories = () => useQuery({ queryKey: queryKeys.stories, queryFn: api.getStories });

/** One editorial story by id. */
export const useStory = (id: string) =>
  useQuery({ queryKey: queryKeys.story(id), queryFn: () => api.getStory(id), enabled: !!id });

/** The real weddings gallery. */
export const useRealWeddings = () => useQuery({ queryKey: queryKeys.realWeddings, queryFn: api.getRealWeddings });

/** One real wedding by id. */
export const useRealWedding = (id: string) =>
  useQuery({ queryKey: queryKeys.realWedding(id), queryFn: () => api.getRealWedding(id), enabled: !!id });

/** Marketplace search across venues, vendors and ideas; runs once the text has two or more characters. */
export const useSearch = (q: string, city: string) =>
  useQuery({
    queryKey: queryKeys.search(q, city),
    queryFn: () => api.search(q, city),
    enabled: q.trim().length > 1,
    placeholderData: keepPreviousData,
  });

/** The venues behind a list of shortlisted ids. */
export const useShortlistedVenues = (ids: string[]) =>
  useQuery({
    queryKey: queryKeys.shortlist('venues', ids),
    queryFn: () => api.getVenuesByIds(ids),
    placeholderData: keepPreviousData,
  });

/** The vendors behind a list of shortlisted ids. */
export const useShortlistedVendors = (ids: string[]) =>
  useQuery({
    queryKey: queryKeys.shortlist('vendors', ids),
    queryFn: () => api.getVendorsByIds(ids),
    placeholderData: keepPreviousData,
  });
