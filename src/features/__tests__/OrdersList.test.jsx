import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OrdersList from '../OrdersList';
import { fetchOrders } from '../../api/orders';

// Mock the orders API module as required by Move 6
jest.mock('../../api/orders');

describe('OrdersList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('happy path', () => {
    // Protects against: API returning orders successfully but components failing to display them to the user
    it("should render each order's name when the API returns an array of orders", async () => {
      const mockOrders = [
        { id: '1', name: 'Premium Coffee Beans Clean', date: '2026-07-21', status: 'Delivered' },
        { id: '2', name: 'Barista Grade Espresso Machine', date: '2026-07-20', status: 'In Transit' }
      ];
      fetchOrders.mockResolvedValueOnce(mockOrders);

      render(<OrdersList />);

      // Wait for loading state to finish and orders to appear in the DOM
      const firstOrder = await screen.findByText('Premium Coffee Beans Clean');
      const secondOrder = screen.getByText('Barista Grade Espresso Machine');

      expect(firstOrder).toBeInTheDocument();
      expect(secondOrder).toBeInTheDocument();
      expect(screen.getByText('Delivered')).toBeInTheDocument();
      expect(screen.getByText('In Transit')).toBeInTheDocument();
    });
  });

  describe('failure cases', () => {
    // Protects against: API failures causing a blank screen instead of showing a user-friendly error with a retry option
    it('should display the error message component text when the API rejects', async () => {
      fetchOrders.mockRejectedValueOnce(new Error('Network connection failed'));

      render(<OrdersList />);

      // Wait for the error component to render
      const errorMessage = await screen.findByText('Something went wrong loading your orders.');
      expect(errorMessage).toBeInTheDocument();
      
      // Verify retry button is rendered
      const retryButton = screen.getByRole('button', { name: /try again/i });
      expect(retryButton).toBeInTheDocument();
    });

    // Protects against: Retry action not initiating a new network request to fetch the orders
    it('should re-fetch the orders when clicking the try again button', async () => {
      fetchOrders.mockRejectedValueOnce(new Error('Network connection failed'));
      render(<OrdersList />);

      const retryButton = await screen.findByRole('button', { name: /try again/i });
      
      // Setup successful response for retry call
      const mockOrders = [
        { id: '1', name: 'Recovered Order Coffee', date: '2026-07-21', status: 'Delivered' }
      ];
      fetchOrders.mockResolvedValueOnce(mockOrders);
      
      await userEvent.click(retryButton);

      const recoveredOrder = await screen.findByText('Recovered Order Coffee');
      expect(recoveredOrder).toBeInTheDocument();
      expect(fetchOrders).toHaveBeenCalledTimes(2);
    });
  });

  describe('edge cases', () => {
    // Protects against: A blank screen or console error when the user has not placed any orders yet
    it('should show the empty state message and not render order items when the API returns an empty array', async () => {
      fetchOrders.mockResolvedValueOnce([]);

      render(<OrdersList />);

      // Wait for empty state component to render
      const emptyStateTitle = await screen.findByText('No orders yet');
      const emptyStateMsg = screen.getByText('Your first order will appear here.');
      
      expect(emptyStateTitle).toBeInTheDocument();
      expect(emptyStateMsg).toBeInTheDocument();
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    });
  });
});
