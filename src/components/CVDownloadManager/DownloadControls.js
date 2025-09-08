// DownloadControls.js - Component for download controls and settings
import React from 'react';
import styles from './DownloadControls.module.css';

const DownloadControls = ({ 
  onDownload, 
  isGenerating, 
  settings, 
  onSettingsChange,
  onPageLimitChange,
  onTemplateChange
}) => {
  const handleDownload = () => {
    onDownload(settings);
  };

  const handlePageLimitChange = (e) => {
    const pageLimit = parseInt(e.target.value);
    onPageLimitChange(pageLimit);
  };

  const handleTemplateChange = (e) => {
    onTemplateChange(e.target.value);
  };

  return (
    <div className={styles.downloadControls}>
      <h3 className={styles.title}>Download CV</h3>
      
      <div className={styles.controlsGroup}>
        <label htmlFor="pageLimit">Page Limit:</label>
        <select 
          id="pageLimit"
          value={settings.pageLimit} 
          onChange={handlePageLimitChange}
          className={styles.select}
        >
          <option value={1}>1 Page</option>
          <option value={2}>2 Pages</option>
          <option value={3}>3+ Pages</option>
        </select>
      </div>
      
      <div className={styles.controlsGroup}>
        <label htmlFor="template">Template:</label>
        <select 
          id="template"
          value={settings.template} 
          onChange={handleTemplateChange}
          className={styles.select}
        >
          <option value="classic">Classic</option>
          <option value="modern">Modern</option>
          <option value="minimal">Minimal</option>
          <option value="executive">Executive</option>
        </select>
      </div>
      
      <button 
        onClick={handleDownload}
        disabled={isGenerating}
        className={styles.downloadButton}
      >
        {isGenerating ? 'Generating PDF...' : 'Download PDF'}
      </button>
      
      {isGenerating && (
        <div className={styles.loadingIndicator}>
          <div className={styles.spinner}></div>
          <span>Creating your CV PDF...</span>
        </div>
      )}
    </div>
  );
};

export default DownloadControls;