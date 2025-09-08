import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CVForm from './CVForm';

// Mock the AI service to avoid actual API calls in tests
jest.mock('../../services/aiService', () => ({
  parseCV: jest.fn()
}));

describe('CVForm Integration Tests', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  test('renders all main sections', () => {
    render(<CVForm />);
    
    // Check that main sections are rendered
    expect(screen.getByText('CV Builder Form')).toBeInTheDocument();
    expect(screen.getByText('AI Auto-Fill')).toBeInTheDocument();
    expect(screen.getByText('Personal Information')).toBeInTheDocument();
    expect(screen.getByText('Summary')).toBeInTheDocument();
    expect(screen.getByText('Skills')).toBeInTheDocument();
    expect(screen.getByText('Experience')).toBeInTheDocument();
    expect(screen.getByText('Projects')).toBeInTheDocument();
    expect(screen.getByText('Education')).toBeInTheDocument();
    expect(screen.getByText('Certifications')).toBeInTheDocument();
    expect(screen.getByText('Extracurricular Activities')).toBeInTheDocument();
    expect(screen.getByText('Languages & Interests')).toBeInTheDocument();
  });

  test('allows adding and removing dynamic items', () => {
    render(<CVForm />);
    
    // Test adding skills
    const addSkillButton = screen.getByText('Add Skill Category');
    fireEvent.click(addSkillButton);
    
    // Should have 2 skill items now (1 default + 1 added)
    const skillItems = screen.getAllByText('Remove').filter(button => 
      button.closest('section')?.querySelector('h2')?.textContent === 'Skills'
    );
    expect(skillItems).toHaveLength(2);
    
    // Test removing a skill
    fireEvent.click(skillItems[0]);
    
    // Should have 1 skill item now
    const remainingSkillItems = screen.getAllByText('Remove').filter(button => 
      button.closest('section')?.querySelector('h2')?.textContent === 'Skills'
    );
    expect(remainingSkillItems).toHaveLength(1);
  });

  test('updates form fields correctly', () => {
    render(<CVForm />);
    
    // Test personal info field updates
    const nameInput = screen.getByPlaceholderText('e.g., John Doe');
    fireEvent.change(nameInput, { target: { value: 'Test User' } });
    expect(nameInput.value).toBe('Test User');
    
    // Test summary field update
    const summaryTextarea = screen.getByPlaceholderText(/Experienced software developer/);
    fireEvent.change(summaryTextarea, { target: { value: 'Test summary' } });
    expect(summaryTextarea.value).toBe('Test summary');
  });

  test('validates URL fields', () => {
    render(<CVForm />);
    
    // Test invalid URL validation
    const portfolioInput = screen.getByLabelText('Portfolio URL');
    fireEvent.change(portfolioInput, { target: { value: 'invalid-url' } });
    
    // Should show validation error
    expect(screen.getByText('Please enter a valid URL')).toBeInTheDocument();
    
    // Test valid URL
    fireEvent.change(portfolioInput, { target: { value: 'https://example.com' } });
    
    // Error should be gone
    expect(screen.queryByText('Please enter a valid URL')).not.toBeInTheDocument();
  });

  test('validates email field', () => {
    render(<CVForm />);
    
    // Test invalid email validation
    const emailInput = screen.getByLabelText('Email');
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    
    // Should show validation error
    expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
    
    // Test valid email
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    
    // Error should be gone
    expect(screen.queryByText('Please enter a valid email address')).not.toBeInTheDocument();
  });

  test('AI auto-fill shows error for empty input', () => {
    render(<CVForm />);
    
    // Find and click AI Fill button without entering text
    const aiFillButton = screen.getByText('AI Fill Form');
    fireEvent.click(aiFillButton);
    
    // Should show error message
    expect(screen.getByText('Please enter your CV text before clicking AI Fill')).toBeInTheDocument();
  });

  test('AI auto-fill handles successful parsing', async () => {
    const { parseCV } = require('../../services/aiService');
    
    // Mock successful AI response
    const mockAIResponse = {
      personalInfo: {
        fullName: 'John Doe',
        email: 'john@example.com'
      },
      summary: 'Test summary',
      skills: [{ category: 'Programming', skillList: 'JavaScript, React' }],
      experience: [],
      projects: [],
      education: [],
      certifications: [],
      extracurricular: '',
      languages: '',
      interests: ''
    };
    
    parseCV.mockResolvedValue(mockAIResponse);
    
    render(<CVForm />);
    
    // Enter CV text and click AI Fill
    const aiTextarea = screen.getByPlaceholderText(/Paste your CV content here/);
    fireEvent.change(aiTextarea, { target: { value: 'Sample CV text' } });
    
    const aiFillButton = screen.getByText('AI Fill Form');
    fireEvent.click(aiFillButton);
    
    // Wait for AI processing to complete
    await waitFor(() => {
      expect(screen.getByText('CV parsed successfully! Form has been filled.')).toBeInTheDocument();
    });
    
    // Check that form was populated
    const nameInput = screen.getByDisplayValue('John Doe');
    expect(nameInput).toBeInTheDocument();
    
    const emailInput = screen.getByDisplayValue('john@example.com');
    expect(emailInput).toBeInTheDocument();
    
    const summaryTextarea = screen.getByDisplayValue('Test summary');
    expect(summaryTextarea).toBeInTheDocument();
  });

  test('AI auto-fill handles API errors', async () => {
    const { parseCV } = require('../../services/aiService');
    
    // Mock API error
    parseCV.mockRejectedValue(new Error('API Error'));
    
    render(<CVForm />);
    
    // Enter CV text and click AI Fill
    const aiTextarea = screen.getByPlaceholderText(/Paste your CV content here/);
    fireEvent.change(aiTextarea, { target: { value: 'Sample CV text' } });
    
    const aiFillButton = screen.getByText('AI Fill Form');
    fireEvent.click(aiFillButton);
    
    // Wait for error to appear
    await waitFor(() => {
      expect(screen.getByText('API Error')).toBeInTheDocument();
    });
  });
});


