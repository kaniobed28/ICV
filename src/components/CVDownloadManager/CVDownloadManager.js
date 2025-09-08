// CVDownloadManager.js - Main container component for CV download functionality
import React, { useState, useEffect } from 'react';
import { pdf } from '@react-pdf/renderer';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import PDFDocument from './PDFDocument';
import DownloadControls from './DownloadControls';
import { DEFAULT_DOWNLOAD_SETTINGS } from './downloadTypes';
import { sanitizeFormData } from './dataSanitizer';
import styles from './CVDownloadManager.module.css';

const CVDownloadManager = ({ formData, jobDescription }) => {
  const [settings, setSettings] = useState(DEFAULT_DOWNLOAD_SETTINGS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);

  // Load saved settings from localStorage on component mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('cvDownloadSettings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings({ ...DEFAULT_DOWNLOAD_SETTINGS, ...parsedSettings });
      } catch (e) {
        console.warn('Failed to parse saved settings', e);
      }
    }
  }, []);

  // Save settings to localStorage when they change
  useEffect(() => {
    localStorage.setItem('cvDownloadSettings', JSON.stringify(settings));
  }, [settings]);

  const handlePageLimitChange = (pageLimit) => {
    setSettings(prev => ({ ...prev, pageLimit }));
  };

  const handleTemplateChange = (template) => {
    setSettings(prev => ({ ...prev, template }));
  };

  const handleSettingsChange = (newSettings) => {
    setSettings(newSettings);
  };

  // Alternative PDF generation using jsPDF (fallback method)
  const generatePDFWithJsPDF = async (downloadSettings) => {
    const sanitizedData = sanitizeFormData(formData);
    
    // Create a temporary HTML element with CV content
    const tempDiv = document.createElement('div');
    tempDiv.style.position = 'absolute';
    tempDiv.style.left = '-9999px';
    tempDiv.style.top = '-9999px';
    tempDiv.style.width = '210mm'; // A4 width
    tempDiv.style.backgroundColor = 'white';
    tempDiv.style.padding = '20px';
    tempDiv.style.fontFamily = 'Arial, sans-serif';
    tempDiv.style.fontSize = '12px';
    tempDiv.style.lineHeight = '1.4';
    
    // Generate HTML content
    const htmlContent = `
      <div style="max-width: 170mm;">
        <h1 style="margin: 0 0 10px 0; font-size: 24px; color: #333;">${sanitizedData.personalInfo.fullName || 'Your Name'}</h1>
        <div style="margin-bottom: 15px; color: #666;">
          ${sanitizedData.personalInfo.email ? `<div>Email: ${sanitizedData.personalInfo.email}</div>` : ''}
          ${sanitizedData.personalInfo.phone ? `<div>Phone: ${sanitizedData.personalInfo.phone}</div>` : ''}
          ${sanitizedData.personalInfo.location ? `<div>Location: ${sanitizedData.personalInfo.location}</div>` : ''}
          ${sanitizedData.personalInfo.linkedin ? `<div>LinkedIn: ${sanitizedData.personalInfo.linkedin}</div>` : ''}
        </div>
        
        ${sanitizedData.summary ? `
          <h2 style="margin: 20px 0 10px 0; font-size: 16px; color: #333; border-bottom: 1px solid #ccc;">Summary</h2>
          <p style="margin: 0 0 15px 0;">${sanitizedData.summary}</p>
        ` : ''}
        
        ${sanitizedData.skills && sanitizedData.skills.length > 0 ? `
          <h2 style="margin: 20px 0 10px 0; font-size: 16px; color: #333; border-bottom: 1px solid #ccc;">Skills</h2>
          <div style="margin: 0 0 15px 0;">
            ${sanitizedData.skills.map(skill => `<span style="display: inline-block; margin: 2px 8px 2px 0; padding: 2px 8px; background: #f0f0f0; border-radius: 3px; font-size: 11px;">${skill.skillName}</span>`).join('')}
          </div>
        ` : ''}
        
        ${sanitizedData.experience && sanitizedData.experience.length > 0 ? `
          <h2 style="margin: 20px 0 10px 0; font-size: 16px; color: #333; border-bottom: 1px solid #ccc;">Experience</h2>
          ${sanitizedData.experience.map(exp => `
            <div style="margin: 0 0 15px 0;">
              <h3 style="margin: 0 0 5px 0; font-size: 14px; color: #333;">${exp.jobTitle} at ${exp.company}</h3>
              <div style="margin: 0 0 5px 0; color: #666; font-size: 11px;">${exp.startDate} - ${exp.endDate || 'Present'}</div>
              ${exp.description ? `<p style="margin: 0; font-size: 11px;">${exp.description}</p>` : ''}
            </div>
          `).join('')}
        ` : ''}
        
        ${sanitizedData.projects && sanitizedData.projects.length > 0 ? `
          <h2 style="margin: 20px 0 10px 0; font-size: 16px; color: #333; border-bottom: 1px solid #ccc;">Projects</h2>
          ${sanitizedData.projects.map(project => `
            <div style="margin: 0 0 15px 0;">
              <h3 style="margin: 0 0 5px 0; font-size: 14px; color: #333;">${project.projectName}</h3>
              ${project.description ? `<p style="margin: 0; font-size: 11px;">${project.description}</p>` : ''}
            </div>
          `).join('')}
        ` : ''}
        
        ${sanitizedData.education && sanitizedData.education.length > 0 ? `
          <h2 style="margin: 20px 0 10px 0; font-size: 16px; color: #333; border-bottom: 1px solid #ccc;">Education</h2>
          ${sanitizedData.education.map(edu => `
            <div style="margin: 0 0 15px 0;">
              <h3 style="margin: 0 0 5px 0; font-size: 14px; color: #333;">${edu.degree} - ${edu.institution}</h3>
              <div style="margin: 0 0 5px 0; color: #666; font-size: 11px;">${edu.graduationDate}</div>
            </div>
          `).join('')}
        ` : ''}
      </div>
    `;
    
    tempDiv.innerHTML = htmlContent;
    document.body.appendChild(tempDiv);
    
    try {
      // Convert to canvas
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });
      
      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      // Download
      pdf.save(`cv-${new Date().toISOString().slice(0, 10)}.pdf`);
      
    } finally {
      document.body.removeChild(tempDiv);
    }
  };

  const handleDownload = async (downloadSettings) => {
    setIsGenerating(true);
    setError(null);
    
    try {
      // Try react-pdf first
      const sanitizedData = sanitizeFormData(formData);
      const doc = <PDFDocument formData={sanitizedData} settings={downloadSettings} />;
      const asPdf = pdf();
      asPdf.updateContainer(doc);
      const blob = await asPdf.toBlob();
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cv-${new Date().toISOString().slice(0, 10)}.pdf`;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up
      URL.revokeObjectURL(url);
      
      console.log('PDF downloaded successfully');
    } catch (err) {
      console.error('Error generating PDF with react-pdf:', err);
      
      // If react-pdf fails, try jsPDF fallback
      try {
        console.log('Trying fallback PDF generation...');
        await generatePDFWithJsPDF(downloadSettings);
        console.log('PDF generated successfully with fallback method');
      } catch (fallbackErr) {
        console.error('Error with fallback PDF generation:', fallbackErr);
        
        // Handle different types of errors with specific messages
        if (err.message && (err.message.includes('WebAssembly') || err.message.includes('yoga'))) {
          setError('Failed to generate PDF due to a technical issue with the layout engine. The fallback method also failed. Please try refreshing the page or using a different browser.');
        } else if (err.message && err.message.includes('memory')) {
          setError('Failed to generate PDF due to memory constraints. Please try reducing the amount of content in your CV or using a different browser.');
        } else if (err.message && err.message.includes('AbortError')) {
          setError('PDF generation was interrupted. Please try again.');
        } else {
          setError('Failed to generate PDF with both methods. Please try again or reduce the amount of content in your CV.');
        }
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // Alternative download method using jsPDF directly
  const handleDownloadFallback = async (downloadSettings) => {
    setIsGenerating(true);
    setError(null);
    
    try {
      await generatePDFWithJsPDF(downloadSettings);
      console.log('PDF generated successfully with jsPDF fallback');
    } catch (err) {
      console.error('Error generating PDF (jsPDF fallback):', err);
      setError('Failed to generate PDF with the alternative method. Please try reducing the amount of content in your CV or using a different browser.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Add a button for fallback method in error message
  const renderErrorWithFallback = () => {
    if (!error) return null;
    
    return (
      <div className={styles.error}>
        <p>{error}</p>
        <div className={styles.errorActions}>
          <button 
            onClick={() => handleDownloadFallback(settings)}
            className={styles.fallbackButton}
          >
            Try Alternative Method
          </button>
        </div>
        <div className={styles.errorHelp}>
          <p>If you continue to experience issues, try:</p>
          <ul>
            <li>Refreshing the page</li>
            <li>Using a different browser</li>
            <li>Reducing the amount of content in your CV</li>
            <li>Clearing your browser cache</li>
          </ul>
        </div>
      </div>
    );
  };

  // Update the render to use the new error display
  // In the return statement, replace {error && (...)} with {renderErrorWithFallback()}

  return (
    <div className={styles.cvDownloadManager}>
      <DownloadControls
        onDownload={handleDownload}
        isGenerating={isGenerating}
        settings={settings}
        onPageLimitChange={handlePageLimitChange}
        onTemplateChange={handleTemplateChange}
        onSettingsChange={handleSettingsChange}
        formData={formData}
      />
                
      {/* Note about downloading with invalid data */}
      <div className={styles.note}>
        <p>💡 <strong>Smart PDF Generation:</strong> Invalid URLs and empty fields are automatically cleaned up. 
        Content is intelligently fitted to your selected page limit.</p>
      </div>
      
      {renderErrorWithFallback()}
      
      <div className={styles.info}>
        <h4>Professional CV Templates & Features</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
          <div>
            <strong>Layout Options:</strong>
            <ul style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
              <li><strong>Classic:</strong> Traditional single-column, universal appeal</li>
              <li><strong>Modern:</strong> Two-column with accent colors, tech-focused</li>
              <li><strong>Minimal:</strong> Ultra-clean with maximum white space</li>
              <li><strong>Executive:</strong> Formal layout for senior leadership</li>
            </ul>
          </div>
          <div>
            <strong>Specialized Templates:</strong>
            <ul style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
              <li><strong>Creative:</strong> Bold design for creative industries</li>
              <li><strong>Technical:</strong> Structured layout for engineering roles</li>
              <li><strong>Academic:</strong> Research-focused for academic positions</li>
              <li><strong>Compact:</strong> Dense layout maximizing content</li>
            </ul>
          </div>
        </div>
        <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'rgba(0, 123, 255, 0.05)', borderRadius: '6px' }}>
          <strong>✨ Enhanced Features:</strong>
          <ul style={{ marginTop: '0.5rem', fontSize: '0.9rem', columns: 2, columnGap: '2rem' }}>
            <li>Smart date formatting (no more "Present")</li>
            <li>Professional color schemes</li>
            <li>Intelligent content prioritization</li>
            <li>Template-specific section naming</li>
            <li>Visual skill tags and highlights</li>
            <li>Proper typography hierarchy</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CVDownloadManager;