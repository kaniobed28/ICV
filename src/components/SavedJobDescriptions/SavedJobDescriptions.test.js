// Unit tests for SavedJobDescriptions component

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SavedJobDescriptions from './SavedJobDescriptions';

// Mock the job description service
jest.mock('../../services/jobDescriptionService', () => ({
  generateJobSummary: jest.fn((description) => `Summary of: ${description.substring(0, 50)}...`)
}));

describe('SavedJobDescriptions', () => {
  const mockDescriptions = [
    {
      id: '1',
      name: 'React Developer - Tech Corp',
      description: 'Looking for a React developer with 3+ years experience in modern web development.',
      company: 'Tech Corp',
      position: 'React Developer',
      keywords: ['React', 'JavaScript', 'TypeScript'],
      createdAt: '2023-01-01T00:00:00.000Z',
      lastUsed: '2023-01-15T00:00:00.000Z',
      usageCount: 5
    },
    {
      id: '2',
      name: 'Senior Frontend Engineer',
      description: 'Senior frontend engineer position requiring expertise in Vue.js and modern CSS.',
      company: 'StartupXYZ',
      position: 'Senior Frontend Engineer',
      keywords: ['Vue.js', 'CSS', 'HTML'],
      createdAt: '2023-01-10T00:00:00.000Z',
      lastUsed: null,
      usageCount: 0
    }
  ];

  const defaultProps = {
    savedDescriptions: mockDescriptions,
    onLoad: jest.fn(),
    onDelete: jest.fn(),
    currentDescription: null
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders empty state when no descriptions are saved', () => {
    render(<SavedJobDescriptions {...defaultProps} savedDescriptions={[]} />);
    
    expect(screen.getByText('No Saved Job Descriptions')).toBeInTheDocument();
    expect(screen.getByText(/Save job descriptions to quickly reuse them/)).toBeInTheDocument();
  });

  it('renders list of saved descriptions', () => {
    render(<SavedJobDescriptions {...defaultProps} />);
    
    expect(screen.getByText('React Developer - Tech Corp')).toBeInTheDocument();
    expect(screen.getByText('Senior Frontend Engineer')).toBeInTheDocument();
    expect(screen.getByText('2 of 2 descriptions')).toBeInTheDocument();
  });

  it('displays job information correctly', () => {
    render(<SavedJobDescriptions {...defaultProps} />);
    
    expect(screen.getByText('React Developer')).toBeInTheDocument();
    expect(screen.getByText('at Tech Corp')).toBeInTheDocument();
    expect(screen.getByText('Used 5 times')).toBeInTheDocument();
  });

  it('shows keywords for descriptions', () => {
    render(<SavedJobDescriptions {...defaultProps} />);
    
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('JavaScript')).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
  });

  it('filters descriptions based on search term', async () => {
    const user = userEvent.setup();
    render(<SavedJobDescriptions {...defaultProps} />);
    
    const searchInput = screen.getByPlaceholderText('Search job descriptions...');
    await user.type(searchInput, 'React');
    
    expect(screen.getByText('React Developer - Tech Corp')).toBeInTheDocument();
    expect(screen.queryByText('Senior Frontend Engineer')).not.toBeInTheDocument();
    expect(screen.getByText('1 of 2 descriptions')).toBeInTheDocument();
  });

  it('clears search when clear button is clicked', async () => {
    const user = userEvent.setup();
    render(<SavedJobDescriptions {...defaultProps} />);
    
    const searchInput = screen.getByPlaceholderText('Search job descriptions...');
    await user.type(searchInput, 'React');
    
    const clearButton = screen.getByText('Clear search');
    await user.click(clearButton);
    
    expect(searchInput.value).toBe('');
    expect(screen.getByText('2 of 2 descriptions')).toBeInTheDocument();
  });

  it('sorts descriptions by different criteria', async () => {
    const user = userEvent.setup();
    render(<SavedJobDescriptions {...defaultProps} />);
    
    const sortSelect = screen.getByLabelText('Sort by:');
    await user.selectOptions(sortSelect, 'name');
    
    const descriptions = screen.getAllByRole('heading', { level: 3 });
    expect(descriptions[0]).toHaveTextContent('React Developer - Tech Corp');
    expect(descriptions[1]).toHaveTextContent('Senior Frontend Engineer');
  });

  it('calls onLoad when description is clicked', async () => {
    const user = userEvent.setup();
    render(<SavedJobDescriptions {...defaultProps} />);
    
    const firstDescription = screen.getByText('React Developer - Tech Corp').closest('.descriptionCard');
    await user.click(firstDescription);
    
    expect(defaultProps.onLoad).toHaveBeenCalledWith(mockDescriptions[0]);
  });

  it('shows delete confirmation dialog', async () => {
    const user = userEvent.setup();
    render(<SavedJobDescriptions {...defaultProps} />);
    
    const deleteButtons = screen.getAllByTitle('Delete job description');
    await user.click(deleteButtons[0]);
    
    expect(screen.getByText('Delete Job Description')).toBeInTheDocument();
    expect(screen.getByText('Are you sure you want to delete this job description?')).toBeInTheDocument();
  });

  it('calls onDelete when delete is confirmed', async () => {
    const user = userEvent.setup();
    render(<SavedJobDescriptions {...defaultProps} />);
    
    const deleteButtons = screen.getAllByTitle('Delete job description');
    await user.click(deleteButtons[0]);
    
    const confirmButton = screen.getByRole('button', { name: 'Delete' });
    await user.click(confirmButton);
    
    expect(defaultProps.onDelete).toHaveBeenCalledWith('1');
  });

  it('cancels delete when cancel is clicked', async () => {
    const user = userEvent.setup();
    render(<SavedJobDescriptions {...defaultProps} />);
    
    const deleteButtons = screen.getAllByTitle('Delete job description');
    await user.click(deleteButtons[0]);
    
    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    await user.click(cancelButton);
    
    expect(screen.queryByText('Delete Job Description')).not.toBeInTheDocument();
    expect(defaultProps.onDelete).not.toHaveBeenCalled();
  });

  it('highlights current description', () => {
    const currentDescription = mockDescriptions[0].description;
    render(<SavedJobDescriptions {...defaultProps} currentDescription={currentDescription} />);
    
    expect(screen.getByText('Current')).toBeInTheDocument();
  });

  it('shows preview on hover', async () => {
    const user = userEvent.setup();
    render(<SavedJobDescriptions {...defaultProps} />);
    
    const firstCard = screen.getByText('React Developer - Tech Corp').closest('.descriptionCard');
    await user.hover(firstCard);
    
    await waitFor(() => {
      expect(screen.getByText('Preview: React Developer - Tech Corp')).toBeInTheDocument();
    });
  });

  it('hides preview on mouse leave', async () => {
    const user = userEvent.setup();
    render(<SavedJobDescriptions {...defaultProps} />);
    
    const firstCard = screen.getByText('React Developer - Tech Corp').closest('.descriptionCard');
    await user.hover(firstCard);
    
    await waitFor(() => {
      expect(screen.getByText('Preview: React Developer - Tech Corp')).toBeInTheDocument();
    });
    
    await user.unhover(firstCard);
    
    await waitFor(() => {
      expect(screen.queryByText('Preview: React Developer - Tech Corp')).not.toBeInTheDocument();
    });
  });

  it('formats dates correctly', () => {
    render(<SavedJobDescriptions {...defaultProps} />);
    
    // Should show "Never" for descriptions that haven't been used
    expect(screen.getByText('Last used: Never')).toBeInTheDocument();
  });

  it('shows more keywords indicator when there are many keywords', () => {
    const descriptionWithManyKeywords = {
      ...mockDescriptions[0],
      keywords: ['React', 'JavaScript', 'TypeScript', 'Node.js', 'CSS', 'HTML']
    };
    
    render(<SavedJobDescriptions 
      {...defaultProps} 
      savedDescriptions={[descriptionWithManyKeywords]} 
    />);
    
    expect(screen.getByText('+3 more')).toBeInTheDocument();
  });

  it('truncates long descriptions in preview', () => {
    const longDescription = {
      ...mockDescriptions[0],
      description: 'A'.repeat(200)
    };
    
    render(<SavedJobDescriptions 
      {...defaultProps} 
      savedDescriptions={[longDescription]} 
    />);
    
    const preview = screen.getByText(/A{150}\.\.\.$/);
    expect(preview).toBeInTheDocument();
  });

  it('searches in company and position fields', async () => {
    const user = userEvent.setup();
    render(<SavedJobDescriptions {...defaultProps} />);
    
    const searchInput = screen.getByPlaceholderText('Search job descriptions...');
    await user.type(searchInput, 'StartupXYZ');
    
    expect(screen.getByText('Senior Frontend Engineer')).toBeInTheDocument();
    expect(screen.queryByText('React Developer - Tech Corp')).not.toBeInTheDocument();
  });

  it('prevents event propagation on delete button click', async () => {
    const user = userEvent.setup();
    render(<SavedJobDescriptions {...defaultProps} />);
    
    const deleteButtons = screen.getAllByTitle('Delete job description');
    await user.click(deleteButtons[0]);
    
    // onLoad should not be called when delete button is clicked
    expect(defaultProps.onLoad).not.toHaveBeenCalled();
    expect(screen.getByText('Delete Job Description')).toBeInTheDocument();
  });
});