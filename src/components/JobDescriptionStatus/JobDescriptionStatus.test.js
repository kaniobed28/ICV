// Unit tests for JobDescriptionStatus component

import React from 'react';
import { render, screen } from '@testing-library/react';
import JobDescriptionStatus from './JobDescriptionStatus';

describe('JobDescriptionStatus', () => {
  const defaultProps = {
    isActive: false,
    keywordCount: 0,
    adaptationFeedback: null,
    lastProcessed: null,
    processingStatus: null
  };

  it('renders with default inactive state', () => {
    render(<JobDescriptionStatus {...defaultProps} />);
    
    expect(screen.getByText('Job Adaptation Status')).toBeInTheDocument();
    expect(screen.getByText('No job description active')).toBeInTheDocument();
    expect(screen.getByText('No Job Description Active')).toBeInTheDocument();
    expect(screen.getByText('Add a job description to enable CV adaptation features.')).toBeInTheDocument();
  });

  it('shows active status when job description is active', () => {
    const activeProps = {
      ...defaultProps,
      isActive: true,
      keywordCount: 5
    };
    
    render(<JobDescriptionStatus {...activeProps} />);
    
    expect(screen.getByText('Job description active')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('5 keywords')).toBeInTheDocument();
  });

  it('displays processing status correctly', () => {
    const processingProps = {
      ...defaultProps,
      processingStatus: 'processing'
    };
    
    render(<JobDescriptionStatus {...processingProps} />);
    
    expect(screen.getByText('Processing job description...')).toBeInTheDocument();
    expect(screen.getByText('⏳')).toBeInTheDocument();
  });

  it('displays error status correctly', () => {
    const errorProps = {
      ...defaultProps,
      processingStatus: 'error'
    };
    
    render(<JobDescriptionStatus {...errorProps} />);
    
    expect(screen.getByText('Processing failed')).toBeInTheDocument();
    expect(screen.getByText('❌')).toBeInTheDocument();
  });

  it('formats timestamps correctly', () => {
    const now = new Date();
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
    
    const timestampProps = {
      ...defaultProps,
      isActive: true,
      lastProcessed: fiveMinutesAgo.toISOString()
    };
    
    render(<JobDescriptionStatus {...timestampProps} />);
    
    expect(screen.getByText('5 minutes ago')).toBeInTheDocument();
  });

  it('shows "Just now" for very recent timestamps', () => {
    const now = new Date();
    const thirtySecondsAgo = new Date(now.getTime() - 30 * 1000);
    
    const recentProps = {
      ...defaultProps,
      isActive: true,
      lastProcessed: thirtySecondsAgo.toISOString()
    };
    
    render(<JobDescriptionStatus {...recentProps} />);
    
    expect(screen.getByText('Just now')).toBeInTheDocument();
  });

  it('displays adaptation feedback with match score', () => {
    const feedbackProps = {
      ...defaultProps,
      isActive: true,
      adaptationFeedback: {
        matchScore: 85,
        skillsEmphasized: ['React', 'JavaScript'],
        keywordsAdded: ['TypeScript', 'Node.js'],
        sectionsReordered: ['Skills', 'Experience'],
        suggestions: ['Add more React projects', 'Highlight leadership experience']
      }
    };
    
    render(<JobDescriptionStatus {...feedbackProps} />);
    
    expect(screen.getByText('Adaptation Results')).toBeInTheDocument();
    expect(screen.getByText('85%')).toBeInTheDocument();
    expect(screen.getByText('Match Score')).toBeInTheDocument();
    expect(screen.getByText('Skills Emphasized')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('JavaScript')).toBeInTheDocument();
  });

  it('displays keywords added section', () => {
    const keywordsProps = {
      ...defaultProps,
      isActive: true,
      adaptationFeedback: {
        keywordsAdded: ['TypeScript', 'Node.js', 'GraphQL']
      }
    };
    
    render(<JobDescriptionStatus {...keywordsProps} />);
    
    expect(screen.getByText('Keywords Added')).toBeInTheDocument();
    expect(screen.getByText('+TypeScript')).toBeInTheDocument();
    expect(screen.getByText('+Node.js')).toBeInTheDocument();
    expect(screen.getByText('+GraphQL')).toBeInTheDocument();
  });

  it('displays sections reordered information', () => {
    const reorderProps = {
      ...defaultProps,
      isActive: true,
      adaptationFeedback: {
        sectionsReordered: ['Skills moved to top', 'Experience prioritized']
      }
    };
    
    render(<JobDescriptionStatus {...reorderProps} />);
    
    expect(screen.getByText('Sections Reordered')).toBeInTheDocument();
    expect(screen.getByText('Skills moved to top')).toBeInTheDocument();
    expect(screen.getByText('Experience prioritized')).toBeInTheDocument();
  });

  it('displays improvement suggestions', () => {
    const suggestionsProps = {
      ...defaultProps,
      isActive: true,
      adaptationFeedback: {
        suggestions: [
          'Add more specific project examples',
          'Include quantifiable achievements',
          'Highlight relevant certifications'
        ]
      }
    };
    
    render(<JobDescriptionStatus {...suggestionsProps} />);
    
    expect(screen.getByText('Improvement Suggestions')).toBeInTheDocument();
    expect(screen.getByText('Add more specific project examples')).toBeInTheDocument();
    expect(screen.getByText('Include quantifiable achievements')).toBeInTheDocument();
    expect(screen.getByText('Highlight relevant certifications')).toBeInTheDocument();
  });

  it('shows generated CV notice when isGenerated is true', () => {
    const generatedProps = {
      ...defaultProps,
      isActive: true,
      adaptationFeedback: {
        isGenerated: true,
        matchScore: 0
      }
    };
    
    render(<JobDescriptionStatus {...generatedProps} />);
    
    expect(screen.getByText(/This CV was generated from the job description/)).toBeInTheDocument();
    expect(screen.getByText('🤖')).toBeInTheDocument();
  });

  it('applies correct CSS classes for match score colors', () => {
    const excellentScoreProps = {
      ...defaultProps,
      isActive: true,
      adaptationFeedback: { matchScore: 90 }
    };
    
    const { rerender } = render(<JobDescriptionStatus {...excellentScoreProps} />);
    
    const scoreElement = screen.getByText('90%');
    expect(scoreElement).toHaveClass('scoreExcellent');
    
    // Test good score
    rerender(<JobDescriptionStatus {...defaultProps} isActive={true} adaptationFeedback={{ matchScore: 70 }} />);
    const goodScoreElement = screen.getByText('70%');
    expect(goodScoreElement).toHaveClass('scoreGood');
    
    // Test fair score
    rerender(<JobDescriptionStatus {...defaultProps} isActive={true} adaptationFeedback={{ matchScore: 50 }} />);
    const fairScoreElement = screen.getByText('50%');
    expect(fairScoreElement).toHaveClass('scoreFair');
    
    // Test poor score
    rerender(<JobDescriptionStatus {...defaultProps} isActive={true} adaptationFeedback={{ matchScore: 30 }} />);
    const poorScoreElement = screen.getByText('30%');
    expect(poorScoreElement).toHaveClass('scorePoor');
  });

  it('shows no feedback state when active but no feedback available', () => {
    const noFeedbackProps = {
      ...defaultProps,
      isActive: true,
      keywordCount: 3
    };
    
    render(<JobDescriptionStatus {...noFeedbackProps} />);
    
    expect(screen.getByText('Job Description Active')).toBeInTheDocument();
    expect(screen.getByText('Process your CV to see adaptation results and feedback.')).toBeInTheDocument();
    expect(screen.getByText('📋')).toBeInTheDocument();
  });

  it('handles invalid timestamp gracefully', () => {
    const invalidTimestampProps = {
      ...defaultProps,
      isActive: true,
      lastProcessed: 'invalid-date'
    };
    
    render(<JobDescriptionStatus {...invalidTimestampProps} />);
    
    expect(screen.getByText('Invalid date')).toBeInTheDocument();
  });

  it('shows correct status icon and text for different states', () => {
    // Test active with feedback
    const { rerender } = render(
      <JobDescriptionStatus 
        {...defaultProps} 
        isActive={true} 
        adaptationFeedback={{ matchScore: 80 }} 
      />
    );
    expect(screen.getByText('✅')).toBeInTheDocument();
    expect(screen.getByText('Job adaptation active with feedback')).toBeInTheDocument();
    
    // Test active without feedback
    rerender(<JobDescriptionStatus {...defaultProps} isActive={true} />);
    expect(screen.getByText('🟡')).toBeInTheDocument();
    expect(screen.getByText('Job description active')).toBeInTheDocument();
    
    // Test inactive
    rerender(<JobDescriptionStatus {...defaultProps} />);
    expect(screen.getByText('⚪')).toBeInTheDocument();
    expect(screen.getByText('No job description active')).toBeInTheDocument();
  });

  it('displays zero keywords correctly', () => {
    render(<JobDescriptionStatus {...defaultProps} isActive={true} keywordCount={0} />);
    
    expect(screen.getByText('No keywords')).toBeInTheDocument();
  });

  it('displays multiple keywords correctly', () => {
    render(<JobDescriptionStatus {...defaultProps} isActive={true} keywordCount={15} />);
    
    expect(screen.getByText('15 keywords')).toBeInTheDocument();
  });

  it('handles empty arrays in feedback gracefully', () => {
    const emptyFeedbackProps = {
      ...defaultProps,
      isActive: true,
      adaptationFeedback: {
        matchScore: 75,
        skillsEmphasized: [],
        keywordsAdded: [],
        sectionsReordered: [],
        suggestions: []
      }
    };
    
    render(<JobDescriptionStatus {...emptyFeedbackProps} />);
    
    expect(screen.getByText('75%')).toBeInTheDocument();
    expect(screen.queryByText('Skills Emphasized')).not.toBeInTheDocument();
    expect(screen.queryByText('Keywords Added')).not.toBeInTheDocument();
    expect(screen.queryByText('Sections Reordered')).not.toBeInTheDocument();
    expect(screen.queryByText('Improvement Suggestions')).not.toBeInTheDocument();
  });
});