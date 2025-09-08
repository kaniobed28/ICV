// Optimized JobDescriptionInput component with performance enhancements

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import styles from './JobDescriptionInput.module.css';
import { optimizedAnalyzeJobDescription } from '../../services/optimizedAiService';
import { useDebounce, optimizationUtils } from '../../utils/performanceOptimizations';

const JobDescriptionInputOptimized = React.memo(({ 
  value = '', 
  onChange, 
  onSave, 
  isActive = false, 
  disabled = false,
  placeholder = "Paste the job description here..."
}) => {
  const [localValue, setLocalValue] = useState(value);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');

  // Character limits
  const MIN_CHARS = 50;
  const MAX_CHARS = 10000;
  const WARN_CHARS = 8000;

  // Sync with external value changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Memoized character info calculation
  const charInfo = useMemo(() => {
    const count = localValue.length;
    const remaining = MAX_CHARS - count;
    
    return {
      count,
      remaining,
      isNearLimit: count >= WARN_CHARS,
      isAtLimit: count >= MAX_CHARS,
      isValid: count >= MIN_CHARS
    };
  }, [localValue.length, MIN_CHARS, MAX_CHARS, WARN_CHARS]);

  // Debounced analysis function with optimization
  const performAnalysis = useCallback(async (text) => {
    if (!text || text.trim().length < MIN_CHARS) {
      setAnalysis(null);
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError('');

    try {
      const result = await optimizedAnalyzeJobDescription(text);
      setAnalysis(result);
    } catch (error) {
      console.error('Analysis error:', error);
      setAnalysisError('Failed to analyze job description');
      setAnalysis(null);
    } finally {
      setIsAnalyzing(false);
    }
  }, [MIN_CHARS]);

  const debouncedAnalyze = useDebounce(performAnalysis, 500);

  // Optimized change handler
  const handleChange = useCallback((e) => {
    const newValue = e.target.value;
    
    // Enforce character limit
    if (newValue.length > MAX_CHARS) {
      return;
    }

    setLocalValue(newValue);
    onChange(newValue);

    // Trigger analysis for valid text
    if (newValue.trim().length >= MIN_CHARS) {
      debouncedAnalyze(newValue);
    } else {
      setAnalysis(null);
      setAnalysisError('');
    }
  }, [onChange, debouncedAnalyze, MAX_CHARS, MIN_CHARS]);

  // Memoized handlers
  const handleClear = useCallback(() => {
    setLocalValue('');
    onChange('');
    setAnalysis(null);
    setAnalysisError('');
  }, [onChange]);

  const handleSaveClick = useCallback(() => {
    if (!localValue.trim() || localValue.trim().length < MIN_CHARS) {
      setSaveError('Job description must be at least 50 characters long');
      return;
    }

    // Generate default name from analysis or text
    let defaultName = '';
    if (analysis?.company && analysis?.position) {
      defaultName = `${analysis.position} at ${analysis.company}`;
    } else if (analysis?.position) {
      defaultName = analysis.position;
    } else {
      // Extract first meaningful words from text
      const words = localValue.trim().split(/\s+/).slice(0, 5);
      defaultName = words.join(' ').substring(0, 50);
    }

    setSaveName(defaultName);
    setSaveError('');
    setShowSaveDialog(true);
  }, [localValue, analysis, MIN_CHARS]);

  const handleSaveConfirm = useCallback(async () => {
    if (!saveName.trim()) {
      setSaveError('Please enter a name for this job description');
      return;
    }

    if (saveName.trim().length < 3) {
      setSaveError('Name must be at least 3 characters long');
      return;
    }

    setIsSaving(true);
    setSaveError('');

    try {
      await onSave(saveName.trim(), localValue.trim());
      setShowSaveDialog(false);
      setSaveName('');
    } catch (error) {
      setSaveError(error.message || 'Failed to save job description');
    } finally {
      setIsSaving(false);
    }
  }, [saveName, localValue, onSave]);

  const handleSaveCancel = useCallback(() => {
    setShowSaveDialog(false);
    setSaveName('');
    setSaveError('');
  }, []);

  // Memoized analysis preview
  const analysisPreview = useMemo(() => {
    if (!analysis || isAnalyzing) return null;

    return (
      <div className={styles.analysisPreview}>
        <span className={styles.previewIcon}>✓</span>
        {analysis.keywords?.length || 0} keywords found
        {analysis.position && ` • ${analysis.position}`}
        {analysis.company && ` at ${analysis.company}`}
      </div>
    );
  }, [analysis, isAnalyzing]);

  // Memoized save dialog content
  const saveDialogContent = useMemo(() => {
    if (!showSaveDialog) return null;

    return (
      <div className={styles.saveDialog}>
        <div className={styles.dialogContent}>
          <h3 className={styles.dialogTitle}>Save Job Description</h3>
          
          <div className={styles.dialogBody}>
            <div className={styles.formGroup}>
              <label htmlFor="save-name" className={styles.formLabel}>
                Name *
              </label>
              <input
                id="save-name"
                type="text"
                className={styles.formInput}
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder="e.g., Senior React Developer at TechCorp"
                maxLength={100}
                disabled={isSaving}
              />
            </div>
            
            <div className={styles.previewSection}>
              <h4 className={styles.previewTitle}>Preview:</h4>
              <div className={styles.previewContent}>
                <div className={styles.previewText}>
                  {localValue.substring(0, 200)}
                  {localValue.length > 200 && '...'}
                </div>
                
                {analysis && (
                  <div className={styles.previewMeta}>
                    {analysis.position && (
                      <span className={styles.metaItem}>
                        <strong>Position:</strong> {analysis.position}
                      </span>
                    )}
                    {analysis.company && (
                      <span className={styles.metaItem}>
                        <strong>Company:</strong> {analysis.company}
                      </span>
                    )}
                    {analysis.keywords && analysis.keywords.length > 0 && (
                      <span className={styles.metaItem}>
                        <strong>Keywords:</strong> {analysis.keywords.slice(0, 5).join(', ')}
                        {analysis.keywords.length > 5 && ` (+${analysis.keywords.length - 5} more)`}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            {saveError && (
              <div className={styles.saveError}>
                <span className={styles.errorIcon}>⚠</span>
                {saveError}
              </div>
            )}
          </div>
          
          <div className={styles.dialogActions}>
            <button
              type="button"
              className={styles.dialogCancelButton}
              onClick={handleSaveCancel}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="button"
              className={styles.dialogSaveButton}
              onClick={handleSaveConfirm}
              disabled={isSaving || !saveName.trim()}
            >
              {isSaving ? (
                <>
                  <span className={styles.buttonSpinner}></span>
                  Saving...
                </>
              ) : (
                'Save Job Description'
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }, [showSaveDialog, saveName, localValue, analysis, saveError, isSaving, handleSaveCancel, handleSaveConfirm]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <label htmlFor="job-description-input" className={styles.label}>
            Job Description
          </label>
          {isActive && (
            <span className={styles.activeIndicator}>
              <span className={styles.activeIcon}>●</span>
              Active
            </span>
          )}
        </div>
        
        <div className={styles.headerRight}>
          {localValue.trim() && (
            <button
              type="button"
              className={styles.clearButton}
              onClick={handleClear}
              disabled={disabled}
              title="Clear job description"
            >
              Clear
            </button>
          )}
          
          <button
            type="button"
            className={styles.saveButton}
            onClick={handleSaveClick}
            disabled={disabled || !charInfo.isValid || isSaving}
            title="Save job description"
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      <div className={styles.inputContainer}>
        <textarea
          id="job-description-input"
          className={`${styles.textarea} ${charInfo.isNearLimit ? styles.nearLimit : ''}`}
          value={localValue}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          rows={12}
        />
        
        <div className={styles.footer}>
          <div className={styles.footerLeft}>
            <div className={`${styles.charCount} ${charInfo.isNearLimit ? styles.warning : ''}`}>
              {charInfo.count.toLocaleString()} / {MAX_CHARS.toLocaleString()}
              {charInfo.isNearLimit && ` (${charInfo.remaining} remaining)`}
            </div>
            
            {!charInfo.isValid && localValue.length > 0 && (
              <div className={styles.validationMessage}>
                Minimum {MIN_CHARS} characters required
              </div>
            )}
          </div>
          
          <div className={styles.footerRight}>
            {isAnalyzing && (
              <div className={styles.analysisStatus}>
                <span className={styles.spinner}></span>
                Analyzing...
              </div>
            )}
            
            {analysisError && (
              <div className={styles.analysisError}>
                <span className={styles.errorIcon}>⚠</span>
                {analysisError}
              </div>
            )}
            
            {analysisPreview}
          </div>
        </div>
      </div>

      {saveDialogContent}
    </div>
  );
}, optimizationUtils.shallowEqual);

JobDescriptionInputOptimized.displayName = 'JobDescriptionInputOptimized';

export default JobDescriptionInputOptimized;