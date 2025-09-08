// Performance integration tests for job description CV adaptation

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CVForm from '../../components/CVForm/CVForm';
import { 
  analysisCache, 
  cvParsingCache, 
  jobAdaptationCache,
  performanceMonitor 
} from '../../utils/performanceOptimizations';

// Mock the AI services
jest.mock('../../services/aiService', () => ({
  parseCV: jest.fn(),
  parseJobAdaptedCV: jest.fn(),
  generateJobBasedCV: jest.fn(),
  analyzeJobDescription: jest.fn()
}));

// Mock performance API
global.performance = {
  now: jest.fn(() => Date.now()),
  mark: jest.fn(),
  measure: jest.fn(),
  getEntriesByName: jest.fn(() => [{ duration: 100 }]),
  clearMarks: jest.fn(),
  clearMeasures: jest.fn()
};

describe('Performance Integration Tests', () => {
  const mockJobDescription = 'Looking for a React developer with 3+ years experience';
  const mockCVText = 'John Doe, React developer with 5 years experience';
  
  const mockCVData = {
    personalInfo: { fullName: 'John Doe', email: 'john@example.com' },
    summary: 'React developer',
    skills: [{ category: 'Frontend', skillList: 'React, JavaScript' }],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
    extracurricular: '',
    languages: '',
    interests: ''
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Clear all caches
    analysisCache.clear();
    cvParsingCache.clear();
    jobAdaptationCache.clear();
    
    // Setup default mocks
    const { parseCV, parseJobAdaptedCV, analyzeJobDescription } = require('../../services/aiService');
    parseCV.mockResolvedValue(mockCVData);
    parseJobAdaptedCV.mockResolvedValue({
      cvData: mockCVData,
      adaptationFeedback: { matchScore: 85, skillsEmphasized: ['React'] }
    });
    analyzeJobDescription.mockResolvedValue({
      analysis: { keywords: ['React'], position: 'Developer' }
    });
  });

  describe('Caching Performance', () => {
    it('should cache job description analysis results', async () => {
      const { analyzeJobDescription } = require('../../services/aiService');
      const user = userEvent.setup();
      
      render(<CVForm />);

      // First analysis
      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(textarea, mockJobDescription);

      await waitFor(() => {
        expect(analyzeJobDescription).toHaveBeenCalledTimes(1);
      });

      // Clear and re-enter same text (should use cache)
      await user.clear(textarea);
      await user.type(textarea, mockJobDescription);

      // Should not call API again due to caching
      await waitFor(() => {
        expect(analyzeJobDescription).toHaveBeenCalledTimes(1);
      });
    });

    it('should cache CV parsing results', async () => {
      const { parseCV } = require('../../services/aiService');
      const user = userEvent.setup();
      
      render(<CVForm />);

      const cvTextarea = screen.getByPlaceholderText(/paste your cv/i);
      
      // First parsing
      await user.type(cvTextarea, mockCVText);
      const processButton = screen.getByRole('button', { name: /fill form with ai/i });
      await user.click(processButton);

      await waitFor(() => {
        expect(parseCV).toHaveBeenCalledTimes(1);
      });

      // Clear form and process same CV again
      const clearButton = screen.getByRole('button', { name: /clear/i });
      await user.click(clearButton);
      
      await user.type(cvTextarea, mockCVText);
      await user.click(processButton);

      // Should use cached result
      expect(parseCV).toHaveBeenCalledTimes(1);
    });

    it('should handle cache size limits correctly', async () => {
      const { analyzeJobDescription } = require('../../services/aiService');
      
      // Fill cache beyond limit
      for (let i = 0; i < 35; i++) { // Exceeds default cache size of 30
        analysisCache.set(`job_${i}`, { keywords: [`keyword_${i}`] });
      }

      expect(analysisCache.size()).toBeLessThanOrEqual(30);
    });
  });

  describe('Request Deduplication', () => {
    it('should deduplicate simultaneous identical requests', async () => {
      const { parseJobAdaptedCV } = require('../../services/aiService');
      
      // Mock slow response to allow simultaneous requests
      parseJobAdaptedCV.mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({
          cvData: mockCVData,
          adaptationFeedback: { matchScore: 85 }
        }), 100))
      );

      const user = userEvent.setup();
      render(<CVForm />);

      // Setup job description and CV
      const jobTextarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(jobTextarea, mockJobDescription);

      const cvTextarea = screen.getByPlaceholderText(/paste your cv/i);
      await user.type(cvTextarea, mockCVText);

      const jobAdaptedRadio = screen.getByLabelText(/job-adapted parsing/i);
      await user.click(jobAdaptedRadio);

      // Trigger multiple simultaneous requests
      const processButton = screen.getByRole('button', { name: /adapt cv for job/i });
      
      // Click multiple times quickly
      await user.click(processButton);
      await user.click(processButton);
      await user.click(processButton);

      await waitFor(() => {
        expect(screen.getByText(/successfully/i)).toBeInTheDocument();
      });

      // Should only make one API call due to deduplication
      expect(parseJobAdaptedCV).toHaveBeenCalledTimes(1);
    });
  });

  describe('Debouncing Performance', () => {
    it('should debounce job description analysis', async () => {
      const { analyzeJobDescription } = require('../../services/aiService');
      const user = userEvent.setup();
      
      render(<CVForm />);

      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      
      // Type quickly (should be debounced)
      await user.type(textarea, 'L');
      await user.type(textarea, 'o');
      await user.type(textarea, 'o');
      await user.type(textarea, 'k');
      await user.type(textarea, 'i');
      await user.type(textarea, 'n');
      await user.type(textarea, 'g');
      
      // Add enough text to trigger analysis
      await user.type(textarea, ' for a React developer with extensive experience in JavaScript and Node.js');

      // Wait for debounce to complete
      await waitFor(() => {
        expect(analyzeJobDescription).toHaveBeenCalledTimes(1);
      }, { timeout: 2000 });
    });

    it('should handle rapid input changes without performance issues', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      
      const startTime = performance.now();
      
      // Simulate rapid typing
      for (let i = 0; i < 50; i++) {
        await user.type(textarea, `word${i} `);
      }
      
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      // Should complete within reasonable time (less than 5 seconds)
      expect(duration).toBeLessThan(5000);
    });
  });

  describe('Memory Management', () => {
    it('should not cause memory leaks with repeated operations', async () => {
      const { parseCV } = require('../../services/aiService');
      const user = userEvent.setup();
      
      render(<CVForm />);

      const cvTextarea = screen.getByPlaceholderText(/paste your cv/i);
      const processButton = screen.getByRole('button', { name: /fill form with ai/i });

      // Perform multiple operations
      for (let i = 0; i < 10; i++) {
        await user.clear(cvTextarea);
        await user.type(cvTextarea, `CV content iteration ${i} with React experience`);
        await user.click(processButton);
        
        await waitFor(() => {
          expect(screen.getByDisplayValue(/John Doe/i)).toBeInTheDocument();
        });
      }

      // Cache should not grow indefinitely
      expect(cvParsingCache.size()).toBeLessThanOrEqual(20);
    });

    it('should clean up event listeners and timers', async () => {
      const { unmount } = render(<CVForm />);
      
      // Simulate component usage
      const user = userEvent.setup();
      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(textarea, 'Test content');

      // Unmount component
      unmount();

      // Should not cause any errors or warnings
      // (This test mainly ensures no console errors occur)
    });
  });

  describe('Performance Monitoring', () => {
    it('should track performance metrics for operations', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      // Mock performance monitoring
      const startTimingSpy = jest.spyOn(performanceMonitor, 'startTiming');
      const endTimingSpy = jest.spyOn(performanceMonitor, 'endTiming');

      const cvTextarea = screen.getByPlaceholderText(/paste your cv/i);
      await user.type(cvTextarea, mockCVText);

      const processButton = screen.getByRole('button', { name: /fill form with ai/i });
      await user.click(processButton);

      await waitFor(() => {
        expect(screen.getByDisplayValue(/John Doe/i)).toBeInTheDocument();
      });

      // Should have tracked performance
      expect(startTimingSpy).toHaveBeenCalled();
      expect(endTimingSpy).toHaveBeenCalled();
    });

    it('should measure component render performance', () => {
      const startTime = performance.now();
      
      render(<CVForm />);
      
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      // Initial render should be fast (less than 100ms)
      expect(renderTime).toBeLessThan(100);
    });
  });

  describe('Large Data Handling', () => {
    it('should handle large job descriptions efficiently', async () => {
      const largeJobDescription = 'Looking for a developer. '.repeat(1000); // ~25KB
      const user = userEvent.setup();
      
      render(<CVForm />);

      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      
      const startTime = performance.now();
      await user.type(textarea, largeJobDescription);
      const endTime = performance.now();
      
      // Should handle large input efficiently
      expect(endTime - startTime).toBeLessThan(2000);
      
      // Should respect character limits
      expect(textarea.value.length).toBeLessThanOrEqual(10000);
    });

    it('should handle large CV text efficiently', async () => {
      const largeCVText = 'John Doe, experienced developer. '.repeat(500); // ~15KB
      const user = userEvent.setup();
      
      render(<CVForm />);

      const cvTextarea = screen.getByPlaceholderText(/paste your cv/i);
      
      const startTime = performance.now();
      await user.type(cvTextarea, largeCVText);
      const endTime = performance.now();
      
      // Should handle large input efficiently
      expect(endTime - startTime).toBeLessThan(2000);
    });
  });

  describe('Concurrent Operations', () => {
    it('should handle multiple simultaneous component instances', async () => {
      // Render multiple instances
      const { container: container1 } = render(<CVForm />);
      const { container: container2 } = render(<CVForm />);

      // Both should render without conflicts
      const textareas1 = container1.querySelectorAll('textarea');
      const textareas2 = container2.querySelectorAll('textarea');
      
      expect(textareas1.length).toBeGreaterThan(0);
      expect(textareas2.length).toBeGreaterThan(0);
      
      // Should not interfere with each other
      expect(textareas1[0]).not.toBe(textareas2[0]);
    });

    it('should handle rapid state changes without race conditions', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      
      // Rapid state changes
      await user.type(textarea, 'First content');
      await user.clear(textarea);
      await user.type(textarea, 'Second content');
      await user.clear(textarea);
      await user.type(textarea, 'Third content that is long enough to trigger analysis');

      // Should handle without errors
      await waitFor(() => {
        expect(textarea.value).toContain('Third content');
      });
    });
  });

  describe('Error Recovery Performance', () => {
    it('should recover quickly from API failures', async () => {
      const { parseCV } = require('../../services/aiService');
      
      // Mock initial failure then success
      parseCV
        .mockRejectedValueOnce(new Error('API failure'))
        .mockResolvedValue(mockCVData);

      const user = userEvent.setup();
      render(<CVForm />);

      const cvTextarea = screen.getByPlaceholderText(/paste your cv/i);
      await user.type(cvTextarea, mockCVText);

      const processButton = screen.getByRole('button', { name: /fill form with ai/i });
      
      const startTime = performance.now();
      await user.click(processButton);

      // Should show error quickly
      await waitFor(() => {
        expect(screen.getByText(/failed/i)).toBeInTheDocument();
      });

      // Retry should work
      await user.click(processButton);
      
      await waitFor(() => {
        expect(screen.getByDisplayValue(/John Doe/i)).toBeInTheDocument();
      });
      
      const endTime = performance.now();
      
      // Total recovery time should be reasonable
      expect(endTime - startTime).toBeLessThan(3000);
    });
  });
});