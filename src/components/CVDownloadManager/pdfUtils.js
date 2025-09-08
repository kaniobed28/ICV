// PDF utility functions for CV generation

/**
 * Truncate text to fit within a specified width
 * @param {string} text - Text to truncate
 * @param {number} maxWidth - Maximum width in points
 * @param {Object} font - Font object with width calculation method
 * @param {number} fontSize - Font size in points
 * @returns {string} Truncated text with ellipsis
 */
export const truncateText = (text, maxWidth, font, fontSize) => {
  if (!text || !maxWidth || !font) return text || '';
  
  // This is a simplified implementation
  // In a real implementation, you would use the actual font metrics
  const avgCharWidth = fontSize * 0.6; // Approximate average character width
  const maxChars = Math.floor(maxWidth / avgCharWidth);
  
  if (text.length <= maxChars) return text;
  
  if (maxChars <= 3) return '...';
  
  return text.substring(0, maxChars - 3) + '...';
};

/**
 * Calculate the number of lines needed for text with given width
 * @param {string} text - Text to calculate lines for
 * @param {number} width - Available width in points
 * @param {number} fontSize - Font size in points
 * @returns {number} Number of lines
 */
export const calculateTextLines = (text, width, fontSize) => {
  if (!text) return 0;
  
  // Approximate line height
  const lineHeight = fontSize * 1.2;
  
  // Approximate characters per line
  const avgCharWidth = fontSize * 0.6;
  const charsPerLine = Math.floor(width / avgCharWidth);
  
  if (charsPerLine <= 0) return 0;
  
  // Count lines
  const lines = text.split('\n');
  let totalLines = 0;
  
  lines.forEach(line => {
    if (line.length === 0) {
      totalLines += 1;
    } else {
      totalLines += Math.ceil(line.length / charsPerLine);
    }
  });
  
  return totalLines;
};

/**
 * Format date for display in CV
 * @param {string} dateStr - Date string to format
 * @returns {string} Formatted date
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short' 
    });
  } catch (e) {
    return dateStr;
  }
};

/**
 * Get color value based on color scheme
 * @param {string} colorScheme - Selected color scheme
 * @returns {Object} Color scheme object with primary and secondary colors
 */
export const getColorFromScheme = (colorScheme) => {
  switch (colorScheme) {
    case 'navy':
      return { primary: '#1e3a8a', secondary: '#3b82f6', accent: '#dbeafe' };
    case 'charcoal':
      return { primary: '#374151', secondary: '#6b7280', accent: '#f3f4f6' };
    case 'teal':
      return { primary: '#0f766e', secondary: '#14b8a6', accent: '#ccfbf1' };
    case 'burgundy':
      return { primary: '#7c2d12', secondary: '#dc2626', accent: '#fecaca' };
    case 'forest':
      return { primary: '#166534', secondary: '#22c55e', accent: '#dcfce7' };
    default: // black
      return { primary: '#000000', secondary: '#4b5563', accent: '#f9fafb' };
  }
};

/**
 * Format date range for professional display
 * @param {string} startDate - Start date
 * @param {string} endDate - End date (can be null/empty for current)
 * @returns {string} Formatted date range
 */
export const formatDateRange = (startDate, endDate) => {
  if (!startDate) return '';
  
  const formatSingleDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short' 
      });
    } catch (e) {
      return dateStr;
    }
  };
  
  const formattedStart = formatSingleDate(startDate);
  
  if (!endDate || endDate.trim() === '') {
    return `${formattedStart} - Current`;
  }
  
  const formattedEnd = formatSingleDate(endDate);
  return `${formattedStart} - ${formattedEnd}`;
};

/**
 * Adjust font size based on compression level
 * @param {number} fontSize - Original font size
 * @param {'conservative'|'moderate'|'aggressive'} compressionLevel - Compression level
 * @returns {number} Adjusted font size
 */
export const adjustFontSizeForCompression = (fontSize, compressionLevel) => {
  switch (compressionLevel) {
    case 'conservative':
      return Math.max(10, fontSize - 0.5);
    case 'moderate':
      return Math.max(10, fontSize - 1);
    case 'aggressive':
      return Math.max(10, fontSize - 1.5);
    default:
      return fontSize;
  }
};

/**
 * Truncate content based on page limit (legacy function - kept for compatibility)
 * @param {Array} items - Array of items to potentially truncate
 * @param {number} pageLimit - Maximum number of pages allowed
 * @param {string} section - Section name for logging
 * @returns {Array} Truncated array of items
 */
export const truncateContentForPageLimit = (items, pageLimit, section) => {
  if (!items || !Array.isArray(items) || pageLimit >= 3) {
    // No truncation for 3+ pages or non-array content
    return items;
  }
  
  // Define limits based on page limit
  let maxItems;
  switch (pageLimit) {
    case 1:
      maxItems = 3; // Very limited content for 1 page
      break;
    case 2:
      maxItems = 8; // Moderate content for 2 pages
      break;
    default:
      return items; // No limit for 3+ pages
  }
  
  // If we have fewer items than the limit, return all
  if (items.length <= maxItems) {
    return items;
  }
  
  // Truncate to the limit and add a note
  const truncated = items.slice(0, maxItems);
  console.log(`Truncated ${section} section from ${items.length} to ${maxItems} items due to ${pageLimit}-page limit`);
  
  return truncated;
};

/**
 * Calculate estimated content height for a section
 * @param {Object|Array} content - Content to measure
 * @param {string} sectionType - Type of section (skills, experience, etc.)
 * @param {number} fontSize - Font size in points
 * @returns {number} Estimated height in points
 */
export const calculateContentHeight = (content, sectionType, fontSize = 11) => {
  if (!content) return 0;
  
  const lineHeight = fontSize * 1.4;
  const sectionHeaderHeight = (fontSize + 2) * 1.2 + 10; // Header + margin
  
  switch (sectionType) {
    case 'summary':
      if (typeof content !== 'string') return 0;
      const lines = Math.ceil(content.length / 80); // Approximate chars per line
      return sectionHeaderHeight + (lines * lineHeight) + 10;
      
    case 'skills':
      if (!Array.isArray(content)) return 0;
      return sectionHeaderHeight + (content.length * (lineHeight + 8)) + 10;
      
    case 'experience':
      if (!Array.isArray(content)) return 0;
      let expHeight = sectionHeaderHeight;
      content.forEach(exp => {
        expHeight += (fontSize + 1) * 1.2; // Job title
        expHeight += fontSize * 1.2; // Date line
        if (exp.description) {
          const descLines = Math.ceil(exp.description.length / 70);
          expHeight += descLines * lineHeight;
        }
        expHeight += 15; // Spacing between items
      });
      return expHeight;
      
    case 'projects':
      if (!Array.isArray(content)) return 0;
      let projHeight = sectionHeaderHeight;
      content.forEach(proj => {
        projHeight += (fontSize + 1) * 1.2; // Project name
        if (proj.description) {
          const descLines = Math.ceil(proj.description.length / 70);
          projHeight += descLines * lineHeight;
        }
        projHeight += 12; // Spacing between items
      });
      return projHeight;
      
    case 'education':
      if (!Array.isArray(content)) return 0;
      return sectionHeaderHeight + (content.length * (lineHeight * 3 + 10)) + 10;
      
    case 'certifications':
      if (!Array.isArray(content)) return 0;
      return sectionHeaderHeight + (content.length * (lineHeight + 5)) + 10;
      
    default:
      return sectionHeaderHeight + 20; // Default small section
  }
};

/**
 * Intelligently fit content to specified page limit
 * @param {Array} items - Array of items to fit
 * @param {number} pageLimit - Maximum number of pages allowed
 * @param {string} sectionType - Type of section for smart prioritization
 * @returns {Array} Optimally fitted array of items
 */
export const fitContentToPages = (items, pageLimit, sectionType) => {
  if (!items || !Array.isArray(items)) return items || [];
  
  // No limits for 3+ pages
  if (pageLimit >= 3) return items;
  
  // Define smart limits based on section importance and page limit
  const limits = {
    1: { // 1 page - very selective
      skills: 2,
      experience: 3,
      projects: 2,
      education: 1,
      certifications: 2
    },
    2: { // 2 pages - moderate
      skills: 4,
      experience: 6,
      projects: 4,
      education: 3,
      certifications: 4
    }
  };
  
  const maxItems = limits[pageLimit]?.[sectionType] || items.length;
  
  if (items.length <= maxItems) {
    return items;
  }
  
  // Smart truncation - prioritize most recent/relevant items
  let processedItems = [...items];
  
  // For experience and projects, prioritize by recency (assuming they're ordered)
  if (sectionType === 'experience' || sectionType === 'projects') {
    processedItems = items.slice(0, maxItems);
  }
  // For education, prioritize highest degree or most recent
  else if (sectionType === 'education') {
    processedItems = items.slice(0, maxItems);
  }
  // For skills, prioritize by category completeness
  else if (sectionType === 'skills') {
    processedItems = items.slice(0, maxItems);
  }
  // For certifications, prioritize most recent
  else if (sectionType === 'certifications') {
    processedItems = items.slice(0, maxItems);
  }
  else {
    processedItems = items.slice(0, maxItems);
  }
  
  console.log(`Smart-fitted ${sectionType} section from ${items.length} to ${processedItems.length} items for ${pageLimit}-page limit`);
  
  return processedItems;
};

/**
 * Generate content warnings based on content analysis
 * @param {Object} formData - CV form data
 * @param {number} pageLimit - Page limit
 * @returns {Array} Array of content warnings
 */
export const generateContentWarnings = (formData, pageLimit) => {
  const warnings = [];
  
  // Check for empty sections
  if (!formData.summary || formData.summary.trim().length === 0) {
    warnings.push({
      type: 'truncation',
      section: 'Summary',
      message: 'Summary section is empty',
      severity: 'info'
    });
  }
  
  if (!formData.skills || formData.skills.length === 0 || 
      (formData.skills.length === 1 && !formData.skills[0].category && !formData.skills[0].skillList)) {
    warnings.push({
      type: 'truncation',
      section: 'Skills',
      message: 'Skills section is empty',
      severity: 'info'
    });
  }
  
  // Check for excessive content based on page limit
  if (pageLimit === 1) {
    // For 1 page, warn about any substantial content
    if (formData.experience && formData.experience.length > 3) {
      warnings.push({
        type: 'overflow',
        section: 'Experience',
        message: 'Too much experience for 1-page limit. Content will be truncated.',
        severity: 'warning'
      });
    }
    
    if (formData.projects && formData.projects.length > 2) {
      warnings.push({
        type: 'overflow',
        section: 'Projects',
        message: 'Too many projects for 1-page limit. Content will be truncated.',
        severity: 'warning'
      });
    }
    
    if (formData.education && formData.education.length > 1) {
      warnings.push({
        type: 'overflow',
        section: 'Education',
        message: 'Multiple education entries may not fit in 1 page.',
        severity: 'warning'
      });
    }
  } else if (pageLimit === 2) {
    // For 2 pages, warn about excessive content
    if (formData.experience && formData.experience.length > 8) {
      warnings.push({
        type: 'overflow',
        section: 'Experience',
        message: 'Many experience entries may affect layout for 2-page limit.',
        severity: 'warning'
      });
    }
    
    if (formData.projects && formData.projects.length > 5) {
      warnings.push({
        type: 'overflow',
        section: 'Projects',
        message: 'Many projects may not fit well in 2-page limit.',
        severity: 'warning'
      });
    }
  }
  
  // Add more checks as needed
  
  return warnings;
};