// Data models for CV Download functionality

/**
 * @typedef {Object} DownloadSettings
 * @property {'classic'|'modern'|'minimal'|'executive'} template - Selected template
 * @property {number} pageLimit - Maximum number of pages (1, 2, 3+)
 * @property {number} fontSize - Font size in points (10-14)
 * @property {Object} margins - Page margins
 * @property {number} margins.top - Top margin in points
 * @property {number} margins.bottom - Bottom margin in points
 * @property {number} margins.left - Left margin in points
 * @property {number} margins.right - Right margin in points
 * @property {Object} spacing - Spacing settings
 * @property {number} spacing.sectionGap - Gap between sections in points
 * @property {number} spacing.lineHeight - Line height multiplier
 * @property {Object} smartFitting - Smart fitting settings
 * @property {boolean} smartFitting.enabled - Whether smart fitting is enabled
 * @property {boolean} smartFitting.prioritizeJobRelevant - Prioritize job-relevant content
 * @property {'conservative'|'moderate'|'aggressive'} smartFitting.compressionLevel - Compression level
 * @property {'black'|'navy'|'charcoal'} colorScheme - Color scheme
 */

/**
 * @typedef {Object} ContentWarning
 * @property {'overflow'|'truncation'|'compression'} type - Type of warning
 * @property {string} section - Section with the issue
 * @property {string} message - Warning message
 * @property {'info'|'warning'|'error'} severity - Severity level
 */

/**
 * @typedef {Object} PreviewData
 * @property {Blob} pdfBlob - Generated PDF blob
 * @property {number} pageCount - Number of pages in the PDF
 * @property {ContentWarning[]} contentWarnings - Content warnings
 * @property {Date} generatedAt - When the preview was generated
 * @property {DownloadSettings} settings - Settings used for generation
 */

/**
 * @typedef {Object} UserPreferences
 * @property {string} defaultTemplate - Default template
 * @property {number} defaultPageLimit - Default page limit
 * @property {DownloadSettings} defaultSettings - Default download settings
 * @property {Date} savedAt - When preferences were saved
 */

// Default settings
export const DEFAULT_DOWNLOAD_SETTINGS = {
  template: 'classic',
  pageLimit: 2,
  fontSize: 11,
  margins: {
    top: 30,
    bottom: 30,
    left: 35,
    right: 35
  },
  spacing: {
    sectionGap: 12,
    lineHeight: 1.3
  },
  smartFitting: {
    enabled: true,
    prioritizeJobRelevant: true,
    compressionLevel: 'moderate',
    preventOverflow: true
  },
  colorScheme: 'black'
};

// Template options
export const TEMPLATE_OPTIONS = [
  { id: 'classic', name: 'Classic', description: 'Traditional single-column layout with clean typography' },
  { id: 'modern', name: 'Modern', description: 'Two-column layout with accent colors and modern styling' },
  { id: 'minimal', name: 'Minimal', description: 'Ultra-clean design with maximum white space' },
  { id: 'executive', name: 'Executive', description: 'Formal layout optimized for senior leadership roles' },
  { id: 'creative', name: 'Creative', description: 'Bold design with visual elements for creative industries' },
  { id: 'technical', name: 'Technical', description: 'Structured layout perfect for engineering and tech roles' },
  { id: 'academic', name: 'Academic', description: 'Research-focused layout for academic and scientific positions' },
  { id: 'compact', name: 'Compact', description: 'Dense layout that maximizes content in minimal space' }
];

// Page limit options
export const PAGE_LIMIT_OPTIONS = [
  { value: 1, label: '1 Page' },
  { value: 2, label: '2 Pages' },
  { value: 3, label: '3+ Pages' }
];

// Font size options
export const FONT_SIZE_OPTIONS = [
  { value: 10, label: '10pt (Small)' },
  { value: 11, label: '11pt (Standard)' },
  { value: 12, label: '12pt (Large)' },
  { value: 13, label: '13pt (Very Large)' },
  { value: 14, label: '14pt (Maximum)' }
];

// Color scheme options
export const COLOR_SCHEME_OPTIONS = [
  { id: 'black', name: 'Classic Black', description: 'Traditional black text on white' },
  { id: 'navy', name: 'Professional Navy', description: 'Deep navy blue for corporate environments' },
  { id: 'charcoal', name: 'Modern Charcoal', description: 'Sophisticated dark gray' },
  { id: 'teal', name: 'Tech Teal', description: 'Modern teal accent for tech roles' },
  { id: 'burgundy', name: 'Executive Burgundy', description: 'Rich burgundy for senior positions' },
  { id: 'forest', name: 'Forest Green', description: 'Professional green for consulting/finance' }
];