// Unit tests for LoadingStates component

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import LoadingStates, { SimpleSpinner, ProgressBar, StatusIndicator } from './LoadingStates';

describe('LoadingStates', () => {
  const defaultProps = {
    isLoading: true,
    loadingType: 'default',
    progress: null,
    message: '',
    error: null,
    onRetry: null,
    onCancel: null,
    showOverlay: false
  };

  it('renders nothing when not loading and no error', () => {
    const { container } = render(<LoadingStates isLoading={false} error={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders loading state with default message', () => {
    render(<LoadingStates {...defaultProps} />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.getByText('⏳')).toBeInTheDocument();
  });

  it('renders custom loading message', () => {
    render(<LoadingStates {...defaultProps} message="Custom loading message" />);
    
    expect(screen.getByText('Custom loading message')).toBeInTheDocument();
  });

  it('renders different loading types with appropriate icons and messages', () => {
    const { rerender } = render(<LoadingStates {...defaultProps} loadingType="cv-processing" />);
    expect(screen.getByText('Processing your CV...')).toBeInTheDocument();
    expect(screen.getByText('📄')).toBeInTheDocument();

    rerender(<LoadingStates {...defaultProps} loadingType="job-adaptation" />);
    expect(screen.getByText('Adapting CV to job requirements...')).toBeInTheDocument();
    expect(screen.getByText('🔄')).toBeInTheDocument();

    rerender(<LoadingStates {...defaultProps} loadingType="job-generation" />);
    expect(screen.getByText('Generating CV from job description...')).toBeInTheDocument();
    expect(screen.getByText('🤖')).toBeInTheDocument();

    rerender(<LoadingStates {...defaultProps} loadingType="analysis" />);
    expect(screen.getByText('Analyzing job description...')).toBeInTheDocument();
    expect(screen.getByText('🔍')).toBeInTheDocument();

    rerender(<LoadingStates {...defaultProps} loadingType="saving" />);
    expect(screen.getByText('Saving data...')).toBeInTheDocument();
    expect(screen.getByText('💾')).toBeInTheDocument();
  });

  it('renders progress bar when progress is provided', () => {
    render(<LoadingStates {...defaultProps} progress={75} />);
    
    expect(screen.getByText('75%')).toBeInTheDocument();
    
    const progressFill = document.querySelector('[style*="width: 75%"]');
    expect(progressFill).toBeInTheDocument();
  });

  it('renders processing steps for job-adaptation type', () => {
    render(<LoadingStates {...defaultProps} loadingType="job-adaptation" />);
    
    expect(screen.getByText('Analyzing job requirements')).toBeInTheDocument();
    expect(screen.getByText('Matching skills and experience')).toBeInTheDocument();
    expect(screen.getByText('Optimizing content')).toBeInTheDocument();
  });

  it('renders processing steps for job-generation type', () => {
    render(<LoadingStates {...defaultProps} loadingType="job-generation" />);
    
    expect(screen.getByText('Extracting job requirements')).toBeInTheDocument();
    expect(screen.getByText('Creating CV structure')).toBeInTheDocument();
    expect(screen.getByText('Generating content')).toBeInTheDocument();
  });

  it('renders cancel button when onCancel is provided', () => {
    const mockCancel = jest.fn();
    render(<LoadingStates {...defaultProps} onCancel={mockCancel} />);
    
    const cancelButton = screen.getByText('Cancel');
    expect(cancelButton).toBeInTheDocument();
    
    fireEvent.click(cancelButton);
    expect(mockCancel).toHaveBeenCalled();
  });

  it('renders error state with retry and cancel buttons', () => {
    const mockRetry = jest.fn();
    const mockCancel = jest.fn();
    
    render(
      <LoadingStates 
        isLoading={false}
        error="Something went wrong"
        onRetry={mockRetry}
        onCancel={mockCancel}
      />
    );
    
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong')).toBeInTheDocument(); // Error message
    expect(screen.getByText('❌')).toBeInTheDocument();
    
    const retryButton = screen.getByText('Try Again');
    const cancelButton = screen.getByText('Cancel');
    
    fireEvent.click(retryButton);
    expect(mockRetry).toHaveBeenCalled();
    
    fireEvent.click(cancelButton);
    expect(mockCancel).toHaveBeenCalled();
  });

  it('renders as overlay when showOverlay is true', () => {
    const { container } = render(<LoadingStates {...defaultProps} showOverlay={true} />);
    
    const overlayElement = container.querySelector('.overlay');
    expect(overlayElement).toBeInTheDocument();
  });

  it('clamps progress values between 0 and 100', () => {
    const { rerender } = render(<LoadingStates {...defaultProps} progress={-10} />);
    
    let progressFill = document.querySelector('[style*="width: 0%"]');
    expect(progressFill).toBeInTheDocument();
    
    rerender(<LoadingStates {...defaultProps} progress={150} />);
    progressFill = document.querySelector('[style*="width: 100%"]');
    expect(progressFill).toBeInTheDocument();
  });
});

describe('SimpleSpinner', () => {
  it('renders with default props', () => {
    const { container } = render(<SimpleSpinner />);
    
    const spinner = container.querySelector('.simpleSpinner');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveClass('medium', 'primary');
  });

  it('renders with custom size and color', () => {
    const { container } = render(<SimpleSpinner size="large" color="success" />);
    
    const spinner = container.querySelector('.simpleSpinner');
    expect(spinner).toHaveClass('large', 'success');
  });
});

describe('ProgressBar', () => {
  it('renders progress bar with percentage', () => {
    render(<ProgressBar progress={60} />);
    
    expect(screen.getByText('60%')).toBeInTheDocument();
    
    const progressFill = document.querySelector('[style*="width: 60%"]');
    expect(progressFill).toBeInTheDocument();
  });

  it('hides percentage when showPercentage is false', () => {
    render(<ProgressBar progress={60} showPercentage={false} />);
    
    expect(screen.queryByText('60%')).not.toBeInTheDocument();
  });

  it('applies custom color class', () => {
    const { container } = render(<ProgressBar progress={60} color="success" />);
    
    const progressBar = container.querySelector('.progressBar');
    expect(progressBar).toHaveClass('success');
  });
});

describe('StatusIndicator', () => {
  it('renders status indicator with message and icon', () => {
    render(<StatusIndicator status="success" message="Operation completed" icon="✅" />);
    
    expect(screen.getByText('Operation completed')).toBeInTheDocument();
    expect(screen.getByText('✅')).toBeInTheDocument();
    
    const indicator = document.querySelector('.statusIndicator');
    expect(indicator).toHaveClass('success');
  });

  it('renders different status types', () => {
    const { rerender, container } = render(
      <StatusIndicator status="warning" message="Warning message" icon="⚠️" />
    );
    
    let indicator = container.querySelector('.statusIndicator');
    expect(indicator).toHaveClass('warning');
    
    rerender(<StatusIndicator status="error" message="Error message" icon="❌" />);
    indicator = container.querySelector('.statusIndicator');
    expect(indicator).toHaveClass('error');
    
    rerender(<StatusIndicator status="info" message="Info message" icon="ℹ️" />);
    indicator = container.querySelector('.statusIndicator');
    expect(indicator).toHaveClass('info');
  });
});