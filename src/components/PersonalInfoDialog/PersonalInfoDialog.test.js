// Unit tests for PersonalInfoDialog component

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PersonalInfoDialog from './PersonalInfoDialog';

describe('PersonalInfoDialog', () => {
  const defaultProps = {
    isOpen: true,
    onSubmit: jest.fn(),
    onCancel: jest.fn(),
    initialData: {}
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders when open', () => {
    render(<PersonalInfoDialog {...defaultProps} />);
    
    expect(screen.getByText('Personal Information')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name *')).toBeInTheDocument();
    expect(screen.getByLabelText('Email Address *')).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(<PersonalInfoDialog {...defaultProps} isOpen={false} />);
    
    expect(screen.queryByText('Personal Information')).not.toBeInTheDocument();
  });

  it('populates fields with initial data', () => {
    const initialData = {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '123-456-7890',
      location: 'New York, NY'
    };
    
    render(<PersonalInfoDialog {...defaultProps} initialData={initialData} />);
    
    expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
    expect(screen.getByDisplayValue('john@example.com')).toBeInTheDocument();
    expect(screen.getByDisplayValue('123-456-7890')).toBeInTheDocument();
    expect(screen.getByDisplayValue('New York, NY')).toBeInTheDocument();
  });

  it('updates field values when typing', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    const nameInput = screen.getByLabelText('Full Name *');
    await user.type(nameInput, 'Jane Smith');
    
    expect(nameInput).toHaveValue('Jane Smith');
  });

  it('validates required fields', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    const submitButton = screen.getByRole('button', { name: 'Generate CV Template' });
    await user.click(submitButton);
    
    expect(screen.getByText(/Please provide at least your name or email address/)).toBeInTheDocument();
    expect(defaultProps.onSubmit).not.toHaveBeenCalled();
  });

  it('validates email format', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    const emailInput = screen.getByLabelText('Email Address *');
    await user.type(emailInput, 'invalid-email');
    
    const submitButton = screen.getByRole('button', { name: 'Generate CV Template' });
    await user.click(submitButton);
    
    expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
  });

  it('validates URL fields', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    const nameInput = screen.getByLabelText('Full Name *');
    await user.type(nameInput, 'John Doe');
    
    const portfolioInput = screen.getByLabelText('Portfolio Website');
    await user.type(portfolioInput, 'not-a-url');
    
    const submitButton = screen.getByRole('button', { name: 'Generate CV Template' });
    await user.click(submitButton);
    
    expect(screen.getByText('Please enter a valid URL')).toBeInTheDocument();
  });

  it('submits valid data', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    const nameInput = screen.getByLabelText('Full Name *');
    await user.type(nameInput, 'John Doe');
    
    const emailInput = screen.getByLabelText('Email Address *');
    await user.type(emailInput, 'john@example.com');
    
    const submitButton = screen.getByRole('button', { name: 'Generate CV Template' });
    await user.click(submitButton);
    
    expect(defaultProps.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        fullName: 'John Doe',
        email: 'john@example.com'
      })
    );
  });

  it('calls onCancel when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    await user.click(cancelButton);
    
    expect(defaultProps.onCancel).toHaveBeenCalled();
  });

  it('calls onCancel when close button is clicked', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    const closeButton = screen.getByLabelText('Close dialog');
    await user.click(closeButton);
    
    expect(defaultProps.onCancel).toHaveBeenCalled();
  });

  it('calls onCancel when overlay is clicked', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    const overlay = screen.getByRole('dialog').parentElement;
    await user.click(overlay);
    
    expect(defaultProps.onCancel).toHaveBeenCalled();
  });

  it('does not call onCancel when dialog content is clicked', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    const dialog = screen.getByRole('dialog');
    await user.click(dialog);
    
    expect(defaultProps.onCancel).not.toHaveBeenCalled();
  });

  it('handles keyboard shortcuts', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    const nameInput = screen.getByLabelText('Full Name *');
    await user.type(nameInput, 'John Doe');
    
    // Test Ctrl+Enter to submit
    await user.keyboard('{Control>}{Enter}{/Control}');
    
    expect(defaultProps.onSubmit).toHaveBeenCalled();
  });

  it('handles Escape key to cancel', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    const nameInput = screen.getByLabelText('Full Name *');
    await user.click(nameInput);
    await user.keyboard('{Escape}');
    
    expect(defaultProps.onCancel).toHaveBeenCalled();
  });

  it('clears errors when user starts typing', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    // Trigger validation error
    const submitButton = screen.getByRole('button', { name: 'Generate CV Template' });
    await user.click(submitButton);
    
    expect(screen.getByText(/Please provide at least your name or email address/)).toBeInTheDocument();
    
    // Start typing in name field
    const nameInput = screen.getByLabelText('Full Name *');
    await user.type(nameInput, 'J');
    
    // Error should be cleared
    expect(screen.queryByText(/Please provide at least your name or email address/)).not.toBeInTheDocument();
  });

  it('accepts name only as valid input', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    const nameInput = screen.getByLabelText('Full Name *');
    await user.type(nameInput, 'John Doe');
    
    const submitButton = screen.getByRole('button', { name: 'Generate CV Template' });
    await user.click(submitButton);
    
    expect(defaultProps.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        fullName: 'John Doe',
        email: ''
      })
    );
  });

  it('accepts email only as valid input', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    const emailInput = screen.getByLabelText('Email Address *');
    await user.type(emailInput, 'john@example.com');
    
    const submitButton = screen.getByRole('button', { name: 'Generate CV Template' });
    await user.click(submitButton);
    
    expect(defaultProps.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        fullName: '',
        email: 'john@example.com'
      })
    );
  });

  it('handles all optional fields', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    // Fill all fields
    await user.type(screen.getByLabelText('Full Name *'), 'John Doe');
    await user.type(screen.getByLabelText('Email Address *'), 'john@example.com');
    await user.type(screen.getByLabelText('Phone Number'), '123-456-7890');
    await user.type(screen.getByLabelText('Location'), 'New York, NY');
    await user.type(screen.getByLabelText('Portfolio Website'), 'https://johndoe.com');
    await user.type(screen.getByLabelText('LinkedIn Profile'), 'https://linkedin.com/in/johndoe');
    await user.type(screen.getByLabelText('GitHub Profile'), 'https://github.com/johndoe');
    
    const submitButton = screen.getByRole('button', { name: 'Generate CV Template' });
    await user.click(submitButton);
    
    expect(defaultProps.onSubmit).toHaveBeenCalledWith({
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '123-456-7890',
      location: 'New York, NY',
      portfolio: 'https://johndoe.com',
      linkedin: 'https://linkedin.com/in/johndoe',
      github: 'https://github.com/johndoe'
    });
  });

  it('resets form when cancelled', async () => {
    const user = userEvent.setup();
    render(<PersonalInfoDialog {...defaultProps} />);
    
    // Fill some fields
    const nameInput = screen.getByLabelText('Full Name *');
    await user.type(nameInput, 'John Doe');
    
    // Cancel
    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    await user.click(cancelButton);
    
    expect(defaultProps.onCancel).toHaveBeenCalled();
    
    // Re-render to check if form is reset
    const { rerender } = render(<PersonalInfoDialog {...defaultProps} />);
    rerender(<PersonalInfoDialog {...defaultProps} />);
    
    expect(screen.getByLabelText('Full Name *')).toHaveValue('');
  });
});