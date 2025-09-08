// Performance optimization tests

import {
  PerformanceCache,
  analysisCache,
  cvParsingCache,
  jobAdaptationCache,
  requestDeduplicator,
  createCachedApiCall,
  performanceMonitor,
  optimizationUtils
} from './performanceOptimizations';

// Mock performance API
global.performance = {
  mark: jest.fn(),
  measure: jest.fn(),
  getEntriesByName: jest.fn(() => [{ duration: 100 }]),
  clearMarks: jest.fn(),
  clearMeasures: jest.fn()
};

describe('PerformanceCache', () => {
  let cache;

  beforeEach(() => {
    cache = new PerformanceCache(3, 1000); // Small cache for testing
  });

  it('stores and retrieves values', () => {
    cache.set('key1', 'value1');
    expect(cache.get('key1')).toBe('value1');
  });

  it('returns null for non-existent keys', () => {
    expect(cache.get('nonexistent')).toBeNull();
  });

  it('respects max size limit', () => {
    cache.set('key1', 'value1');
    cache.set('key2', 'value2');
    cache.set('key3', 'value3');
    cache.set('key4', 'value4'); // Should evict key1

    expect(cache.get('key1')).toBeNull();
    expect(cache.get('key2')).toBe('value2');
    expect(cache.get('key3')).toBe('value3');
    expect(cache.get('key4')).toBe('value4');
  });

  it('expires entries after TTL', (done) => {
    const shortCache = new PerformanceCache(10, 50); // 50ms TTL
    shortCache.set('key1', 'value1');
    
    expect(shortCache.get('key1')).toBe('value1');
    
    setTimeout(() => {
      expect(shortCache.get('key1')).toBeNull();
      done();
    }, 60);
  });

  it('generates consistent keys for same input', () => {
    const key1 = cache.generateKey('test input');
    const key2 = cache.generateKey('test input');
    expect(key1).toBe(key2);
  });

  it('clears all entries', () => {
    cache.set('key1', 'value1');
    cache.set('key2', 'value2');
    
    cache.clear();
    
    expect(cache.get('key1')).toBeNull();
    expect(cache.get('key2')).toBeNull();
    expect(cache.size()).toBe(0);
  });
});

describe('RequestDeduplicator', () => {
  let deduplicator;

  beforeEach(() => {
    deduplicator = new RequestDeduplicator();
  });

  it('deduplicates identical requests', async () => {
    const mockFn = jest.fn().mockResolvedValue('result');
    
    const promise1 = deduplicator.deduplicate('key1', mockFn);
    const promise2 = deduplicator.deduplicate('key1', mockFn);
    
    const [result1, result2] = await Promise.all([promise1, promise2]);
    
    expect(result1).toBe('result');
    expect(result2).toBe('result');
    expect(mockFn).toHaveBeenCalledTimes(1);
  });

  it('allows different keys to execute separately', async () => {
    const mockFn1 = jest.fn().mockResolvedValue('result1');
    const mockFn2 = jest.fn().mockResolvedValue('result2');
    
    const promise1 = deduplicator.deduplicate('key1', mockFn1);
    const promise2 = deduplicator.deduplicate('key2', mockFn2);
    
    const [result1, result2] = await Promise.all([promise1, promise2]);
    
    expect(result1).toBe('result1');
    expect(result2).toBe('result2');
    expect(mockFn1).toHaveBeenCalledTimes(1);
    expect(mockFn2).toHaveBeenCalledTimes(1);
  });

  it('cleans up after request completion', async () => {
    const mockFn = jest.fn().mockResolvedValue('result');
    
    await deduplicator.deduplicate('key1', mockFn);
    
    // Second call with same key should execute again
    await deduplicator.deduplicate('key1', mockFn);
    
    expect(mockFn).toHaveBeenCalledTimes(2);
  });
});

describe('createCachedApiCall', () => {
  let mockCache;
  let mockApiFunction;

  beforeEach(() => {
    mockCache = {
      get: jest.fn(),
      set: jest.fn()
    };
    mockApiFunction = jest.fn().mockResolvedValue('api result');
  });

  it('returns cached result when available', async () => {
    mockCache.get.mockReturnValue('cached result');
    
    const cachedFn = createCachedApiCall(mockApiFunction, mockCache, (arg) => arg);
    const result = await cachedFn('test');
    
    expect(result).toBe('cached result');
    expect(mockApiFunction).not.toHaveBeenCalled();
    expect(mockCache.get).toHaveBeenCalledWith('test');
  });

  it('calls API and caches result when not cached', async () => {
    mockCache.get.mockReturnValue(null);
    
    const cachedFn = createCachedApiCall(mockApiFunction, mockCache, (arg) => arg);
    const result = await cachedFn('test');
    
    expect(result).toBe('api result');
    expect(mockApiFunction).toHaveBeenCalledWith('test');
    expect(mockCache.set).toHaveBeenCalledWith('test', 'api result');
  });

  it('uses custom cache key function', async () => {
    mockCache.get.mockReturnValue(null);
    const keyFn = jest.fn().mockReturnValue('custom-key');
    
    const cachedFn = createCachedApiCall(mockApiFunction, mockCache, keyFn);
    await cachedFn('test', 'arg2');
    
    expect(keyFn).toHaveBeenCalledWith('test', 'arg2');
    expect(mockCache.get).toHaveBeenCalledWith('custom-key');
    expect(mockCache.set).toHaveBeenCalledWith('custom-key', 'api result');
  });
});

describe('performanceMonitor', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('measures synchronous timing', () => {
    performanceMonitor.startTiming('test');
    performanceMonitor.endTiming('test');
    
    expect(performance.mark).toHaveBeenCalledWith('test-start');
    expect(performance.mark).toHaveBeenCalledWith('test-end');
    expect(performance.measure).toHaveBeenCalledWith('test', 'test-start', 'test-end');
  });

  it('measures async function timing', async () => {
    const asyncFn = jest.fn().mockResolvedValue('result');
    
    const result = await performanceMonitor.measureAsync('async-test', asyncFn);
    
    expect(result).toBe('result');
    expect(performance.mark).toHaveBeenCalledWith('async-test-start');
    expect(performance.mark).toHaveBeenCalledWith('async-test-end');
  });

  it('measures timing even when async function throws', async () => {
    const asyncFn = jest.fn().mockRejectedValue(new Error('test error'));
    
    await expect(performanceMonitor.measureAsync('error-test', asyncFn)).rejects.toThrow('test error');
    
    expect(performance.mark).toHaveBeenCalledWith('error-test-start');
    expect(performance.mark).toHaveBeenCalledWith('error-test-end');
  });
});

describe('optimizationUtils', () => {
  describe('shallowEqual', () => {
    it('returns true for identical objects', () => {
      const obj1 = { a: 1, b: 2 };
      const obj2 = { a: 1, b: 2 };
      
      expect(optimizationUtils.shallowEqual(obj1, obj2)).toBe(true);
    });

    it('returns false for different objects', () => {
      const obj1 = { a: 1, b: 2 };
      const obj2 = { a: 1, b: 3 };
      
      expect(optimizationUtils.shallowEqual(obj1, obj2)).toBe(false);
    });

    it('returns false for objects with different keys', () => {
      const obj1 = { a: 1, b: 2 };
      const obj2 = { a: 1, c: 2 };
      
      expect(optimizationUtils.shallowEqual(obj1, obj2)).toBe(false);
    });

    it('returns false for nested object changes', () => {
      const obj1 = { a: { nested: 1 } };
      const obj2 = { a: { nested: 1 } };
      
      expect(optimizationUtils.shallowEqual(obj1, obj2)).toBe(false);
    });
  });

  describe('deepEqual', () => {
    it('returns true for deeply equal objects', () => {
      const obj1 = { a: { nested: { deep: 1 } }, b: [1, 2, 3] };
      const obj2 = { a: { nested: { deep: 1 } }, b: [1, 2, 3] };
      
      expect(optimizationUtils.deepEqual(obj1, obj2)).toBe(true);
    });

    it('returns false for deeply different objects', () => {
      const obj1 = { a: { nested: { deep: 1 } } };
      const obj2 = { a: { nested: { deep: 2 } } };
      
      expect(optimizationUtils.deepEqual(obj1, obj2)).toBe(false);
    });

    it('handles primitive values', () => {
      expect(optimizationUtils.deepEqual(1, 1)).toBe(true);
      expect(optimizationUtils.deepEqual('test', 'test')).toBe(true);
      expect(optimizationUtils.deepEqual(1, 2)).toBe(false);
    });

    it('handles null and undefined', () => {
      expect(optimizationUtils.deepEqual(null, null)).toBe(true);
      expect(optimizationUtils.deepEqual(undefined, undefined)).toBe(true);
      expect(optimizationUtils.deepEqual(null, undefined)).toBe(false);
    });
  });

  describe('throttle', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('throttles function calls', () => {
      const mockFn = jest.fn();
      const throttledFn = optimizationUtils.throttle(mockFn, 100);
      
      throttledFn();
      throttledFn();
      throttledFn();
      
      expect(mockFn).toHaveBeenCalledTimes(1);
      
      jest.advanceTimersByTime(100);
      
      throttledFn();
      expect(mockFn).toHaveBeenCalledTimes(2);
    });

    it('passes arguments correctly', () => {
      const mockFn = jest.fn();
      const throttledFn = optimizationUtils.throttle(mockFn, 100);
      
      throttledFn('arg1', 'arg2');
      
      expect(mockFn).toHaveBeenCalledWith('arg1', 'arg2');
    });
  });
});

describe('Global Caches', () => {
  beforeEach(() => {
    analysisCache.clear();
    cvParsingCache.clear();
    jobAdaptationCache.clear();
  });

  it('initializes global caches', () => {
    expect(analysisCache).toBeDefined();
    expect(cvParsingCache).toBeDefined();
    expect(jobAdaptationCache).toBeDefined();
  });

  it('caches work independently', () => {
    analysisCache.set('key1', 'analysis1');
    cvParsingCache.set('key1', 'cv1');
    jobAdaptationCache.set('key1', 'job1');
    
    expect(analysisCache.get('key1')).toBe('analysis1');
    expect(cvParsingCache.get('key1')).toBe('cv1');
    expect(jobAdaptationCache.get('key1')).toBe('job1');
  });
});

describe('Performance Benchmarks', () => {
  it('cache lookup should be faster than function execution', () => {
    const cache = new PerformanceCache();
    const expensiveFunction = () => {
      // Simulate expensive operation
      let result = 0;
      for (let i = 0; i < 1000; i++) {
        result += Math.random();
      }
      return result;
    };

    // First call - no cache
    const start1 = performance.now();
    const result1 = expensiveFunction();
    cache.set('test', result1);
    const end1 = performance.now();
    const uncachedTime = end1 - start1;

    // Second call - from cache
    const start2 = performance.now();
    const result2 = cache.get('test');
    const end2 = performance.now();
    const cachedTime = end2 - start2;

    expect(result2).toBe(result1);
    expect(cachedTime).toBeLessThan(uncachedTime);
  });

  it('request deduplication prevents duplicate work', async () => {
    const mockFn = jest.fn().mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve('result'), 10))
    );

    const deduplicator = new RequestDeduplicator();
    
    // Start multiple identical requests
    const promises = [
      deduplicator.deduplicate('key1', mockFn),
      deduplicator.deduplicate('key1', mockFn),
      deduplicator.deduplicate('key1', mockFn)
    ];

    const results = await Promise.all(promises);
    
    // All should return same result
    expect(results).toEqual(['result', 'result', 'result']);
    
    // But function should only be called once
    expect(mockFn).toHaveBeenCalledTimes(1);
  });
});