import React from 'react';
import styles from './ProjectItem.module.css';
import { isValidUrl } from '../../../utils/formHelpers';
import useAiUrlCorrection from '../../../hooks/useAiUrlCorrection';

const ProjectItem = ({ data, index, onChange, onRemove }) => {
  const handleInputChange = (field, value) => {
    const updatedData = { ...data, [field]: value };
    onChange(index, updatedData);
  };

  const handleRemove = () => {
    onRemove(index);
  };

  const isLinkValid = isValidUrl(data.projectLink);
  
  // Use the AI URL correction hook
  const {
    isCorrecting,
    correctionError,
    correctedUrl,
    correctInvalidUrl,
    resetCorrection
  } = useAiUrlCorrection();

  // Handle AI correction of the URL
  const handleAiUrlCorrection = async () => {
    if (isLinkValid || !data.projectLink) return;
    
    const corrected = await correctInvalidUrl(data.projectLink, 'Project link');
    if (corrected) {
      handleInputChange('projectLink', corrected);
      resetCorrection();
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={`grid md:grid-cols-2 gap-4 ${styles.headerGrid}`}>
          <div>
            <label className="form-label">Project Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., E-commerce Platform"
              value={data.projectName}
              onChange={(e) => handleInputChange('projectName', e.target.value)}
            />
          </div>
          <div>
            <label className="form-label">Project Link</label>
            <input
              type="url"
              className={`form-input ${!isLinkValid ? styles.invalidInput : ''}`}
              placeholder="https://..."
              value={data.projectLink}
              onChange={(e) => handleInputChange('projectLink', e.target.value)}
            />
            {!isLinkValid && data.projectLink && (
              <div className={styles.errorContainer}>
                <span className={styles.errorText}>Please enter a valid URL</span>
                <button
                  type="button"
                  className={styles.aiCorrectButton}
                  onClick={handleAiUrlCorrection}
                  disabled={isCorrecting}
                >
                  {isCorrecting ? 'Correcting...' : 'AI Correct'}
                </button>
                {correctionError && (
                  <span className={styles.correctionError}>{correctionError}</span>
                )}
              </div>
            )}
          </div>
        </div>
        <div className={styles.descriptionField}>
          <label className="form-label">Description</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., Full-stack e-commerce platform built with React and Node.js, featuring user authentication, payment processing, and inventory management."
            value={data.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
          />
        </div>
      </div>
      <button
        type="button"
        className={`btn btn-remove ${styles.removeBtn}`}
        onClick={handleRemove}
      >
        Remove
      </button>
    </div>
  );
};

export default ProjectItem;