import React from 'react';
import styles from './CertificationsSection.module.css';
import CertificationItem from '../../items/CertificationItem/CertificationItem';

const CertificationsSection = ({ certifications, onCertificationsChange, onAddCertification }) => {
  const handleCertificationChange = (index, updatedCertification) => {
    const newCertifications = certifications.map((cert, i) => i === index ? updatedCertification : cert);
    onCertificationsChange(newCertifications);
  };

  const handleRemoveCertification = (index) => {
    const newCertifications = certifications.filter((_, i) => i !== index);
    onCertificationsChange(newCertifications);
  };

  return (
    <section className={styles.container}>
      <h2 className="form-section">Certifications</h2>
      <div className={styles.itemsContainer}>
        {certifications.map((cert, index) => (
          <CertificationItem
            key={index}
            data={cert}
            index={index}
            onChange={handleCertificationChange}
            onRemove={handleRemoveCertification}
          />
        ))}
      </div>
      <button
        type="button"
        className="btn btn-add"
        onClick={onAddCertification}
      >
        Add Certification
      </button>
    </section>
  );
};

export default CertificationsSection;