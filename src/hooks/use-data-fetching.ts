import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

interface UseFetchOptions {
  cacheKey?: string;
  cacheDuration?: number;
}

interface CacheItem<T> {
  data: T;
  timestamp: number;
}

const cache = new Map<string, CacheItem<any>>();

export function useFetch<T>(url: string, options: UseFetchOptions = {}) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { toast } = useToast();

  const { cacheKey = url, cacheDuration = 5 * 60 * 1000 } = options; // 5 minutes default cache

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Check cache first
        const cached = cache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < cacheDuration) {
          setData(cached.data);
          setIsLoading(false);
          return;
        }

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        // Update cache
        cache.set(cacheKey, {
          data: result,
          timestamp: Date.now(),
        });

        setData(result);
      } catch (error) {
        setError(error as Error);
        toast({
          title: "Error",
          description: (error as Error).message || "Failed to fetch data",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [url, cacheKey, cacheDuration]);

  const clearCache = () => {
    cache.delete(cacheKey);
  };

  return { data, isLoading, error, clearCache };
}

// Debounce utility for search inputs
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Infinite scroll hook
export function useInfiniteScroll<T>(
  loadMore: () => Promise<T[]>,
  hasMore: boolean
) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const { toast } = useToast();

  const handleScroll = async (
    event: React.UIEvent<HTMLDivElement>
  ) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    
    if (!isLoading && hasMore && scrollHeight - scrollTop <= clientHeight * 1.5) {
      try {
        setIsLoading(true);
        await loadMore();
      } catch (error) {
        setError(error as Error);
        toast({
          title: "Error",
          description: "Failed to load more items",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  return {
    isLoading,
    error,
    handleScroll,
  };
}