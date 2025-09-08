// pdfUtils.test.js - Tests for PDF utility functions
import { truncateContentForPageLimit, generateContentWarnings } from './pdfUtils';

describe('PDF Utilities', () => {
  describe('truncateContentForPageLimit', () => {
    test('should return all items for 3+ page limit', () => {
      const items = [1, 2, 3, 4, 5];
      const result = truncateContentForPageLimit(items, 3, 'test');
      expect(result).toEqual(items);
    });

    test('should truncate to 3 items for 1 page limit', () => {
      const items = [1, 2, 3, 4, 5];
      const result = truncateContentForPageLimit(items, 1, 'test');
      expect(result).toEqual([1, 2, 3]);
    });

    test('should truncate to 8 items for 2 page limit', () => {
      const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const result = truncateContentForPageLimit(items, 2, 'test');
      expect(result).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    });

    test('should return all items if within limit', () => {
      const items = [1, 2];
      const result = truncateContentForPageLimit(items, 1, 'test');
      expect(result).toEqual(items);
    });

    test('should handle non-array input', () => {
      const items = 'not an array';
      const result = truncateContentForPageLimit(items, 1, 'test');
      expect(result).toBe(items);
    });

    test('should handle null input', () => {
      const result = truncateContentForPageLimit(null, 1, 'test');
      expect(result).toBe(null);
    });
  });

  describe('generateContentWarnings', () => {
    const mockFormData = {
      summary: 'Test summary',
      skills: [{ category: 'Tech', skillList: 'JavaScript' }],
      experience: [],
      projects: [],
      education: [],
      certifications: [],
      extracurricular: '',
      languages: '',
      interests: ''
    };

    test('should generate warning for 1-page limit with too much experience', () => {
      const formData = {
        ...mockFormData,
        experience: Array(5).fill({ titleCompany: 'Job', locationDates: '2020-2021', description: 'Work' })
      };
      
      const warnings = generateContentWarnings(formData, 1);
      const experienceWarning = warnings.find(w => w.section === 'Experience');
      
      expect(experienceWarning).toBeDefined();
      expect(experienceWarning.type).toBe('overflow');
    });

    test('should generate warning for 1-page limit with too many projects', () => {
      const formData = {
        ...mockFormData,
        projects: Array(4).fill({ projectName: 'Project', projectLink: 'link', description: 'Desc' })
      };
      
      const warnings = generateContentWarnings(formData, 1);
      const projectWarning = warnings.find(w => w.section === 'Projects');
      
      expect(projectWarning).toBeDefined();
      expect(projectWarning.type).toBe('overflow');
    });

    test('should generate warning for 2-page limit with excessive experience', () => {
      const formData = {
        ...mockFormData,
        experience: Array(12).fill({ titleCompany: 'Job', locationDates: '2020-2021', description: 'Work' })
      };
      
      const warnings = generateContentWarnings(formData, 2);
      const experienceWarning = warnings.find(w => w.section === 'Experience');
      
      expect(experienceWarning).toBeDefined();
      expect(experienceWarning.type).toBe('overflow');
    });

    test('should not generate warnings for reasonable content with 2-page limit', () => {
      const formData = {
        ...mockFormData,
        experience: Array(5).fill({ titleCompany: 'Job', locationDates: '2020-2021', description: 'Work' })
      };
      
      const warnings = generateContentWarnings(formData, 2);
      const experienceWarning = warnings.find(w => w.section === 'Experience');
      
      expect(experienceWarning).toBeUndefined();
    });
  });
});