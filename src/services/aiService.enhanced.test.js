// Unit tests for enhanced aiService methods

import {
  parseJobAdaptedCV,
  generateJobBasedCV,
  analyzeJobDescription
} from './aiService';

// Mock fetch globally
global.fetch = jest.fn();

describe('Enhanced aiService', () => {
  beforeEach(() => {
    fetch.mockClear();
    process.env.REACT_APP_GEMINI_API_KEY = 'test-api-key';
  });

  afterEach(() => {
    delete process.env.REACT_APP_GEMINI_API_KEY;
  });

  describe('parseJobAdaptedCV', () => {
    const mockJobAdaptedResponse = {
      candidates: [{
        content: {
          parts: [{
            text: JSON.stringify({
              cvData: {
                personalInfo: {
                  fullName: 'John Doe',
                  email: 'john@example.com'
                },
                summary: 'Experienced React developer',
                skills: [{
                  category: 'Frontend',
                  skillList: 'React, JavaScript, TypeScript'
                }],
                experience: [],
                projects: [],
                education: [],
                certifications: [],
                extracurricular: '',
                languages: '',
                interests: ''
              },
              adaptationFeedback: {
                skillsEmphasized: ['React', 'JavaScript'],
                experienceHighlighted: [],
                keywordsAdded: ['TypeScript'],
                sectionsReordered: false,
                matchScore: 85,
                suggestions: ['Consider adding more React projects']
              }
            })
          }]
        }
      }]
    };

    it('should successfully parse job-adapted CV', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockJobAdaptedResponse
      });

      const result = await parseJobAdaptedCV(
        'John Doe, React developer with 3 years experience',
        'Looking for a React developer with TypeScript experience'
      );

      expect(result.cvData.personalInfo.fullName).toBe('John Doe');
      expect(result.adaptationFeedback.matchScore).toBe(85);
      expect(result.adaptationFeedback.skillsEmphasized).toContain('React');
      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('should throw error for missing CV text', async () => {
      await expect(parseJobAdaptedCV('', 'Job description')).rejects.toThrow(
        'CV text is required and must be a non-empty string'
      );
    });

    it('should throw error for missing job description', async () => {
      await expect(parseJobAdaptedCV('CV text', '')).rejects.toThrow(
        'Job description is required and must be a non-empty string'
      );
    });

    it('should throw error when API key is missing', async () => {
      delete process.env.REACT_APP_GEMINI_API_KEY;
      
      await expect(parseJobAdaptedCV('CV text', 'Job description')).rejects.toThrow(
        'Gemini API key is not configured'
      );
    });

    it('should handle API errors gracefully', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 403,
        statusText: 'Forbidden',
        json: async () => ({ error: { message: 'Invalid API key' } })
      });

      await expect(parseJobAdaptedCV('CV text', 'Job description')).rejects.toThrow(
        'API key is invalid or has insufficient permissions'
      );
    });

    it('should handle invalid JSON response', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          candidates: [{
            content: {
              parts: [{
                text: 'Invalid JSON response'
              }]
            }
          }]
        })
      });

      await expect(parseJobAdaptedCV('CV text', 'Job description')).rejects.toThrow(
        'No valid JSON found in API response'
      );
    });

    it('should validate and normalize response data', async () => {
      const incompleteResponse = {
        candidates: [{
          content: {
            parts: [{
              text: JSON.stringify({
                cvData: {
                  personalInfo: { fullName: 'John Doe' },
                  summary: 'Developer'
                  // Missing other required fields
                }
                // Missing adaptationFeedback
              })
            }]
          }
        }]
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => incompleteResponse
      });

      const result = await parseJobAdaptedCV('CV text', 'Job description');

      // Should have normalized the data
      expect(result.cvData.skills).toEqual([]);
      expect(result.cvData.experience).toEqual([]);
      expect(result.adaptationFeedback.skillsEmphasized).toEqual([]);
      expect(result.adaptationFeedback.matchScore).toBe(0);
    });
  });

  describe('generateJobBasedCV', () => {
    const mockJobBasedResponse = {
      candidates: [{
        content: {
          parts: [{
            text: JSON.stringify({
              cvData: {
                personalInfo: {
                  fullName: 'Jane Smith',
                  email: 'jane@example.com'
                },
                summary: 'Aspiring React developer seeking opportunities',
                skills: [{
                  category: 'Frontend',
                  skillList: 'React, JavaScript, HTML, CSS'
                }],
                experience: [{
                  titleCompany: '[Your Previous Role] at [Company Name]',
                  locationDates: '[Location] | [Start Date] - [End Date]',
                  description: '[Describe your relevant experience here]'
                }],
                projects: [],
                education: [],
                certifications: [],
                extracurricular: '',
                languages: '',
                interests: ''
              },
              generationFeedback: {
                templatedSections: ['experience', 'projects'],
                requiredCustomization: ['Replace placeholder text with actual experience'],
                jobMatchAreas: ['React development', 'Frontend skills'],
                suggestions: ['Add portfolio projects', 'Include relevant coursework']
              }
            })
          }]
        }
      }]
    };

    it('should successfully generate job-based CV', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockJobBasedResponse
      });

      const personalInfo = {
        fullName: 'Jane Smith',
        email: 'jane@example.com'
      };

      const result = await generateJobBasedCV(
        'Looking for a React developer with frontend skills',
        personalInfo
      );

      expect(result.cvData.personalInfo.fullName).toBe('Jane Smith');
      expect(result.generationFeedback.templatedSections).toContain('experience');
      expect(result.generationFeedback.jobMatchAreas).toContain('React development');
      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('should work without personal info', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockJobBasedResponse
      });

      const result = await generateJobBasedCV('Job description for React developer');

      expect(result.cvData).toBeDefined();
      expect(result.generationFeedback).toBeDefined();
    });

    it('should throw error for missing job description', async () => {
      await expect(generateJobBasedCV('')).rejects.toThrow(
        'Job description is required and must be a non-empty string'
      );
    });

    it('should handle API timeout', async () => {
      fetch.mockImplementation(() => 
        new Promise((resolve, reject) => {
          setTimeout(() => reject(new Error('AbortError')), 100);
        })
      );

      await expect(generateJobBasedCV('Job description')).rejects.toThrow(
        'Request timed out'
      );
    });
  });

  describe('analyzeJobDescription', () => {
    const mockAnalysisResponse = {
      candidates: [{
        content: {
          parts: [{
            text: JSON.stringify({
              analysis: {
                position: 'Senior React Developer',
                company: 'Tech Corp',
                keySkills: ['React', 'JavaScript', 'TypeScript'],
                technologies: ['Node.js', 'MongoDB', 'AWS'],
                experienceLevel: '3-5 years',
                educationRequirements: ['Bachelor\'s degree in Computer Science'],
                certificationRequirements: [],
                keywords: ['frontend', 'responsive', 'agile'],
                responsibilities: ['Develop user interfaces', 'Collaborate with team'],
                requirements: ['3+ years React experience', 'Strong JavaScript skills'],
                niceToHave: ['GraphQL experience', 'Testing frameworks']
              }
            })
          }]
        }
      }]
    };

    it('should successfully analyze job description', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockAnalysisResponse
      });

      const jobDescription = `
        Senior React Developer at Tech Corp
        
        We are looking for a React developer with 3+ years experience.
        Must have strong JavaScript and TypeScript skills.
        
        Requirements:
        - 3+ years React experience
        - Strong JavaScript skills
        - Bachelor's degree preferred
        
        Nice to have:
        - GraphQL experience
        - Testing frameworks knowledge
      `;

      const result = await analyzeJobDescription(jobDescription);

      expect(result.analysis.position).toBe('Senior React Developer');
      expect(result.analysis.company).toBe('Tech Corp');
      expect(result.analysis.keySkills).toContain('React');
      expect(result.analysis.requirements).toContain('3+ years React experience');
      expect(result.analysis.niceToHave).toContain('GraphQL experience');
      expect(fetch).toHaveBeenCalledTimes(1);
    });

    it('should throw error for empty job description', async () => {
      await expect(analyzeJobDescription('')).rejects.toThrow(
        'Job description is required and must be a non-empty string'
      );
    });

    it('should validate and normalize analysis data', async () => {
      const incompleteResponse = {
        candidates: [{
          content: {
            parts: [{
              text: JSON.stringify({
                analysis: {
                  position: 'Developer'
                  // Missing other fields
                }
              })
            }]
          }
        }]
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => incompleteResponse
      });

      const result = await analyzeJobDescription('Job description');

      // Should have normalized the data
      expect(result.analysis.keySkills).toEqual([]);
      expect(result.analysis.technologies).toEqual([]);
      expect(result.analysis.requirements).toEqual([]);
      expect(result.analysis.company).toBe('');
    });

    it('should handle network errors', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(analyzeJobDescription('Job description')).rejects.toThrow(
        'Failed to analyze job description'
      );
    });
  });
});