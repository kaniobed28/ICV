import React, { useState, useCallback, useMemo } from 'react';
import styles from './AIAutoFill.module.css';
import PersonalInfoDialog from '../PersonalInfoDialog/PersonalInfoDialog';
import { parseCV, parseJobAdaptedCV, generateJobBasedCV, testAPIConnection } from '../../services/aiService';
import { 
  withErrorHandling, 
  withTimeout, 
  getUserFriendlyMessage, 
  FALLBACK_MESSAGES,
  validateInput,
  CVAdaptationError,
  ERROR_TYPES
} from '../../utils/errorHandling';
import {
  createCachedApiCall,
  cvParsingCache,
  jobAdaptationCache,
  requestDeduplicator,
  useDebounce,
  performanceMonitor,
  optimizationUtils
} from '../../utils/performanceOptimizations';
import { isAPIKeyConfigured, getAPIKeyStatus } from './checkAPIKey';

const AIAutoFill = ({ 
  onFormFill, 
  jobDescription, 
  isJobAdaptationActive, 
  onAdaptationFeedback 
}) => {
  const [aiInput, setAiInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [adaptationMode, setAdaptationMode] = useState('auto'); // 'auto', 'standard', 'job-only'
  const [showPersonalInfoDialog, setShowPersonalInfoDialog] = useState(false);
  const [personalInfo, setPersonalInfo] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: ''
  });

  // Enhanced handleAIFill with comprehensive error handling and fallback behavior
  const handleAIFill = useCallback(async () => {
    try {
      // Check if API key is configured
      if (!isAPIKeyConfigured()) {
        throw new CVAdaptationError(
          'Gemini API key is not configured. Please set REACT_APP_GEMINI_API_KEY in your environment variables.',
          ERROR_TYPES.AI_SERVICE_ERROR
        );
      }

      // Determine processing mode
      const hasJobDescription = jobDescription && jobDescription.trim();
      const hasCVText = aiInput && aiInput.trim();
      
      let processingMode = adaptationMode;
      if (processingMode === 'auto') {
        if (hasJobDescription && hasCVText) {
          processingMode = 'job-adapted';
        } else if (hasJobDescription && !hasCVText) {
          processingMode = 'job-only';
        } else if (!hasJobDescription && hasCVText) {
          processingMode = 'standard';
        } else {
          throw new CVAdaptationError(
            'Please provide either CV text, job description, or both',
            ERROR_TYPES.VALIDATION_ERROR
          );
        }
      }

      // Validate inputs based on mode
      const validationRules = {};
      
      if (processingMode === 'standard') {
        validationRules.cvText = { required: true, minLength: 50 };
        validateInput({ cvText: aiInput }, validationRules);
      } else if (processingMode === 'job-adapted') {
        validationRules.cvText = { required: true, minLength: 50 };
        validationRules.jobDescription = { required: true, minLength: 20 };
        validateInput({ cvText: aiInput, jobDescription }, validationRules);
      } else if (processingMode === 'job-only') {
        validationRules.jobDescription = { required: true, minLength: 20 };
        validateInput({ jobDescription }, validationRules);
        
        // Check personal info for job-only mode
        const hasPersonalInfo = Object.values(personalInfo).some(value => value.trim());
        if (!hasPersonalInfo) {
          setShowPersonalInfoDialog(true);
          return;
        }
        
        validationRules.fullName = { required: true, minLength: 2 };
        validationRules.email = { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ };
        validateInput(personalInfo, validationRules);
      }

      setIsLoading(true);
      setError('');
      
      // Create processing function with error handling and fallback
      const processWithFallback = withErrorHandling(
        async () => {
          if (processingMode === 'job-adapted') {
            setStatus('Adapting CV to job requirements...');
            return await withTimeout(parseJobAdaptedCV(aiInput, jobDescription), 45000);
          } else if (processingMode === 'job-only') {
            setStatus('Generating CV from job description...');
            return await withTimeout(generateJobBasedCV(jobDescription, personalInfo), 60000);
          } else {
            setStatus('Processing CV...');
            return await withTimeout(parseCV(aiInput), 30000);
          }
        },
        {
          maxRetries: 2,
          retryDelay: 2000,
          fallbackFn: processingMode === 'job-adapted' ? async () => {
            setStatus(FALLBACK_MESSAGES.JOB_ADAPTATION_FAILED);
            setError('Job adaptation failed. Using standard CV processing instead.');
            return await withTimeout(parseCV(aiInput), 30000);
          } : null,
          context: { processingMode, hasJobDescription, hasCVText }
        }
      );

      const result = await processWithFallback();
      
      // Handle successful result
      if (result) {
        if (result.cvData) {
          onFormFill(result.cvData);
          
          // Handle adaptation feedback
          if (result.adaptationFeedback && onAdaptationFeedback) {
            onAdaptationFeedback(result.adaptationFeedback);
          }
          
          setStatus(getSuccessMessage(processingMode));
          setAiInput(''); // Clear input on success
        } else {
          // Handle case where result doesn't have expected structure
          onFormFill(result);
          setStatus(getSuccessMessage(processingMode));
          setAiInput('');
        }
      } else {
        throw new CVAdaptationError(
          'No data received from processing',
          ERROR_TYPES.AI_SERVICE_ERROR
        );
      }
      
    } catch (error) {
      const friendlyMessage = getUserFriendlyMessage(error);
      setError(friendlyMessage);
      setStatus('');
      
      // Log error for debugging
      console.error('AI Fill Error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [aiInput, jobDescription, adaptationMode, personalInfo, onFormFill, onAdaptationFeedback]);

  // Helper function to get success messages
  const getSuccessMessage = (mode) => {
    switch (mode) {
      case 'job-adapted':
        return 'CV successfully adapted for the job requirements!';
      case 'job-only':
        return 'CV template generated from job description!';
      default:
        return 'CV successfully processed and form filled!';
    }
  };

  const handleInputChange = (e) => {
    setAiInput(e.target.value);
    // Clear error when user starts typing
    if (error) {
      setError('');
    }
  };

  const clearInput = () => {
    setAiInput('');
    setStatus('');
    setError('');
  };

  const handlePersonalInfoSubmit = (submittedPersonalInfo) => {
    setPersonalInfo(submittedPersonalInfo);
    setShowPersonalInfoDialog(false);
    setError('');
    
    // Trigger AI fill with the submitted personal info
    // We need to call the job-only generation directly since handleAIFill checks for existing personalInfo
    processJobOnlyGeneration(submittedPersonalInfo);
  };

  const handlePersonalInfoCancel = () => {
    setShowPersonalInfoDialog(false);
    setError('');
  };

  const processJobOnlyGeneration = async (personalInfoData) => {
    // Check if API key is configured
    if (!isAPIKeyConfigured()) {
      setError('Gemini API key is not configured. Please set REACT_APP_GEMINI_API_KEY in your environment variables.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setStatus('Generating CV from job description...');
    setError('');

    try {
      const result = await generateJobBasedCV(jobDescription, personalInfoData);
      onFormFill(result.cvData);
      if (onAdaptationFeedback) {
        onAdaptationFeedback({
          ...result.generationFeedback,
          matchScore: 75, // Default score for generated CVs
          isGenerated: true
        });
      }
      setStatus('✅ CV generated from job description! Please customize the template content.');
      
      // Clear status after 5 seconds
      setTimeout(() => {
        setStatus('');
      }, 5000);
      
    } catch (err) {
      console.error('Job-only generation error:', err);
      setError(err.message || 'Failed to generate CV from job description. Please try again.');
      setStatus('');
    } finally {
      setIsLoading(false);
    }
  };

  const getProcessingModeLabel = () => {
    const hasJobDescription = jobDescription && jobDescription.trim();
    const hasCVText = aiInput && aiInput.trim();
    
    if (adaptationMode !== 'auto') {
      switch (adaptationMode) {
        case 'job-only': return 'Generate from Job Description';
        case 'standard': return 'Standard CV Parsing';
        default: return 'AI Fill Form';
      }
    }
    
    if (hasJobDescription && hasCVText) {
      return 'AI Fill with Job Adaptation';
    } else if (hasJobDescription && !hasCVText) {
      return 'Generate CV from Job Description';
    } else if (!hasJobDescription && hasCVText) {
      return 'Standard AI Fill';
    } else {
      return 'AI Fill Form';
    }
  };

  const getProcessingDescription = () => {
    const hasJobDescription = jobDescription && jobDescription.trim();
    const hasCVText = aiInput && aiInput.trim();
    
    if (hasJobDescription && hasCVText) {
      return 'Your CV will be adapted to match the job requirements';
    } else if (hasJobDescription && !hasCVText) {
      return 'A CV template will be generated based on the job description';
    } else {
      return 'Your CV will be parsed using standard processing';
    }
  };

  const handleTestConnection = async () => {
    // Check if API key is configured
    if (!isAPIKeyConfigured()) {
      setError('Gemini API key is not configured. Please set REACT_APP_GEMINI_API_KEY in your environment variables.');
      return;
    }

    setIsLoading(true);
    setStatus('Testing API connection...');
    setError('');

    try {
      await testAPIConnection();
      setStatus('✅ API connection successful! You can now use AI Fill.');
      setTimeout(() => {
        setStatus('');
      }, 3000);
    } catch (err) {
      console.error('API connection test failed:', err);
      setError(`Connection test failed: ${err.message}`);
      setStatus('');
    } finally {
      setIsLoading(false);
    }
  };

  // Check API key status on component mount
  React.useEffect(() => {
    const { configured, message } = getAPIKeyStatus();
    if (!configured) {
      setError(message);
    }
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>AI Auto-Fill</h2>
        <p className={styles.description}>
          Paste your existing CV text below and let AI automatically fill out the form for you.
          {isJobAdaptationActive && (
            <span className={styles.adaptationNote}>
              {' '}Job adaptation is active - your CV will be tailored to match the job requirements.
            </span>
          )}
        </p>
      </div>

      {isJobAdaptationActive && (
        <div className={styles.jobAdaptationStatus}>
          <div className={styles.adaptationIcon}>🎯</div>
          <div className={styles.adaptationContent}>
            <strong>Job Adaptation Active</strong>
            <p>{getProcessingDescription()}</p>
          </div>
        </div>
      )}

      <div className={styles.modeSelector}>
        <label className={styles.modeLabel}>Processing Mode:</label>
        <select 
          className={styles.modeSelect}
          value={adaptationMode}
          onChange={(e) => setAdaptationMode(e.target.value)}
          disabled={isLoading}
        >
          <option value="auto">Auto (Recommended)</option>
          <option value="standard">Standard CV Parsing</option>
          {jobDescription && <option value="job-only">Generate from Job Description Only</option>}
        </select>
      </div>

      <div className={styles.inputSection}>
        <label htmlFor="ai-input" className={styles.label}>
          Paste your CV text here:
        </label>
        <textarea
          id="ai-input"
          className={styles.textarea}
          placeholder="Paste your CV content here... Include your personal information, work experience, education, skills, projects, and any other relevant details."
          value={aiInput}
          onChange={handleInputChange}
          rows={8}
          disabled={isLoading}
        />
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.fillButton} ${isLoading ? styles.loading : ''} ${isJobAdaptationActive ? styles.adapted : ''}`}
          onClick={handleAIFill}
          disabled={isLoading || (adaptationMode !== 'job-only' && !aiInput.trim())}
        >
          {isLoading ? (
            <>
              <span className={styles.spinner}></span>
              Processing...
            </>
          ) : (
            getProcessingModeLabel()
          )}
        </button>
        
        <button
          type="button"
          className={styles.testButton}
          onClick={handleTestConnection}
          disabled={isLoading}
        >
          Test API Connection
        </button>
        
        {aiInput && !isLoading && (
          <button
            type="button"
            className={styles.clearButton}
            onClick={clearInput}
          >
            Clear
          </button>
        )}
      </div>

      {status && (
        <div className={styles.status}>
          <div className={styles.statusIcon}>✓</div>
          <span>{status}</span>
        </div>
      )}

      {error && (
        <div className={styles.error}>
          <div className={styles.errorIcon}>⚠</div>
          <span>{error}</span>
        </div>
      )}

      <div className={styles.tips}>
        <h3 className={styles.tipsTitle}>Tips for better results:</h3>
        <ul className={styles.tipsList}>
          <li>Include complete sections like work experience, education, and skills</li>
          <li>Use clear formatting with dates, company names, and job titles</li>
          <li>Include contact information and links to portfolios/profiles</li>
          <li>The more detailed your CV text, the better the AI can parse it</li>
          {isJobAdaptationActive && (
            <>
              <li><strong>Job Adaptation:</strong> Ensure your CV includes relevant experience for the job</li>
              <li><strong>Keywords:</strong> Include skills and technologies mentioned in the job description</li>
            </>
          )}
        </ul>
      </div>

      <PersonalInfoDialog
        isOpen={showPersonalInfoDialog}
        onSubmit={handlePersonalInfoSubmit}
        onCancel={handlePersonalInfoCancel}
        initialData={personalInfo}
      />
    </div>
  );
};

export default AIAutoFill;