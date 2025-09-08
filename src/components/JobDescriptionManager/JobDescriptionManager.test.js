// Unit tests for JobDescriptionManager component

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import JobDescriptionManager from './JobDescriptionManager';

// Mock the child components
jest.mock('../JobDescriptionInput/JobDescriptionInput', () => {
  return function MockJobDescriptionInput({ value, onChange, onSave, isActive, disabled }) {
    return (
      <div data-testid="job-description-input">
        <textarea 
          value={value} 
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
        />
        <button onClick={() => onSave('Test Job', value)}>Save</button>
        <div>Active: {isActive.toString()}</div>
      </div>
    );
  };
});

jest.mock('../SavedJobDescriptions/SavedJobDescriptions', () => {
  return function MockSavedJobDescriptions({ savedDescriptions, onLoad, onDelete }) {
    return (
      <div data-testid="saved-job-descriptions">
        {savedDescriptions.map(desc => (
          <div key={desc.id}>
            <span>{desc.name}</span>
            <button onClick={() => onLoad(desc)}>Load</button>
            <button onClick={() => onDelete(desc.id)}>Delete</button>
          </div>
        ))}
      </div>
    );
  };
});

jest.mock('../JobDescriptionStatus/JobDescriptionStatus', () => {
  return function MockJobDescriptionStatus({ isActive, keywordCount, adaptationFeedback }) {
    return (
      <div data-testid="job-description-status">
        <div>Active: {isActive.toString()}</div>
        <div>Keywords: {keywordCount}</div>
        <div>Feedback: {adaptationFeedback ? 'Yes' : 'No'}</div>
      </div>
    );
  };
});

// Mock the utility functions
jest.mock('../../utils/storageUtils', () => ({
  getSavedJobDescriptions: jest.fn(() => []),
  saveJobDescription: jest.fn(() => true),
  deleteJobDescription: jest.fn(() => true),
  updateJobDescriptionUsage: jest.fn(() => true),
  setLastUsedJobDescription: jest.fn(() => true),
  getLastUsedJobDescription: jest.fn(() => null),
  isStorageAvailable: jest.fn(() => true)
}));

// Mock the service functions
jest.mock('../../services/jobDescriptionService', () => ({
  analyzeJobDescription: jest.fn(() => ({
    company: 'Test Company',
    position: 'Test Position',
    keywords: ['React', 'JavaScript']
  })),
  extractRequirements: jest.fn(() => ['Requirement 1', 'Requirement 2'])
}));

describe('JobDescriptionManager', () => {
  const defaultProps = {
    jobDescription: { current: '' },
    onJobDescriptionChange: jest.fn(),
    onSaveJobDescription: jest.fn(),
    onLoadJobDescription: jest.fn(),
    onDeleteJobDescription: jest.fn(),
    adaptationFeedback: null,
    isProcessing: false
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with default input tab active', () => {
    render(<JobDescriptionManager {...defaultProps} />);
    
    expect(screen.getByText('Job Description')).toBeInTheDocument();
    expect(screen.getByTestId('job-description-input')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Input' })).toHaveClass('active');
  });

  it('shows active indicator when job description is present', () => {
    const propsWithDescription = {
      ...defaultProps,
      jobDescription: { current: 'Test job description' }
    };
    
    render(<JobDescriptionManager {...propsWithDescription} />);
    
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('switches between tabs correctly', async () => {
    const user = userEvent.setup();
    render(<JobDescriptionManager {...defaultProps} />);
    
    // Switch to saved tab
    await user.click(screen.getByRole('button', { name: /Saved/ }));
    expect(screen.getByTestId('saved-job-descriptions')).toBeInTheDocument();
    
    // Switch to status tab
    await user.click(screen.getByRole('button', { name: 'Status' }));
    expect(screen.getByTestId('job-description-status')).toBeInTheDocument();
    
    // Switch back to input tab
    await user.click(screen.getByRole('button', { name: 'Input' }));
    expect(screen.getByTestId('job-description-input')).toBeInTheDocument();
  });

  it('handles job description changes', async () => {
    const user = userEvent.setup();
    render(<JobDescriptionManager {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'New job description');
    
    expect(defaultProps.onJobDescriptionChange).toHaveBeenCalledWith('New job description');
  });

  it('handles saving job descriptions', async () => {
    const user = userEvent.setup();
    const { saveJobDescription } = require('../../utils/storageUtils');
    
    render(<JobDescriptionManager {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'Job description to save');
    
    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);
    
    expect(saveJobDescription).toHaveBeenCalled();
    expect(defaultProps.onSaveJobDescription).toHaveBeenCalled();
  });

  it('handles loading job descriptions', async () => {
    const user = userEvent.setup();
    const { getSavedJobDescriptions } = require('../../utils/storageUtils');
    
    const mockSavedDescriptions = [
      { id: '1', name: 'Test Job', description: 'Test description' }
    ];
    getSavedJobDescriptions.mockReturnValue(mockSavedDescriptions);
    
    render(<JobDescriptionManager {...defaultProps} />);
    
    // Switch to saved tab
    await user.click(screen.getByRole('button', { name: /Saved/ }));
    
    // Load a description
    const loadButton = screen.getByRole('button', { name: 'Load' });
    await user.click(loadButton);
    
    expect(defaultProps.onLoadJobDescription).toHaveBeenCalledWith('Test description');
  });

  it('handles deleting job descriptions', async () => {
    const user = userEvent.setup();
    const { getSavedJobDescriptions, deleteJobDescription } = require('../../utils/storageUtils');
    
    const mockSavedDescriptions = [
      { id: '1', name: 'Test Job', description: 'Test description' }
    ];
    getSavedJobDescriptions.mockReturnValue(mockSavedDescriptions);
    
    render(<JobDescriptionManager {...defaultProps} />);
    
    // Switch to saved tab
    await user.click(screen.getByRole('button', { name: /Saved/ }));
    
    // Delete a description
    const deleteButton = screen.getByRole('button', { name: 'Delete' });
    await user.click(deleteButton);
    
    expect(deleteJobDescription).toHaveBeenCalledWith('1');
    expect(defaultProps.onDeleteJobDescription).toHaveBeenCalledWith('1');
  });

  it('shows processing overlay when isProcessing is true', () => {
    render(<JobDescriptionManager {...defaultProps} isProcessing={true} />);
    
    expect(screen.getByText('Processing job description...')).toBeInTheDocument();
  });

  it('shows error message and allows dismissal', async () => {
    const user = userEvent.setup();
    const { saveJobDescription } = require('../../utils/storageUtils');
    saveJobDescription.mockReturnValue(false);
    
    render(<JobDescriptionManager {...defaultProps} />);
    
    // Try to save (which will fail)
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'Test');
    
    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);
    
    await waitFor(() => {
      expect(screen.getByText(/Failed to save to local storage/)).toBeInTheDocument();
    });
    
    // Dismiss error
    const dismissButton = screen.getByRole('button', { name: '×' });
    await user.click(dismissButton);
    
    expect(screen.queryByText(/Failed to save to local storage/)).not.toBeInTheDocument();
  });

  it('shows warning when storage is not available', () => {
    const { isStorageAvailable } = require('../../utils/storageUtils');
    isStorageAvailable.mockReturnValue(false);
    
    render(<JobDescriptionManager {...defaultProps} />);
    
    expect(screen.getByText(/Local storage is not available/)).toBeInTheDocument();
  });

  it('disables saved tab when storage is not available', () => {
    const { isStorageAvailable } = require('../../utils/storageUtils');
    isStorageAvailable.mockReturnValue(false);
    
    render(<JobDescriptionManager {...defaultProps} />);
    
    const savedTab = screen.getByRole('button', { name: /Saved/ });
    expect(savedTab).toBeDisabled();
  });

  it('updates keyword count when job description changes', () => {
    const { extractRequirements } = require('../../services/jobDescriptionService');
    extractRequirements.mockReturnValue(['Req1', 'Req2', 'Req3']);
    
    const { rerender } = render(<JobDescriptionManager {...defaultProps} />);
    
    // Switch to status tab to see keyword count
    fireEvent.click(screen.getByRole('button', { name: 'Status' }));
    expect(screen.getByText('Keywords: 0')).toBeInTheDocument();
    
    // Update with job description
    rerender(<JobDescriptionManager 
      {...defaultProps} 
      jobDescription={{ current: 'Test job description' }} 
    />);
    
    expect(screen.getByText('Keywords: 3')).toBeInTheDocument();
  });

  it('shows tab badges for active states', () => {
    const propsWithFeedback = {
      ...defaultProps,
      jobDescription: { current: 'Test description' },
      adaptationFeedback: { matchScore: 80 }
    };
    
    render(<JobDescriptionManager {...propsWithFeedback} />);
    
    // Input tab should have badge when active
    const inputTab = screen.getByRole('button', { name: 'Input' });
    expect(inputTab.querySelector('.tabBadge')).toBeInTheDocument();
    
    // Status tab should have badge when feedback exists
    const statusTab = screen.getByRole('button', { name: 'Status' });
    expect(statusTab.querySelector('.tabBadge')).toBeInTheDocument();
  });

  it('loads last used job description on mount when no current description', () => {
    const { getLastUsedJobDescription } = require('../../utils/storageUtils');
    getLastUsedJobDescription.mockReturnValue({
      description: 'Last used description'
    });
    
    render(<JobDescriptionManager {...defaultProps} />);
    
    expect(defaultProps.onJobDescriptionChange).toHaveBeenCalledWith('Last used description');
  });

  it('switches to saved tab after saving', async () => {
    const user = userEvent.setup();
    render(<JobDescriptionManager {...defaultProps} />);
    
    const textarea = screen.getByRole('textbox');
    await user.type(textarea, 'Description to save');
    
    const saveButton = screen.getByRole('button', { name: 'Save' });
    await user.click(saveButton);
    
    await waitFor(() => {
      const savedTab = screen.getByRole('button', { name: /Saved/ });
      expect(savedTab).toHaveClass('active');
    });
  });

  it('switches to input tab after loading', async () => {
    const user = userEvent.setup();
    const { getSavedJobDescriptions } = require('../../utils/storageUtils');
    
    getSavedJobDescriptions.mockReturnValue([
      { id: '1', name: 'Test Job', description: 'Test description' }
    ]);
    
    render(<JobDescriptionManager {...defaultProps} />);
    
    // Go to saved tab
    await user.click(screen.getByRole('button', { name: /Saved/ }));
    
    // Load a description
    const loadButton = screen.getByRole('button', { name: 'Load' });
    await user.click(loadButton);
    
    await waitFor(() => {
      const inputTab = screen.getByRole('button', { name: 'Input' });
      expect(inputTab).toHaveClass('active');
    });
  });
});