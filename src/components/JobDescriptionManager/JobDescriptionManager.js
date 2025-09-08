import React, { useState, useEffect, useCallback } from 'react';
import styles from './JobDescriptionManager.module.css';
import JobDescriptionInput from '../JobDescriptionInput/JobDescriptionInput';
import SavedJobDescriptions from '../SavedJobDescriptions/SavedJobDescriptions';
import JobDescriptionStatus from '../JobDescriptionStatus/JobDescriptionStatus';
import ErrorBoundary from '../ErrorBoundary/ErrorBoundary';
import { 
  getSavedJobDescriptions, 
  saveJobDescription, 
  deleteJobDescription, 
  updateJobDescriptionUsage,
  setLastUsedJobDescription,
  getLastUsedJobDescription,
  isStorageAvailable 
} from '../../utils/storageUtils';
import { analyzeJobDescription, extractRequirements } from '../../services/jobDescriptionService';
import { 
  handleStorageError, 
  handleValidationError, 
  withGracefulDegradation,
  errorReporter,
  ERROR_TYPES 
} from '../../utils/errorHandling';

const JobDescriptionManager = ({ 
  jobDescription, 
  onJobDescriptionChange, 
  onSaveJobDescription, 
  onLoadJobDescription, 
  onDeleteJobDescription,
  adaptationFeedback,
  isProcessing 
}) => {
  const [activeTab, setActiveTab] = useState('input');
  const [savedDescriptions, setSavedDescriptions] = useState([]);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [keywordCount, setKeywordCount] = useState(0);
  const [lastProcessed, setLastProcessed] = useState(null);
  const [error, setError] = useState('');

  // Load saved descriptions on component mount
  useEffect(() => {
    const initializeStorage = async () => {
      const checkStorage = isStorageAvailable();
      setStorageAvailable(checkStorage);
      
      if (checkStorage) {
        try {
          const saved = await withGracefulDegradation(
            () => getSavedJobDescriptions(),
            [],
            { context: 'Loading saved job descriptions' }
          );
          // Ensure saved is always an array
          const safeDescriptions = Array.isArray(saved) ? saved : [];
          setSavedDescriptions(safeDescriptions);
          
          // Load last used job description if no current description
          if (!jobDescription.current) {
            const lastUsed = await withGracefulDegradation(
              () => getLastUsedJobDescription(),
              null,
              { context: 'Loading last used job description' }
            );
            
            if (lastUsed && lastUsed.description) {
              onJobDescriptionChange(lastUsed.description);
            }
          }
        } catch (error) {
          const storageError = handleStorageError(error, 'Loading saved job descriptions');
          errorReporter.report(storageError);
          setError(storageError.message);
        }
      }
    };

    initializeStorage();
  }, [jobDescription.current, onJobDescriptionChange]);

  // Update keyword count when job description changes
  useEffect(() => {
    const updateKeywords = async () => {
      if (jobDescription.current) {
        const count = await withGracefulDegradation(
          () => {
            const requirements = extractRequirements(jobDescription.current);
            return requirements.length;
          },
          0,
          { context: 'Extracting job description requirements' }
        );
        setKeywordCount(count);
      } else {
        setKeywordCount(0);
      }
    };

    updateKeywords();
  }, [jobDescription.current]);

  // Update last processed time when adaptation feedback changes
  useEffect(() => {
    if (adaptationFeedback) {
      setLastProcessed(new Date().toISOString());
    }
  }, [adaptationFeedback]);

  const handleJobDescriptionChange = useCallback((newDescription) => {
    onJobDescriptionChange(newDescription);
    setError('');
  }, [onJobDescriptionChange]);

  const handleSave = useCallback(async (name, description) => {
    if (!storageAvailable) {
      const storageError = handleStorageError(
        new Error('Local storage is not available'),
        'Saving job description'
      );
      throw storageError;
    }

    try {
      // Validate inputs
      if (!name || !name.trim()) {
        const validationError = handleValidationError('Job description name is required');
        throw validationError;
      }

      if (!description || !description.trim()) {
        const validationError = handleValidationError('Job description content is required');
        throw validationError;
      }

      // Generate unique ID
      const id = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Analyze the job description to extract metadata with graceful degradation
      const analysis = await withGracefulDegradation(
        () => analyzeJobDescription(description),
        { company: null, position: null, keywords: [] },
        { context: 'Analyzing job description for metadata' }
      );

      const jobDescriptionData = {
        id,
        name: name.trim(),
        description: description.trim(),
        company: analysis.company || null,
        position: analysis.position || null,
        keywords: analysis.keywords || [],
        createdAt: new Date().toISOString(),
        lastUsed: null,
        usageCount: 0
      };

      // Save to storage with error handling
      const success = await withGracefulDegradation(
        () => saveJobDescription(jobDescriptionData),
        false,
        { context: 'Saving job description to storage' }
      );

      if (!success) {
        const storageError = handleStorageError(
          new Error('Failed to save to local storage'),
          'Saving job description'
        );
        throw storageError;
      }

      // Update local state
      setSavedDescriptions(prev => [...prev, jobDescriptionData]);
      
      // Call parent callback if provided
      if (onSaveJobDescription) {
        onSaveJobDescription(jobDescriptionData);
      }

      // Switch to saved descriptions tab to show the saved item
      setActiveTab('saved');
      
    } catch (error) {
      // Report error and re-throw
      if (error.type) {
        // Already a standardized error
        errorReporter.report(error);
        throw error;
      } else {
        // Convert to standardized error
        const storageError = handleStorageError(error, 'Saving job description');
        errorReporter.report(storageError);
        throw storageError;
      }
    }
  }, [storageAvailable, onSaveJobDescription]);

  const handleLoad = useCallback(async (description) => {
    try {
      // Update usage tracking with graceful degradation
      if (storageAvailable) {
        await withGracefulDegradation(
          async () => {
            updateJobDescriptionUsage(description.id);
            setLastUsedJobDescription(description);
            
            // Refresh saved descriptions to show updated usage
            const updated = getSavedJobDescriptions();
            // Ensure updated is always an array
            const safeUpdated = Array.isArray(updated) ? updated : [];
            setSavedDescriptions(safeUpdated);
          },
          null,
          { context: 'Updating job description usage tracking' }
        );
      }

      // Load the description
      onLoadJobDescription(description.description);
      
      // Switch to input tab to show the loaded description
      setActiveTab('input');
      
    } catch (error) {
      const storageError = handleStorageError(error, 'Loading job description');
      errorReporter.report(storageError);
      setError(storageError.message);
    }
  }, [storageAvailable, onLoadJobDescription]);

  const handleDelete = useCallback(async (id) => {
    if (!storageAvailable) {
      const storageError = handleStorageError(
        new Error('Local storage is not available'),
        'Deleting job description'
      );
      setError(storageError.message);
      return;
    }

    try {
      const success = await withGracefulDegradation(
        () => deleteJobDescription(id),
        false,
        { context: 'Deleting job description from storage' }
      );

      if (!success) {
        const storageError = handleStorageError(
          new Error('Failed to delete from local storage'),
          'Deleting job description'
        );
        throw storageError;
      }

      // Update local state
      setSavedDescriptions(prev => prev.filter(desc => desc.id !== id));
      
      // Call parent callback if provided
      if (onDeleteJobDescription) {
        onDeleteJobDescription(id);
      }
      
    } catch (error) {
      const storageError = error.type ? error : handleStorageError(error, 'Deleting job description');
      errorReporter.report(storageError);
      setError(storageError.message);
    }
  }, [storageAvailable, onDeleteJobDescription]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError('');
  };

  const isActive = Boolean(jobDescription.current && jobDescription.current.trim());

  return (
    <ErrorBoundary name="JobDescriptionManager">
      <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Job Description</h2>
        {isActive && (
          <div className={styles.activeIndicator}>
            <span className={styles.activeIcon}>✓</span>
            <span className={styles.activeText}>Active</span>
          </div>
        )}
      </div>

      {error && (
        <div className={styles.error}>
          <span className={styles.errorIcon}>⚠</span>
          <span className={styles.errorText}>{error}</span>
          <button 
            className={styles.errorDismiss}
            onClick={() => setError('')}
          >
            ×
          </button>
        </div>
      )}

      {!storageAvailable && (
        <div className={styles.warning}>
          <span className={styles.warningIcon}>⚠</span>
          <span className={styles.warningText}>
            Local storage is not available. Job descriptions cannot be saved.
          </span>
        </div>
      )}

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'input' ? styles.active : ''}`}
          onClick={() => handleTabChange('input')}
        >
          Input
          {isActive && <span className={styles.tabBadge}>●</span>}
        </button>
        
        <button
          className={`${styles.tab} ${activeTab === 'saved' ? styles.active : ''}`}
          onClick={() => handleTabChange('saved')}
          disabled={!storageAvailable}
        >
          Saved ({savedDescriptions.length})
        </button>
        
        <button
          className={`${styles.tab} ${activeTab === 'status' ? styles.active : ''}`}
          onClick={() => handleTabChange('status')}
        >
          Status
          {adaptationFeedback && <span className={styles.tabBadge}>●</span>}
        </button>
      </div>

      <div className={styles.tabContent}>
        {activeTab === 'input' && (
          <JobDescriptionInput
            value={jobDescription.current || ''}
            onChange={handleJobDescriptionChange}
            onSave={handleSave}
            isActive={isActive}
            disabled={isProcessing}
          />
        )}

        {activeTab === 'saved' && (
          <SavedJobDescriptions
            savedDescriptions={savedDescriptions}
            onLoad={handleLoad}
            onDelete={handleDelete}
            currentDescription={jobDescription.current}
          />
        )}

        {activeTab === 'status' && (
          <JobDescriptionStatus
            isActive={isActive}
            keywordCount={keywordCount}
            adaptationFeedback={adaptationFeedback}
            lastProcessed={lastProcessed}
          />
        )}
      </div>

      {isProcessing && (
        <div className={styles.processingOverlay}>
          <div className={styles.processingContent}>
            <div className={styles.spinner}></div>
            <span className={styles.processingText}>Processing job description...</span>
          </div>
        </div>
      )}
    </div>
    </ErrorBoundary>
  );
};

export default JobDescriptionManager;