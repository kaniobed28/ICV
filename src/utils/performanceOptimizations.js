// Performance optimization utilities for job description CV adaptation

import React, { useCallback, useMemo, useRef, useEffect, useState } from 'react';

/**
 * Cache for storing analysis results and API responses
 */
class PerformanceCache {
  constructor(maxSize = 50, ttl = 5 * 60 * 1000) { // 5 minutes TTL
    this.cache = new Map();
    this.maxSize = maxSize;
    this.ttl = ttl;
  }

  generateKey(input) {
    // Create a hash-like key from input
    if (typeof input === 'string') {
      return input.length + '_' + input.substring(0, 100);
    }
    return JSON.stringify(input).substring(0, 100);
  }

  set(key, value) {
    const cacheKey = this.generateKey(key);
    
    // Remove oldest entries if cache is full
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    this.cache.set(cacheKey, {
      value,
      timestamp: Date.now()
    });
  }

  get(key) {
    const cacheKey = this.generateKey(key);
    const cached = this.cache.get(cacheKey);
    
    if (!cached) return null;
    
    // Check if cache entry has expired
    if (Date.now() - cached.timestamp > this.ttl) {
      this.cache.delete(cacheKey);
      return null;
    }
    
    return cached.value;
  }

  clear() {
    this.cache.clear();
  }

  size() {
    return this.cache.size;
  }
}

// Global caches for different types of operations
export const analysisCache = new PerformanceCache(30, 10 * 60 * 1000); // 10 minutes for analysis
export const cvParsingCache = new PerformanceCache(20, 5 * 60 * 1000); // 5 minutes for CV parsing
export const jobAdaptationCache = new PerformanceCache(15, 3 * 60 * 1000); // 3 minutes for adaptations

/**
 * Debounced function hook with cleanup
 */
export const useDebounce = (callback, delay = 500) => {
  const timeoutRef = useRef(null);
  
  const debouncedCallback = useCallback((...args) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  }, [callback, delay]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback;
};

/**
 * Request deduplication utility
 */
class RequestDeduplicator {
  constructor() {
    this.pendingRequests = new Map();
  }

  async deduplicate(key, requestFn) {
    const requestKey = typeof key === 'string' ? key : JSON.stringify(key);
    
    // If request is already pending, return the existing promise
    if (this.pendingRequests.has(requestKey)) {
      return this.pendingRequests.get(requestKey);
    }

    // Create new request promise
    const requestPromise = requestFn()
      .finally(() => {
        // Clean up after request completes
        this.pendingRequests.delete(requestKey);
      });

    this.pendingRequests.set(requestKey, requestPromise);
    return requestPromise;
  }

  clear() {
    this.pendingRequests.clear();
  }
}

export const requestDeduplicator = new RequestDeduplicator();

/**
 * Cached API call wrapper with deduplication
 */
export const createCachedApiCall = (apiFunction, cache, cacheKeyFn) => {
  return async (...args) => {
    const cacheKey = cacheKeyFn ? cacheKeyFn(...args) : args[0];
    
    // Check cache first
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Use request deduplication
    const result = await requestDeduplicator.deduplicate(cacheKey, () => apiFunction(...args));
    
    // Cache the result
    cache.set(cacheKey, result);
    
    return result;
  };
};

/**
 * Memoized component wrapper
 */
export const createMemoizedComponent = (Component, propsAreEqual) => {
  return React.memo(Component, propsAreEqual);
};

/**
 * Custom hook for memoizing expensive calculations
 */
export const useExpensiveCalculation = (calculateFn, dependencies) => {
  return useMemo(calculateFn, dependencies);
};

/**
 * Custom hook for stable callback references
 */
export const useStableCallback = (callback, dependencies) => {
  return useCallback(callback, dependencies);
};

/**
 * Intersection Observer hook for lazy loading
 */
export const useIntersectionObserver = (options = {}) => {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const targetRef = useRef(null);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
      },
      {
        threshold: 0.1,
        ...options
      }
    );

    observer.observe(target);

    return () => {
      observer.unobserve(target);
    };
  }, [options]);

  return [targetRef, isIntersecting];
};

/**
 * Virtual scrolling utility for large lists
 */
export const useVirtualScrolling = (items, itemHeight, containerHeight) => {
  const [scrollTop, setScrollTop] = useState(0);
  
  const visibleItems = useMemo(() => {
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
      startIndex + Math.ceil(containerHeight / itemHeight) + 1,
      items.length
    );
    
    return {
      startIndex,
      endIndex,
      visibleItems: items.slice(startIndex, endIndex),
      totalHeight: items.length * itemHeight,
      offsetY: startIndex * itemHeight
    };
  }, [items, itemHeight, containerHeight, scrollTop]);

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  return {
    ...visibleItems,
    handleScroll
  };
};

/**
 * Performance monitoring utilities
 */
export const performanceMonitor = {
  startTiming: (label) => {
    performance.mark(`${label}-start`);
  },

  endTiming: (label) => {
    performance.mark(`${label}-end`);
    performance.measure(label, `${label}-start`, `${label}-end`);
    
    const measure = performance.getEntriesByName(label)[0];
    console.log(`Performance: ${label} took ${measure.duration.toFixed(2)}ms`);
    
    // Clean up marks
    performance.clearMarks(`${label}-start`);
    performance.clearMarks(`${label}-end`);
    performance.clearMeasures(label);
    
    return measure.duration;
  },

  measureAsync: async (label, asyncFn) => {
    performanceMonitor.startTiming(label);
    try {
      const result = await asyncFn();
      return result;
    } finally {
      performanceMonitor.endTiming(label);
    }
  }
};

/**
 * Component render optimization utilities
 */
export const optimizationUtils = {
  // Shallow comparison for React.memo
  shallowEqual: (prevProps, nextProps) => {
    const keys1 = Object.keys(prevProps);
    const keys2 = Object.keys(nextProps);

    if (keys1.length !== keys2.length) {
      return false;
    }

    for (let key of keys1) {
      if (prevProps[key] !== nextProps[key]) {
        return false;
      }
    }

    return true;
  },

  // Deep comparison for complex objects
  deepEqual: (obj1, obj2) => {
    if (obj1 === obj2) return true;
    
    if (obj1 == null || obj2 == null) return false;
    
    if (typeof obj1 !== typeof obj2) return false;
    
    if (typeof obj1 !== 'object') return obj1 === obj2;
    
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    
    if (keys1.length !== keys2.length) return false;
    
    for (let key of keys1) {
      if (!keys2.includes(key)) return false;
      if (!optimizationUtils.deepEqual(obj1[key], obj2[key])) return false;
    }
    
    return true;
  },

  // Throttle function for high-frequency events
  throttle: (func, limit) => {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
};

/**
 * Bundle size optimization utilities
 */
export const bundleOptimizations = {
  // Lazy load components
  lazyLoad: (importFn) => {
    return React.lazy(importFn);
  },

  // Code splitting utility
  createAsyncComponent: (importFn, fallback = null) => {
    const LazyComponent = React.lazy(importFn);
    
    return (props) => (
      <React.Suspense fallback={fallback}>
        <LazyComponent {...props} />
      </React.Suspense>
    );
  }
};

export default {
  analysisCache,
  cvParsingCache,
  jobAdaptationCache,
  useDebounce,
  requestDeduplicator,
  createCachedApiCall,
  createMemoizedComponent,
  useExpensiveCalculation,
  useStableCallback,
  useIntersectionObserver,
  useVirtualScrolling,
  performanceMonitor,
  optimizationUtils,
  bundleOptimizations
};