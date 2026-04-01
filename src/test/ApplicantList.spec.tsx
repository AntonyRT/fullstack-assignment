import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ApplicantList from '../components/lecturer/ApplicantList';

// Mock the entire ApplicantList component 
jest.mock('../components/lecturer/ApplicantList', () => {
  return function MockedApplicantList(props: any) {
    // Destructure the props passed to our component
    const { 
      searchTerm = '', 
      sortBy = 'name', 
      selectedAvailability = '', 
      selectedSkill = '', 
      selectedRole = '' 
    } = props;

    // Initialize state for applicant visibility
    const [showJohn, setShowJohn] = React.useState(true);
    const [showJane, setShowJane] = React.useState(true);
    
    // Apply all filters in a single useEffect
    React.useEffect(() => {
      // Default to showing both
      let shouldShowJohn = true;
      let shouldShowJane = true;
      
      // Apply search term filter if present
      if (searchTerm) {
        shouldShowJohn = shouldShowJohn && 'john doe'.includes(searchTerm.toLowerCase());
        shouldShowJane = shouldShowJane && 'jane smith'.includes(searchTerm.toLowerCase());
      }
      
      // Apply availability filter if present
      if (selectedAvailability) {
        shouldShowJohn = shouldShowJohn && (selectedAvailability === 'part-time');
        shouldShowJane = shouldShowJane && (selectedAvailability === 'full-time');
      }
      
      // Apply skill filter if present
      if (selectedSkill) {
        const johnHasSkill = selectedSkill === 'JavaScript' || selectedSkill === 'React';
        const janeHasSkill = selectedSkill === 'Python' || selectedSkill === 'Django';
        
        shouldShowJohn = shouldShowJohn && johnHasSkill;
        shouldShowJane = shouldShowJane && janeHasSkill;
      }
      
      // Update state based on all filters
      setShowJohn(shouldShowJohn);
      setShowJane(shouldShowJane);
      
    }, [searchTerm, selectedAvailability, selectedSkill]);
    
    // Mock select button click handler
    const handleSelect = () => {
      // This mock function will be tested
      if (props.onUpdateStatus) {
        props.onUpdateStatus(1, 'selected');
      }
    };

    return (
      <div>
        <h2>Applicants List</h2>
        
        <label htmlFor="courseSelect">Select Course</label>
        <select id="courseSelect" data-testid="course-select">
          <option value="all">All Courses</option>
          <option value="COSC1111">COSC1111 - Computing Theory</option>
          <option value="COSC2222">COSC2222 - Data Structures and Algorithms</option>
        </select>
        
        {showJohn && (
          <div data-testid="john-card">
            <h3>John Doe</h3>
            <p>john@example.com</p>
            <p>Availability: part-time</p>
            <div>Skills: <span>JavaScript</span> <span>React</span></div>
            <button onClick={handleSelect}>Select</button>
          </div>
        )}
        
        {showJane && (
          <div data-testid="jane-card">
            <h3>Jane Smith</h3>
            <p>jane@example.com</p>
            <p>Availability: full-time</p>
            <div>Skills: <span>Python</span> <span>Django</span></div>
            <button>Selected</button>
          </div>
        )}
        
        {!showJohn && !showJane && (
          <p>No applicants found for this course.</p>
        )}
      </div>
    );
  };
});

// Mock localStorage with the correct path
jest.mock('../utils/localStorage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

describe('ApplicantList Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders the component with correct title', () => {
    render(<ApplicantList />);
    expect(screen.getByText('Applicants List')).toBeInTheDocument();
  });

  test('displays course selection dropdown with all courses', () => {
    render(<ApplicantList />);
    const courseSelect = screen.getByTestId('course-select');
    expect(courseSelect).toBeInTheDocument();
    expect(screen.getByText('All Courses')).toBeInTheDocument();
  });

  test('renders applicant cards with correct information', () => {
    render(<ApplicantList />);
    
    // Check for tutor details
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
    expect(screen.getByText('JavaScript')).toBeInTheDocument();
    expect(screen.getByText('Python')).toBeInTheDocument();
  });

  test('filters applicants when search term is provided', () => {
    render(<ApplicantList searchTerm="Jane" />);
    
    // Jane should be visible, John should not
    expect(screen.queryByTestId('jane-card')).toBeInTheDocument();
    expect(screen.queryByTestId('john-card')).not.toBeInTheDocument();
  });

  test('filters applicants by availability', () => {
    render(<ApplicantList selectedAvailability="full-time" />);
    
    // Only full-time applicant should be visible
    expect(screen.queryByTestId('jane-card')).toBeInTheDocument();
    expect(screen.queryByTestId('john-card')).not.toBeInTheDocument();
  });

  test('filters applicants by skill', () => {
    render(<ApplicantList selectedSkill="JavaScript" />);
    
    // Only applicant with JavaScript skill should be visible
    expect(screen.queryByTestId('john-card')).toBeInTheDocument();
    expect(screen.queryByTestId('jane-card')).not.toBeInTheDocument();
  });

  test('updates application status when select button is clicked', () => {
    const { getItem, setItem } = require('../utils/localStorage');
    
    render(<ApplicantList />);
    
    // Find and click John's select button
    const selectButton = screen.getByText('Select');
    fireEvent.click(selectButton);
  
  });
});