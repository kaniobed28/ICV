// Job Description Service - handles job description analysis and management

/**
 * Analyzes a job description to extract key information
 * @param {string} jobDescription - The job description text
 * @returns {Object} Analysis results with keywords, skills, and requirements
 */
export const analyzeJobDescription = (jobDescription) => {
  if (!jobDescription || typeof jobDescription !== 'string') {
    throw new Error('Job description must be a non-empty string');
  }

  const text = jobDescription.toLowerCase();
  
  // Extract common skill keywords
  const skillKeywords = [
    'javascript', 'react', 'node.js', 'python', 'java', 'sql', 'html', 'css',
    'typescript', 'angular', 'vue', 'mongodb', 'postgresql', 'aws', 'docker',
    'kubernetes', 'git', 'agile', 'scrum', 'rest', 'api', 'microservices',
    'machine learning', 'data analysis', 'project management', 'leadership'
  ];

  const foundSkills = skillKeywords.filter(skill => 
    text.includes(skill.toLowerCase())
  );

  // Extract experience requirements
  const experienceMatch = text.match(/(\d+)[\s-]*(?:years?|yrs?)[\s\w]*(?:experience|exp)/i);
  const experienceYears = experienceMatch ? parseInt(experienceMatch[1]) : null;

  // Extract education requirements
  const educationKeywords = ['bachelor', 'master', 'phd', 'degree', 'diploma', 'certification'];
  const foundEducation = educationKeywords.filter(edu => text.includes(edu));

  // Extract company and position info
  const companyMatch = jobDescription.match(/(?:company|organization|employer):\s*([^\n\r]+)/i);
  const positionMatch = jobDescription.match(/(?:position|role|title|job):\s*([^\n\r]+)/i) ||
                       jobDescription.split('\n')[0]; // First line often contains position

  return {
    keywords: foundSkills,
    experienceYears,
    education: foundEducation,
    company: companyMatch ? companyMatch[1].trim() : null,
    position: typeof positionMatch === 'string' ? positionMatch.trim() : 
              (positionMatch ? positionMatch[1].trim() : null),
    wordCount: jobDescription.split(/\s+/).length,
    analyzedAt: new Date().toISOString()
  };
};

/**
 * Validates job description content
 * @param {string} jobDescription - The job description text
 * @returns {Object} Validation result with isValid flag and errors
 */
export const validateJobDescription = (jobDescription) => {
  const errors = [];
  
  if (!jobDescription) {
    errors.push('Job description is required');
  } else if (typeof jobDescription !== 'string') {
    errors.push('Job description must be text');
  } else {
    const wordCount = jobDescription.trim().split(/\s+/).length;
    
    if (wordCount < 10) {
      errors.push('Job description is too short (minimum 10 words)');
    }
    
    if (wordCount > 2000) {
      errors.push('Job description is too long (maximum 2000 words)');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    wordCount: jobDescription ? jobDescription.trim().split(/\s+/).length : 0
  };
};

/**
 * Extracts key requirements from job description
 * @param {string} jobDescription - The job description text
 * @returns {Array} Array of requirement strings
 */
export const extractRequirements = (jobDescription) => {
  if (!jobDescription) return [];

  const requirements = [];
  const lines = jobDescription.split('\n');
  
  // Look for bullet points or numbered lists
  const requirementPatterns = [
    /^[\s]*[-•*]\s*(.+)$/,  // Bullet points
    /^[\s]*\d+[\.)]\s*(.+)$/, // Numbered lists
    /^[\s]*[a-z][\.)]\s*(.+)$/i // Lettered lists
  ];

  lines.forEach(line => {
    requirementPatterns.forEach(pattern => {
      const match = line.match(pattern);
      if (match && match[1].trim().length > 5) {
        requirements.push(match[1].trim());
      }
    });
  });

  // If no structured requirements found, look for sentences with requirement keywords
  if (requirements.length === 0) {
    const requirementKeywords = ['must', 'required', 'should', 'need', 'experience', 'knowledge'];
    const sentences = jobDescription.split(/[.!?]+/);
    
    sentences.forEach(sentence => {
      const lowerSentence = sentence.toLowerCase();
      if (requirementKeywords.some(keyword => lowerSentence.includes(keyword))) {
        const trimmed = sentence.trim();
        if (trimmed.length > 10 && trimmed.length < 200) {
          requirements.push(trimmed);
        }
      }
    });
  }

  return requirements.slice(0, 10); // Limit to 10 requirements
};

/**
 * Generates a summary of the job description
 * @param {string} jobDescription - The job description text
 * @returns {string} Brief summary of the job
 */
export const generateJobSummary = (jobDescription) => {
  if (!jobDescription) return '';

  const analysis = analyzeJobDescription(jobDescription);
  const requirements = extractRequirements(jobDescription);
  
  let summary = '';
  
  if (analysis.position) {
    summary += `Position: ${analysis.position}. `;
  }
  
  if (analysis.company) {
    summary += `Company: ${analysis.company}. `;
  }
  
  if (analysis.experienceYears) {
    summary += `Requires ${analysis.experienceYears} years of experience. `;
  }
  
  if (analysis.keywords.length > 0) {
    summary += `Key skills: ${analysis.keywords.slice(0, 5).join(', ')}. `;
  }
  
  if (requirements.length > 0) {
    summary += `${requirements.length} specific requirements identified.`;
  }

  return summary || 'Job description analysis completed.';
};