// Unit tests for error handling utilities

import {
  ERROR_TYPES,
  ERROR_MESSAGES,
  CVAdaptationError,
  determineErrorType,
  getUserFriendlyMessage,
  logError,
  withErrorHandling,
  withTimeout,
  validateInput,
  checkStorageAvailability,
  safeStorageOperations,
  createDebouncedFunction
} from './errorHandling';

// Mock console methods
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

beforeEach(() => {
  console.error = jest.fn();
  console.warn = jest.fn();
});

afterEach(() => {
  console.error = originalConsoleError;
  console.warn = originalConsoleWarn;
});

describe('CVAdaptationError', () => {
  it('creates error with correct properties', () => {
    const originalError = new Error('Original error');
    const error = new CVAdaptationError('Test message', ERROR_TYPES.NETWORK_ERROR, originalError);
    
    expect(error.message).toBe('Test message');
    expect(error.type).toBe(ERROR_TYPES.NETWORK_ERROR);
    expect(error.originalError).toBe(originalError);
    expect(error.name).toBe('CVAdaptationError');
    expect(error.timestamp).toBeDefined();
  });

  it('uses default error type when not provided', () => {
    const error = new CVAdaptationError('Test message');
    expect(error.type).toBe(ERROR_TYPES.UNKNOWN_ERROR);
  });
});

describe('determineErrorType', () => {
  it('identifies network errors', () => {
    const networkError = new Error('Network request failed');
    expect(determineErrorType(networkError)).toBe(ERROR_TYPES.NETWORK_ERROR);
    
    const fetchError = new Error('fetch failed');
    expect(determineErrorType(fetchError)).toBe(ERROR_TYPES.NETWORK_ERROR);
  });

  it('identifies timeout errors', () => {
    const timeoutError = new Error('Request timeout');
    expect(determineErrorType(timeoutError)).toBe(ERROR_TYPES.TIMEOUT_ERROR);
    
    const abortedError = new Error('Request aborted');
    expect(determineErrorType(abortedError)).toBe(ERROR_TYPES.TIMEOUT_ERROR);
  });

  it('identifies storage errors', () => {
    const storageError = new Error('localStorage quota exceeded');
    expect(determineErrorType(storageError)).toBe(ERROR_TYPES.STORAGE_ERROR);
  });

  it('identifies validation errors', () => {
    const validationError = new Error('Invalid input provided');
    expect(determineErrorType(validationError)).toBe(ERROR_TYPES.VALIDATION_ERROR);
  });

  it('identifies parsing errors', () => {
    const parseError = new Error('Failed to parse JSON');
    expect(determineErrorType(parseError)).toBe(ERROR_TYPES.PARSING_ERROR);
  });

  it('identifies AI service errors', () => {
    const aiError = new Error('AI service unavailable');
    expect(determineErrorType(aiError)).toBe(ERROR_TYPES.AI_SERVICE_ERROR);
  });

  it('returns unknown error for unrecognized errors', () => {
    const unknownError = new Error('Something weird happened');
    expect(determineErrorType(unknownError)).toBe(ERROR_TYPES.UNKNOWN_ERROR);
  });

  it('handles null/undefined errors', () => {
    expect(determineErrorType(null)).toBe(ERROR_TYPES.UNKNOWN_ERROR);
    expect(determineErrorType(undefined)).toBe(ERROR_TYPES.UNKNOWN_ERROR);
  });
});

describe('getUserFriendlyMessage', () => {
  it('returns correct message for CVAdaptationError', () => {
    const error = new CVAdaptationError('Test', ERROR_TYPES.NETWORK_ERROR);
    expect(getUserFriendlyMessage(error)).toBe(ERROR_MESSAGES[ERROR_TYPES.NETWORK_ERROR]);
  });

  it('determines message for regular errors', () => {
    const error = new Error('Network connection failed');
    expect(getUserFriendlyMessage(error)).toBe(ERROR_MESSAGES[ERROR_TYPES.NETWORK_ERROR]);
  });

  it('returns default message for unknown errors', () => {
    const error = new Error('Unknown issue');
    expect(getUserFriendlyMessage(error)).toBe(ERROR_MESSAGES[ERROR_TYPES.UNKNOWN_ERROR]);
  });
});

describe('logError', () => {
  it('logs error with context information', () => {
    const error = new Error('Test error');
    const context = { component: 'TestComponent', action: 'testAction' };
    
    const result = logError(error, context);
    
    expect(console.error).toHaveBeenCalledWith('CV Adaptation Error:', expect.objectContaining({
      message: 'Test error',
      context,
      timestamp: expect.any(String)
    }));
    
    expect(result).toMatchObject({
      message: 'Test error',
      context,
      timestamp: expect.any(String)
    });
  });

  it('handles CVAdaptationError correctly', () => {
    const originalError = new Error('Original');
    const error = new CVAdaptationError('Wrapped error', ERROR_TYPES.NETWORK_ERROR, originalError);
    
    const result = logError(error);
    
    expect(result.type).toBe(ERROR_TYPES.NETWORK_ERROR);
    expect(result.originalError).toBe(originalError);
  });
});

describe('withErrorHandling', () => {
  it('executes function successfully', async () => {
    const mockFn = jest.fn().mockResolvedValue('success');
    const wrappedFn = withErrorHandling(mockFn);
    
    const result = await wrappedFn('arg1', 'arg2');
    
    expect(result).toBe('success');
    expect(mockFn).toHaveBeenCalledWith('arg1', 'arg2');
  });

  it('retries on failure', async () => {
    const mockFn = jest.fn()
      .mockRejectedValueOnce(new Error('First failure'))
      .mockRejectedValueOnce(new Error('Second failure'))
      .mockResolvedValue('success');
    
    const wrappedFn = withErrorHandling(mockFn, { maxRetries: 2, retryDelay: 10 });
    
    const result = await wrappedFn();
    
    expect(result).toBe('success');
    expect(mockFn).toHaveBeenCalledTimes(3);
  });

  it('uses fallback function when primary fails', async () => {
    const mockFn = jest.fn().mockRejectedValue(new Error('Primary failed'));
    const fallbackFn = jest.fn().mockResolvedValue('fallback success');
    
    const wrappedFn = withErrorHandling(mockFn, { 
      maxRetries: 1, 
      retryDelay: 10,
      fallbackFn 
    });
    
    const result = await wrappedFn();
    
    expect(result).toBe('fallback success');
    expect(fallbackFn).toHaveBeenCalled();
  });

  it('throws user-friendly error when all attempts fail', async () => {
    const mockFn = jest.fn().mockRejectedValue(new Error('Network failed'));
    const wrappedFn = withErrorHandling(mockFn, { maxRetries: 1, retryDelay: 10 });
    
    await expect(wrappedFn()).rejects.toThrow(CVAdaptationError);
    await expect(wrappedFn()).rejects.toThrow(ERROR_MESSAGES[ERROR_TYPES.NETWORK_ERROR]);
  });

  it('does not retry validation errors', async () => {
    const mockFn = jest.fn().mockRejectedValue(new Error('Invalid input'));
    const wrappedFn = withErrorHandling(mockFn, { maxRetries: 2 });
    
    await expect(wrappedFn()).rejects.toThrow();
    expect(mockFn).toHaveBeenCalledTimes(1); // No retries
  });
});

describe('withTimeout', () => {
  it('resolves when promise completes within timeout', async () => {
    const promise = Promise.resolve('success');
    const result = await withTimeout(promise, 1000);
    expect(result).toBe('success');
  });

  it('rejects when promise takes too long', async () => {
    const promise = new Promise(resolve => setTimeout(() => resolve('late'), 100));
    
    await expect(withTimeout(promise, 50)).rejects.toThrow(CVAdaptationError);
    await expect(withTimeout(promise, 50)).rejects.toThrow('Operation timed out');
  });
});

describe('validateInput', () => {
  it('passes validation for valid input', () => {
    const data = { name: 'John Doe', email: 'john@example.com' };
    const rules = {
      name: { required: true, minLength: 2 },
      email: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ }
    };
    
    expect(() => validateInput(data, rules)).not.toThrow();
  });

  it('throws validation error for missing required field', () => {
    const data = { name: '' };
    const rules = { name: { required: true } };
    
    expect(() => validateInput(data, rules)).toThrow(CVAdaptationError);
    expect(() => validateInput(data, rules)).toThrow('name is required');
  });

  it('throws validation error for field too short', () => {
    const data = { name: 'A' };
    const rules = { name: { minLength: 2 } };
    
    expect(() => validateInput(data, rules)).toThrow('name must be at least 2 characters');
  });

  it('throws validation error for field too long', () => {
    const data = { name: 'A'.repeat(101) };
    const rules = { name: { maxLength: 100 } };
    
    expect(() => validateInput(data, rules)).toThrow('name must be no more than 100 characters');
  });

  it('throws validation error for invalid pattern', () => {
    const data = { email: 'invalid-email' };
    const rules = { email: { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ } };
    
    expect(() => validateInput(data, rules)).toThrow('email format is invalid');
  });

  it('combines multiple validation errors', () => {
    const data = { name: '', email: 'invalid' };
    const rules = {
      name: { required: true },
      email: { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ }
    };
    
    expect(() => validateInput(data, rules)).toThrow('name is required, email format is invalid');
  });
});

describe('checkStorageAvailability', () => {
  it('returns true when localStorage is available', () => {
    // Mock localStorage
    const mockStorage = {
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn()
    };
    Object.defineProperty(window, 'localStorage', { value: mockStorage });
    
    expect(checkStorageAvailability()).toBe(true);
    expect(mockStorage.setItem).toHaveBeenCalled();
    expect(mockStorage.getItem).toHaveBeenCalled();
    expect(mockStorage.removeItem).toHaveBeenCalled();
  });

  it('returns false when localStorage throws error', () => {
    const mockStorage = {
      setItem: jest.fn(() => { throw new Error('Storage disabled'); }),
      getItem: jest.fn(),
      removeItem: jest.fn()
    };
    Object.defineProperty(window, 'localStorage', { value: mockStorage });
    
    expect(checkStorageAvailability()).toBe(false);
  });
});

describe('safeStorageOperations', () => {
  beforeEach(() => {
    // Reset localStorage mock
    const mockStorage = {
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn()
    };
    Object.defineProperty(window, 'localStorage', { value: mockStorage });
  });

  it('safely gets item from storage', () => {
    localStorage.getItem.mockReturnValue('test value');
    
    const result = safeStorageOperations.getItem('test-key');
    
    expect(result).toBe('test value');
    expect(localStorage.getItem).toHaveBeenCalledWith('test-key');
  });

  it('returns null when getItem throws error', () => {
    localStorage.getItem.mockImplementation(() => { throw new Error('Storage error'); });
    
    const result = safeStorageOperations.getItem('test-key');
    
    expect(result).toBeNull();
    expect(console.error).toHaveBeenCalled();
  });

  it('safely sets item in storage', () => {
    const result = safeStorageOperations.setItem('test-key', 'test value');
    
    expect(result).toBe(true);
    expect(localStorage.setItem).toHaveBeenCalledWith('test-key', 'test value');
  });

  it('returns false when setItem throws error', () => {
    localStorage.setItem.mockImplementation(() => { throw new Error('Storage full'); });
    
    const result = safeStorageOperations.setItem('test-key', 'test value');
    
    expect(result).toBe(false);
    expect(console.error).toHaveBeenCalled();
  });

  it('safely removes item from storage', () => {
    const result = safeStorageOperations.removeItem('test-key');
    
    expect(result).toBe(true);
    expect(localStorage.removeItem).toHaveBeenCalledWith('test-key');
  });

  it('returns false when removeItem throws error', () => {
    localStorage.removeItem.mockImplementation(() => { throw new Error('Storage error'); });
    
    const result = safeStorageOperations.removeItem('test-key');
    
    expect(result).toBe(false);
    expect(console.error).toHaveBeenCalled();
  });
});

describe('createDebouncedFunction', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('debounces function calls', async () => {
    const mockFn = jest.fn().mockResolvedValue('result');
    const debouncedFn = createDebouncedFunction(mockFn, 100);
    
    // Call multiple times quickly
    const promise1 = debouncedFn('arg1');
    const promise2 = debouncedFn('arg2');
    const promise3 = debouncedFn('arg3');
    
    // Fast-forward time
    jest.advanceTimersByTime(100);
    
    const results = await Promise.all([promise1, promise2, promise3]);
    
    // Only the last call should execute
    expect(mockFn).toHaveBeenCalledTimes(1);
    expect(mockFn).toHaveBeenCalledWith('arg3');
    expect(results).toEqual(['result', 'result', 'result']);
  });

  it('handles errors in debounced function', async () => {
    const mockFn = jest.fn().mockRejectedValue(new Error('Test error'));
    const debouncedFn = createDebouncedFunction(mockFn, 100);
    
    const promise = debouncedFn('arg');
    jest.advanceTimersByTime(100);
    
    await expect(promise).rejects.toThrow('Test error');
  });
});