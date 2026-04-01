import React, { useState, useEffect } from 'react';
import { getItem, setItem } from '../../utils/localStorage';
import { Application, Tutor } from '../../types/user';
import { Course } from '../../types/course';

interface ApplicantListProps {
  searchTerm?: string;
  sortBy?: string;
  selectedAvailability?: string;
  selectedSkill?: string;
  selectedRole?: string;
}

const ApplicantList: React.FC<ApplicantListProps> = ({
  searchTerm = '',
  sortBy = 'name',
  selectedAvailability = '',
  selectedSkill = '',
  selectedRole = ''
}) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [users, setUsers] = useState<Tutor[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>('all'); // Set default to 'all'
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});

  useEffect(() => {
    // Load data
    const storedCourses = getItem<Course[]>('tt_courses') || [];
    const storedApplications = getItem<Application[]>('tt_applications') || [];
    const storedUsers = getItem<Tutor[]>('tt_users') || [];
    
    setCourses(storedCourses);
    setApplications(storedApplications);
    
    // Filter users to only get tutors
    setUsers(storedUsers.filter(user => user.type === 'tutor'));
    
    // Default to 'all' courses
    if (selectedCourse === '' && storedCourses.length > 0) {
      setSelectedCourse('all');
    }
  }, [selectedCourse]);

  // Handle course selection status change
  const handleSelectApplicant = (tutorId: number) => {
    const updatedApplications: Application[] = applications.map(app => {
      if ((selectedCourse === 'all' || app.courseId === selectedCourse) && app.tutorId === tutorId) {
        const newStatus: 'pending' | 'selected' | 'rejected' = 
          app.status === 'selected' ? 'pending' : 'selected';
        
        return {
          ...app,
          status: newStatus
        };
      }
      return app;
    });
    
    setApplications(updatedApplications);
    setItem('tt_applications', updatedApplications);
    
    setSuccessMessage('Applicant status updated successfully!');
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
  };

  const validateRanking = (ranking: number): boolean => {
    // Ranking should be between 1 and 5
    return ranking >= 1 && ranking <= 5;
  };

  const handleRankChange = (tutorId: number, rankingValue: string) => {
    // Clear previous validation errors for this tutor
    setValidationErrors(prev => {
      const newErrors = {...prev};
      delete newErrors[`ranking-${tutorId}`];
      return newErrors;
    });

    // Validate the ranking
    if (rankingValue === '') {
      // Empty ranking is allowed (not ranked)
      const updatedApplications = applications.map(app => {
        if ((selectedCourse === 'all' || app.courseId === selectedCourse) && app.tutorId === tutorId) {
          return {
            ...app,
            ranking: undefined
          };
        }
        return app;
      });
      
      setApplications(updatedApplications);
      setItem('tt_applications', updatedApplications);
      return;
    }

    const ranking = parseInt(rankingValue);
    
    if (isNaN(ranking)) {
      setValidationErrors(prev => ({
        ...prev,
        [`ranking-${tutorId}`]: 'Ranking must be a number'
      }));
      return;
    }
    
    if (!validateRanking(ranking)) {
      setValidationErrors(prev => ({
        ...prev,
        [`ranking-${tutorId}`]: 'Ranking must be between 1 and 5'
      }));
      return;
    }

    // Update application ranking
    const updatedApplications = applications.map(app => {
      if ((selectedCourse === 'all' || app.courseId === selectedCourse) && app.tutorId === tutorId) {
        return {
          ...app,
          ranking: ranking
        };
      }
      return app;
    });
    
    setApplications(updatedApplications);
    setItem('tt_applications', updatedApplications);
  };

  const validateComment = (comment: string): boolean => {
    // Comments should not exceed 500 characters
    return comment.length <= 500;
  };

  const handleCommentChange = (tutorId: number, comment: string) => {
    // Clear previous validation errors for this tutor
    setValidationErrors(prev => {
      const newErrors = {...prev};
      delete newErrors[`comment-${tutorId}`];
      return newErrors;
    });

    // Validate the comment
    if (!validateComment(comment)) {
      setValidationErrors(prev => ({
        ...prev,
        [`comment-${tutorId}`]: 'Comment must not exceed 500 characters'
      }));
      return;
    }

    // Update application comment
    const updatedApplications = applications.map(app => {
      if ((selectedCourse === 'all' || app.courseId === selectedCourse) && app.tutorId === tutorId) {
        return {
          ...app,
          comments: comment
        };
      }
      return app;
    });
    
    setApplications(updatedApplications);
    setItem('tt_applications', updatedApplications);
  };

  const getApplicantsForSelectedCourse = () => {
    // First get applications for the selected course or all courses
    const courseApplications = selectedCourse === 'all' 
      ? applications 
      : applications.filter(app => app.courseId === selectedCourse);
    
    // Get tutors for these applications
    let applicants = courseApplications.map(app => {
      const tutor = users.find(user => user.id === app.tutorId);
      // Find the course information for this application
      const course = courses.find(c => c.id === app.courseId);
      return {
        application: app,
        tutor: tutor,
        course: course
      };
    }).filter(item => item.tutor !== undefined);

    // Apply search filter
    if (searchTerm && searchTerm.trim() !== '') {
      const searchLower = searchTerm.toLowerCase().trim();
      applicants = applicants.filter(item => {
        if (!item.tutor) return false;
        
        // Search by tutor name
        const nameMatch = item.tutor.name.toLowerCase().includes(searchLower);
        
        // Search by tutor email
        const emailMatch = item.tutor.email.toLowerCase().includes(searchLower);
        
        // Search by course ID and name
        const courseIdMatch = item.application.courseId.toLowerCase().includes(searchLower);
        const courseNameMatch = item.course && item.course.name.toLowerCase().includes(searchLower);
        
        // Search by role (safely check if role exists)
        const roleMatch = item.application.role && 
                         item.application.role.toLowerCase().includes(searchLower);
        
        // Return true if any field matches
        return nameMatch || emailMatch || courseIdMatch || courseNameMatch || roleMatch;
      });
    }

    // Apply availability filter
    if (selectedAvailability) {
      applicants = applicants.filter(item => 
        item.tutor?.availability === selectedAvailability
      );
    }

    // Apply skill filter
    if (selectedSkill) {
      applicants = applicants.filter(item => 
        item.tutor?.skills && item.tutor.skills.includes(selectedSkill)
      );
    }

    // Apply role filter
    if (selectedRole) {
      applicants = applicants.filter(item => 
        item.application.role === selectedRole
      );
    }

    // Apply sorting
    applicants.sort((a, b) => {
      if (sortBy === 'name' && a.tutor && b.tutor) {
        return a.tutor.name.localeCompare(b.tutor.name);
      } else if (sortBy === 'courseId') {
        return a.application.courseId.localeCompare(b.application.courseId);
      } else if (sortBy === 'availability' && a.tutor && b.tutor) {
        if (a.tutor.availability && b.tutor.availability) {
          return a.tutor.availability.localeCompare(b.tutor.availability);
        }
        return 0;
      }
      return 0;
    });

    return applicants;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl text-black font-bold mb-6">Applicants List</h2>
      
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
      
      <div className="mb-6">
        <label htmlFor="courseSelect" className="text-black block mb-2 font-medium">
          Select Course
        </label>
        <select
          id="courseSelect"
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className="text-black w-full px-3 py-2 border border-gray-1000 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Courses</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.id} - {course.name}
            </option>
          ))}
        </select>
      </div>
      
      <div className="space-y-6 overflow-y-auto max-h-200 pr-2">
        {getApplicantsForSelectedCourse().length > 0 ? (
          getApplicantsForSelectedCourse().map(({ application, tutor, course }) => (
            <div key={`${tutor?.id}-${application.courseId}`} className="border border-black rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg text-black font-semibold">{tutor?.name}</h3>
                  <p className="text-gray-600">{tutor?.email}</p>
                  
                  {selectedCourse === 'all' && (
                    <p className="text-black mt-1">
                      <span className="font-medium">Applied for:</span> {application.courseId}
                      {course && ` - ${course.name}`}
                    </p>
                  )}
                  
                  <div className="mt-2 flex items-center">
                    <span className="text-black font-medium mr-2">Applied Role:</span>
                    <span className={`px-2 py-1 rounded text-sm ${
                      application.role === 'tutor' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {application.role === 'tutor' ? 'Tutor' : 'Lab Assistant'}
                    </span>
                  </div>
                  
                  <p className="mt-2">
                    <span className="text-black font-medium">Availability:</span> <span className="text-black font-small">{tutor?.availability}</span>
                  </p>
                  <p className="mt-1">
                    <span className="text-black font-medium">Academic Credentials:</span> <span className="text-black font-small"> {tutor?.academicCredentials}</span>
                  </p>
                  
                  <div className="mt-2">
                    <span className="text-black font-medium">Skills:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {tutor?.skills && tutor.skills.map((skill, index) => (
                        <span key={index} className="text-white bg-orange-900 px-2 py-1 text-sm rounded">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mt-2">
                    <span className="text-black font-medium">Previous Roles:</span>
                    <ul className="text-black list-disc pl-5 mt-1">
                      {tutor?.previousRoles && tutor.previousRoles.map((role, index) => (
                        <li key={index}>{role}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                <div className="flex flex-col items-end">
                  <button
                    onClick={() => handleSelectApplicant(tutor?.id || 0)}
                    className={`px-3 py-1 rounded ${
                      application.status === 'selected'
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {application.status === 'selected' ? 'Selected' : 'Select'}
                  </button>
                  
                  <div className="mt-3">
                    <label className="text-black block text-sm font-medium mb-1">
                      Ranking (1-5)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={application.ranking || ''}
                      onChange={(e) => handleRankChange(tutor?.id || 0, e.target.value)}
                      className={`w-full px-2 py-1 border ${
                        validationErrors[`ranking-${tutor?.id}`] 
                          ? 'border-red-500' 
                          : 'border-gray-300'
                      } rounded-md text-sm text-black`}
                    />
                    {validationErrors[`ranking-${tutor?.id}`] && (
                      <p className="text-red-500 text-xs mt-1">
                        {validationErrors[`ranking-${tutor?.id}`]}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="mt-4">
                <label className="text-black block text-sm font-medium mb-1">
                  Comments
                </label>
                <textarea
                  value={application.comments || ''}
                  onChange={(e) => handleCommentChange(tutor?.id || 0, e.target.value)}
                  className={`w-full px-3 py-2 border ${
                    validationErrors[`comment-${tutor?.id}`] 
                      ? 'border-red-500' 
                      : 'border-black'
                  } rounded-md text-black text-sm`}
                  rows={2}
                  placeholder="Add comments about this applicant..."
                />
                {validationErrors[`comment-${tutor?.id}`] && (
                  <p className="text-red-500 text-xs mt-1">
                    {validationErrors[`comment-${tutor?.id}`]}
                  </p>
                )}
                <div className="flex justify-end">
                  <span className="text-gray-500 text-xs mt-1">
                    {application.comments ? application.comments.length : 0}/500 characters
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500">No applicants found for this course.</p>
        )}
      </div>
    </div>
  );
};

export default ApplicantList;