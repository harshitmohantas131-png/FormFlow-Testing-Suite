import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Button from '../Button';

describe('Button', () => {
  describe('happy path', () => {
    // Protects against: Component rendering with missing, empty, or incorrect text content
    it('should render the correct label text from the label prop', () => {
      render(<Button label="Submit Form" />);
      const buttonElement = screen.getByRole('button', { name: /submit form/i });
      expect(buttonElement).toBeInTheDocument();
    });

    // Protects against: Click events failing to bubble up or register with the parent callback
    it('should call the onClick handler exactly once when clicked', async () => {
      const handleClick = jest.fn();
      render(<Button label="Click Me" onClick={handleClick} />);
      
      const buttonElement = screen.getByRole('button', { name: /click me/i });
      await userEvent.click(buttonElement);
      
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('failure cases', () => {
    // Included to match the required describe block structure:
    // No specific functional failure cases are defined in a simple Button component,
    // but we can assert styling or standard default behavior that would fail if corrupted.
    
    // Protects against: Default type property being changed from "button", which could cause form auto-submission
    it('should default to type="button" to prevent unintended form submissions', () => {
      render(<Button label="Default Type" />);
      const buttonElement = screen.getByRole('button', { name: /default type/i });
      expect(buttonElement).toHaveAttribute('type', 'button');
    });
  });

  describe('edge cases', () => {
    // Protects against: Component triggering click actions even when it is explicitly disabled
    it('should be disabled and not call onClick when disabled=true is passed', async () => {
      const handleClick = jest.fn();
      render(<Button label="Disabled Button" disabled={true} onClick={handleClick} />);
      
      const buttonElement = screen.getByRole('button', { name: /disabled button/i });
      expect(buttonElement).toBeDisabled();
      expect(buttonElement).toHaveAttribute('disabled');
      
      await userEvent.click(buttonElement);
      expect(handleClick).not.toHaveBeenCalled();
    });

    // Protects against: Component triggering click actions while in a loading state
    it('should show "Loading..." and be disabled/unclickable when loading=true is passed', async () => {
      const handleClick = jest.fn();
      render(<Button label="Save" loading={true} onClick={handleClick} />);
      
      const buttonElement = screen.getByRole('button', { name: /loading.../i });
      expect(buttonElement).toBeDisabled();
      expect(buttonElement).toHaveTextContent('Loading...');
      
      await userEvent.click(buttonElement);
      expect(handleClick).not.toHaveBeenCalled();
    });
  });
});
