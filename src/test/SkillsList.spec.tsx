// src/test/SkillsList.spec.tsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom'; 
import SkillsList from '../components/tutor/SkillsList';
import { AuthContext } from '../contexts/AuthContext';
import * as localStorage from '../utils/localStorage';

// Mock localStorage utility functions
jest.mock('../utils/localStorage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn()
}));

// Create a mock for the AuthContext
const mockAuthContext = {
  isAuthenticated: true,
  userType: 'tutor' as const,
  user: {
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
    type: 'tutor',
    skills: ['JavaScript', 'React'],
    previousRoles: ['COSC1234 Lab Assistant'],
    availability: 'part-time',
    academicCredentials: 'Bachelor of Computer Science'
  },
  login: jest.fn(),
  logout: jest.fn()
};

describe('SkillsList Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders the skills list component with user skills', () => {
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <SkillsList />
      </AuthContext.Provider>
    );

    // Check that component title is rendered
    expect(screen.getByText('Skills & Experience')).toBeInTheDocument();
    
    // Check that user skills are displayed
    expect(screen.getByText('JavaScript')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    
    // Check that previous roles are displayed
    expect(screen.getByText('COSC1234 Lab Assistant')).toBeInTheDocument();
  });

  test('allows adding a new skill', async () => {
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <SkillsList />
      </AuthContext.Provider>
    );

    // Find the skill input
    const skillInput = screen.getByPlaceholderText('Add a skill (e.g., JavaScript)');
    
    // Use data-testid instead of a generic role and name
    const addSkillButton = screen.getByTestId('add-skill-button');

    // Type a new skill and add it
    fireEvent.change(skillInput, { target: { value: 'TypeScript' } });
    fireEvent.click(addSkillButton);

    // Check that the new skill is added to the list
    await waitFor(() => {
      expect(screen.getByText('TypeScript')).toBeInTheDocument();
    });
  });

  test('shows error when adding an invalid skill', async () => {
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <SkillsList />
      </AuthContext.Provider>
    );

    // Find the skill input
    const skillInput = screen.getByPlaceholderText('Add a skill (e.g., JavaScript)');
    
    // Use data-testid for more specific selection
    const addSkillButton = screen.getByTestId('add-skill-button');

    // Try to add a single character skill (which is invalid)
    fireEvent.change(skillInput, { target: { value: 'a' } });
    fireEvent.click(addSkillButton);

    // Check that an error message is shown
    await waitFor(() => {
      expect(screen.getByText('Skill must be at least 2 characters')).toBeInTheDocument();
    });
  });

  test('allows removing a skill', async () => {
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <SkillsList />
      </AuthContext.Provider>
    );

    // Find the JavaScript skill element
    const javascriptSkill = screen.getByText('JavaScript');
    
    // Find the remove button within the skill element's parent
    const removeButton = javascriptSkill.parentElement?.querySelector('button');
    
    if (!removeButton) {
      throw new Error('Remove button not found for JavaScript skill');
    }
    
    // Click the remove button
    fireEvent.click(removeButton);

    // Check that the skill is removed
    await waitFor(() => {
      expect(screen.queryByText('JavaScript')).not.toBeInTheDocument();
    });
  });

  test('saves skills and previous roles when submitting the form', async () => {
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <SkillsList />
      </AuthContext.Provider>
    );

    // Find the save button
    const saveButton = screen.getByRole('button', { name: /save/i });

    // Click the save button
    fireEvent.click(saveButton);

    // Check that localStorage.setItem was called
    await waitFor(() => {
      expect(localStorage.setItem).toHaveBeenCalledTimes(2);
      expect(localStorage.setItem).toHaveBeenCalledWith('tt_users', expect.anything());
      expect(localStorage.setItem).toHaveBeenCalledWith('tt_user', expect.anything());
    });

    // Check that a success message is shown
    expect(screen.getByText('Your skills and previous roles have been updated successfully!')).toBeInTheDocument();
  });
});