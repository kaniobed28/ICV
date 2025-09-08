import React from 'react';
import styles from './CertificationItem.module.css';
import { isValidUrl } from '../../../utils/formHelpers';

const CertificationItem = ({ data, index, onChange, onRemove }) => {
  const handleInputChange = (field, value) => {
    const updatedData = { ...data, [field]: value };
    onChange(index, updatedData);
  };

  const handleRemove = () => {
    onRemove(index);
  };

  const isLinkValid = isValidUrl(data.certLink);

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
            <span className={styles.errorText}>Please enter a valid URL</span>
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