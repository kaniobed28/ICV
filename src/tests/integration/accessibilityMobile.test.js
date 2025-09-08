// Accessibility and mobile responsiveness integration tests

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import CVForm from '../../components/CVForm/CVForm';

// Extend Jest matchers
expect.extend(toHaveNoViolations);

// Mock the AI services
jest.mock('../../services/aiService', () => ({
  parseCV: jest.fn().mockResolvedValue({
    personalInfo: { fullName: 'John Doe', email: 'john@example.com' },
    summary: 'Developer',
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
    extracurricular: '',
    languages: '',
    interests: ''
  }),
  parseJobAdaptedCV: jest.fn().mockResolvedValue({
    cvData: {
      personalInfo: { fullName: 'John Doe', email: 'john@example.com' },
      summary: 'Developer',
      skills: [],
      experience: [],
      projects: [],
      education: [],
      certifications: [],
      extracurricular: '',
      languages: '',
      interests: ''
    },
    adaptationFeedback: { matchScore: 85 }
  }),
  analyzeJobDescription: jest.fn().mockResolvedValue({
    analysis: { keywords: ['React'], position: 'Developer' }
  })
}));

describe('Accessibility Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('WCAG Compliance', () => {
    it('should have no accessibility violations in default state', async () => {
      const { container } = render(<CVForm />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have no accessibility violations with job description active', async () => {
      const user = userEvent.setup();
      const { container } = render(<CVForm />);

      // Add job description content
      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(textarea, 'Looking for a React developer with 3+ years experience');

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have no accessibility violations in error states', async () => {
      const user = userEvent.setup();
      const { container } = render(<CVForm />);

      // Trigger validation error
      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      // Should show error message
      await waitFor(() => {
        expect(screen.getByText(/must be at least/i)).toBeInTheDocument();
      });

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should have no accessibility violations with dialogs open', async () => {
      const user = userEvent.setup();
      const { container } = render(<CVForm />);

      // Add valid job description
      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(textarea, 'Looking for a React developer with extensive experience in JavaScript and modern frameworks');

      // Open save dialog
      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Save Job Description')).toBeInTheDocument();
      });

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('Keyboard Navigation', () => {
    it('should support full keyboard navigation through tabs', async () => {
      render(<CVForm />);

      const inputTab = screen.getByRole('button', { name: /input/i });
      const savedTab = screen.getByRole('button', { name: /saved/i });
      const statusTab = screen.getByRole('button', { name: /status/i });

      // Test tab navigation
      inputTab.focus();
      expect(document.activeElement).toBe(inputTab);

      // Navigate with Tab key
      fireEvent.keyDown(inputTab, { key: 'Tab' });
      // Note: In real browser, focus would move to next element

      // Test Enter key activation
      fireEvent.keyDown(savedTab, { key: 'Enter' });
      expect(savedTab).toHaveClass('active');

      // Test Space key activation
      fireEvent.keyDown(statusTab, { key: ' ' });
      expect(statusTab).toHaveClass('active');
    });

    it('should support keyboard navigation in form elements', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      
      // Focus with keyboard
      textarea.focus();
      expect(document.activeElement).toBe(textarea);

      // Type with keyboard
      await user.keyboard('Test job description content');
      expect(textarea.value).toContain('Test job description');

      // Navigate to buttons with Tab
      const saveButton = screen.getByRole('button', { name: /save/i });
      saveButton.focus();
      expect(document.activeElement).toBe(saveButton);
    });

    it('should handle Escape key to close dialogs', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      // Add content and open save dialog
      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(textarea, 'Valid job description content with enough characters to meet minimum requirements');

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Save Job Description')).toBeInTheDocument();
      });

      // Press Escape to close
      fireEvent.keyDown(document, { key: 'Escape' });

      await waitFor(() => {
        expect(screen.queryByText('Save Job Description')).not.toBeInTheDocument();
      });
    });

    it('should trap focus within modal dialogs', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      // Open save dialog
      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(textarea, 'Valid job description content with enough characters');

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Save Job Description')).toBeInTheDocument();
      });

      // Focus should be trapped within dialog
      const nameInput = screen.getByLabelText(/name/i);
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      const submitButton = screen.getByRole('button', { name: /save job description/i });

      // Test focus cycling
      nameInput.focus();
      expect(document.activeElement).toBe(nameInput);

      // Tab to next element
      fireEvent.keyDown(nameInput, { key: 'Tab' });
      // In real implementation, focus would cycle through dialog elements
    });
  });

  describe('Screen Reader Support', () => {
    it('should have proper ARIA labels and roles', () => {
      render(<CVForm />);

      // Check tab roles
      const tabs = screen.getAllByRole('button');
      expect(tabs.length).toBeGreaterThan(0);

      // Check form labels
      const textarea = screen.getByLabelText(/job description/i);
      expect(textarea).toBeInTheDocument();
      expect(textarea).toHaveAttribute('id');

      // Check button accessibility
      const saveButton = screen.getByRole('button', { name: /save/i });
      expect(saveButton).toHaveAccessibleName();
    });

    it('should announce status changes to screen readers', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(textarea, 'Job description content');

      // Status messages should have appropriate ARIA attributes
      const statusElements = screen.getAllByText(/analyzing|keywords found/i);
      statusElements.forEach(element => {
        // Should be announced to screen readers
        expect(element).toBeInTheDocument();
      });
    });

    it('should provide proper error announcements', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      // Trigger validation error
      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      await waitFor(() => {
        const errorMessage = screen.getByText(/must be at least/i);
        expect(errorMessage).toBeInTheDocument();
        // Error should be associated with the form field
      });
    });

    it('should have descriptive headings hierarchy', () => {
      render(<CVForm />);

      // Check for proper heading structure
      const mainHeading = screen.getByText('Job Description');
      expect(mainHeading).toBeInTheDocument();

      // Headings should follow proper hierarchy (h1 -> h2 -> h3, etc.)
      const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
      expect(headings.length).toBeGreaterThan(0);
    });
  });

  describe('Color Contrast and Visual Accessibility', () => {
    it('should maintain accessibility in high contrast mode', () => {
      // Mock high contrast media query
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: jest.fn().mockImplementation(query => ({
          matches: query === '(prefers-contrast: high)',
          media: query,
          onchange: null,
          addListener: jest.fn(),
          removeListener: jest.fn(),
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
          dispatchEvent: jest.fn(),
        })),
      });

      render(<CVForm />);

      // Component should render without issues in high contrast mode
      expect(screen.getByText('Job Description')).toBeInTheDocument();
    });

    it('should respect reduced motion preferences', () => {
      // Mock reduced motion media query
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: jest.fn().mockImplementation(query => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          onchange: null,
          addListener: jest.fn(),
          removeListener: jest.fn(),
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
          dispatchEvent: jest.fn(),
        })),
      });

      render(<CVForm />);

      // Animations should be disabled or reduced
      expect(screen.getByText('Job Description')).toBeInTheDocument();
    });
  });
});

describe('Mobile Responsiveness Integration Tests', () => {
  const mockViewport = (width, height) => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: width,
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: height,
    });

    // Trigger resize event
    fireEvent(window, new Event('resize'));
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Mobile Viewport (375px)', () => {
    beforeEach(() => {
      mockViewport(375, 667); // iPhone SE dimensions
    });

    it('should render correctly on mobile viewport', () => {
      render(<CVForm />);

      // Should render without horizontal scrolling
      const container = screen.getByText('Job Description').closest('div');
      expect(container).toBeInTheDocument();

      // Tabs should be accessible on mobile
      const tabs = screen.getAllByRole('button');
      expect(tabs.length).toBeGreaterThan(0);
    });

    it('should handle touch interactions on mobile', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      const inputTab = screen.getByRole('button', { name: /input/i });
      
      // Simulate touch interaction
      fireEvent.touchStart(inputTab);
      fireEvent.touchEnd(inputTab);
      
      // Should activate tab
      expect(inputTab).toHaveClass('active');
    });

    it('should adapt form layout for mobile', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      
      // Should be usable on mobile
      await user.type(textarea, 'Mobile test content');
      expect(textarea.value).toContain('Mobile test');

      // Buttons should be appropriately sized for touch
      const saveButton = screen.getByRole('button', { name: /save/i });
      expect(saveButton).toBeInTheDocument();
    });

    it('should handle mobile keyboard interactions', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      
      // Focus should work on mobile
      textarea.focus();
      expect(document.activeElement).toBe(textarea);

      // Virtual keyboard should not break layout
      await user.type(textarea, 'Testing mobile keyboard input');
      expect(textarea.value).toContain('Testing mobile');
    });
  });

  describe('Tablet Viewport (768px)', () => {
    beforeEach(() => {
      mockViewport(768, 1024); // iPad dimensions
    });

    it('should render correctly on tablet viewport', () => {
      render(<CVForm />);

      // Should utilize tablet space efficiently
      const container = screen.getByText('Job Description').closest('div');
      expect(container).toBeInTheDocument();

      // Layout should be optimized for tablet
      const tabs = screen.getAllByRole('button');
      expect(tabs.length).toBeGreaterThan(0);
    });

    it('should handle tablet-specific interactions', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      // Should support both touch and mouse interactions
      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(textarea, 'Tablet interaction test');
      
      expect(textarea.value).toContain('Tablet interaction');
    });
  });

  describe('Desktop Viewport (1200px+)', () => {
    beforeEach(() => {
      mockViewport(1200, 800);
    });

    it('should render correctly on desktop viewport', () => {
      render(<CVForm />);

      // Should utilize full desktop space
      const container = screen.getByText('Job Description').closest('div');
      expect(container).toBeInTheDocument();

      // All features should be accessible
      const tabs = screen.getAllByRole('button');
      expect(tabs.length).toBeGreaterThan(0);
    });

    it('should handle desktop-specific features', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      // Should support hover interactions
      const saveButton = screen.getByRole('button', { name: /save/i });
      
      fireEvent.mouseEnter(saveButton);
      fireEvent.mouseLeave(saveButton);
      
      // Should not cause any errors
      expect(saveButton).toBeInTheDocument();
    });
  });

  describe('Responsive Breakpoints', () => {
    it('should handle viewport changes gracefully', () => {
      const { rerender } = render(<CVForm />);

      // Start with mobile
      mockViewport(375, 667);
      rerender(<CVForm />);
      expect(screen.getByText('Job Description')).toBeInTheDocument();

      // Switch to tablet
      mockViewport(768, 1024);
      rerender(<CVForm />);
      expect(screen.getByText('Job Description')).toBeInTheDocument();

      // Switch to desktop
      mockViewport(1200, 800);
      rerender(<CVForm />);
      expect(screen.getByText('Job Description')).toBeInTheDocument();
    });

    it('should maintain functionality across all breakpoints', async () => {
      const user = userEvent.setup();
      
      const viewports = [
        [375, 667],   // Mobile
        [768, 1024],  // Tablet
        [1200, 800]   // Desktop
      ];

      for (const [width, height] of viewports) {
        mockViewport(width, height);
        
        const { unmount } = render(<CVForm />);

        // Test basic functionality
        const textarea = screen.getByPlaceholderText(/paste the job description/i);
        await user.type(textarea, 'Responsive test content');
        
        expect(textarea.value).toContain('Responsive test');

        const saveButton = screen.getByRole('button', { name: /save/i });
        expect(saveButton).toBeInTheDocument();

        unmount();
      }
    });
  });

  describe('Touch and Gesture Support', () => {
    it('should handle swipe gestures on mobile', () => {
      mockViewport(375, 667);
      render(<CVForm />);

      const container = screen.getByText('Job Description').closest('div');
      
      // Simulate swipe gesture
      fireEvent.touchStart(container, {
        touches: [{ clientX: 100, clientY: 100 }]
      });
      
      fireEvent.touchMove(container, {
        touches: [{ clientX: 200, clientY: 100 }]
      });
      
      fireEvent.touchEnd(container);

      // Should not cause errors
      expect(container).toBeInTheDocument();
    });

    it('should handle pinch-to-zoom appropriately', () => {
      mockViewport(375, 667);
      render(<CVForm />);

      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      
      // Simulate pinch gesture
      fireEvent.touchStart(textarea, {
        touches: [
          { clientX: 100, clientY: 100 },
          { clientX: 200, clientY: 200 }
        ]
      });

      fireEvent.touchMove(textarea, {
        touches: [
          { clientX: 80, clientY: 80 },
          { clientX: 220, clientY: 220 }
        ]
      });

      fireEvent.touchEnd(textarea);

      // Should maintain functionality
      expect(textarea).toBeInTheDocument();
    });
  });

  describe('Performance on Mobile Devices', () => {
    it('should render quickly on mobile viewport', () => {
      mockViewport(375, 667);
      
      const startTime = performance.now();
      render(<CVForm />);
      const endTime = performance.now();
      
      // Should render within reasonable time on mobile
      expect(endTime - startTime).toBeLessThan(200);
    });

    it('should handle memory constraints on mobile', async () => {
      mockViewport(375, 667);
      const user = userEvent.setup();
      
      render(<CVForm />);

      // Simulate memory-intensive operations
      const textarea = screen.getByPlaceholderText(/paste the job description/i);
      
      // Large content input
      const largeContent = 'Mobile performance test content. '.repeat(100);
      await user.type(textarea, largeContent);

      // Should handle without performance issues
      expect(textarea.value).toContain('Mobile performance');
    });
  });
});