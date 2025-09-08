import React from 'react';
import styles from './ProjectItem.module.css';
import { isValidUrl } from '../../../utils/formHelpers';

const ProjectItem = ({ data, index, onChange, onRemove }) => {
  const handleInputChange = (field, value) => {
    const updatedData = { ...data, [field]: value };
    onChange(index, updatedData);
  };

  const handleRemove = () => {
    onRemove(index);
  };

  const isLinkValid = isValidUrl(data.projectLink);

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
              <span className={styles.errorText}>Please enter a valid URL</span>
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