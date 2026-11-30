import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import FiltersPage from '../pages/FiltersPage';
import SettingsPage from '../pages/SettingsPage';

describe('SnapStudio Pages', () => {
  it('renders FiltersPage and filters list via search input', () => {
    render(
      <MemoryRouter>
        <FiltersPage />
      </MemoryRouter>
    );
    expect(screen.getByText(/Pro Color Filter Library/i)).toBeInTheDocument();
    const searchInput = screen.getByPlaceholderText(/Search filters/i);
    fireEvent.change(searchInput, { target: { value: 'Noir' } });
    expect(screen.getByText('Film Noir')).toBeInTheDocument();
  });

  it('renders SettingsPage and updates theme mode', () => {
    render(
      <MemoryRouter>
        <SettingsPage />
      </MemoryRouter>
    );
    const themeSelect = screen.getByLabelText(/Theme Mode/i);
    fireEvent.change(themeSelect, { target: { value: 'light' } });
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
});
