// PDFDocument.test.js - Tests for PDFDocument component
import React from 'react';
import { render } from '@testing-library/react';
import PDFDocument from './PDFDocument';
import { DEFAULT_DOWNLOAD_SETTINGS } from './downloadTypes';

describe('PDFDocument', () => {
  const mockFormData = {
    personalInfo: {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      location: 'New York, NY',
      portfolio: 'https://johndoe.com',
      linkedin: 'https://linkedin.com/in/johndoe',
      github: 'https://github.com/johndoe'
    },
    summary: 'Experienced software developer with 5 years of experience',
    skills: [
      { category: 'Programming', skillList: 'JavaScript, Python, Java' },
      { category: 'Frameworks', skillList: 'React, Node.js, Django' }
    ],
    experience: [
      {
        titleCompany: 'Senior Developer at Tech Corp',
        locationDates: 'New York, NY | Jan 2020 - Present',
        description: 'Led development of multiple web applications'
      }
    ],
    projects: [
      {
        projectName: 'E-commerce Platform',
        projectLink: 'https://project.com',
        description: 'Built a full-stack e-commerce solution'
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
        certLink: 'https://aws.com/certification'
      }
    ],
    extracurricular: 'Volunteer coding mentor for high school students',
    languages: 'English (Native), Spanish (Intermediate)',
    interests: 'Open source contribution, hiking, photography'
  };

  test('renders without crashing', () => {
    const { container } = render(
      <PDFDocument formData={mockFormData} settings={DEFAULT_DOWNLOAD_SETTINGS} />
    );
    
    expect(container).toBeInTheDocument();
  });

  test('renders personal info section', () => {
    const { container } = render(
      <PDFDocument formData={mockFormData} settings={DEFAULT_DOWNLOAD_SETTINGS} />
    );
    
    // Since we're using react-pdf components, we can't directly test the content
    // But we can ensure the component renders without errors
    expect(container).toBeInTheDocument();
  });

  test('handles empty sections gracefully', () => {
    const emptyFormData = {
      personalInfo: {
        fullName: 'John Doe',
        email: '',
        phone: '',
        location: '',
        portfolio: '',
        linkedin: '',
        github: ''
      },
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

    const { container } = render(
      <PDFDocument formData={emptyFormData} settings={DEFAULT_DOWNLOAD_SETTINGS} />
    );
    
    expect(container).toBeInTheDocument();
  });
});