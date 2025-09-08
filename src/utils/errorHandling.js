// Comprehensive error handling utilities for job description CV adaptation

import React from 'react';

/**
 * Error types for different failure scenarios
 */
export const ERROR_TYPES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  AI_SERVICE_ERROR: 'AI_SERVICE_ERROR',
  STORAGE_ERROR: 'STORAGE_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  PARSING_ERROR: 'PARSING_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  QUOTA_EXCEEDED: 'QUOTA_EXCEEDED',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
};

/**
 * User-friendly error messages for different error types
 */
export const ERROR_MESSAGES = {
  [ERROR_TYPES.NETWORK_ERROR]: 'Network connection failed. Please check your internet connection and try again.',
  [ERROR_TYPES.AI_SERVICE_ERROR]: 'AI service is temporarily unavailable. Please try again in a few moments.',
  [ERROR_TYPES.STORAGE_ERROR]: 'Unable to save data locally. Your browser storage may be full or disabled.',
  [ERROR_TYPES.VALIDATION_ERROR]: 'The provided data is invalid. Please check your input and try again.',
  [ERROR_TYPES.PARSING_ERROR]: 'Unable to process the CV content. Please check the format and try again.',
  [ERROR_TYPES.TIMEOUT_ERROR]: 'The request took too long to complete. Please try again.',
  [ERROR_TYPES.QUOTA_EXCEEDED]: 'You have reached the usage limit. Please try again later.',
  [ERROR_TYPES.UNKNOWN_ERROR]: 'An unexpected error occurred. Please try again.'
};

/**
 * Fallback messages for when job description processing fails
 */
export const FALLBACK_MESSAGES = {
  JOB_ADAPTATION_FAILED: 'Job adaptation failed. Falling back to standard CV processing.',
  JOB_GENERATION_FAILED: 'CV generation from job description failed. Please try manual input.',
  ANALYSIS_FAILED: 'Job description analysis failed. Some features may be limited.',
  STORAGE_UNAVAILABLE: 'Local storage is unavailable. Job descriptions cannot be saved.'
};

/**
 * Custom error class for application-specific errors
 */
export class CVAdaptationError extends Error {
  constructor(message, type = ERROR_TYPES.UNKNOWN_ERROR, originalError = null) {
    super(message);
    this.name = 'CVAdaptationError';
    this.type = type;
    this.originalError = originalError;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * Determines error type based on error object or message
 */
export const determineErrorType = (error) => {
  if (!error) return ERROR_TYPES.UNKNOWN_ERROR;

  const errorMessage = error.message || error.toString().toLowerCase();

  if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
    return ERROR_TYPES.NETWORK_ERROR;
  }

  if (errorMessage.includes('timeout') || errorMessage.includes('aborted')) {
    return ERROR_TYPES.TIMEOUT_ERROR;
  }

  if (errorMessage.includes('storage') || errorMessage.includes('quota')) {
    return ERROR_TYPES.STORAGE_ERROR;
  }

  if (errorMessage.includes('validation') || errorMessage.includes('invalid')) {
    return ERROR_TYPES.VALIDATION_ERROR;
  }

  if (errorMessage.includes('parse') || errorMessage.includes('format')) {
    return ERROR_TYPES.PARSING_ERROR;
  }

  if (errorMessage.includes('quota') || errorMessage.includes('limit')) {
    return ERROR_TYPES.QUOTA_EXCEEDED;
  }

  if (errorMessage.includes('ai') || errorMessage.includes('service')) {
    return ERROR_TYPES.AI_SERVICE_ERROR;
  }

  return ERROR_TYPES.UNKNOWN_ERROR;
};

/**
 * Gets user-friendly error message for display
 */
export const getUserFriendlyMessage = (error) => {
  const errorType = error instanceof CVAdaptationError ? error.type : determineErrorType(error);
  return ERROR_MESSAGES[errorType] || ERROR_MESSAGES[ERROR_TYPES.UNKNOWN_ERROR];
};

/**
 * Logs error with context information
 */
export const logError = (error, context = {}) => {
  const errorInfo = {
    message: error.message || 'Unknown error',
    type: error instanceof CVAdaptationError ? error.type : determineErrorType(error),
    timestamp: new Date().toISOString(),
    context,
    stack: error.stack,
    originalError: error instanceof CVAdaptationError ? error.originalError : null
  };

  console.error('CV Adaptation Error:', errorInfo);

  // In a production environment, you might want to send this to an error tracking service
  // Example: sendToErrorTrackingService(errorInfo);

  return errorInfo;
};

/**
 * Wraps async functions with error handling and retry logic
 */
export const withErrorHandling = (asyncFn, options = {}) => {
  const {
    maxRetries = 2,
    retryDelay = 1000,
    fallbackFn = null,
    context = {}
  } = options;

  return async (...args) => {
    let lastError;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await asyncFn(...args);
      } catch (error) {
        lastError = error;

        // Log the error with attempt information
        logError(error, { ...context, attempt: attempt + 1, maxRetries: maxRetries + 1 });

        // Don't retry on certain error types
        const errorType = determineErrorType(error);
        if (errorType === ERROR_TYPES.VALIDATION_ERROR ||
          errorType === ERROR_TYPES.QUOTA_EXCEEDED) {
          break;
        }

        // Wait before retrying (except on last attempt)
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, retryDelay * (attempt + 1)));
        }
      }
    }

    // If all retries failed, try fallback function
    if (fallbackFn) {
      try {
        console.warn('Primary function failed, attempting fallback...');
        return await fallbackFn(...args);
      } catch (fallbackError) {
        logError(fallbackError, { ...context, isFallback: true });
        // Throw the original error, not the fallback error
      }
    }

    // Throw a user-friendly error
    throw new CVAdaptationError(
      getUserFriendlyMessage(lastError),
      determineErrorType(lastError),
      lastError
    );
  };
};/**

 * Creates a timeout wrapper for promises
 */
export const withTimeout = (promise, timeoutMs = 30000) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => {
        reject(new CVAdaptationError(
          `Operation timed out after ${timeoutMs}ms`,
          ERROR_TYPES.TIMEOUT_ERROR
        ));
      }, timeoutMs);
    })
  ]);
};

/**
 * Validates input data and throws validation errors
 */
export const validateInput = (data, rules) => {
  const errors = [];

  for (const [field, rule] of Object.entries(rules)) {
    const value = data[field];

    if (rule.required && (!value || (typeof value === 'string' && !value.trim()))) {
      errors.push(`${field} is required`);
      continue;
    }

    if (value && rule.minLength && value.length < rule.minLength) {
      errors.push(`${field} must be at least ${rule.minLength} characters`);
    }

    if (value && rule.maxLength && value.length > rule.maxLength) {
      errors.push(`${field} must be no more than ${rule.maxLength} characters`);
    }

    if (value && rule.pattern && !rule.pattern.test(value)) {
      errors.push(`${field} format is invalid`);
    }
  }

  if (errors.length > 0) {
    throw new CVAdaptationError(
      `Validation failed: ${errors.join(', ')}`,
      ERROR_TYPES.VALIDATION_ERROR
    );
  }
};

/**
 * Checks if storage is available and working
 */
export const checkStorageAvailability = () => {
  try {
    const testKey = '__storage_test__';
    const testValue = 'test';

    localStorage.setItem(testKey, testValue);
    const retrieved = localStorage.getItem(testKey);
    localStorage.removeItem(testKey);

    return retrieved === testValue;
  } catch (error) {
    return false;
  }
};

/**
 * Safe storage operations with error handling
 */
export const safeStorageOperations = {
  getItem: (key) => {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      logError(error, { operation: 'getItem', key });
      return null;
    }
  },

  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      logError(error, { operation: 'setItem', key });
      return false;
    }
  },

  removeItem: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      logError(error, { operation: 'removeItem', key });
      return false;
    }
  }
};

/**
 * Creates a debounced version of a function with error handling
 */
export const createDebouncedFunction = (fn, delay = 500) => {
  let timeoutId;

  return (...args) => {
    clearTimeout(timeoutId);

    return new Promise((resolve, reject) => {
      timeoutId = setTimeout(async () => {
        try {
          const result = await fn(...args);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      }, delay);
    });
  };
};

/**
 * Error boundary helper for React components
 */
export const createErrorBoundary = (fallbackComponent) => {
  return class ErrorBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
      return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
      logError(error, { errorInfo, component: 'ErrorBoundary' });
    }

    render() {
      if (this.state.hasError) {
        return fallbackComponent ?
          React.createElement(fallbackComponent, { error: this.state.error }) :
          React.createElement('div', {
            style: { padding: '20px', textAlign: 'center', color: '#e53e3e' }
          }, 'Something went wrong. Please refresh the page.');
      }

      return this.props.children;
    }
  };
};

/**
 * Error severity levels
 */
export const ERROR_SEVERITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL'
};

/**
 * Creates an error with additional metadata
 */
export const createError = (message, type = ERROR_TYPES.UNKNOWN_ERROR, severity = ERROR_SEVERITY.MEDIUM) => {
  const error = new CVAdaptationError(message, type);
  error.severity = severity;
  return error;
};

/**
 * Error reporter for tracking and analytics
 */
export const errorReporter = {
  report: (error, context = {}) => {
    const errorInfo = logError(error, context);

    // In production, send to error tracking service
    // Example: sendToAnalytics(errorInfo);

    return errorInfo;
  },

  reportCritical: (error, context = {}) => {
    const errorInfo = logError(error, { ...context, severity: ERROR_SEVERITY.CRITICAL });

    // Send critical errors immediately
    // Example: sendCriticalAlert(errorInfo);

    return errorInfo;
  }
};

/**
 * Handles storage-specific errors with appropriate fallbacks
 */
export const handleStorageError = (error, operation = 'unknown') => {
  const storageError = new CVAdaptationError(
    `Storage operation failed: ${operation}`,
    ERROR_TYPES.STORAGE_ERROR,
    error
  );

  logError(storageError, { operation, originalError: error.message });

  // Return a safe fallback
  return null;
};

/**
 * Handles validation errors with user-friendly messages
 */
export const handleValidationError = (error, field = 'input') => {
  const validationError = new CVAdaptationError(
    `Validation failed for ${field}: ${error.message || 'Invalid data'}`,
    ERROR_TYPES.VALIDATION_ERROR,
    error
  );

  logError(validationError, { field, originalError: error.message });

  throw validationError;
};

/**
 * Wraps functions with graceful degradation on failure
 */
export const withGracefulDegradation = (fn, fallbackValue = null, options = {}) => {
  const {
    logFailures = true,
    context = {},
    maxRetries = 1
  } = options;

  return async (...args) => {
    let lastError;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await fn(...args);
      } catch (error) {
        lastError = error;

        if (logFailures) {
          logError(error, {
            ...context,
            attempt: attempt + 1,
            maxRetries,
            gracefulDegradation: true
          });
        }

        // Wait before retry
        if (attempt < maxRetries - 1) {
          await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
        }
      }
    }

    // All attempts failed, return fallback
    if (logFailures) {
      console.warn('Function failed after all retries, using fallback value:', fallbackValue);
    }

    return fallbackValue;
  };
}; export
  default {
    ERROR_TYPES,
    ERROR_MESSAGES,
    FALLBACK_MESSAGES,
    ERROR_SEVERITY,
    CVAdaptationError,
    determineErrorType,
    getUserFriendlyMessage,
    logError,
    withErrorHandling,
    withTimeout,
    validateInput,
    checkStorageAvailability,
    safeStorageOperations,
    createDebouncedFunction,
    createErrorBoundary,
    createError,
    errorReporter,
    handleStorageError,
    handleValidationError,
    withGracefulDegradation
  };