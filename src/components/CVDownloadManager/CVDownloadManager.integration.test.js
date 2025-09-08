// CVDownloadManager.integration.test.js - Integration tests for CVDownloadManager
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import CVForm from '../CVForm/CVForm';

// Mock the PDF generation to avoid issues with react-pdf in tests
jest.mock('@react-pdf/renderer', () => ({
  pdf: () => ({
    updateContainer: jest.fn(),
    toBlob: jest.fn().mockResolvedValue(new Blob(['test'], { type: 'application/pdf' }))
  })
}));

describe('CVDownloadManager Integration', () => {
  test('renders download section in CVForm', () => {
    render(<CVForm />);
    
    // Check that the download section is rendered
    expect(screen.getByText('Download CV')).toBeInTheDocument();
  });

  test('allows downloading CV', async () => {
    render(<CVForm />);
    
    // Find the download button
    const downloadButton = screen.getByText('Download PDF');
    
    // Click the download button
    fireEvent.click(downloadButton);
    
    // Check that generation started
    expect(screen.getByText('Generating PDF...')).toBeInTheDocument();
  });
});