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
 * @param {'black'|'navy'|'charcoal'} colorScheme - Selected color scheme
 * @returns {string} Color value in hex format
 */
export const getColorFromScheme = (colorScheme) => {
  switch (colorScheme) {
    case 'navy':
      return '#000080';
    case 'charcoal':
      return '#36454F';
    default:
      return '#000000';
  }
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
  
  // Check for excessive content
  if (formData.experience && formData.experience.length > 10) {
    warnings.push({
      type: 'overflow',
      section: 'Experience',
      message: 'Too many experience entries may affect layout',
      severity: 'warning'
    });
  }
  
  // Add more checks as needed
  
  return warnings;
};