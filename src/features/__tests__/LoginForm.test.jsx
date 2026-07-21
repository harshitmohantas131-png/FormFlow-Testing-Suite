import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import LoginForm from '../LoginForm';
import { loginUser } from '../../api/auth';

// Mock the auth API module as required by Move 5
jest.mock('../../api/auth');

// Mock useNavigate to verify redirect behavior on success
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}));

describe('LoginForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('happy path', () => {
    // Protects against: Fields or action buttons disappearing or having wrong labels, blocking user interaction
    it('should render the email input, password input, and submit button', () => {
      render(
        <MemoryRouter>
          <LoginForm />
        </MemoryRouter>
      );
      
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    });

    // Protects against: Form submissions failing to pass user credentials to the authentication API
    it('should call the API function with the correct values when valid credentials are submitted', async () => {
      loginUser.mockResolvedValueOnce({ user: { email: 'user@company.com' } });
      
      render(
        <MemoryRouter>
          <LoginForm />
        </MemoryRouter>
      );
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      
      await userEvent.type(emailInput, 'user@company.com');
      await userEvent.type(passwordInput, 'securepassword');
      await userEvent.click(submitButton);
      
      await waitFor(() => {
        expect(loginUser).toHaveBeenCalledWith({
          email: 'user@company.com',
          password: 'securepassword'
        });
      });
      
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard', {
        state: { user: { email: 'user@company.com' } }
      });
    });
  });

  describe('failure cases', () => {
    // Protects against: Bad login attempts failing silently instead of alerting the user
    it('should render the error message when the API rejects with an error', async () => {
      loginUser.mockRejectedValueOnce(new Error('Invalid username or password'));
      
      render(
        <MemoryRouter>
          <LoginForm />
        </MemoryRouter>
      );
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      
      await userEvent.type(emailInput, 'wrong@company.com');
      await userEvent.type(passwordInput, 'wrongpassword');
      await userEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText('Invalid username or password')).toBeInTheDocument();
      });
    });

    // Protects against: Users submit multiple times while submission is in progress, causing duplicate requests
    it('should show a loading state on the submit button while the API call is in progress', async () => {
      let resolveLogin;
      const loginPromise = new Promise((resolve) => {
        resolveLogin = resolve;
      });
      loginUser.mockReturnValueOnce(loginPromise);
      
      render(
        <MemoryRouter>
          <LoginForm />
        </MemoryRouter>
      );
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      
      await userEvent.type(emailInput, 'user@company.com');
      await userEvent.type(passwordInput, 'password');
      await userEvent.click(submitButton);
      
      // Immediately after clicking, the button should show loading state before the promise resolves
      expect(submitButton).toBeDisabled();
      expect(submitButton).toHaveTextContent('Loading...');
      
      // Cleanup: resolve promise to avoid warnings and state updates after test end
      resolveLogin({ user: { email: 'user@company.com' } });
      await waitFor(() => {
        expect(submitButton).not.toHaveTextContent('Loading...');
      });
    });
  });

  describe('edge cases', () => {
    // Protects against: Blank forms triggering network calls and API overhead
    it('should not call the API function when clicking submit with empty fields', async () => {
      render(
        <MemoryRouter>
          <LoginForm />
        </MemoryRouter>
      );
      
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      await userEvent.click(submitButton);
      
      expect(loginUser).not.toHaveBeenCalled();
    });
  });
});
