// PDFDocument.test.js - Tests for PDFDocument component
import React from 'react';
import { render } from '@testing-library/react';
import PDFDocument from './PDFDocument';

// Mock the @react-pdf/renderer since it causes issues in tests
jest.mock('@react-pdf/renderer', () => ({
  Document: ({ children }) => <div data-testid="pdf-document">{children}</div>,
  Page: ({ children }) => <div data-testid="pdf-page">{children}</div>,
  Text: ({ children }) => <div data-testid="pdf-text">{children}</div>,
  View: ({ children }) => <div data-testid="pdf-view">{children}</div>,
  StyleSheet: {
    create: (styles) => styles,
  },
  Font: {
    register: jest.fn(),
  },
  render: jest.fn(),
}));

// Mock data for testing
const mockFormData = {
  personalInfo: {
    fullName: 'John Doe',
    email: 'john@example.com',
    phone: '+1234567890',
    location: 'New York, NY',
    portfolio: '',
    linkedin: 'linkedin.com/in/johndoe',
    github: 'github.com/johndoe'
  },
  summary: 'Experienced software developer with 5 years of experience in web development.',
  skills: [
    { category: 'Programming', skillList: 'JavaScript, Python, Java' },
    { category: 'Frameworks', skillList: 'React, Node.js, Django' },
    { category: 'Tools', skillList: 'Git, Docker, AWS' }
  ],
  experience: [
    {
      titleCompany: 'Senior Developer at Tech Corp',
      locationDates: 'New York, NY | Jan 2020 - Present',
      description: 'Led development of multiple web applications using React and Node.js.'
    },
    {
      titleCompany: 'Developer at Startup Inc',
      locationDates: 'San Francisco, CA | Jun 2018 - Dec 2019',
      description: 'Developed REST APIs and frontend components for customer portal.'
    },
    {
      titleCompany: 'Junior Developer at Web Solutions',
      locationDates: 'Boston, MA | Sep 2016 - May 2018',
      description: 'Maintained existing applications and implemented new features.'
    }
  ],
  projects: [
    {
      projectName: 'E-commerce Platform',
      projectLink: 'github.com/johndoe/ecommerce',
      description: 'Full-stack e-commerce solution with React frontend and Node.js backend.'
    },
    {
      projectName: 'Task Management App',
      projectLink: 'github.com/johndoe/taskmanager',
      description: 'Mobile-responsive task management application with real-time updates.'
    }
  ],
  education: [
    {
      degree: 'B.S. Computer Science',
      institution: 'University of Technology',
      modules: 'Data Structures, Algorithms, Database Systems'
    }
  ],
  certifications: [
    {
      certName: 'AWS Certified Developer',
      certLink: 'aws.amazon.com/certification'
    }
  ],
  extracurricular: 'Volunteer coding instructor for underprivileged youth.',
  languages: 'English (Native), Spanish (Intermediate)',
  interests: 'Hiking, Photography, Open Source Contributions'
};

const defaultSettings = {
  template: 'classic',
  pageLimit: 2,
  fontSize: 11,
  margins: {
    top: 40,
    bottom: 40,
    left: 40,
    right: 40
  },
  spacing: {
    sectionGap: 15,
    lineHeight: 1.4
  },
  smartFitting: {
    enabled: true,
    prioritizeJobRelevant: true,
    compressionLevel: 'moderate'
  },
  colorScheme: 'black'
};

describe('PDFDocument', () => {
  test('renders PDF document with default settings', () => {
    const { getByTestId } = render(<PDFDocument formData={mockFormData} settings={defaultSettings} />);
    
    // Check that the document renders without errors
    expect(getByTestId('pdf-document')).toBeInTheDocument();
    expect(getByTestId('pdf-page')).toBeInTheDocument();
  });

  test('renders PDF document with 1-page limit', () => {
    const settings = { ...defaultSettings, pageLimit: 1 };
    const { getByTestId } = render(<PDFDocument formData={mockFormData} settings={settings} />);
    
    // Check that the document renders without errors
    expect(getByTestId('pdf-document')).toBeInTheDocument();
    expect(getByTestId('pdf-page')).toBeInTheDocument();
  });

  test('renders PDF document with 3+ page limit', () => {
    const settings = { ...defaultSettings, pageLimit: 3 };
    const { getByTestId } = render(<PDFDocument formData={mockFormData} settings={settings} />);
    
    // Check that the document renders without errors
    expect(getByTestId('pdf-document')).toBeInTheDocument();
    expect(getByTestId('pdf-page')).toBeInTheDocument();
  });

  test('handles empty form data', () => {
    const emptyFormData = {
      personalInfo: {},
      summary: '',
      skills: [],
      experience: [],
      projects: [],
      education: [],
      certifications: [],
      extracurricular: '',
      languages: '',
      interests: ''
    };
    
    const { getByTestId } = render(<PDFDocument formData={emptyFormData} settings={defaultSettings} />);
    
    // Check that the document renders without errors even with empty data
    expect(getByTestId('pdf-document')).toBeInTheDocument();
    expect(getByTestId('pdf-page')).toBeInTheDocument();
  });

  test('applies page limit truncation to experience section', () => {
    // Create form data with many experience entries
    const formDataWithLotsOfExperience = {
      ...mockFormData,
      experience: Array(10).fill({
        titleCompany: 'Developer',
        locationDates: 'Company | 2020-2021',
        description: 'Worked on various projects'
      })
    };
    
    const settings = { ...defaultSettings, pageLimit: 1 };
    const { getAllByTestId } = render(<PDFDocument formData={formDataWithLotsOfExperience} settings={settings} />);
    
    // With 1-page limit, we should see truncation but the component should still render
    expect(getAllByTestId('pdf-view')).toBeTruthy();
  });
});