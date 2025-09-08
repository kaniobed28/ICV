import React from 'react';
import styles from './SkillItem.module.css';

const SkillItem = ({ data, index, onChange, onRemove }) => {
  const handleInputChange = (field, value) => {
    const updatedData = { ...data, [field]: value };
    onChange(index, updatedData);
  };

  const handleRemove = () => {
    onRemove(index);
  };

  return (
    <div className={styles.container}>
      <div className={`grid md:grid-cols-3 gap-4 ${styles.grid}`}>
        <div className={styles.categoryField}>
          <label className="form-label">Category</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., Languages"
            value={data.category}
            onChange={(e) => handleInputChange('category', e.target.value)}
          />
        </div>
        <div className={styles.skillsField}>
          <label className="form-label">Skills (comma separated)</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., Java, Python, Dart"
            value={data.skillList}
            onChange={(e) => handleInputChange('skillList', e.target.value)}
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

export default SkillItem;