import React from 'react';
import styles from './CertificationItem.module.css';
import { isValidUrl } from '../../../utils/formHelpers';
import useAiUrlCorrection from '../../../hooks/useAiUrlCorrection';

const CertificationItem = ({ data, index, onChange, onRemove }) => {
  const handleInputChange = (field, value) => {
    const updatedData = { ...data, [field]: value };
    onChange(index, updatedData);
  };

  const handleRemove = () => {
    onRemove(index);
  };

  const isLinkValid = isValidUrl(data.certLink);
  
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
    if (isLinkValid || !data.certLink) return;
    
    const corrected = await correctInvalidUrl(data.certLink, 'Certification verification link');
    if (corrected) {
      handleInputChange('certLink', corrected);
      resetCorrection();
    }
  };

  return (
    <div className={styles.container}>
      <div className={`grid md:grid-cols-2 gap-4 ${styles.grid}`}>
        <div>
          <label className="form-label">Certification Name</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., AWS Certified Solutions Architect"
            value={data.certName}
            onChange={(e) => handleInputChange('certName', e.target.value)}
          />
        </div>
        <div>
          <label className="form-label">Verification Link</label>
          <input
            type="url"
            className={`form-input ${!isLinkValid ? styles.invalidInput : ''}`}
            placeholder="https://coursera.org/verify/..."
            value={data.certLink}
            onChange={(e) => handleInputChange('certLink', e.target.value)}
          />
          {!isLinkValid && data.certLink && (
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

export default CertificationItem;