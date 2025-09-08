// CVDownloadManager.test.js - Tests for CVDownloadManager component
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import CVDownloadManager from './CVDownloadManager';

// Mock the PDF generation functions
jest.mock('@react-pdf/renderer', () => ({
  pdf: () => ({
    updateContainer: jest.fn(),
    toBlob: jest.fn().mockResolvedValue(new Blob(['test'], { type: 'application/pdf' }))
  }),
  Document: ({ children }) => <div data-testid="pdf-document">{children}</div>,
  Page: ({ children }) => <div data-testid="pdf-page">{children}</div>,
  Text: ({ children }) => <div data-testid="pdf-text">{children}</div>,
  View: ({ children }) => <div data-testid="pdf-view">{children}</div>,
}));

describe('CVDownloadManager', () => {
  const mockFormData = {
    personalInfo: {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      location: 'New York, NY',
      portfolio: '',
      linkedin: '',
      github: ''
    },
    summary: 'Experienced software developer',
    skills: [{ category: 'Programming', skillList: 'JavaScript, Python' }],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
    extracurricular: '',
    languages: '',
    interests: ''
  };

  test('renders download controls', () => {
    render(<CVDownloadManager formData={mockFormData} jobDescription="" />);
    
    expect(screen.getByText('Download CV')).toBeInTheDocument();
    expect(screen.getByLabelText('Page Limit:')).toBeInTheDocument();
    expect(screen.getByLabelText('Template:')).toBeInTheDocument();
  });

  test('shows info text', () => {
    render(<CVDownloadManager formData={mockFormData} jobDescription="" />);
    
    expect(screen.getByText(/Download your CV as a professionally formatted PDF document/)).toBeInTheDocument();
  });

  test('allows changing page limit', () => {
    render(<CVDownloadManager formData={mockFormData} jobDescription="" />);
    
    const pageLimitSelect = screen.getByLabelText('Page Limit:');
    fireEvent.change(pageLimitSelect, { target: { value: '1' } });
    
    expect(pageLimitSelect.value).toBe('1');
  });

  test('allows changing template', () => {
    render(<CVDownloadManager formData={mockFormData} jobDescription="" />);
    
    const templateSelect = screen.getByLabelText('Template:');
    fireEvent.change(templateSelect, { target: { value: 'modern' } });
    
    expect(templateSelect.value).toBe('modern');
  });
});