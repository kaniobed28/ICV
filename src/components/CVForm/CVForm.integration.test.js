// Integration tests for CVForm with JobDescriptionManager

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CVForm from './CVForm';

// Mock the child components to focus on integration
jest.mock('../JobDescriptionManager/JobDescriptionManager', () => {
  return function MockJobDescriptionManager({ 
    jobDescription, 
    onJobDescriptionChange, 
    onSaveJobDescription,
    onLoadJobDescription,
    onDeleteJobDescription,
    adaptationFeedback,
    isProcessing 
  }) {
    return (
      <div data-testid="job-description-manager">
        <input 
          data-testid="job-description-input"
          value={jobDescription.current || ''}
          onChange={(e) => onJobDescriptionChange(e.target.value)}
        />
        <button 
          data-testid="save-job-description"
          onClick={() => onSaveJobDescription({ id: '1', name: 'Test Job', description: jobDescription.current })}
        >
          Save
        </button>
        <button 
          data-testid="load-job-description"
          onClick={() => onLoadJobDescription('Loaded job description')}
        >
          Load
        </button>
        <button 
          data-testid="delete-job-description"
          onClick={() => onDeleteJobDescription('1')}
        >
          Delete
        </button>
        <div data-testid="adaptation-feedback">
          {adaptationFeedback ? JSON.stringify(adaptationFeedback) : 'No feedback'}
        </div>
        <div data-testid="processing-status">
          {isProcessing ? 'Processing' : 'Not processing'}
        </div>
      </div>
    );
  };
});

jest.mock('../AIAutoFill/AIAutoFill', () => {
  return function MockAIAutoFill({ 
    onFormFill, 
    jobDescription, 
    isJobAdaptationActive, 
    onAdaptationFeedback 
  }) {
    const mockFormData = {
      personalInfo: { fullName: 'John Doe', email: 'john@example.com' },
      summary: 'Test summary',
      skills: [],
      experience: [],
      projects: [],
      education: [],
      certifications: [],
      extracurricular: '',
      languages: '',
      interests: ''
    };

    const mockFeedback = {
      skillsEmphasized: ['React'],
      matchScore: 85
    };

    return (
      <div data-testid="ai-autofill">
        <div data-testid="job-description-value">{jobDescription || 'No job description'}</div>
        <div data-testid="adaptation-active">{isJobAdaptationActive ? 'Active' : 'Inactive'}</div>
        <button 
          data-testid="ai-fill-button"
          onClick={() => {
            onFormFill(mockFormData);
            if (onAdaptationFeedback) {
              onAdaptationFeedback(mockFeedback);
            }
          }}
        >
          AI Fill
        </button>
      </div>
    );
  };
});

// Mock other components to keep tests focused
jest.mock('../Header/Header', () => () => <div data-testid="header">Header</div>);
jest.mock('../sections/PersonalInfoSection/PersonalInfoSection', () => ({ personalInfo }) => (
  <div data-testid="personal-info-section">
    Name: {personalInfo.fullName || 'Empty'}
  </div>
));
jest.mock('../sections/SummarySection/SummarySection', () => ({ summary }) => (
  <div data-testid="summary-section">Summary: {summary || 'Empty'}</div>
));
jest.mock('../sections/SkillsSection/SkillsSection', () => () => <div data-testid="skills-section">Skills</div>);
jest.mock('../sections/ExperienceSection/ExperienceSection', () => () => <div data-testid="experience-section">Experience</div>);
jest.mock('../sections/ProjectsSection/ProjectsSection', () => () => <div data-testid="projects-section">Projects</div>);
jest.mock('../sections/EducationSection/EducationSection', () => () => <div data-testid="education-section">Education</div>);
jest.mock('../sections/CertificationsSection/CertificationsSection', () => () => <div data-testid="certifications-section">Certifications</div>);
jest.mock('../sections/ExtracurricularSection/ExtracurricularSection', () => () => <div data-testid="extracurricular-section">Extracurricular</div>);
jest.mock('../sections/LanguagesInterestsSection/LanguagesInterestsSection', () => () => <div data-testid="languages-interests-section">Languages & Interests</div>);

// Mock form helpers
jest.mock('../../utils/formHelpers', () => ({
  getInitialFormData: () => ({
    personalInfo: { fullName: '', email: '' },
    summary: '',
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
    extracurricular: '',
    languages: '',
    interests: ''
  }),
  updatePersonalInfo: (personalInfo, field, value) => ({ ...personalInfo, [field]: value }),
  updateFormField: (formData, field, value) => ({ ...formData, [field]: value }),
  addItemToArray: (array, item) => [...array, item],
  removeItemFromArray: (array, index) => array.filter((_, i) => i !== index),
  updateItemInArray: (array, index, item) => array.map((existing, i) => i === index ? item : existing),
  createDefaultSkill: () => ({ category: '', skillList: '' }),
  createDefaultExperience: () => ({ titleCompany: '', locationDates: '', description: '' }),
  createDefaultProject: () => ({ projectName: '', projectLink: '', description: '' }),
  createDefaultEducation: () => ({ degree: '', institution: '', modules: '' }),
  createDefaultCertification: () => ({ certName: '', certLink: '' }),
  transformAIDataToFormData: (aiData) => aiData
}));

describe('CVForm Integration', () => {
  it('renders all main components', () => {
    render(<CVForm />);
    
    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('job-description-manager')).toBeInTheDocument();
    expect(screen.getByTestId('ai-autofill')).toBeInTheDocument();
    expect(screen.getByTestId('personal-info-section')).toBeInTheDocument();
  });

  it('handles job description changes and updates AI component', async () => {
    const user = userEvent.setup();
    render(<CVForm />);
    
    const jobDescriptionInput = screen.getByTestId('job-description-input');
    await user.type(jobDescriptionInput, 'Looking for React developer');
    
    expect(screen.getByTestId('job-description-value')).toHaveTextContent('Looking for React developer');
    expect(screen.getByTestId('adaptation-active')).toHaveTextContent('Active');
  });

  it('handles saving job descriptions', async () => {
    const user = userEvent.setup();
    render(<CVForm />);
    
    // Add job description
    const jobDescriptionInput = screen.getByTestId('job-description-input');
    await user.type(jobDescriptionInput, 'Test job description');
    
    // Save it
    const saveButton = screen.getByTestId('save-job-description');
    await user.click(saveButton);
    
    // The save should work without errors (mocked implementation)
    expect(jobDescriptionInput).toHaveValue('Test job description');
  });

  it('handles loading job descriptions', async () => {
    const user = userEvent.setup();
    render(<CVForm />);
    
    const loadButton = screen.getByTestId('load-job-description');
    await user.click(loadButton);
    
    expect(screen.getByTestId('job-description-value')).toHaveTextContent('Loaded job description');
    expect(screen.getByTestId('adaptation-active')).toHaveTextContent('Active');
  });

  it('handles deleting job descriptions', async () => {
    const user = userEvent.setup();
    render(<CVForm />);
    
    const deleteButton = screen.getByTestId('delete-job-description');
    await user.click(deleteButton);
    
    // Delete should work without errors (mocked implementation)
    expect(deleteButton).toBeInTheDocument();
  });

  it('handles AI form fill and updates form data', async () => {
    const user = userEvent.setup();
    render(<CVForm />);
    
    const aiFillButton = screen.getByTestId('ai-fill-button');
    await user.click(aiFillButton);
    
    // Check that form data was updated
    expect(screen.getByTestId('personal-info-section')).toHaveTextContent('Name: John Doe');
    expect(screen.getByTestId('summary-section')).toHaveTextContent('Summary: Test summary');
  });

  it('handles adaptation feedback from AI processing', async () => {
    const user = userEvent.setup();
    render(<CVForm />);
    
    const aiFillButton = screen.getByTestId('ai-fill-button');
    await user.click(aiFillButton);
    
    // Check that adaptation feedback was received
    const feedbackElement = screen.getByTestId('adaptation-feedback');
    expect(feedbackElement).toHaveTextContent('skillsEmphasized');
    expect(feedbackElement).toHaveTextContent('React');
  });

  it('maintains job description state correctly', async () => {
    const user = userEvent.setup();
    render(<CVForm />);
    
    // Initially inactive
    expect(screen.getByTestId('adaptation-active')).toHaveTextContent('Inactive');
    
    // Add job description
    const jobDescriptionInput = screen.getByTestId('job-description-input');
    await user.type(jobDescriptionInput, 'Test');
    
    // Should become active
    expect(screen.getByTestId('adaptation-active')).toHaveTextContent('Active');
    
    // Clear job description
    await user.clear(jobDescriptionInput);
    
    // Should become inactive
    expect(screen.getByTestId('adaptation-active')).toHaveTextContent('Inactive');
  });

  it('passes correct props to JobDescriptionManager', () => {
    render(<CVForm />);
    
    const manager = screen.getByTestId('job-description-manager');
    expect(manager).toBeInTheDocument();
    
    // Check initial state
    expect(screen.getByTestId('adaptation-feedback')).toHaveTextContent('No feedback');
    expect(screen.getByTestId('processing-status')).toHaveTextContent('Not processing');
  });

  it('passes correct props to AIAutoFill', () => {
    render(<CVForm />);
    
    const aiAutoFill = screen.getByTestId('ai-autofill');
    expect(aiAutoFill).toBeInTheDocument();
    
    // Check initial state
    expect(screen.getByTestId('job-description-value')).toHaveTextContent('No job description');
    expect(screen.getByTestId('adaptation-active')).toHaveTextContent('Inactive');
  });

  it('updates job description state when loading from saved descriptions', async () => {
    const user = userEvent.setup();
    render(<CVForm />);
    
    // Load a job description
    const loadButton = screen.getByTestId('load-job-description');
    await user.click(loadButton);
    
    // Verify the job description input reflects the loaded description
    const jobDescriptionInput = screen.getByTestId('job-description-input');
    expect(jobDescriptionInput).toHaveValue('Loaded job description');
    
    // Verify AI component receives the loaded description
    expect(screen.getByTestId('job-description-value')).toHaveTextContent('Loaded job description');
  });

  it('handles empty job description correctly', async () => {
    const user = userEvent.setup();
    render(<CVForm />);
    
    const jobDescriptionInput = screen.getByTestId('job-description-input');
    
    // Type and then clear
    await user.type(jobDescriptionInput, 'Test');
    await user.clear(jobDescriptionInput);
    
    // Should be inactive when empty
    expect(screen.getByTestId('adaptation-active')).toHaveTextContent('Inactive');
    expect(screen.getByTestId('job-description-value')).toHaveTextContent('No job description');
  });

  it('maintains form data integrity during job description operations', async () => {
    const user = userEvent.setup();
    render(<CVForm />);
    
    // Fill form with AI
    const aiFillButton = screen.getByTestId('ai-fill-button');
    await user.click(aiFillButton);
    
    // Verify form data
    expect(screen.getByTestId('personal-info-section')).toHaveTextContent('Name: John Doe');
    
    // Change job description
    const jobDescriptionInput = screen.getByTestId('job-description-input');
    await user.type(jobDescriptionInput, 'New job description');
    
    // Form data should remain unchanged
    expect(screen.getByTestId('personal-info-section')).toHaveTextContent('Name: John Doe');
  });
});