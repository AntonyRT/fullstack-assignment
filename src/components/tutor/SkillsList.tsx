// components/tutor/SkillsList.tsx
import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { getItem, setItem } from '../../utils/localStorage';
import { Tutor } from '../../types/user';

const SkillsList: React.FC = () => {
  const { user } = useContext(AuthContext);
  const [skills, setSkills] = useState<string[]>(user.skills || []);
  const [newSkill, setNewSkill] = useState('');
  const [previousRoles, setPreviousRoles] = useState<string[]>(user.previousRoles || []);
  const [newRole, setNewRole] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [skillError, setSkillError] = useState('');
  const [roleError, setRoleError] = useState('');

  // Validate skill input
  const validateSkill = (skill: string): boolean => {
    // Clear previous error
    setSkillError('');
    
    // Trim the skill to check if it's empty
    const trimmedSkill = skill.trim();
    
    if (!trimmedSkill) {
      setSkillError('Skill cannot be empty');
      return false;
    }
    
    if (trimmedSkill.length < 2) {
      setSkillError('Skill must be at least 2 characters');
      return false;
    }
    
    if (trimmedSkill.length > 30) {
      setSkillError('Skill must be less than 30 characters');
      return false;
    }
    
    if (!/^[A-Za-z0-9\s.+#/\-_]+$/.test(trimmedSkill)) {
      setSkillError('Skill contains invalid characters');
      return false;
    }
    
    if (skills.includes(trimmedSkill)) {
      setSkillError('This skill is already in your list');
      return false;
    }
    
    return true;
  };

  // Validate role input
  const validateRole = (role: string): boolean => {
    // Clear previous error
    setRoleError('');
    
    // Trim the role to check if it's empty
    const trimmedRole = role.trim();
    
    if (!trimmedRole) {
      setRoleError('Role cannot be empty');
      return false;
    }
    
    if (trimmedRole.length < 5) {
      setRoleError('Role must be at least 5 characters');
      return false;
    }
    
    if (trimmedRole.length > 50) {
      setRoleError('Role must be less than 50 characters');
      return false;
    }
    
    // Check for course code format (e.g., COSC1234)
    if (!trimmedRole.includes('COSC')) {
      setRoleError('Role must include a valid course code (COSC)');
      return false;
    }
    
    if (previousRoles.includes(trimmedRole)) {
      setRoleError('This role is already in your list');
      return false;
    }
    
    return true;
  };

  const handleAddSkill = () => {
    if (validateSkill(newSkill)) {
      const trimmedSkill = newSkill.trim();
      setSkills([...skills, trimmedSkill]);
      setNewSkill('');
    }
  };
  
  // Handle enter key for adding skills
  const handleSkillKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const handleAddRole = () => {
    if (validateRole(newRole)) {
      const trimmedRole = newRole.trim();
      setPreviousRoles([...previousRoles, trimmedRole]);
      setNewRole('');
    }
  };
  
  // Handle enter key for adding roles
  const handleRoleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddRole();
    }
  };

  const handleRemoveRole = (roleToRemove: string) => {
    setPreviousRoles(previousRoles.filter(role => role !== roleToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Update user information
    const users = getItem<Tutor[]>('tt_users') || [];
    const updatedUsers = users.map(u => {
      if (u.id === user.id) {
        return {
          ...u,
          skills, 
          previousRoles
        };
      }
      return u;
    });
    
    // Save to localStorage
    setItem('tt_users', updatedUsers);
    
    // Update current user in localStorage
    setItem('tt_user', {
      ...user,
      skills,
      previousRoles
    });
    
    setSuccessMessage('Your skills and previous roles have been updated successfully!');
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-black text-2xl font-bold mb-6">Skills & Experience</h2>
      
      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {successMessage}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <label className="text-black block mb-2 font-medium">
            Skills
          </label>
          <div className="flex mb-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={handleSkillKeyDown}
              className={`text-black flex-grow px-3 py-2 border ${skillError ? 'border-red-500' : 'border-gray-300'} rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Add a skill (e.g., JavaScript)"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              data-testid="add-skill-button"
              className="bg-cyan-400 text-white px-4 py-2 rounded-r-md hover:bg-blue-600 transition-colors"
            >
              Add
            </button>
          </div>
          {skillError && (
            <p className="text-red-500 text-sm mt-1 mb-2">{skillError}</p>
          )}
          <div className="flex flex-wrap gap-2 mb-2">
            {skills.map((skill, index) => (
              <div key={index} className="text-black bg-cyan-300 px-3 py-1 rounded-full flex items-center">
                {skill}
                <button
                  type="button" 
                  onClick={() => handleRemoveSkill(skill)}
                  className="ml-2 text-red-500 hover:text-red-700"
                  aria-label={`Remove ${skill}`}
                >
                  ×
                </button>
              </div>
            ))}
            {skills.length === 0 && (
              <p className="text-gray-500 text-sm">No skills added yet. Add your technical and teaching skills above.</p>
            )}
          </div>
        </div>
        
        <div className="mb-6">
          <label className="text-black block mb-2 font-medium">
            Previous Roles
          </label>
          <div className="flex mb-2">
            <input
              type="text"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              onKeyDown={handleRoleKeyDown}
              className={`text-black flex-grow px-3 py-2 border ${roleError ? 'border-red-500' : 'border-gray-300'} rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Add a previous role (e.g., COSC1111 Lab Assistant)"
            />
            <button
              type="button"
              onClick={handleAddRole}
              className="bg-cyan-400 text-white px-4 py-2 rounded-r-md hover:bg-blue-600 transition-colors"
            >
              Add
            </button>
          </div>
          {roleError && (
            <p className="text-red-500 text-sm mt-1 mb-2">{roleError}</p>
          )}
          <ul className="list-disc pl-5">
            {previousRoles.map((role, index) => (
              <li key={index} className="text-black mb-1 flex justify-between">
                <span>{role}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveRole(role)}
                  className="text-red-500 hover:text-red-700"
                  aria-label={`Remove ${role}`}
                >
                  Remove
                </button>
              </li>
            ))}
            {previousRoles.length === 0 && (
              <li className="text-gray-500 text-sm">No previous roles added yet. Include your past teaching experiences.</li>
            )}
          </ul>
        </div>
        
        <button
          type="submit"
          className="w-full bg-cyan-300 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
        >
          Save
        </button>
      </form>
    </div>
  );
};

export default SkillsList;