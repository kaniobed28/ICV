import React from 'react';
import styles from './JobDescriptionStatus.module.css';

const JobDescriptionStatus = ({ 
  isActive = false, 
  keywordCount = 0, 
  adaptationFeedback = null, 
  lastProcessed = null,
  processingStatus = null 
}) => {
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Never';
    
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);
      
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
      if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
      if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
      
      return date.toLocaleDateString();
    } catch (error) {
      return 'Invalid date';
    }
  };

  const getMatchScoreColor = (score) => {
    if (score >= 80) return styles.scoreExcellent;
    if (score >= 60) return styles.scoreGood;
    if (score >= 40) return styles.scoreFair;
    return styles.scorePoor;
  };

  const getStatusIcon = () => {
    if (processingStatus === 'processing') return '⏳';
    if (processingStatus === 'error') return '❌';
    if (isActive && adaptationFeedback) return '✅';
    if (isActive) return '🟡';
    return '⚪';
  };

  const getStatusText = () => {
    if (processingStatus === 'processing') return 'Processing job description...';
    if (processingStatus === 'error') return 'Processing failed';
    if (isActive && adaptationFeedback) return 'Job adaptation active with feedback';
    if (isActive) return 'Job description active';
    return 'No job description active';
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Job Adaptation Status</h3>
        <div className={`${styles.statusBadge} ${isActive ? styles.active : styles.inactive}`}>
          <span className={styles.statusIcon}>{getStatusIcon()}</span>
          <span className={styles.statusText}>{getStatusText()}</span>
        </div>
      </div>

      <div className={styles.content}>
        {/* Basic Status Information */}
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Overview</h4>
          <div className={styles.metrics}>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>Status:</span>
              <span className={`${styles.metricValue} ${isActive ? styles.activeValue : styles.inactiveValue}`}>
                {isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            
            <div className={styles.metric}>
              <span className={styles.metricLabel}>Keywords Identified:</span>
              <span className={styles.metricValue}>
                {keywordCount > 0 ? `${keywordCount} keywords` : 'No keywords'}
              </span>
            </div>
            
            <div className={styles.metric}>
              <span className={styles.metricLabel}>Last Processed:</span>
              <span className={styles.metricValue}>
                {formatTimestamp(lastProcessed)}
              </span>
            </div>
          </div>
        </div>

        {/* Adaptation Feedback Section */}
        {adaptationFeedback && (
          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Adaptation Results</h4>
            
            {adaptationFeedback.matchScore !== undefined && (
              <div className={styles.matchScore}>
                <div className={styles.scoreHeader}>
                  <span className={styles.scoreLabel}>Match Score</span>
                  <span className={`${styles.scoreValue} ${getMatchScoreColor(adaptationFeedback.matchScore)}`}>
                    {adaptationFeedback.matchScore}%
                  </span>
                </div>
                <div className={styles.scoreBar}>
                  <div 
                    className={`${styles.scoreProgress} ${getMatchScoreColor(adaptationFeedback.matchScore)}`}
                    style={{ width: `${adaptationFeedback.matchScore}%` }}
                  ></div>
                </div>
              </div>
            )}

            {adaptationFeedback.skillsEmphasized && adaptationFeedback.skillsEmphasized.length > 0 && (
              <div className={styles.skillsSection}>
                <h5 className={styles.skillsTitle}>Skills Emphasized</h5>
                <div className={styles.skillsTags}>
                  {adaptationFeedback.skillsEmphasized.map((skill, index) => (
                    <span key={index} className={styles.skillTag}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {adaptationFeedback.keywordsAdded && adaptationFeedback.keywordsAdded.length > 0 && (
              <div className={styles.keywordsSection}>
                <h5 className={styles.keywordsTitle}>Keywords Added</h5>
                <div className={styles.keywordsTags}>
                  {adaptationFeedback.keywordsAdded.map((keyword, index) => (
                    <span key={index} className={styles.keywordTag}>
                      +{keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {adaptationFeedback.sectionsReordered && adaptationFeedback.sectionsReordered.length > 0 && (
              <div className={styles.reorderSection}>
                <h5 className={styles.reorderTitle}>Sections Reordered</h5>
                <ul className={styles.reorderList}>
                  {adaptationFeedback.sectionsReordered.map((section, index) => (
                    <li key={index} className={styles.reorderItem}>
                      <span className={styles.reorderIcon}>↕</span>
                      {section}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {adaptationFeedback.suggestions && adaptationFeedback.suggestions.length > 0 && (
              <div className={styles.suggestionsSection}>
                <h5 className={styles.suggestionsTitle}>Improvement Suggestions</h5>
                <ul className={styles.suggestionsList}>
                  {adaptationFeedback.suggestions.map((suggestion, index) => (
                    <li key={index} className={styles.suggestionItem}>
                      <span className={styles.suggestionIcon}>💡</span>
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {adaptationFeedback.isGenerated && (
              <div className={styles.generatedNotice}>
                <span className={styles.generatedIcon}>🤖</span>
                <span className={styles.generatedText}>
                  This CV was generated from the job description. Please review and customize with your actual experience.
                </span>
              </div>
            )}
          </div>
        )}

        {/* No Feedback State */}
        {isActive && !adaptationFeedback && (
          <div className={styles.noFeedback}>
            <div className={styles.noFeedbackIcon}>📋</div>
            <div className={styles.noFeedbackText}>
              <h4>Job Description Active</h4>
              <p>Process your CV to see adaptation results and feedback.</p>
            </div>
          </div>
        )}

        {/* Inactive State */}
        {!isActive && (
          <div className={styles.inactiveState}>
            <div className={styles.inactiveIcon}>💼</div>
            <div className={styles.inactiveText}>
              <h4>No Job Description Active</h4>
              <p>Add a job description to enable CV adaptation features.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobDescriptionStatus;