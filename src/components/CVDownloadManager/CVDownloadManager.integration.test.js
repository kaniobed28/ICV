// CVDownloadManager.integration.test.js - Integration tests for CVDownloadManager
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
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

describe('CVDownloadManager Integration', () => {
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

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  test('renders download controls with default settings', () => {
    render(<CVDownloadManager formData={mockFormData} jobDescription="" />);
    
    expect(screen.getByText('Download CV')).toBeInTheDocument();
    expect(screen.getByLabelText('Page Limit:')).toBeInTheDocument();
    expect(screen.getByLabelText('Template:')).toBeInTheDocument();
    
    // Check default values
    const pageLimitSelect = screen.getByLabelText('Page Limit:');
    expect(pageLimitSelect.value).toBe('2'); // Default is 2 pages
    
    const templateSelect = screen.getByLabelText('Template:');
    expect(templateSelect.value).toBe('classic'); // Default is classic template
  });

  test('allows changing page limit and template', () => {
    render(<CVDownloadManager formData={mockFormData} jobDescription="" />);
    
    // Change page limit
    const pageLimitSelect = screen.getByLabelText('Page Limit:');
    fireEvent.change(pageLimitSelect, { target: { value: '1' } });
    expect(pageLimitSelect.value).toBe('1');
    
    // Change template
    const templateSelect = screen.getByLabelText('Template:');
    fireEvent.change(templateSelect, { target: { value: 'modern' } });
    expect(templateSelect.value).toBe('modern');
  });

  test('saves settings to localStorage', () => {
    render(<CVDownloadManager formData={mockFormData} jobDescription="" />);
    
    // Change settings
    const pageLimitSelect = screen.getByLabelText('Page Limit:');
    fireEvent.change(pageLimitSelect, { target: { value: '1' } });
    
    const templateSelect = screen.getByLabelText('Template:');
    fireEvent.change(templateSelect, { target: { value: 'modern' } });
    
    // Check that settings are saved to localStorage
    const savedSettings = JSON.parse(localStorage.getItem('cvDownloadSettings'));
    expect(savedSettings.pageLimit).toBe(1);
    expect(savedSettings.template).toBe('modern');
  });

  test('loads settings from localStorage', () => {
    // Set up localStorage with custom settings
    const customSettings = {
      template: 'minimal',
      pageLimit: 3,
      fontSize: 12,
      margins: { top: 30, bottom: 30, left: 30, right: 30 },
      spacing: { sectionGap: 10, lineHeight: 1.5 },
      smartFitting: { enabled: false, prioritizeJobRelevant: false, compressionLevel: 'conservative' },
      colorScheme: 'navy'
    };
    localStorage.setItem('cvDownloadSettings', JSON.stringify(customSettings));
    
    render(<CVDownloadManager formData={mockFormData} jobDescription="" />);
    
    // Check that settings are loaded from localStorage
    const pageLimitSelect = screen.getByLabelText('Page Limit:');
    expect(pageLimitSelect.value).toBe('3');
    
    const templateSelect = screen.getByLabelText('Template:');
    expect(templateSelect.value).toBe('minimal');
  });

  test('shows page limit information messages', () => {
    render(<CVDownloadManager formData={mockFormData} jobDescription="" />);
    
    // Check initial message for 2 pages
    expect(screen.getByText('Content will be moderately condensed')).toBeInTheDocument();
    
    // Change to 1 page
    const pageLimitSelect = screen.getByLabelText('Page Limit:');
    fireEvent.change(pageLimitSelect, { target: { value: '1' } });
    expect(screen.getByText('Content will be significantly condensed')).toBeInTheDocument();
    
    // Change to 3+ pages
    fireEvent.change(pageLimitSelect, { target: { value: '3' } });
    expect(screen.getByText('All content will be included')).toBeInTheDocument();
  });

  test('handles PDF download', async () => {
    render(<CVDownloadManager formData={mockFormData} jobDescription="" />);
    
    // Mock createObjectURL and revokeObjectURL
    window.URL.createObjectURL = jest.fn().mockReturnValue('blob:url');
    window.URL.revokeObjectURL = jest.fn();
    
    // Mock document.createElement and appendChild/removeChild
    const mockLink = { href: '', download: '', click: jest.fn() };
    document.createElement = jest.fn().mockImplementation((tagName) => {
      if (tagName === 'a') {
        return mockLink;
      }
      return {};
    });
    document.body.appendChild = jest.fn();
    document.body.removeChild = jest.fn();
    
    // Click download button
    const downloadButton = screen.getByText('Download PDF');
    fireEvent.click(downloadButton);
    
    // Wait for download to complete
    await waitFor(() => {
      expect(mockLink.click).toHaveBeenCalled();
    });
    
    expect(window.URL.createObjectURL).toHaveBeenCalled();
    expect(window.URL.revokeObjectURL).toHaveBeenCalled();
  });
});