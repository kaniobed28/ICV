// Storage Utilities - handles local storage operations for job descriptions with comprehensive error handling

import { 
  safeStorageOperations, 
  checkStorageAvailability, 
  CVAdaptationError, 
  ERROR_TYPES,
  logError,
  FALLBACK_MESSAGES
} from './errorHandling';

const STORAGE_KEYS = {
  SAVED_JOB_DESCRIPTIONS: 'cv_app_saved_job_descriptions',
  LAST_USED_JOB_DESCRIPTION: 'cv_app_last_job_description',
  JOB_DESCRIPTION_SETTINGS: 'cv_app_job_description_settings'
};

/**
 * Enhanced storage availability check with fallback behavior
 * @returns {boolean} Whether storage is available and working
 */
export const isStorageAvailable = () => {
  return checkStorageAvailability();
};

/**
 * Safely gets data from localStorage with comprehensive error handling
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if key doesn't exist or error occurs
 * @returns {*} Stored value or default value
 */
const safeGetItem = (key, defaultValue = null) => {
  if (!isStorageAvailable()) {
    logError(new CVAdaptationError(FALLBACK_MESSAGES.STORAGE_UNAVAILABLE, ERROR_TYPES.STORAGE_ERROR), {
      operation: 'safeGetItem',
      key
    });
    return defaultValue;
  }

  try {
    const item = safeStorageOperations.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    logError(error, { operation: 'safeGetItem', key });
    return defaultValue;
  }
};

/**
 * Safely sets data in localStorage with comprehensive error handling
 * @param {string} key - Storage key
 * @param {*} value - Value to store
 * @returns {boolean} Success status
 */
const safeSetItem = (key, value) => {
  if (!isStorageAvailable()) {
    logError(new CVAdaptationError(FALLBACK_MESSAGES.STORAGE_UNAVAILABLE, ERROR_TYPES.STORAGE_ERROR), {
      operation: 'safeSetItem',
      key
    });
    return false;
  }

  try {
    const success = safeStorageOperations.setItem(key, JSON.stringify(value));
    if (!success) {
      throw new CVAdaptationError('Failed to save to storage', ERROR_TYPES.STORAGE_ERROR);
    }
    return true;
  } catch (error) {
    logError(error, { operation: 'safeSetItem', key, valueType: typeof value });
    console.warn(`Failed to set item in localStorage: ${key}`, error);
    return false;
  }
};

/**
 * Safely removes data from localStorage
 * @param {string} key - Storage key
 * @returns {boolean} Success status
 */
const safeRemoveItem = (key) => {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.warn(`Failed to remove item from localStorage: ${key}`, error);
    return false;
  }
};

/**
 * Gets all saved job descriptions
 * @returns {Array} Array of saved job description objects
 */
export const getSavedJobDescriptions = () => {
  const result = safeGetItem(STORAGE_KEYS.SAVED_JOB_DESCRIPTIONS, []);
  // Ensure we always return an array
  return Array.isArray(result) ? result : [];
};

/**
 * Saves a new job description
 * @param {Object} jobDescription - Job description object with id, name, description, etc.
 * @returns {boolean} Success status
 */
export const saveJobDescription = (jobDescription) => {
  if (!jobDescription || !jobDescription.id || !jobDescription.name || !jobDescription.description) {
    throw new Error('Job description must have id, name, and description');
  }

  const savedDescriptions = getSavedJobDescriptions();
  
  // Check if ID already exists
  const existingIndex = savedDescriptions.findIndex(desc => desc.id === jobDescription.id);
  
  if (existingIndex >= 0) {
    // Update existing
    savedDescriptions[existingIndex] = {
      ...jobDescription,
      updatedAt: new Date().toISOString()
    };
  } else {
    // Add new
    savedDescriptions.push({
      ...jobDescription,
      createdAt: new Date().toISOString(),
      lastUsed: null,
      usageCount: 0
    });
  }

  return safeSetItem(STORAGE_KEYS.SAVED_JOB_DESCRIPTIONS, savedDescriptions);
};

/**
 * Deletes a saved job description
 * @param {string} id - Job description ID
 * @returns {boolean} Success status
 */
export const deleteJobDescription = (id) => {
  if (!id) {
    throw new Error('Job description ID is required');
  }

  const savedDescriptions = getSavedJobDescriptions();
  const filteredDescriptions = savedDescriptions.filter(desc => desc.id !== id);
  
  return safeSetItem(STORAGE_KEYS.SAVED_JOB_DESCRIPTIONS, filteredDescriptions);
};

/**
 * Updates usage tracking for a job description
 * @param {string} id - Job description ID
 * @returns {boolean} Success status
 */
export const updateJobDescriptionUsage = (id) => {
  if (!id) return false;

  const savedDescriptions = getSavedJobDescriptions();
  const descriptionIndex = savedDescriptions.findIndex(desc => desc.id === id);
  
  if (descriptionIndex >= 0) {
    savedDescriptions[descriptionIndex] = {
      ...savedDescriptions[descriptionIndex],
      lastUsed: new Date().toISOString(),
      usageCount: (savedDescriptions[descriptionIndex].usageCount || 0) + 1
    };
    
    return safeSetItem(STORAGE_KEYS.SAVED_JOB_DESCRIPTIONS, savedDescriptions);
  }
  
  return false;
};

/**
 * Gets the last used job description
 * @returns {Object|null} Last used job description or null
 */
export const getLastUsedJobDescription = () => {
  return safeGetItem(STORAGE_KEYS.LAST_USED_JOB_DESCRIPTION, null);
};

/**
 * Sets the last used job description
 * @param {Object} jobDescription - Job description object
 * @returns {boolean} Success status
 */
export const setLastUsedJobDescription = (jobDescription) => {
  return safeSetItem(STORAGE_KEYS.LAST_USED_JOB_DESCRIPTION, {
    ...jobDescription,
    lastUsedAt: new Date().toISOString()
  });
};

/**
 * Gets job description settings
 * @returns {Object} Settings object
 */
export const getJobDescriptionSettings = () => {
  return safeGetItem(STORAGE_KEYS.JOB_DESCRIPTION_SETTINGS, {
    autoSave: false,
    maxSavedDescriptions: 20,
    showUsageStats: true,
    defaultAdaptationMode: 'job-specific'
  });
};

/**
 * Updates job description settings
 * @param {Object} settings - Settings object
 * @returns {boolean} Success status
 */
export const updateJobDescriptionSettings = (settings) => {
  const currentSettings = getJobDescriptionSettings();
  const newSettings = { ...currentSettings, ...settings };
  return safeSetItem(STORAGE_KEYS.JOB_DESCRIPTION_SETTINGS, newSettings);
};

/**
 * Clears all job description data from storage
 * @returns {boolean} Success status
 */
export const clearAllJobDescriptionData = () => {
  const keys = Object.values(STORAGE_KEYS);
  let success = true;
  
  keys.forEach(key => {
    if (!safeRemoveItem(key)) {
      success = false;
    }
  });
  
  return success;
};

/**
 * Exports all job description data for backup
 * @returns {Object} All job description data
 */
export const exportJobDescriptionData = () => {
  return {
    savedDescriptions: getSavedJobDescriptions(),
    lastUsed: getLastUsedJobDescription(),
    settings: getJobDescriptionSettings(),
    exportedAt: new Date().toISOString()
  };
};

/**
 * Imports job description data from backup
 * @param {Object} data - Exported data object
 * @returns {boolean} Success status
 */
export const importJobDescriptionData = (data) => {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid import data');
  }

  let success = true;

  if (data.savedDescriptions && Array.isArray(data.savedDescriptions)) {
    if (!safeSetItem(STORAGE_KEYS.SAVED_JOB_DESCRIPTIONS, data.savedDescriptions)) {
      success = false;
    }
  }

  if (data.lastUsed) {
    if (!safeSetItem(STORAGE_KEYS.LAST_USED_JOB_DESCRIPTION, data.lastUsed)) {
      success = false;
    }
  }

  if (data.settings) {
    if (!safeSetItem(STORAGE_KEYS.JOB_DESCRIPTION_SETTINGS, data.settings)) {
      success = false;
    }
  }

  return success;
};

