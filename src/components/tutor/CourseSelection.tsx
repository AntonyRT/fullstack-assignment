import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { getItem, setItem } from '../../utils/localStorage';
import { Course } from '../../types/course';
import { Application, ApplicationRole } from '../../types/user';
import { validateCourseCode } from '../../utils/validation';

interface CourseRoleSelection {
  courseId: string;
  role: ApplicationRole;
}

const CourseSelection: React.FC = () => {
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseRoles, setSelectedCourseRoles] = useState<CourseRoleSelection[]>([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSelectionValid, setIsSelectionValid] = useState(true);
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});

  useEffect(() => {
    // Initialize courses data if not already in localStorage
    const storedCourses = getItem<Course[]>('tt_courses') || [];
    
    if (!storedCourses || storedCourses.length === 0) {
      const initialCourses = [
        {
          id: 'COSC1111',
          name: 'Computing Theory',
          description: 'Introduction to computing theory and principles',
          semester: 'Semester 1',
          year: 2025},
        {
          id: 'COSC2222',
          name: 'Data Structures and Algorithms',
          description: 'Advanced data structures and algorithm designs',
          semester: 'Semester 1',
          year: 2025
        },
        {
          id: 'COSC2758',
          name: 'Full Stack Development',
          description: 'Web application development with modern frameworks',
          semester: 'Semester 1',
          year: 2025
        },
        {
          id: 'COSC2938',
          name: 'Further Web Programming',
          description: 'Advanced web programming techniques and concepts',
          semester: 'Semester 1',
          year: 2025
        },
        {
          id: 'COSC3333',
          name: 'Database Systems',
          description: 'Design and implementation of database systems',
          semester: 'Semester 1',
          year: 2025
        }
      ];
      
      setItem('tt_courses', initialCourses);
      setCourses(initialCourses);
    } else {
      setCourses(storedCourses);
    }

    // Load user's already applied courses
    const applications = getItem<Application[]>('tt_applications') || [];
    const userApplications = Array.isArray(applications) 
      ? applications.filter(app => app.tutorId === user.id)
      : [];
    
    // Initialize selectedCourseRoles with existing applications
    const initialCourseRoles = userApplications.map(app => ({
      courseId: app.courseId,
      role: app.role || 'tutor' // Default to 'tutor' if role is not specified
    }));
    
    setSelectedCourseRoles(initialCourseRoles);
  }, [user.id]);

  // Validate course codes to ensure they match the COSC format
  const validateCourseSelection = (): boolean => {
    const errors: {[key: string]: string} = {};
    let isValid = true;

    // Check if any courses are selected
    if (selectedCourseRoles.length === 0) {
      setErrorMessage('Please select at least one course to apply for.');
      return false;
    }

    // Validate each selected course
    selectedCourseRoles.forEach(selection => {
      // Verify course code format (e.g., COSC1234)
      if (!validateCourseCode(selection.courseId)) {
        errors[selection.courseId] = `Invalid course code format: ${selection.courseId}`;
        isValid = false;
      }

      // Check if the course exists in our available courses
      if (!courses.some(course => course.id === selection.courseId)) {
        errors[selection.courseId] = `Course not found: ${selection.courseId}`;
        isValid = false;
      }

      // Verify role is either 'tutor' or 'lab-assistant'
      if (selection.role !== 'tutor' && selection.role !== 'lab-assistant') {
        errors[`${selection.courseId}-role`] = `Invalid role selected for ${selection.courseId}`;
        isValid = false;
      }
    });

    setValidationErrors(errors);
    setIsSelectionValid(isValid);
    
    if (!isValid) {
      setErrorMessage('Please correct the errors in your selection.');
    } else {
      setErrorMessage('');
    }
    
    return isValid;
  };

  const handleCourseToggle = (courseId: string) => {
    // Reset error message when making new selections
    setErrorMessage('');
    
    setSelectedCourseRoles(prev => {
      const exists = prev.some(item => item.courseId === courseId);
      
      if (exists) {
        // Remove validation errors for this course when deselecting
        const updatedErrors = {...validationErrors};
        delete updatedErrors[courseId];
        delete updatedErrors[`${courseId}-role`];
        setValidationErrors(updatedErrors);
        
        return prev.filter(item => item.courseId !== courseId);
      } else {
        return [...prev, { courseId, role: 'tutor' as ApplicationRole }];
      }
    });
  };

  const handleRoleChange = (courseId: string, role: ApplicationRole) => {
    // Reset error for this role when changing
    const updatedErrors = {...validationErrors};
    delete updatedErrors[`${courseId}-role`];
    setValidationErrors(updatedErrors);
    
    setSelectedCourseRoles(prev => 
      prev.map(item => 
        item.courseId === courseId ? { ...item, role } : item
      )
    );
  };

  const isCourseSelected = (courseId: string) => {
    return selectedCourseRoles.some(item => item.courseId === courseId);
  };

  const getCourseRole = (courseId: string): ApplicationRole => {
    const courseRole = selectedCourseRoles.find(item => item.courseId === courseId);
    return courseRole?.role || 'tutor';
  };

  const hasCourseError = (courseId: string): boolean => {
    return !!validationErrors[courseId];
  };

  const hasRoleError = (courseId: string): boolean => {
    return !!validationErrors[`${courseId}-role`];
  };

  const getErrorMessage = (key: string): string => {
    return validationErrors[key] || '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    // Validate selections before submitting
    if (!validateCourseSelection()) {
      return; // Stop if validation fails
    }

    // Get existing applications
    const applications = getItem<Application[]>('tt_applications') || [];
    
    // Remove user's existing applications
    const filteredApplications = applications.filter(app => app.tutorId !== user.id);
    
    // Create new applications for selected courses
    const newApplications = selectedCourseRoles.map(({ courseId, role }) => ({
      courseId,
      tutorId: user.id,
      status: 'pending' as const,
      ranking: undefined,
      comments: '',
      role
    }));
    
    // Save combined applications
    const updatedApplications = [...filteredApplications, ...newApplications];
    setItem('tt_applications', updatedApplications);
    
    setSuccessMessage('Your course applications have been submitted successfully!');
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-black text-2xl font-bold mb-6">Course Applications</h2>
      
      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {successMessage}
        </div>
      )}
      
      {errorMessage && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {errorMessage}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <p className="text-black font-medium mb-2">Select courses you would like to apply for:</p>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
          {Array.isArray(courses) && courses.map(course => (
              <div 
                key={course.id} 
                className={`border ${hasCourseError(course.id) ? 'border-red-500' : 'border-gray-200'} rounded-md p-3 hover:bg-gray-50`}
              >
                <div className="flex flex-col">
                  <label className="flex items-start">
                    <input
                      type="checkbox"
                      checked={isCourseSelected(course.id)}
                      onChange={() => handleCourseToggle(course.id)}
                      className="mt-1 mr-3"
                    />
                    <div>
                      <p className="text-black font-medium">{course.id} - {course.name}</p>
                      <p className="text-sm text-gray-600">{course.description}</p>
                      <p className="text-sm text-gray-500 mt-1">{course.semester}, {course.year}</p>
                      
                      {hasCourseError(course.id) && (
                        <p className="text-red-500 text-sm mt-1">{getErrorMessage(course.id)}</p>
                      )}
                    </div>
                  </label>
                  
                  {isCourseSelected(course.id) && (
                    <div className="ml-7 mt-2">
                      <p className="text-black text-sm font-medium mb-1">Select Role:</p>
                      <div className="flex space-x-4">
                        <label className="text-blue-300 flex items-center">
                          <input
                            type="radio"
                            name={`role-${course.id}`}
                            value="tutor"
                            checked={getCourseRole(course.id) === 'tutor'}
                            onChange={() => handleRoleChange(course.id, 'tutor')}
                            className="mr-1"
                          />
                          <span className="text-sm">Tutor</span>
                        </label>
                        <label className="text-purple-300 flex items-center">
                          <input
                            type="radio"
                            name={`role-${course.id}`}
                            value="lab-assistant"
                            checked={getCourseRole(course.id) === 'lab-assistant'}
                            onChange={() => handleRoleChange(course.id, 'lab-assistant')}
                            className="mr-1"
                          />
                          <span className="text-sm">Lab Assistant</span>
                        </label>
                      </div>
                      
                      {hasRoleError(course.id) && (
                        <p className="text-red-500 text-sm mt-1">{getErrorMessage(`${course.id}-role`)}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {selectedCourseRoles.length === 0 && (
            <p className="text-yellow-600 mt-2">
              Please select at least one course to apply for.
            </p>
          )}
        </div>
        
        <button
          type="submit"
          className="w-full bg-cyan-300 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
          disabled={selectedCourseRoles.length === 0}
        >
          Apply for Selected Courses
        </button>
      </form>
    </div>
  );
};

export default CourseSelection;