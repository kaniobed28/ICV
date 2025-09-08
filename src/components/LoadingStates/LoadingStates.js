import React from 'react';
import styles from './LoadingStates.module.css';

/**
 * Comprehensive loading states component for job description operations
 */
const LoadingStates = ({ 
  isLoading = false, 
  loadingType = 'default', 
  progress = null, 
  message = '', 
  error = null,
  onRetry = null,
  onCancel = null,
  showOverlay = false 
}) => {
  if (!isLoading && !error) return null;

  const getLoadingIcon = () => {
    switch (loadingType) {
      case 'cv-processing':
        return '📄';
      case 'job-adaptation':
        return '🔄';
      case 'job-generation':
        return '🤖';
      case 'analysis':
        return '🔍';
      case 'saving':
        return '💾';
      default:
        return '⏳';
    }
  };

  const getDefaultMessage = () => {
    switch (loadingType) {
      case 'cv-processing':
        return 'Processing your CV...';
      case 'job-adaptation':
        return 'Adapting CV to job requirements...';
      case 'job-generation':
        return 'Generating CV from job description...';
      case 'analysis':
        return 'Analyzing job description...';
      case 'saving':
        return 'Saving data...';
      default:
        return 'Loading...';
    }
  };

  const displayMessage = message || getDefaultMessage();

  const content = (
    <div className={`${styles.container} ${showOverlay ? styles.overlay : ''}`}>
      <div className={styles.content}>
        {error ? (
          // Error State
          <div className={styles.errorState}>
            <div className={styles.errorIcon}>❌</div>
            <div className={styles.errorContent}>
              <h3 className={styles.errorTitle}>Something went wrong</h3>
              <p className={styles.errorMessage}>{error}</p>
              <div className={styles.errorActions}>
                {onRetry && (
                  <button 
                    className={styles.retryButton}
                    onClick={onRetry}
                  >
                    Try Again
                  </button>
                )}
                {onCancel && (
                  <button 
                    className={styles.cancelButton}
                    onClick={onCancel}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          // Loading State
          <div className={styles.loadingState}>
            <div className={styles.iconContainer}>
              <span className={styles.loadingIcon}>{getLoadingIcon()}</span>
              <div className={styles.spinner}></div>
            </div>
            
            <div className={styles.loadingContent}>
              <h3 className={styles.loadingTitle}>{displayMessage}</h3>
              
              {progress !== null && (
                <div className={styles.progressContainer}>
                  <div className={styles.progressBar}>
                    <div 
                      className={styles.progressFill}
                      style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                    ></div>
                  </div>
                  <span className={styles.progressText}>
                    {Math.round(progress)}%
                  </span>
                </div>
              )}
              
              {loadingType === 'job-adaptation' && (
                <div className={styles.processingSteps}>
                  <div className={styles.step}>
                    <span className={styles.stepIcon}>✓</span>
                    <span className={styles.stepText}>Analyzing job requirements</span>
                  </div>
                  <div className={styles.step}>
                    <span className={styles.stepIcon}>⏳</span>
                    <span className={styles.stepText}>Matching skills and experience</span>
                  </div>
                  <div className={styles.step}>
                    <span className={styles.stepIcon}>⏸</span>
                    <span className={styles.stepText}>Optimizing content</span>
                  </div>
                </div>
              )}
              
              {loadingType === 'job-generation' && (
                <div className={styles.processingSteps}>
                  <div className={styles.step}>
                    <span className={styles.stepIcon}>✓</span>
                    <span className={styles.stepText}>Extracting job requirements</span>
                  </div>
                  <div className={styles.step}>
                    <span className={styles.stepIcon}>⏳</span>
                    <span className={styles.stepText}>Creating CV structure</span>
                  </div>
                  <div className={styles.step}>
                    <span className={styles.stepIcon}>⏸</span>
                    <span className={styles.stepText}>Generating content</span>
                  </div>
                </div>
              )}
              
              {onCancel && (
                <button 
                  className={styles.cancelButton}
                  onClick={onCancel}
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return showOverlay ? content : (
    <div className={styles.inline}>
      {content}
    </div>
  );
};

/**
 * Simple spinner component for inline loading states
 */
export const SimpleSpinner = ({ size = 'medium', color = 'primary' }) => (
  <div className={`${styles.simpleSpinner} ${styles[size]} ${styles[color]}`}></div>
);

/**
 * Progress bar component for showing completion percentage
 */
export const ProgressBar = ({ progress, showPercentage = true, color = 'primary' }) => (
  <div className={styles.progressContainer}>
    <div className={`${styles.progressBar} ${styles[color]}`}>
      <div 
        className={styles.progressFill}
        style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
      ></div>
    </div>
    {showPercentage && (
      <span className={styles.progressText}>
        {Math.round(progress)}%
      </span>
    )}
  </div>
);

/**
 * Status indicator component for showing current operation status
 */
export const StatusIndicator = ({ status, message, icon }) => (
  <div className={`${styles.statusIndicator} ${styles[status]}`}>
    <span className={styles.statusIcon}>{icon}</span>
    <span className={styles.statusMessage}>{message}</span>
  </div>
);

export default LoadingStates;