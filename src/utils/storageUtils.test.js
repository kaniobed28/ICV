// Unit tests for storageUtils

import {
  getSavedJobDescriptions,
  saveJobDescription,
  deleteJobDescription,
  updateJobDescriptionUsage,
  getLastUsedJobDescription,
  setLastUsedJobDescription,
  getJobDescriptionSettings,
  updateJobDescriptionSettings,
  clearAllJobDescriptionData,
  exportJobDescriptionData,
  importJobDescriptionData,
  isStorageAvailable
} from './storageUtils';

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: jest.fn((key) => store[key] || null),
    setItem: jest.fn((key, value) => {
      store[key] = value.toString();
    }),
    removeItem: jest.fn((key) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    })
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('storageUtils', () => {
  beforeEach(() => {
    localStorageMock.clear();
    jest.clearAllMocks();
  });

  describe('getSavedJobDescriptions', () => {
    it('should return empty array when no descriptions are saved', () => {
      const result = getSavedJobDescriptions();
      expect(result).toEqual([]);
    });

    it('should return saved descriptions when they exist', () => {
      const mockDescriptions = [
        { id: '1', name: 'Test Job', description: 'Test description' }
      ];
      localStorageMock.setItem('cv_app_saved_job_descriptions', JSON.stringify(mockDescriptions));

      const result = getSavedJobDescriptions();
      expect(result).toEqual(mockDescriptions);
    });

    it('should handle corrupted localStorage data gracefully', () => {
      localStorageMock.setItem('cv_app_saved_job_descriptions', 'invalid json');
      
      const result = getSavedJobDescriptions();
      expect(result).toEqual([]);
    });
  });

  describe('saveJobDescription', () => {
    it('should save a new job description', () => {
      const jobDescription = {
        id: '1',
        name: 'Software Engineer',
        description: 'Looking for a React developer'
      };

      const result = saveJobDescription(jobDescription);
      expect(result).toBe(true);

      const saved = getSavedJobDescriptions();
      expect(saved).toHaveLength(1);
      expect(saved[0]).toMatchObject(jobDescription);
      expect(saved[0].createdAt).toBeDefined();
      expect(saved[0].usageCount).toBe(0);
    });

    it('should update existing job description', () => {
      const originalJob = {
        id: '1',
        name: 'Original Job',
        description: 'Original description',
        createdAt: '2023-01-01T00:00:00.000Z',
        usageCount: 5
      };

      // Save original
      localStorageMock.setItem('cv_app_saved_job_descriptions', JSON.stringify([originalJob]));

      // Update
      const updatedJob = {
        id: '1',
        name: 'Updated Job',
        description: 'Updated description'
      };

      const result = saveJobDescription(updatedJob);
      expect(result).toBe(true);

      const saved = getSavedJobDescriptions();
      expect(saved).toHaveLength(1);
      expect(saved[0].name).toBe('Updated Job');
      expect(saved[0].updatedAt).toBeDefined();
      expect(saved[0].createdAt).toBe(originalJob.createdAt); // Should preserve original createdAt
    });

    it('should throw error for invalid job description', () => {
      expect(() => saveJobDescription({})).toThrow('Job description must have id, name, and description');
      expect(() => saveJobDescription({ id: '1' })).toThrow('Job description must have id, name, and description');
      expect(() => saveJobDescription({ id: '1', name: 'Test' })).toThrow('Job description must have id, name, and description');
    });
  });

  describe('deleteJobDescription', () => {
    it('should delete a job description by id', () => {
      const jobDescriptions = [
        { id: '1', name: 'Job 1', description: 'Description 1' },
        { id: '2', name: 'Job 2', description: 'Description 2' }
      ];
      localStorageMock.setItem('cv_app_saved_job_descriptions', JSON.stringify(jobDescriptions));

      const result = deleteJobDescription('1');
      expect(result).toBe(true);

      const remaining = getSavedJobDescriptions();
      expect(remaining).toHaveLength(1);
      expect(remaining[0].id).toBe('2');
    });

    it('should throw error for missing id', () => {
      expect(() => deleteJobDescription()).toThrow('Job description ID is required');
      expect(() => deleteJobDescription('')).toThrow('Job description ID is required');
    });
  });

  describe('updateJobDescriptionUsage', () => {
    it('should update usage count and last used date', () => {
      const jobDescription = {
        id: '1',
        name: 'Test Job',
        description: 'Test description',
        usageCount: 2
      };
      localStorageMock.setItem('cv_app_saved_job_descriptions', JSON.stringify([jobDescription]));

      const result = updateJobDescriptionUsage('1');
      expect(result).toBe(true);

      const updated = getSavedJobDescriptions();
      expect(updated[0].usageCount).toBe(3);
      expect(updated[0].lastUsed).toBeDefined();
    });

    it('should return false for non-existent id', () => {
      const result = updateJobDescriptionUsage('non-existent');
      expect(result).toBe(false);
    });
  });

  describe('getLastUsedJobDescription', () => {
    it('should return null when no last used job description exists', () => {
      const result = getLastUsedJobDescription();
      expect(result).toBeNull();
    });

    it('should return last used job description when it exists', () => {
      const lastUsed = { id: '1', name: 'Last Job', description: 'Last description' };
      localStorageMock.setItem('cv_app_last_job_description', JSON.stringify(lastUsed));

      const result = getLastUsedJobDescription();
      expect(result).toEqual(lastUsed);
    });
  });

  describe('setLastUsedJobDescription', () => {
    it('should set last used job description with timestamp', () => {
      const jobDescription = { id: '1', name: 'Test Job', description: 'Test description' };
      
      const result = setLastUsedJobDescription(jobDescription);
      expect(result).toBe(true);

      const lastUsed = getLastUsedJobDescription();
      expect(lastUsed).toMatchObject(jobDescription);
      expect(lastUsed.lastUsedAt).toBeDefined();
    });
  });

  describe('getJobDescriptionSettings', () => {
    it('should return default settings when none exist', () => {
      const result = getJobDescriptionSettings();
      
      expect(result).toEqual({
        autoSave: false,
        maxSavedDescriptions: 20,
        showUsageStats: true,
        defaultAdaptationMode: 'job-specific'
      });
    });

    it('should return saved settings when they exist', () => {
      const customSettings = { autoSave: true, maxSavedDescriptions: 10 };
      localStorageMock.setItem('cv_app_job_description_settings', JSON.stringify(customSettings));

      const result = getJobDescriptionSettings();
      expect(result.autoSave).toBe(true);
      expect(result.maxSavedDescriptions).toBe(10);
    });
  });

  describe('updateJobDescriptionSettings', () => {
    it('should update settings while preserving existing ones', () => {
      const initialSettings = { autoSave: false, maxSavedDescriptions: 20 };
      localStorageMock.setItem('cv_app_job_description_settings', JSON.stringify(initialSettings));

      const result = updateJobDescriptionSettings({ autoSave: true });
      expect(result).toBe(true);

      const updated = getJobDescriptionSettings();
      expect(updated.autoSave).toBe(true);
      expect(updated.maxSavedDescriptions).toBe(20); // Should preserve existing
    });
  });

  describe('clearAllJobDescriptionData', () => {
    it('should clear all job description related data', () => {
      // Set up some data
      localStorageMock.setItem('cv_app_saved_job_descriptions', JSON.stringify([{ id: '1' }]));
      localStorageMock.setItem('cv_app_last_job_description', JSON.stringify({ id: '2' }));
      localStorageMock.setItem('cv_app_job_description_settings', JSON.stringify({ autoSave: true }));

      const result = clearAllJobDescriptionData();
      expect(result).toBe(true);

      // Verify all data is cleared
      expect(getSavedJobDescriptions()).toEqual([]);
      expect(getLastUsedJobDescription()).toBeNull();
      expect(getJobDescriptionSettings()).toEqual({
        autoSave: false,
        maxSavedDescriptions: 20,
        showUsageStats: true,
        defaultAdaptationMode: 'job-specific'
      });
    });
  });

  describe('exportJobDescriptionData', () => {
    it('should export all job description data', () => {
      const savedDescriptions = [{ id: '1', name: 'Test' }];
      const lastUsed = { id: '2', name: 'Last' };
      const settings = { autoSave: true };

      localStorageMock.setItem('cv_app_saved_job_descriptions', JSON.stringify(savedDescriptions));
      localStorageMock.setItem('cv_app_last_job_description', JSON.stringify(lastUsed));
      localStorageMock.setItem('cv_app_job_description_settings', JSON.stringify(settings));

      const exported = exportJobDescriptionData();

      expect(exported.savedDescriptions).toEqual(savedDescriptions);
      expect(exported.lastUsed).toEqual(lastUsed);
      expect(exported.settings).toMatchObject(settings);
      expect(exported.exportedAt).toBeDefined();
    });
  });

  describe('importJobDescriptionData', () => {
    it('should import job description data', () => {
      const importData = {
        savedDescriptions: [{ id: '1', name: 'Imported' }],
        lastUsed: { id: '2', name: 'Last Imported' },
        settings: { autoSave: true }
      };

      const result = importJobDescriptionData(importData);
      expect(result).toBe(true);

      expect(getSavedJobDescriptions()).toEqual(importData.savedDescriptions);
      expect(getLastUsedJobDescription()).toEqual(importData.lastUsed);
      expect(getJobDescriptionSettings()).toMatchObject(importData.settings);
    });

    it('should throw error for invalid import data', () => {
      expect(() => importJobDescriptionData(null)).toThrow('Invalid import data');
      expect(() => importJobDescriptionData('invalid')).toThrow('Invalid import data');
    });
  });

  describe('isStorageAvailable', () => {
    it('should return true when localStorage is available', () => {
      const result = isStorageAvailable();
      expect(result).toBe(true);
    });

    it('should return false when localStorage throws error', () => {
      const originalSetItem = localStorageMock.setItem;
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Storage not available');
      });

      const result = isStorageAvailable();
      expect(result).toBe(false);

      // Restore original implementation
      localStorageMock.setItem = originalSetItem;
    });
  });
});