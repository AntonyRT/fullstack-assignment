import React, { useState, useContext } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { getItem, setItem } from '../../utils/localStorage';
import { Tutor } from '../../types/user';

const ApplicationForm: React.FC = () => {
  const { user } = useContext(AuthContext);
  const [academicCredentials, setAcademicCredentials] = useState(user.academicCredentials || '');
  const [availability, setAvailability] = useState(user.availability || 'part-time');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const validateAcademicCredentials = (credentials: string): boolean => {
    // Credentials should be at least 10 characters long and not only whitespace
    return credentials.trim().length >= 10;
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(''); // Clear previous error messages
    
    // Validate academic credentials
    if (!validateAcademicCredentials(academicCredentials)) {
      setErrorMessage('Academic credentials must be at least 10 characters long.');
      return;
    }
    
    // Update user information
    const users = getItem<Tutor[]>('tt_users') || [];
    const updatedUsers = users.map(u => {
      if (u.id === user.id) {
        return {
          ...u,
          academicCredentials,
          availability
        };
      }
      return u;
    });
    
    // Save to localStorage
    setItem('tt_users', updatedUsers);
    
    // Update current user in localStorage
    setItem('tt_user', {
      ...user,
      academicCredentials,
      availability
    });
    
    setSuccessMessage('Your application information has been updated successfully!');
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-black text-2xl font-bold mb-6">Personal Information</h2>
      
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
        <div className="mb-4">
          <label htmlFor="academicCredentials" className="text-black block mb-1 font-medium">
            Academic Credentials
          </label>
          <textarea
            id="academicCredentials"
            value={academicCredentials}
            onChange={(e) => setAcademicCredentials(e.target.value)}
            className="text-black w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter your academic credentials"
            rows={4}
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="text-black block mb-1 font-medium">
            Availability
          </label>
          <div className="flex space-x-4">
            <label className="text-black flex items-center">
              <input
                type="radio"
                value="part-time"
                checked={availability === 'part-time'}
                onChange={() => setAvailability('part-time')}
                className="mr-2"
              />
              Part-time
            </label>
            <label className="text-black flex items-center">
              <input
                type="radio"
                value="full-time"
                checked={availability === 'full-time'}
                onChange={() => setAvailability('full-time')}
                className="mr-2"
              />
              Full-time
            </label>
          </div>
        </div>
        
        <button
          type="submit"
          className="w-full bg-cyan-300 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
        >
          Save Information
        </button>
      </form>
    </div>
  );
};

export default ApplicationForm;