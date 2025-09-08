// Unit tests for JobDescriptionInput component

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import JobDescriptionInput from './JobDescriptionInput';

// Mock the job description service
jest.mock('../../services/jobDescriptionService', () => ({
  analyzeJobDescription: jest.fn()
}));

// Mock the error handling utilities
jest.mock('../../utils/errorHandling', () => ({
  createDebouncedFunction: (fn) => fn // Return function without debouncing for tests
}));

describe('JobDescriptionInput', () => {
  const defaultProps = {
    value: '',
    onChange: jest.fn(),
    onSave: jest.fn(),
    isActive: false,
    disabled: false,
    placeholder: 'Paste the job description here...'
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with default props', () => {
    render(<JobDescriptionInput {...defaultProps} />);
    
    expect(screen.getByLabelText('Job Description')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Paste the job description here...')).toBeInTheDocument();
    expect(screen.getByText('0 / 10,000')).toBeInTheDocument();
  });

  it('shows active indicator when isActive is true', () => {
    render(<JobDescriptionInput {...defaultProps} isActive={true} />);
    
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('●')).toBeInTheDocument();
  });

  it('calls onChange when text is entered', async () => {
    const user = userEvent.setup();
    render(<JobDescriptionInput {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'Test job description');
    
    expect(defaultProps.onChange).toHaveBeenCalledWith('Test job description');
  });

  it('updates character count as text is entered', async () => {
    const user = userEvent.setup();
    render(<JobDescriptionInput {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'Hello');
    
    expect(screen.getByText('5 / 10,000')).toBeInTheDocument();
  });

  it('shows validation message for short text', async () => {
    const user = userEvent.setup();
    render(<JobDescriptionInput {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'Short');
    
    expect(screen.getByText('Minimum 50 characters required')).toBeInTheDocument();
  });

  it('prevents input beyond character limit', async () => {
    const user = userEvent.setup();
    const longText = 'a'.repeat(10001);
    
    render(<JobDescriptionInput {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, longText);
    
    // Should not exceed the limit
    expect(textarea.value.length).toBeLessThanOrEqual(10000);
  });

  it('shows warning when approaching character limit', async () => {
    const user = userEvent.setup();
    const nearLimitText = 'a'.repeat(8500);
    
    render(<JobDescriptionInput {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, nearLimitText);
    
    expect(screen.getByText(/remaining/)).toBeInTheDocument();
  });

  it('shows clear button when text is present', async () => {
    const user = userEvent.setup();
    render(<JobDescriptionInput {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'Some text');
    
    expect(screen.getByText('Clear')).toBeInTheDocument();
  });

  it('clears text when clear button is clicked', async () => {
    const user = userEvent.setup();
    render(<JobDescriptionInput {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'Some text');
    
    const clearButton = screen.getByText('Clear');
    await user.click(clearButton);
    
    expect(defaultProps.onChange).toHaveBeenCalledWith('');
  });

  it('enables save button when text is valid', async () => {
    const user = userEvent.setup();
    const validText = 'a'.repeat(100); // Valid length text
    
    render(<JobDescriptionInput {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, validText);
    
    const saveButton = screen.getByText('Save');
    expect(saveButton).not.toBeDisabled();
  });

  it('disables save button when text is too short', () => {
    render(<JobDescriptionInput {...defaultProps} value="short" />);
    
    const saveButton = screen.getByText('Save');
    expect(saveButton).toBeDisabled();
  });

  it('opens save dialog when save button is clicked', async () => {
    const user = userEvent.setup();
    const validText = 'a'.repeat(100);
    
    render(<JobDescriptionInput {...defaultProps} value={validText} />);
    
    const saveButton = screen.getByText('Save');
    await user.click(saveButton);
    
    expect(screen.getByText('Save Job Description')).toBeInTheDocument();
    expect(screen.getByLabelText('Name *')).toBeInTheDocument();
  });

  it('shows analysis status when analyzing', async () => {
    const { analyzeJobDescription } = require('../../services/jobDescriptionService');
    analyzeJobDescription.mockImplementation(() => new Promise(() => {})); // Never resolves
    
    const user = userEvent.setup();
    const validText = 'a'.repeat(100);
    
    render(<JobDescriptionInput {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, validText);
    
    expect(screen.getByText('Analyzing...')).toBeInTheDocument();
  });

  it('shows analysis results when analysis completes', async () => {
    const { analyzeJobDescription } = require('../../services/jobDescriptionService');
    analyzeJobDescription.mockResolvedValue({
      keywords: ['React', 'JavaScript', 'Node.js'],
      position: 'Frontend Developer',
      company: 'TechCorp'
    });
    
    const user = userEvent.setup();
    const validText = 'Looking for a Frontend Developer with React experience at TechCorp. Must know JavaScript and Node.js.';
    
    render(<JobDescriptionInput {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, validText);
    
    await waitFor(() => {
      expect(screen.getByText(/3 keywords found • Frontend Developer at TechCorp/)).toBeInTheDocument();
    });
  });

  it('shows analysis error when analysis fails', async () => {
    const { analyzeJobDescription } = require('../../services/jobDescriptionService');
    analyzeJobDescription.mockRejectedValue(new Error('Analysis failed'));
    
    const user = userEvent.setup();
    const validText = 'a'.repeat(100);
    
    render(<JobDescriptionInput {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, validText);
    
    await waitFor(() => {
      expect(screen.getByText('Failed to analyze job description')).toBeInTheDocument();
    });
  });

  it('handles save dialog submission', async () => {
    const user = userEvent.setup();
    const validText = 'a'.repeat(100);
    const mockOnSave = jest.fn().mockResolvedValue();
    
    render(<JobDescriptionInput {...defaultProps} value={validText} onSave={mockOnSave} />);
    
    // Open save dialog
    const saveButton = screen.getByText('Save');
    await user.click(saveButton);
    
    // Enter name
    const nameInput = screen.getByLabelText('Name *');
    await user.type(nameInput, 'Test Job Description');
    
    // Submit
    const submitButton = screen.getByText('Save Job Description');
    await user.click(submitButton);
    
    expect(mockOnSave).toHaveBeenCalledWith('Test Job Description', validText);
  });

  it('shows error in save dialog when save fails', async () => {
    const user = userEvent.setup();
    const validText = 'a'.repeat(100);
    const mockOnSave = jest.fn().mockRejectedValue(new Error('Save failed'));
    
    render(<JobDescriptionInput {...defaultProps} value={validText} onSave={mockOnSave} />);
    
    // Open save dialog
    const saveButton = screen.getByText('Save');
    await user.click(saveButton);
    
    // Enter name
    const nameInput = screen.getByLabelText('Name *');
    await user.type(nameInput, 'Test Job Description');
    
    // Submit
    const submitButton = screen.getByText('Save Job Description');
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Save failed')).toBeInTheDocument();
    });
  });

  it('cancels save dialog when cancel is clicked', async () => {
    const user = userEvent.setup();
    const validText = 'a'.repeat(100);
    
    render(<JobDescriptionInput {...defaultProps} value={validText} />);
    
    // Open save dialog
    const saveButton = screen.getByText('Save');
    await user.click(saveButton);
    
    // Cancel
    const cancelButton = screen.getByText('Cancel');
    await user.click(cancelButton);
    
    expect(screen.queryByText('Save Job Description')).not.toBeInTheDocument();
  });

  it('disables all inputs when disabled prop is true', () => {
    const validText = 'a'.repeat(100);
    render(<JobDescriptionInput {...defaultProps} value={validText} disabled={true} />);
    
    const textarea = screen.getByRole('textbox');
    const saveButton = screen.getByText('Save');
    const clearButton = screen.getByText('Clear');
    
    expect(textarea).toBeDisabled();
    expect(saveButton).toBeDisabled();
    expect(clearButton).toBeDisabled();
  });

  it('syncs with external value changes', () => {
    const { rerender } = render(<JobDescriptionInput {...defaultProps} value="initial" />);
    
    const textarea = screen.getByRole('textbox');
    expect(textarea.value).toBe('initial');
    
    rerender(<JobDescriptionInput {...defaultProps} value="updated" />);
    expect(textarea.value).toBe('updated');
  });

  it('generates default name from analysis in save dialog', async () => {
    const { analyzeJobDescription } = require('../../services/jobDescriptionService');
    analyzeJobDescription.mockResolvedValue({
      position: 'Senior Developer',
      company: 'TechCorp'
    });
    
    const user = userEvent.setup();
    const validText = 'Looking for a Senior Developer at TechCorp with extensive experience.';
    
    render(<JobDescriptionInput {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, validText);
    
    // Wait for analysis to complete
    await waitFor(() => {
      expect(screen.getByText(/Senior Developer at TechCorp/)).toBeInTheDocument();
    });
    
    // Open save dialog
    const saveButton = screen.getByText('Save');
    await user.click(saveButton);
    
    // Check default name
    const nameInput = screen.getByLabelText('Name *');
    expect(nameInput.value).toBe('Senior Developer at TechCorp');
  });

  it('validates save dialog input', async () => {
    const user = userEvent.setup();
    const validText = 'a'.repeat(100);
    
    render(<JobDescriptionInput {...defaultProps} value={validText} />);
    
    // Open save dialog
    const saveButton = screen.getByText('Save');
    await user.click(saveButton);
    
    // Try to submit without name
    const nameInput = screen.getByLabelText('Name *');
    await user.clear(nameInput);
    
    const submitButton = screen.getByText('Save Job Description');
    await user.click(submitButton);
    
    expect(screen.getByText('Please enter a name for this job description')).toBeInTheDocument();
  });
});