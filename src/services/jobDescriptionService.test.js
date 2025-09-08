// Unit tests for jobDescriptionService

import {
  analyzeJobDescription,
  validateJobDescription,
  extractRequirements,
  generateJobSummary
} from './jobDescriptionService';

describe('jobDescriptionService', () => {
  describe('analyzeJobDescription', () => {
    it('should analyze a job description and extract key information', () => {
      const jobDescription = `
        Software Engineer Position
        Company: Tech Corp
        
        We are looking for a JavaScript developer with 3 years experience.
        Must have React, Node.js, and SQL skills.
        Bachelor's degree required.
      `;

      const result = analyzeJobDescription(jobDescription);

      expect(result.keywords).toContain('javascript');
      expect(result.keywords).toContain('react');
      expect(result.keywords).toContain('node.js');
      expect(result.keywords).toContain('sql');
      expect(result.experienceYears).toBe(3);
      expect(result.education).toContain('bachelor');
      expect(result.wordCount).toBeGreaterThan(0);
      expect(result.analyzedAt).toBeDefined();
    });

    it('should handle job descriptions without structured information', () => {
      const jobDescription = 'Looking for a great developer to join our team.';
      const result = analyzeJobDescription(jobDescription);

      expect(result.keywords).toEqual([]);
      expect(result.experienceYears).toBeNull();
      expect(result.education).toEqual([]);
      expect(result.wordCount).toBe(10);
    });

    it('should throw error for invalid input', () => {
      expect(() => analyzeJobDescription(null)).toThrow('Job description must be a non-empty string');
      expect(() => analyzeJobDescription('')).toThrow('Job description must be a non-empty string');
      expect(() => analyzeJobDescription(123)).toThrow('Job description must be a non-empty string');
    });
  });

  describe('validateJobDescription', () => {
    it('should validate a proper job description', () => {
      const jobDescription = 'This is a valid job description with enough words to pass validation requirements.';
      const result = validateJobDescription(jobDescription);

      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual([]);
      expect(result.wordCount).toBe(13);
    });

    it('should reject empty job descriptions', () => {
      const result = validateJobDescription('');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Job description is required');
    });

    it('should reject job descriptions that are too short', () => {
      const result = validateJobDescription('Too short');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Job description is too short (minimum 10 words)');
    });

    it('should reject job descriptions that are too long', () => {
      const longDescription = 'word '.repeat(2001);
      const result = validateJobDescription(longDescription);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Job description is too long (maximum 2000 words)');
    });

    it('should reject non-string input', () => {
      const result = validateJobDescription(123);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Job description must be text');
    });
  });

  describe('extractRequirements', () => {
    it('should extract bullet point requirements', () => {
      const jobDescription = `
        Requirements:
        • 3+ years of JavaScript experience
        • Knowledge of React framework
        • Bachelor's degree in Computer Science
        • Strong communication skills
      `;

      const requirements = extractRequirements(jobDescription);

      expect(requirements).toHaveLength(4);
      expect(requirements[0]).toBe('3+ years of JavaScript experience');
      expect(requirements[1]).toBe('Knowledge of React framework');
    });

    it('should extract numbered requirements', () => {
      const jobDescription = `
        Requirements:
        1. Experience with Python programming
        2. Knowledge of machine learning
        3. PhD in relevant field
      `;

      const requirements = extractRequirements(jobDescription);

      expect(requirements).toHaveLength(3);
      expect(requirements[0]).toBe('Experience with Python programming');
    });

    it('should extract requirements from sentences when no structured list exists', () => {
      const jobDescription = `
        We need someone with experience in web development.
        The candidate must have knowledge of databases.
        Strong problem-solving skills are required.
      `;

      const requirements = extractRequirements(jobDescription);

      expect(requirements.length).toBeGreaterThan(0);
      expect(requirements.some(req => req.includes('experience'))).toBe(true);
    });

    it('should return empty array for empty input', () => {
      const requirements = extractRequirements('');
      expect(requirements).toEqual([]);
    });

    it('should limit requirements to 10 items', () => {
      const jobDescription = `
        Requirements:
        ${Array.from({ length: 15 }, (_, i) => `• Requirement ${i + 1}`).join('\n')}
      `;

      const requirements = extractRequirements(jobDescription);
      expect(requirements).toHaveLength(10);
    });
  });

  describe('generateJobSummary', () => {
    it('should generate a comprehensive summary', () => {
      const jobDescription = `
        Senior Software Engineer
        Company: Tech Innovations Inc
        
        We are seeking a JavaScript developer with 5 years experience.
        Requirements:
        • React expertise
        • Node.js knowledge
        • Bachelor's degree required
      `;

      const summary = generateJobSummary(jobDescription);

      expect(summary).toContain('5 years of experience');
      expect(summary).toContain('javascript');
      expect(summary).toContain('react');
      expect(summary).toContain('requirements identified');
    });

    it('should handle minimal job descriptions', () => {
      const jobDescription = 'Looking for a developer.';
      const summary = generateJobSummary(jobDescription);

      expect(summary).toBe('Job description analysis completed.');
    });

    it('should return empty string for empty input', () => {
      const summary = generateJobSummary('');
      expect(summary).toBe('');
    });
  });
});