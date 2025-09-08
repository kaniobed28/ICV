// Unit tests for enhanced AIAutoFill component

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AIAutoFill from './AIAutoFill';

// Mock the enhanced AI service
jest.mock('../../services/aiService', () => ({
  parseCV: jest.fn(),
  parseJobAdaptedCV: jest.fn(),
  generateJobBasedCV: jest.fn(),
  testAPIConnection: jest.fn()
}));

describe('Enhanced AIAutoFill', () => {
  const defaultProps = {
    onFormFill: jest.fn(),
    jobDescription: '',
    isJobAdaptationActive: false,
    onAdaptationFeedback: jest.fn()
  };

  const mockCVData = {
    personalInfo: { fullName: 'John Doe', email: 'john@example.com' },
    summary: 'Experienced developer',
    skills: [],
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
  });

  it('renders with enhanced features when job adaptation is active', () => {
    render(<AIAutoFill {...defaultProps} isJobAdaptationActive={true} />);
    
    expect(screen.getByText(/Job adaptation is active/)).toBeInTheDocument();
    expect(screen.getByText('Job Adaptation Active')).toBeInTheDocument();
    expect(screen.getByLabelText('Processing Mode:')).toBeInTheDocument();
  });

  it('shows different processing modes based on available inputs', () => {
    const { rerender } = render(<AIAutoFill {...defaultProps} />);
    
    // No inputs - should show standard
    expect(screen.getByDisplayValue('Auto (Recommended)')).toBeInTheDocument();
    
    // With job description
    rerender(<AIAutoFill {...defaultProps} jobDescription="Test job description" />);
    expect(screen.getByText('Generate from Job Description Only')).toBeInTheDocument();
  });

  it('handles standard CV parsing', async () => {
    const user = userEvent.setup();
    const { parseCV } = require('../../services/aiService');
    parseCV.mockResolvedValue(mockCVData);
    
    render(<AIAutoFill {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'My CV content');
    
    const fillButton = screen.getByRole('button', { name: /AI Fill/ });
    await user.click(fillButton);
    
    expect(parseCV).toHaveBeenCalledWith('My CV content');
    expect(defaultProps.onFormFill).toHaveBeenCalledWith(mockCVData);
  });

  it('handles job-adapted CV parsing', async () => {
    const user = userEvent.setup();
    const { parseJobAdaptedCV } = require('../../services/aiService');
    const mockAdaptedResult = {
      cvData: mockCVData,
      adaptationFeedback: {
        skillsEmphasized: ['React'],
        matchScore: 85
      }
    };
    parseJobAdaptedCV.mockResolvedValue(mockAdaptedResult);
    
    render(<AIAutoFill 
      {...defaultProps} 
      jobDescription="Looking for React developer"
      isJobAdaptationActive={true}
    />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'My CV content');
    
    const fillButton = screen.getByRole('button', { name: /Job Adaptation/ });
    await user.click(fillButton);
    
    expect(parseJobAdaptedCV).toHaveBeenCalledWith('My CV content', 'Looking for React developer');
    expect(defaultProps.onFormFill).toHaveBeenCalledWith(mockCVData);
    expect(defaultProps.onAdaptationFeedback).toHaveBeenCalledWith(mockAdaptedResult.adaptationFeedback);
  });

  it('opens personal info dialog for job-only generation', async () => {
    const user = userEvent.setup();
    
    render(<AIAutoFill 
      {...defaultProps} 
      jobDescription="Looking for React developer"
    />);
    
    // Select job-only mode
    const modeSelect = screen.getByLabelText('Processing Mode:');
    await user.selectOptions(modeSelect, 'job-only');
    
    const fillButton = screen.getByRole('button', { name: /Generate from Job Description/ });
    await user.click(fillButton);
    
    expect(screen.getByText('Personal Information')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name *')).toBeInTheDocument();
  });

  it('handles job-only CV generation with personal info', async () => {
    const user = userEvent.setup();
    const { generateJobBasedCV } = require('../../services/aiService');
    const mockGeneratedResult = {
      cvData: mockCVData,
      generationFeedback: {
        templatedSections: ['experience'],
        suggestions: ['Add more details']
      }
    };
    generateJobBasedCV.mockResolvedValue(mockGeneratedResult);
    
    render(<AIAutoFill 
      {...defaultProps} 
      jobDescription="Looking for React developer"
    />);
    
    // Select job-only mode
    const modeSelect = screen.getByLabelText('Processing Mode:');
    await user.selectOptions(modeSelect, 'job-only');
    
    const fillButton = screen.getByRole('button', { name: /Generate from Job Description/ });
    await user.click(fillButton);
    
    // Fill personal info
    const nameInput = screen.getByLabelText('Full Name *');
    await user.type(nameInput, 'John Doe');
    
    const emailInput = screen.getByLabelText('Email Address *');
    await user.type(emailInput, 'john@example.com');
    
    const generateButton = screen.getByRole('button', { name: 'Generate CV' });
    await user.click(generateButton);
    
    expect(generateJobBasedCV).toHaveBeenCalledWith(
      'Looking for React developer',
      expect.objectContaining({
        fullName: 'John Doe',
        email: 'john@example.com'
      })
    );
    expect(defaultProps.onFormFill).toHaveBeenCalledWith(mockCVData);
  });

  it('shows error when personal info is incomplete', async () => {
    const user = userEvent.setup();
    
    render(<AIAutoFill 
      {...defaultProps} 
      jobDescription="Looking for React developer"
    />);
    
    // Select job-only mode
    const modeSelect = screen.getByLabelText('Processing Mode:');
    await user.selectOptions(modeSelect, 'job-only');
    
    const fillButton = screen.getByRole('button', { name: /Generate from Job Description/ });
    await user.click(fillButton);
    
    // Try to generate without filling required fields
    const generateButton = screen.getByRole('button', { name: 'Generate CV' });
    await user.click(generateButton);
    
    expect(screen.getByText(/Please provide at least your name or email/)).toBeInTheDocument();
  });

  it('cancels personal info dialog', async () => {
    const user = userEvent.setup();
    
    render(<AIAutoFill 
      {...defaultProps} 
      jobDescription="Looking for React developer"
    />);
    
    // Select job-only mode and open dialog
    const modeSelect = screen.getByLabelText('Processing Mode:');
    await user.selectOptions(modeSelect, 'job-only');
    
    const fillButton = screen.getByRole('button', { name: /Generate from Job Description/ });
    await user.click(fillButton);
    
    // Cancel dialog
    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    await user.click(cancelButton);
    
    expect(screen.queryByText('Personal Information')).not.toBeInTheDocument();
  });

  it('handles fallback when job adaptation fails', async () => {
    const user = userEvent.setup();
    const { parseJobAdaptedCV, parseCV } = require('../../services/aiService');
    parseJobAdaptedCV.mockRejectedValue(new Error('Job adaptation failed'));
    parseCV.mockResolvedValue(mockCVData);
    
    render(<AIAutoFill 
      {...defaultProps} 
      jobDescription="Looking for React developer"
      isJobAdaptationActive={true}
    />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'My CV content');
    
    const fillButton = screen.getByRole('button', { name: /Job Adaptation/ });
    await user.click(fillButton);
    
    await waitFor(() => {
      expect(parseCV).toHaveBeenCalledWith('My CV content');
      expect(defaultProps.onFormFill).toHaveBeenCalledWith(mockCVData);
    });
    
    expect(screen.getByText(/CV parsed with standard method/)).toBeInTheDocument();
  });

  it('validates inputs based on processing mode', async () => {
    const user = userEvent.setup();
    
    render(<AIAutoFill {...defaultProps} />);
    
    // Try to fill without CV text in standard mode
    const fillButton = screen.getByRole('button', { name: /AI Fill/ });
    await user.click(fillButton);
    
    expect(screen.getByText(/Please enter your CV text/)).toBeInTheDocument();
  });

  it('shows different button labels based on mode', () => {
    const { rerender } = render(<AIAutoFill {...defaultProps} />);
    
    // Standard mode
    expect(screen.getByRole('button', { name: /Standard AI Fill/ })).toBeInTheDocument();
    
    // With job description and CV
    rerender(<AIAutoFill 
      {...defaultProps} 
      jobDescription="Test job"
      isJobAdaptationActive={true}
    />);
    
    // Should show job adaptation button when both are available
    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'CV content' } });
    
    expect(screen.getByRole('button', { name: /Job Adaptation/ })).toBeInTheDocument();
  });

  it('shows enhanced tips when job adaptation is active', () => {
    render(<AIAutoFill {...defaultProps} isJobAdaptationActive={true} />);
    
    expect(screen.getByText(/Job Adaptation:/)).toBeInTheDocument();
    expect(screen.getByText(/Keywords:/)).toBeInTheDocument();
  });

  it('disables controls during processing', async () => {
    const user = userEvent.setup();
    const { parseCV } = require('../../services/aiService');
    parseCV.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)));
    
    render(<AIAutoFill {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'CV content');
    
    const fillButton = screen.getByRole('button', { name: /AI Fill/ });
    await user.click(fillButton);
    
    expect(screen.getByLabelText('Processing Mode:')).toBeDisabled();
    expect(screen.getByRole('button', { name: /Processing/ })).toBeDisabled();
  });

  it('updates button style when job adaptation is active', () => {
    render(<AIAutoFill 
      {...defaultProps} 
      jobDescription="Test job"
      isJobAdaptationActive={true}
    />);
    
    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'CV content' } });
    
    const fillButton = screen.getByRole('button', { name: /Job Adaptation/ });
    expect(fillButton).toHaveClass('adapted');
  });
});