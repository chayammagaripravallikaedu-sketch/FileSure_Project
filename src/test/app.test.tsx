import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('FileSure Company Search UI', () => {
  it('renders hero, initial empty state, and disclaimer', () => {
    render(<App />);
    expect(
      screen.getByText('Find the right company. Faster.')
    ).toBeInTheDocument();
    expect(
      screen.getByText("Search India's company records")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Demonstration dataset containing fictional company records/i)
    ).toBeInTheDocument();
  });

  it('shows fuzzy search results and opens company details modal', async () => {
    render(<App />);
    const input = screen.getByPlaceholderText(
      'Search by company name, previous name or CIN...'
    );
    fireEvent.change(input, { target: { value: 'Relianc Industires' } });
    fireEvent.submit(input.closest('form')!);

    const row = await screen.findByRole('button', {
      name: /View details for Reliance Industries Limited/i,
    });
    fireEvent.click(row);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(
      within(dialog).getByText('L17110MH1973PLC019786')
    ).toBeInTheDocument();
  });

  it('prompts user when entering a single character', async () => {
    render(<App />);
    const input = screen.getByPlaceholderText(
      'Search by company name, previous name or CIN...'
    );
    fireEvent.change(input, { target: { value: 'A' } });
    fireEvent.submit(input.closest('form')!);

    expect(
      await screen.findByText('Enter at least 2 characters')
    ).toBeInTheDocument();
  });
});
