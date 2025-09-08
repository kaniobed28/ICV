// DownloadControls.js - Component for download controls and settings
import React from 'react';
import styles from './DownloadControls.module.css';

const DownloadControls = ({ 
  onDownload, 
  isGenerating, 
  settings, 
  onSettingsChange,
  onPageLimitChange,
  onTemplateChange,
  formData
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

  // Calculate content warnings based on current form data and settings
  const getContentWarnings = () => {
    const warnings = [];
    
    if (settings.pageLimit === 1) {
      if (formData?.experience?.length > 3) {
        warnings.push(`${formData.experience.length - 3} experience entries will be excluded`);
      }
      if (formData?.projects?.length > 2) {
        warnings.push(`${formData.projects.length - 2} projects will be excluded`);
      }
      if (formData?.education?.length > 1) {
        warnings.push(`${formData.education.length - 1} education entries will be excluded`);
      }
    } else if (settings.pageLimit === 2) {
      if (formData?.experience?.length > 6) {
        warnings.push(`${formData.experience.length - 6} experience entries will be excluded`);
      }
      if (formData?.projects?.length > 4) {
        warnings.push(`${formData.projects.length - 4} projects will be excluded`);
      }
    }
    
    return warnings;
  };

  const contentWarnings = getContentWarnings();

  const getTemplateDescription = (template) => {
    switch (template) {
      case 'classic':
        return 'Traditional single-column layout with clean typography';
      case 'modern':
        return 'Two-column layout with accent colors and modern styling';
      case 'minimal':
        return 'Ultra-clean design with maximum white space';
      case 'executive':
        return 'Formal layout optimized for senior leadership roles';
      case 'creative':
        return 'Bold design with visual elements for creative industries';
      case 'technical':
        return 'Structured layout perfect for engineering and tech roles';
      case 'academic':
        return 'Research-focused layout for academic and scientific positions';
      case 'compact':
        return 'Dense layout that maximizes content in minimal space';
      default:
        return '';
    }
  };

  return (
    <div className={styles.downloadControls}>
      <h3 className={styles.title}>Download CV as PDF</h3>
      
      <div className={styles.settingsGrid}>
        <div className={styles.controlsGroup}>
          <label htmlFor="pageLimit" className={styles.label}>
            Page Limit:
          </label>
          <select 
            id="pageLimit"
            value={settings.pageLimit} 
            onChange={handlePageLimitChange}
            className={styles.select}
          >
            <option value={1}>1 Page (Concise)</option>
            <option value={2}>2 Pages (Standard)</option>
            <option value={3}>3+ Pages (Complete)</option>
          </select>
          <div className={styles.settingDescription}>
            {settings.pageLimit === 1 && (
              <span className={styles.infoText}>
                ⚡ Ultra-concise format - only essential information
              </span>
            )}
            {settings.pageLimit === 2 && (
              <span className={styles.infoText}>
                📄 Balanced format - most content with smart prioritization
              </span>
            )}
            {settings.pageLimit >= 3 && (
              <span className={styles.infoText}>
                📚 Complete format - all content included
              </span>
            )}
          </div>
          
          {contentWarnings.length > 0 && (
            <div className={styles.contentWarnings}>
              <strong>Content adjustments:</strong>
              <ul>
                {contentWarnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        
        <div className={styles.controlsGroup}>
          <label htmlFor="template" className={styles.label}>
            Template Style:
          </label>
          <select 
            id="template"
            value={settings.template} 
            onChange={handleTemplateChange}
            className={styles.select}
          >
            <option value="classic">📄 Classic</option>
            <option value="modern">🎨 Modern</option>
            <option value="minimal">✨ Minimal</option>
            <option value="executive">👔 Executive</option>
            <option value="creative">🎭 Creative</option>
            <option value="technical">⚙️ Technical</option>
            <option value="academic">🎓 Academic</option>
            <option value="compact">📋 Compact</option>
          </select>
          <div className={styles.settingDescription}>
            <span className={styles.infoText}>
              {getTemplateDescription(settings.template)}
            </span>
          </div>
        </div>
        
        <div className={styles.controlsGroup}>
          <label htmlFor="colorScheme" className={styles.label}>
            Color Scheme:
          </label>
          <select 
            id="colorScheme"
            value={settings.colorScheme} 
            onChange={(e) => onSettingsChange && onSettingsChange({ ...settings, colorScheme: e.target.value })}
            className={styles.select}
          >
            <option value="black">⚫ Classic Black</option>
            <option value="navy">🔵 Professional Navy</option>
            <option value="charcoal">⚪ Modern Charcoal</option>
            <option value="teal">🟢 Tech Teal</option>
            <option value="burgundy">🔴 Executive Burgundy</option>
            <option value="forest">🟢 Forest Green</option>
          </select>
          <div className={styles.settingDescription}>
            <span className={styles.infoText}>
              Choose colors that match your industry and personal brand
            </span>
          </div>
        </div>
      </div>
      
      <div className={styles.downloadSection}>
        <button 
          onClick={handleDownload}
          disabled={isGenerating}
          className={styles.downloadButton}
        >
          {isGenerating ? (
            <>
              <div className={styles.buttonSpinner}></div>
              Generating PDF...
            </>
          ) : (
            <>
              📥 Download PDF
            </>
          )}
        </button>
        
        {isGenerating && (
          <div className={styles.loadingIndicator}>
            <div className={styles.progressBar}>
              <div className={styles.progressFill}></div>
            </div>
            <span className={styles.loadingText}>
              Creating your professionally formatted CV...
            </span>
          </div>
        )}
      </div>
      
      <div className={styles.downloadInfo}>
        <p className={styles.infoNote}>
          💡 Your PDF will be optimized for {settings.pageLimit === 1 ? '1 page' : settings.pageLimit === 2 ? '2 pages' : 'multiple pages'} 
          using the {settings.template} template style.
        </p>
      </div>
    </div>
  );
};

export default DownloadControls;