// dataSanitizer.js - Utility functions to sanitize form data for PDF generation

/**
 * Sanitize a URL by removing or fixing common issues
 * @param {string} url - The URL to sanitize
 * @returns {string} - The sanitized URL
 */
export const sanitizeUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  
  // Trim whitespace
  url = url.trim();
  
  // If it's already a valid URL, return as is
  try {
    new URL(url);
    return url;
  } catch (e) {
    // Not a valid URL, try to fix it
  }
  
  // Add https:// if missing common prefixes
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    // Only try to fix URLs that look like they could be valid domains
    if (url.includes('.') && !url.includes(' ') && url.length > 3) {
      url = 'https://' + url;
      
      // Try to create a valid URL
      try {
        new URL(url);
        return url;
      } catch (e) {
        // If we still can't make it valid, return empty string
        return '';
      }
    }
  }
  
  // If we can't fix it, return empty string
  return '';
};

/**
 * Sanitize an email address
 * @param {string} email - The email to sanitize
 * @returns {string} - The sanitized email
 */
export const sanitizeEmail = (email) => {
  if (!email || typeof email !== 'string') return '';
  
  // Trim whitespace
  email = email.trim();
  
  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailRegex.test(email)) {
    return email;
  }
  
  // If invalid, return empty string
  return '';
};

/**
 * Sanitize form data for PDF generation
 * @param {Object} formData - The form data to sanitize
 * @returns {Object} - The sanitized form data
 */
export const sanitizeFormData = (formData) => {
  if (!formData) return {};
  
  // Create a deep copy of the form data
  const sanitizedData = JSON.parse(JSON.stringify(formData));
  
  // Sanitize personal info
  if (sanitizedData.personalInfo) {
    sanitizedData.personalInfo.email = sanitizeEmail(sanitizedData.personalInfo.email);
    sanitizedData.personalInfo.portfolio = sanitizeUrl(sanitizedData.personalInfo.portfolio);
    sanitizedData.personalInfo.linkedin = sanitizeUrl(sanitizedData.personalInfo.linkedin);
    sanitizedData.personalInfo.github = sanitizeUrl(sanitizedData.personalInfo.github);
  }
  
  // Sanitize project links
  if (sanitizedData.projects && Array.isArray(sanitizedData.projects)) {
    sanitizedData.projects = sanitizedData.projects.map(project => ({
      ...project,
      projectLink: sanitizeUrl(project.projectLink)
    }));
  }
  
  // Sanitize certification links
  if (sanitizedData.certifications && Array.isArray(sanitizedData.certifications)) {
    sanitizedData.certifications = sanitizedData.certifications.map(cert => ({
      ...cert,
      certLink: sanitizeUrl(cert.certLink)
    }));
  }
  
  return sanitizedData;
};