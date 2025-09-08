import React, { useState } from 'react';
import styles from './AIAutoFill.module.css';
import { parseCV, testAPIConnection } from '../../services/aiService';

const AIAutoFill = ({ onFormFill }) => {
  const [aiInput, setAiInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const handleAIFill = async () => {
    if (!aiInput.trim()) {
      setError('Please enter your CV text before clicking AI Fill');
      return;
    }

    setIsLoading(true);
    setStatus('Processing your CV...');
    setError('');

    try {
      const parsedData = await parseCV(aiInput);
      setStatus('CV parsed successfully! Form has been filled.');
      onFormFill(parsedData);
      
      // Clear status after 3 seconds
      setTimeout(() => {
        setStatus('');
      }, 3000);
      
    } catch (err) {
      console.error('AI parsing error:', err);
      setError(err.message || 'Failed to parse CV. Please try again.');
      setStatus('');
    } finally {
      setIsLoading(false);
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

  const handleTestConnection = async () => {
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

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>AI Auto-Fill</h2>
        <p className={styles.description}>
          Paste your existing CV text below and let AI automatically fill out the form for you.
        </p>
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
          className={`${styles.fillButton} ${isLoading ? styles.loading : ''}`}
          onClick={handleAIFill}
          disabled={isLoading || !aiInput.trim()}
        >
          {isLoading ? (
            <>
              <span className={styles.spinner}></span>
              Processing...
            </>
          ) : (
            'AI Fill Form'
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
        </ul>
      </div>
    </div>
  );
};

export default AIAutoFill;