import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CourseSelection from '../components/tutor/CourseSelection';
import { AuthContext } from '../contexts/AuthContext';

// Mock localStorage
const mockLocalStorage = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    clear: () => {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
});

// Mock the AuthContext
const mockUser = {
  id: 1,
  name: 'Test User',
  email: 'test@example.com',
  type: 'tutor',
  skills: ['JavaScript', 'React'],
  availability: 'part-time',
  previousRoles: [],
  academicCredentials: 'Bachelor of Computer Science'
};

const mockAuthContext = {
  isAuthenticated: true,
  userType: 'tutor' as const,
  user: mockUser,
  login: jest.fn(),
  logout: jest.fn()
};

// Mock courses data
const mockCourses = [
  {
    id: 'COSC1111',
    name: 'Computing Theory',
    description: 'Introduction to computing theory and principles',
    semester: 'Semester 1',
    year: 2025
  },
  {
    id: 'COSC2222',
    name: 'Data Structures and Algorithms',
    description: 'Advanced data structures and algorithm designs',
    semester: 'Semester 1',
    year: 2025
  }
];

describe('CourseSelection Component', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    mockLocalStorage.clear();
    
    // Set up initial data in localStorage
    mockLocalStorage.setItem('tt_courses', JSON.stringify(mockCourses));
    mockLocalStorage.setItem('tt_applications', JSON.stringify([]));
  });

  test('renders course selection component with courses', () => {
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <CourseSelection />
      </AuthContext.Provider>
    );

    // Check if the component renders with the proper heading
    expect(screen.getByText('Course Applications')).toBeInTheDocument();
    
    // Check if courses are rendered
    expect(screen.getByText(/COSC1111 - Computing Theory/)).toBeInTheDocument();
    expect(screen.getByText(/COSC2222 - Data Structures and Algorithms/)).toBeInTheDocument();
  });

  test('allows user to select a course', async () => {
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <CourseSelection />
      </AuthContext.Provider>
    );

    // Find the checkbox for the first course
    const courseCheckbox = screen.getAllByRole('checkbox')[0];
    
    // Click the checkbox to select the course
    fireEvent.click(courseCheckbox);
    
    // After selection, role options should appear
    expect(screen.getByText('Select Role:')).toBeInTheDocument();
    expect(screen.getByLabelText('Tutor')).toBeInTheDocument();
    expect(screen.getByLabelText('Lab Assistant')).toBeInTheDocument();
  });

  test('allows user to change role for selected course', async () => {
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <CourseSelection />
      </AuthContext.Provider>
    );

    // Select a course first
    const courseCheckbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(courseCheckbox);
    
    // By default, the "Tutor" role should be selected
    const tutorRadio = screen.getByLabelText('Tutor');
    const labAssistantRadio = screen.getByLabelText('Lab Assistant');
    
    expect(tutorRadio).toBeChecked();
    expect(labAssistantRadio).not.toBeChecked();
    
    // Change role to "Lab Assistant"
    fireEvent.click(labAssistantRadio);
    
    // Now "Lab Assistant" should be checked and "Tutor" unchecked
    expect(tutorRadio).not.toBeChecked();
    expect(labAssistantRadio).toBeChecked();
  });

  test('submits course applications successfully', async () => {
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <CourseSelection />
      </AuthContext.Provider>
    );

    // Select a course
    const courseCheckbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(courseCheckbox);
    
    // Submit the form
    const submitButton = screen.getByText('Apply for Selected Courses');
    fireEvent.click(submitButton);
    
    // Success message should appear
    await waitFor(() => {
      expect(screen.getByText('Your course applications have been submitted successfully!')).toBeInTheDocument();
    });
    
    // Check that data was saved to localStorage
    const savedApplications = JSON.parse(mockLocalStorage.getItem('tt_applications') || '[]');
    expect(savedApplications.length).toBe(1);
    expect(savedApplications[0].courseId).toBe('COSC1111');
    expect(savedApplications[0].tutorId).toBe(1);
    expect(savedApplications[0].status).toBe('pending');
    expect(savedApplications[0].role).toBe('tutor');
  });

  test('disables submit button when no courses are selected', () => {
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <CourseSelection />
      </AuthContext.Provider>
    );

    // The submit button should be disabled initially
    const submitButton = screen.getByText('Apply for Selected Courses');
    expect(submitButton).toBeDisabled();
    
    // Select a course
    const courseCheckbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(courseCheckbox);
    
    // Now the button should be enabled
    expect(submitButton).not.toBeDisabled();
    
    // Deselect the course
    fireEvent.click(courseCheckbox);
    
    // The button should be disabled again
    expect(submitButton).toBeDisabled();
  });
});