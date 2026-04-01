import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SearchSort from '../components/lecturer/SearchSort';

describe('SearchSort Component', () => {
  // Sample props for testing
  const defaultProps = {
    searchTerm: '',
    onSearchChange: jest.fn(),
    sortBy: 'name',
    onSortChange: jest.fn(),
    selectedAvailability: '',
    onAvailabilityChange: jest.fn(),
    selectedSkill: '',
    onSkillChange: jest.fn(),
    availableSkills: ['JavaScript', 'React', 'TypeScript'],
    selectedRole: '',
    onRoleChange: jest.fn(),
  };

  beforeEach(() => {
    // Clear mock function calls before each test
    jest.clearAllMocks();
  });

  test('renders all form elements correctly', () => {
    const { container } = render(<SearchSort {...defaultProps} />);
    
    // Check if all form inputs and labels are rendered
    expect(screen.getByLabelText(/search applicants/i)).toBeTruthy();
    expect(screen.getByLabelText(/sort by/i)).toBeTruthy();
    expect(screen.getByLabelText(/filter by availability/i)).toBeTruthy();
    expect(screen.getByLabelText(/filter by skill/i)).toBeTruthy();
    expect(screen.getByLabelText(/filter by role/i)).toBeTruthy();
  });

  test('calls onSearchChange when search input changes with valid input', () => {
    render(<SearchSort {...defaultProps} />);
    
    const searchInput = screen.getByLabelText(/search applicants/i);
    fireEvent.change(searchInput, { target: { value: 'John' } });
    
    expect(defaultProps.onSearchChange).toHaveBeenCalledWith('John');
  });

  test('displays error message for invalid search input', () => {
    const { container } = render(<SearchSort {...defaultProps} />);
    
    const searchInput = screen.getByLabelText(/search applicants/i);
    // Enter invalid input with special characters
    fireEvent.change(searchInput, { target: { value: 'Test@123!' } });
    
    // Error message should appear
    expect(container.textContent).toContain('Search can only contain letters, numbers, and spaces');
    // onSearchChange should not be called for invalid input
    expect(defaultProps.onSearchChange).not.toHaveBeenCalledWith('Test@123!');
  });

  test('calls onSortChange when sort option changes', () => {
    render(<SearchSort {...defaultProps} />);
    
    const sortSelect = screen.getByLabelText(/sort by/i);
    fireEvent.change(sortSelect, { target: { value: 'courseId' } });
    
    expect(defaultProps.onSortChange).toHaveBeenCalledWith('courseId');
  });

  test('calls onAvailabilityChange when availability filter changes', () => {
    render(<SearchSort {...defaultProps} />);
    
    const availabilitySelect = screen.getByLabelText(/filter by availability/i);
    fireEvent.change(availabilitySelect, { target: { value: 'part-time' } });
    
    expect(defaultProps.onAvailabilityChange).toHaveBeenCalledWith('part-time');
  });

  test('renders all available skills in the skill filter dropdown', () => {
    const { container } = render(<SearchSort {...defaultProps} />);
    
    const skillSelect = screen.getByLabelText(/filter by skill/i);
    
    // Check that all skills from props are in the dropdown
    defaultProps.availableSkills.forEach(skill => {
      expect(container.textContent).toContain(skill);
    });
    
    // Test selecting a skill
    fireEvent.change(skillSelect, { target: { value: 'React' } });
    expect(defaultProps.onSkillChange).toHaveBeenCalledWith('React');
  });
});