// End-to-end integration tests for job description CV adaptation workflow

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CVForm from '../../components/CVForm/CVForm';

// Mock the AI service
jest.mock('../../services/aiService', () => ({
  parseCV: jest.fn(),
  parseJobAdaptedCV: jest.fn(),
  generateJobBasedCV: jest.fn(),
  analyzeJobDescription: jest.fn(),
  testAPIConnection: jest.fn()
}));

// Mock the job description service
jest.mock('../../services/jobDescriptionService', () => ({
  analyzeJobDescription: jest.fn(),
  saveJobDescription: jest.fn(),
  loadJobDescription: jest.fn(),
  deleteJobDescription: jest.fn()
}));

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn()
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

describe('Job Description CV Adaptation - End-to-End Workflow', () => {
  const mockCVData = {
    personalInfo: {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '123-456-7890',
      location: 'New York, NY'
    },
    summary: 'Experienced software developer',
    skills: [
      { category: 'Programming', skillList: 'JavaScript, React, Node.js' }
    ],
    experience: [
      {
        titleCompany: 'Senior Developer at TechCorp',
        locationDates: 'New York, NY | 2020-2023',
        description: 'Developed web applications using React and Node.js'
      }
    ],
    projects: [],
    education: [],
    certifications: [],
    extracurricular: '',
    languages: '',
    interests: ''
  };

  const mockJobDescription = `
    We are looking for a Senior React Developer to join our team.
    
    Requirements:
    - 3+ years of experience with React
    - Strong JavaScript skills
    - Experience with Node.js
    - Knowledge of TypeScript
    - Agile development experience
    
    Responsibilities:
    - Develop and maintain React applications
    - Collaborate with cross-functional teams
    - Write clean, maintainable code
    - Participate in code reviews
  `;

  const mockJobAdaptedResult = {
    cvData: {
      ...mockCVData,
      summary: 'Senior React Developer with 3+ years of experience in JavaScript and Node.js',
      skills: [
        { category: 'Frontend', skillList: 'React, JavaScript, TypeScript, HTML, CSS' },
        { category: 'Backend', skillList: 'Node.js, Express, REST APIs' }
      ]
    },
    adaptationFeedback: {
      skillsEmphasized: ['React', 'JavaScript', 'Node.js'],
      keywordsAdded: ['TypeScript', 'Agile'],
      sectionsReordered: ['Skills moved to top'],
      matchScore: 85,
      suggestions: ['Add more React project examples', 'Highlight TypeScript experience']
    }
  };

  const mockAnalysisResult = {
    keywords: ['React', 'JavaScript', 'Node.js', 'TypeScript', 'Agile'],
    position: 'Senior React Developer',
    company: 'TechCorp',
    experienceLevel: 'Senior',
    requirements: ['3+ years React experience', 'JavaScript skills', 'Node.js experience']
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue(null);
    
    // Setup default mocks
    const { parseCV, parseJobAdaptedCV, analyzeJobDescription } = require('../../services/aiService');
    const { analyzeJobDescription: analyzeJobDesc } = require('../../services/jobDescriptionService');
    
    parseCV.mockResolvedValue(mockCVData);
    parseJobAdaptedCV.mockResolvedValue(mockJobAdaptedResult);
    analyzeJobDescription.mockResolvedValue({ analysis: mockAnalysisResult });
    analyzeJobDesc.mockResolvedValue(mockAnalysisResult);
  });

  describe('Complete Job-Adapted CV Generation Workflow', () => {
    it('should complete the full workflow from job description input to CV adaptation', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      // Step 1: Navigate to job description input
      const jobDescriptionTab = screen.getByRole('button', { name: /input/i });
      await user.click(jobDescriptionTab);

      // Step 2: Enter job description
      const jobDescriptionTextarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(jobDescriptionTextarea, mockJobDescription);

      // Step 3: Wait for analysis to complete
      await waitFor(() => {
        expect(screen.getByText(/5 keywords found/)).toBeInTheDocument();
      });

      // Step 4: Save job description
      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      const nameInput = screen.getByLabelText(/name/i);
      await user.type(nameInput, 'Senior React Developer Position');

      const saveConfirmButton = screen.getByRole('button', { name: /save job description/i });
      await user.click(saveConfirmButton);

      // Step 5: Navigate to AI Auto-Fill
      const aiAutoFillSection = screen.getByText('AI Auto-Fill');
      expect(aiAutoFillSection).toBeInTheDocument();

      // Step 6: Enter CV text
      const cvTextarea = screen.getByPlaceholderText(/paste your cv/i);
      const cvText = `
        John Doe
        john@example.com
        123-456-7890
        
        Experienced software developer with expertise in JavaScript and React.
        
        Experience:
        - Senior Developer at TechCorp (2020-2023)
        - Developed web applications using React and Node.js
      `;
      await user.type(cvTextarea, cvText);

      // Step 7: Select job-adapted processing mode
      const jobAdaptedRadio = screen.getByLabelText(/job-adapted parsing/i);
      await user.click(jobAdaptedRadio);

      // Step 8: Process CV with job adaptation
      const processButton = screen.getByRole('button', { name: /adapt cv for job/i });
      await user.click(processButton);

      // Step 9: Verify processing and results
      await waitFor(() => {
        expect(screen.getByText(/cv successfully adapted/i)).toBeInTheDocument();
      });

      // Step 10: Check that form is filled with adapted data
      const fullNameInput = screen.getByDisplayValue('John Doe');
      expect(fullNameInput).toBeInTheDocument();

      const emailInput = screen.getByDisplayValue('john@example.com');
      expect(emailInput).toBeInTheDocument();

      // Step 11: Verify adaptation feedback is displayed
      const statusTab = screen.getByRole('button', { name: /status/i });
      await user.click(statusTab);

      await waitFor(() => {
        expect(screen.getByText('85%')).toBeInTheDocument(); // Match score
        expect(screen.getByText('React')).toBeInTheDocument(); // Emphasized skill
      });

      // Verify API calls were made correctly
      const { parseJobAdaptedCV } = require('../../services/aiService');
      expect(parseJobAdaptedCV).toHaveBeenCalledWith(cvText, mockJobDescription);
    });

    it('should handle job description analysis and keyword extraction', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      // Enter job description
      const jobDescriptionTextarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(jobDescriptionTextarea, mockJobDescription);

      // Wait for analysis
      await waitFor(() => {
        expect(screen.getByText(/analyzing/i)).toBeInTheDocument();
      });

      await waitFor(() => {
        expect(screen.getByText(/5 keywords found • Senior React Developer/)).toBeInTheDocument();
      });

      // Verify analysis was called
      const { analyzeJobDescription } = require('../../services/jobDescriptionService');
      expect(analyzeJobDescription).toHaveBeenCalledWith(mockJobDescription);
    });

    it('should show adaptation feedback with detailed metrics', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      // Setup job description and process CV (abbreviated)
      const jobDescriptionTextarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(jobDescriptionTextarea, mockJobDescription);

      const cvTextarea = screen.getByPlaceholderText(/paste your cv/i);
      await user.type(cvTextarea, 'Sample CV content with React and JavaScript experience');

      const processButton = screen.getByRole('button', { name: /fill form with ai/i });
      await user.click(processButton);

      // Navigate to status tab
      const statusTab = screen.getByRole('button', { name: /status/i });
      await user.click(statusTab);

      // Verify detailed feedback
      await waitFor(() => {
        expect(screen.getByText('Match Score')).toBeInTheDocument();
        expect(screen.getByText('85%')).toBeInTheDocument();
        expect(screen.getByText('Skills Emphasized')).toBeInTheDocument();
        expect(screen.getByText('Keywords Added')).toBeInTheDocument();
        expect(screen.getByText('Improvement Suggestions')).toBeInTheDocument();
      });
    });
  });

  describe('Saved Job Descriptions Workflow', () => {
    const mockSavedDescriptions = [
      {
        id: '1',
        name: 'React Developer at TechCorp',
        description: mockJobDescription,
        company: 'TechCorp',
        position: 'React Developer',
        keywords: ['React', 'JavaScript'],
        createdAt: '2023-01-01T00:00:00.000Z',
        usageCount: 2
      }
    ];

    beforeEach(() => {
      mockLocalStorage.getItem.mockImplementation((key) => {
        if (key === 'cv_app_saved_job_descriptions') {
          return JSON.stringify(mockSavedDescriptions);
        }
        return null;
      });
    });

    it('should complete save, load, and delete workflow for job descriptions', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      // Step 1: Save a job description
      const jobDescriptionTextarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(jobDescriptionTextarea, mockJobDescription);

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      const nameInput = screen.getByLabelText(/name/i);
      await user.type(nameInput, 'New Job Description');

      const saveConfirmButton = screen.getByRole('button', { name: /save job description/i });
      await user.click(saveConfirmButton);

      // Step 2: Navigate to saved descriptions
      const savedTab = screen.getByRole('button', { name: /saved/i });
      await user.click(savedTab);

      // Step 3: Verify saved description appears
      await waitFor(() => {
        expect(screen.getByText('React Developer at TechCorp')).toBeInTheDocument();
      });

      // Step 4: Load a saved description
      const loadButton = screen.getByRole('button', { name: /load/i });
      await user.click(loadButton);

      // Step 5: Verify description is loaded
      await waitFor(() => {
        const inputTab = screen.getByRole('button', { name: /input/i });
        expect(inputTab).toHaveClass('active');
      });

      // Step 6: Delete a saved description
      await user.click(savedTab);
      const deleteButton = screen.getByRole('button', { name: /delete/i });
      await user.click(deleteButton);

      // Verify localStorage operations
      expect(mockLocalStorage.setItem).toHaveBeenCalled();
    });

    it('should handle search and filter functionality', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      const savedTab = screen.getByRole('button', { name: /saved/i });
      await user.click(savedTab);

      // Test search functionality
      const searchInput = screen.getByPlaceholderText(/search job descriptions/i);
      await user.type(searchInput, 'React');

      // Verify filtering works
      await waitFor(() => {
        expect(screen.getByText('React Developer at TechCorp')).toBeInTheDocument();
      });

      // Test clearing search
      await user.clear(searchInput);
      await user.type(searchInput, 'Python');

      // Should show no results for non-matching search
      await waitFor(() => {
        expect(screen.queryByText('React Developer at TechCorp')).not.toBeInTheDocument();
      });
    });
  });

  describe('Job-Only CV Generation Workflow', () => {
    const mockPersonalInfo = {
      fullName: 'Jane Smith',
      email: 'jane@example.com',
      phone: '987-654-3210',
      location: 'San Francisco, CA'
    };

    const mockJobOnlyResult = {
      cvData: {
        personalInfo: mockPersonalInfo,
        summary: 'Experienced React developer with strong JavaScript skills',
        skills: [
          { category: 'Frontend', skillList: 'React, JavaScript, TypeScript' }
        ],
        experience: [
          {
            titleCompany: '[Your Previous Role] at [Company Name]',
            locationDates: '[Location] | [Dates]',
            description: 'Customize this section with your actual React development experience'
          }
        ],
        projects: [],
        education: [],
        certifications: [],
        extracurricular: '',
        languages: '',
        interests: ''
      },
      generationFeedback: {
        templatedSections: ['Experience', 'Projects'],
        requiredCustomization: ['Replace placeholder text with actual experience'],
        jobMatchAreas: ['React development', 'JavaScript skills'],
        suggestions: ['Add specific React projects', 'Include TypeScript experience']
      }
    };

    beforeEach(() => {
      const { generateJobBasedCV } = require('../../services/aiService');
      generateJobBasedCV.mockResolvedValue(mockJobOnlyResult);
    });

    it('should complete job-only CV generation workflow', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      // Step 1: Enter job description
      const jobDescriptionTextarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(jobDescriptionTextarea, mockJobDescription);

      // Step 2: Select job-only generation mode
      const jobOnlyRadio = screen.getByLabelText(/generate from job description/i);
      await user.click(jobOnlyRadio);

      // Step 3: Attempt to generate (should show personal info dialog)
      const generateButton = screen.getByRole('button', { name: /generate cv template/i });
      await user.click(generateButton);

      // Step 4: Fill personal information dialog
      await waitFor(() => {
        expect(screen.getByText('Personal Information Required')).toBeInTheDocument();
      });

      const fullNameInput = screen.getByLabelText(/full name/i);
      await user.type(fullNameInput, mockPersonalInfo.fullName);

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, mockPersonalInfo.email);

      const phoneInput = screen.getByLabelText(/phone/i);
      await user.type(phoneInput, mockPersonalInfo.phone);

      const locationInput = screen.getByLabelText(/location/i);
      await user.type(locationInput, mockPersonalInfo.location);

      // Step 5: Submit personal info and generate CV
      const submitButton = screen.getByRole('button', { name: /generate cv template/i });
      await user.click(submitButton);

      // Step 6: Verify CV generation and form filling
      await waitFor(() => {
        expect(screen.getByText(/cv generated from job description/i)).toBeInTheDocument();
      });

      // Step 7: Verify form is filled with generated data
      const formFullNameInput = screen.getByDisplayValue(mockPersonalInfo.fullName);
      expect(formFullNameInput).toBeInTheDocument();

      // Step 8: Check generation feedback
      const statusTab = screen.getByRole('button', { name: /status/i });
      await user.click(statusTab);

      await waitFor(() => {
        expect(screen.getByText(/This CV was generated from the job description/)).toBeInTheDocument();
      });

      // Verify API call
      const { generateJobBasedCV } = require('../../services/aiService');
      expect(generateJobBasedCV).toHaveBeenCalledWith(mockJobDescription, mockPersonalInfo);
    });

    it('should show template content indicators and customization prompts', async () => {
      const user = userEvent.setup();
      render(<CVForm />);

      // Complete job-only generation (abbreviated)
      const jobDescriptionTextarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(jobDescriptionTextarea, mockJobDescription);

      const jobOnlyRadio = screen.getByLabelText(/generate from job description/i);
      await user.click(jobOnlyRadio);

      const generateButton = screen.getByRole('button', { name: /generate cv template/i });
      await user.click(generateButton);

      // Fill personal info quickly
      const fullNameInput = screen.getByLabelText(/full name/i);
      await user.type(fullNameInput, 'Test User');
      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'test@example.com');

      const submitButton = screen.getByRole('button', { name: /generate cv template/i });
      await user.click(submitButton);

      // Check for template indicators
      await waitFor(() => {
        expect(screen.getByText(/please customize the template content/i)).toBeInTheDocument();
      });

      // Verify placeholder content is visible in form
      const experienceSection = screen.getByText(/\[Your Previous Role\]/);
      expect(experienceSection).toBeInTheDocument();
    });
  });

  describe('Error Handling and Fallback Scenarios', () => {
    it('should handle AI service failures gracefully', async () => {
      const { parseJobAdaptedCV, parseCV } = require('../../services/aiService');
      
      // Mock job adaptation failure, but standard parsing success
      parseJobAdaptedCV.mockRejectedValue(new Error('Job adaptation failed'));
      parseCV.mockResolvedValue(mockCVData);

      const user = userEvent.setup();
      render(<CVForm />);

      // Setup job description and CV
      const jobDescriptionTextarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(jobDescriptionTextarea, mockJobDescription);

      const cvTextarea = screen.getByPlaceholderText(/paste your cv/i);
      await user.type(cvTextarea, 'Sample CV content');

      // Attempt job-adapted processing
      const jobAdaptedRadio = screen.getByLabelText(/job-adapted parsing/i);
      await user.click(jobAdaptedRadio);

      const processButton = screen.getByRole('button', { name: /adapt cv for job/i });
      await user.click(processButton);

      // Should fallback to standard processing
      await waitFor(() => {
        expect(screen.getByText(/job adaptation failed.*using standard/i)).toBeInTheDocument();
      });

      // Verify fallback was used
      expect(parseCV).toHaveBeenCalled();
    });

    it('should handle storage unavailability gracefully', async () => {
      // Mock storage failure
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new Error('Storage quota exceeded');
      });

      const user = userEvent.setup();
      render(<CVForm />);

      // Try to save job description
      const jobDescriptionTextarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(jobDescriptionTextarea, mockJobDescription);

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      const nameInput = screen.getByLabelText(/name/i);
      await user.type(nameInput, 'Test Job');

      const saveConfirmButton = screen.getByRole('button', { name: /save job description/i });
      await user.click(saveConfirmButton);

      // Should show storage error
      await waitFor(() => {
        expect(screen.getByText(/failed to save/i)).toBeInTheDocument();
      });
    });

    it('should show appropriate loading states during processing', async () => {
      const { parseJobAdaptedCV } = require('../../services/aiService');
      
      // Mock slow response
      parseJobAdaptedCV.mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve(mockJobAdaptedResult), 1000))
      );

      const user = userEvent.setup();
      render(<CVForm />);

      // Setup and trigger processing
      const jobDescriptionTextarea = screen.getByPlaceholderText(/paste the job description/i);
      await user.type(jobDescriptionTextarea, mockJobDescription);

      const cvTextarea = screen.getByPlaceholderText(/paste your cv/i);
      await user.type(cvTextarea, 'Sample CV');

      const processButton = screen.getByRole('button', { name: /fill form with ai/i });
      await user.click(processButton);

      // Should show loading state
      expect(screen.getByText(/processing/i)).toBeInTheDocument();
      expect(processButton).toBeDisabled();

      // Wait for completion
      await waitFor(() => {
        expect(screen.getByText(/successfully/i)).toBeInTheDocument();
      }, { timeout: 2000 });
    });
  });

  describe('Mobile Responsiveness and Accessibility', () => {
    it('should be accessible with keyboard navigation', async () => {
      render(<CVForm />);

      // Test tab navigation
      const firstTab = screen.getByRole('button', { name: /input/i });
      firstTab.focus();
      expect(document.activeElement).toBe(firstTab);

      // Test keyboard activation
      fireEvent.keyDown(firstTab, { key: 'Enter' });
      expect(firstTab).toHaveClass('active');

      // Test form accessibility
      const jobDescriptionTextarea = screen.getByLabelText(/job description/i);
      expect(jobDescriptionTextarea).toBeInTheDocument();
      expect(jobDescriptionTextarea).toHaveAttribute('id');
    });

    it('should handle mobile viewport correctly', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      render(<CVForm />);

      // Verify mobile-friendly elements are present
      const container = screen.getByText('Job Description').closest('div');
      expect(container).toBeInTheDocument();

      // Test that components render without breaking on mobile
      const tabs = screen.getAllByRole('button');
      expect(tabs.length).toBeGreaterThan(0);
    });

    it('should provide proper ARIA labels and roles', () => {
      render(<CVForm />);

      // Check for proper ARIA attributes
      const tabs = screen.getAllByRole('button');
      tabs.forEach(tab => {
        expect(tab).toHaveAttribute('role', 'button');
      });

      const textareas = screen.getAllByRole('textbox');
      textareas.forEach(textarea => {
        expect(textarea).toHaveAccessibleName();
      });
    });
  });
});