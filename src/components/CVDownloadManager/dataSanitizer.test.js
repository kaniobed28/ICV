// dataSanitizer.test.js - Tests for data sanitization functions
import { sanitizeUrl, sanitizeEmail, sanitizeFormData } from './dataSanitizer';

describe('dataSanitizer', () => {
  describe('sanitizeUrl', () => {
    test('returns empty string for null or undefined input', () => {
      expect(sanitizeUrl(null)).toBe('');
      expect(sanitizeUrl(undefined)).toBe('');
    });

    test('returns valid URLs unchanged', () => {
      expect(sanitizeUrl('https://example.com')).toBe('https://example.com');
      expect(sanitizeUrl('http://test.org')).toBe('http://test.org');
    });

    test('adds https:// prefix to URLs without protocol', () => {
      expect(sanitizeUrl('example.com')).toBe('https://example.com');
      expect(sanitizeUrl('github.com/username')).toBe('https://github.com/username');
    });

    test('returns empty string for invalid URLs that cannot be fixed', () => {
      expect(sanitizeUrl('')).toBe('');
      expect(sanitizeUrl('  ')).toBe('');
    });

    test('trims whitespace from URLs', () => {
      expect(sanitizeUrl('  https://example.com  ')).toBe('https://example.com');
    });
  });

  describe('sanitizeEmail', () => {
    test('returns empty string for null or undefined input', () => {
      expect(sanitizeEmail(null)).toBe('');
      expect(sanitizeEmail(undefined)).toBe('');
    });

    test('returns valid emails unchanged', () => {
      expect(sanitizeEmail('test@example.com')).toBe('test@example.com');
      expect(sanitizeEmail('user.name@domain.co.uk')).toBe('user.name@domain.co.uk');
    });

    test('returns empty string for invalid emails', () => {
      expect(sanitizeEmail('invalid-email')).toBe('');
      expect(sanitizeEmail('test@')).toBe('');
      expect(sanitizeEmail('@example.com')).toBe('');
      expect(sanitizeEmail('')).toBe('');
    });

    test('trims whitespace from emails', () => {
      expect(sanitizeEmail('  test@example.com  ')).toBe('test@example.com');
    });
  });

  describe('sanitizeFormData', () => {
    test('sanitizes personal info URLs and email', () => {
      const formData = {
        personalInfo: {
          fullName: 'John Doe',
          email: '  invalid-email  ',
          portfolio: 'github.com/username',
          linkedin: '  https://linkedin.com/in/username  ',
          github: 'not-a-url'
        }
      };

      const sanitized = sanitizeFormData(formData);
      
      expect(sanitized.personalInfo.email).toBe('');
      expect(sanitized.personalInfo.portfolio).toBe('https://github.com/username');
      expect(sanitized.personalInfo.linkedin).toBe('https://linkedin.com/in/username');
      expect(sanitized.personalInfo.github).toBe('');
    });

    test('sanitizes project links', () => {
      const formData = {
        projects: [
          {
            projectName: 'Project 1',
            projectLink: 'github.com/project1',
            description: 'Description 1'
          },
          {
            projectName: 'Project 2',
            projectLink: 'invalid-url',
            description: 'Description 2'
          }
        ]
      };

      const sanitized = sanitizeFormData(formData);
      
      expect(sanitized.projects[0].projectLink).toBe('https://github.com/project1');
      expect(sanitized.projects[1].projectLink).toBe('');
    });

    test('sanitizes certification links', () => {
      const formData = {
        certifications: [
          {
            certName: 'Cert 1',
            certLink: 'coursera.org/verify/cert1'
          },
          {
            certName: 'Cert 2',
            certLink: 'not-a-url'
          }
        ]
      };

      const sanitized = sanitizeFormData(formData);
      
      expect(sanitized.certifications[0].certLink).toBe('https://coursera.org/verify/cert1');
      expect(sanitized.certifications[1].certLink).toBe('');
    });

    test('handles empty or missing data gracefully', () => {
      const formData = {};
      const sanitized = sanitizeFormData(formData);
      expect(sanitized).toEqual({});
    });
  });
});