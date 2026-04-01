import React, { useState } from 'react';
import { Application, Tutor } from '../../types/user';

interface ApplicantDetailsProps {
  application: Application;
  tutor: Tutor;
  onUpdateStatus: (tutorId: number, status: 'pending' | 'selected' | 'rejected') => void;
  onUpdateRanking: (tutorId: number, ranking: number) => void;
  onUpdateComments: (tutorId: number, comments: string) => void;
}

const ApplicantDetails: React.FC<ApplicantDetailsProps> = ({
  application,
  tutor,
  onUpdateStatus,
  onUpdateRanking,
  onUpdateComments
}) => {
  return (
    <div className="border border-gray-200 rounded-lg p-4 mb-4">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold">{tutor.name}</h3>
          <p className="text-gray-600">{tutor.email}</p>
          
          <div className="mt-3">
            <span className="font-medium">Availability:</span> {tutor.availability}
          </div>
          
          <div className="mt-2">
            <span className="font-medium">Academic Credentials:</span>
            <p className="text-sm mt-1">{tutor.academicCredentials}</p>
          </div>
          
          <div className="mt-3">
            <span className="font-medium">Skills:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {tutor.skills.map((skill, index) => (
                <span key={index} className="bg-gray-100 px-2 py-1 text-sm rounded">
                  {skill}
                </span>
              ))}
            </div>
          </div>
          
          <div className="mt-3">
            <span className="font-medium">Previous Roles:</span>
            <ul className="list-disc pl-5 mt-1">
              {tutor.previousRoles.map((role, index) => (
                <li key={index} className="text-sm">{role}</li>
              ))}
            </ul>
          </div>
        </div>
        
        <div>
          <div className="flex space-x-2">
            <button
              onClick={() => onUpdateStatus(tutor.id, 'selected')}
              className={`px-3 py-1 rounded ${
                application.status === 'selected' ? 'bg-green-500 text-white' : 'bg-gray-200'
              }`}
            >
              Select
            </button>
            <button
              onClick={() => onUpdateStatus(tutor.id, 'rejected')}
              className={`px-3 py-1 rounded ${
                application.status === 'rejected' ? 'bg-red-500 text-white' : 'bg-gray-200'
              }`}
            >
              Reject
            </button>
          </div>
          
          <div className="mt-3">
            <label className="block text-sm font-medium">
              Ranking
            </label>
            <select
              value={application.ranking || ''}
              onChange={(e) => onUpdateRanking(tutor.id, parseInt(e.target.value))}
              className="w-full mt-1 px-2 py-1 border border-gray-300 rounded"
            >
              <option value="">Not ranked</option>
              <option value="1">1 (Highest)</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="5">5 (Lowest)</option>
            </select>
          </div>
        </div>
      </div>
      
      <div className="mt-4">
        <label className="block text-sm font-medium">
          Comments
        </label>
        <textarea
          value={application.comments || ''}
          onChange={(e) => onUpdateComments(tutor.id, e.target.value)}
          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded"
          rows={3}
          placeholder="Add comments about this applicant..."
        />
      </div>
    </div>
  );
};

export default ApplicantDetails;