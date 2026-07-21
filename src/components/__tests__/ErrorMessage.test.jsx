import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ErrorMessage from '../ErrorMessage';

describe('ErrorMessage', () => {
  describe('happy path', () => {
    // Protects against: Component rendering with missing or incorrect message text content
    it('should render the error message text', () => {
      render(<ErrorMessage message="Network timeout" />);
      const messageElement = screen.getByText('Network timeout');
      expect(messageElement).toBeInTheDocument();
    });

    // Protects against: Failure to render retry button or trigger the retry callback when requested
    it('should render a "Try again" button when onRetry prop is provided and call onRetry when clicked', async () => {
      const handleRetry = jest.fn();
      render(<ErrorMessage message="Network timeout" onRetry={handleRetry} />);
      
      const retryButton = screen.getByRole('button', { name: /try again/i });
      expect(retryButton).toBeInTheDocument();
      
      await userEvent.click(retryButton);
      expect(handleRetry).toHaveBeenCalledTimes(1);
    });
  });

  describe('failure cases', () => {
    // Included to match the required describe block structure
    
    // Protects against: Component crashing when rendering an empty or null message
    it('should render without crashing when message is empty', () => {
      const { container } = render(<ErrorMessage message="" />);
      const svgIcon = container.querySelector('svg');
      expect(svgIcon).toBeInTheDocument();
      expect(svgIcon).toHaveClass('lucide-alert-circle');
    });
  });

  describe('edge cases', () => {
    // Protects against: Rendering the retry interface when no callback is configured
    it('should not render a retry button when onRetry prop is not provided', () => {
      render(<ErrorMessage message="Network timeout" />);
      
      const retryButton = screen.queryByRole('button', { name: /try again/i });
      expect(retryButton).not.toBeInTheDocument();
    });
  });
});
