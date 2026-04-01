// components/lecturer/VisualData.tsx
import React, { useEffect, useState } from 'react';
import { getItem } from '../../utils/localStorage';
import { Application, Tutor } from '../../types/user';

const VisualData: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [mostChosen, setMostChosen] = useState<{ tutor: Tutor | null, count: number }>({ tutor: null, count: 0 });
  const [leastChosen, setLeastChosen] = useState<{ tutor: Tutor | null, count: number }>({ tutor: null, count: 0 });
  const [notSelected, setNotSelected] = useState<Tutor[]>([]);
  const [roleStats, setRoleStats] = useState<{ tutors: number, labAssistants: number }>({ tutors: 0, labAssistants: 0 });

  useEffect(() => {
    // Load data
    const storedApplications = getItem<Application[]>('tt_applications') || [];
    const storedUsers = getItem<any[]>('tt_users') || [];
    const tutorUsers = storedUsers.filter(user => user.type === 'tutor') as Tutor[];
    
    setApplications(storedApplications);
    setTutors(tutorUsers);
    
    // Calculate selection statistics
    calculateStatistics(storedApplications, tutorUsers);
  }, []);

  const calculateStatistics = (apps: Application[], tutors: Tutor[]) => {
    // Count selections for each tutor
    const selectionCounts = new Map<number, number>();
    
    tutors.forEach(tutor => {
      const selectedCount = apps.filter(app => 
        app.tutorId === tutor.id && app.status === 'selected'
      ).length;
      
      selectionCounts.set(tutor.id, selectedCount);
    });
    
    // Find most chosen tutor
    let maxCount = 0;
    let maxTutorId = -1;
    selectionCounts.forEach((count, tutorId) => {
      if (count > maxCount) {
        maxCount = count;
        maxTutorId = tutorId;
      }
    });
    
    // Find least chosen tutor (among those who have at least one application)
    const applicantTutors = tutors.filter(tutor => 
      apps.some(app => app.tutorId === tutor.id)
    );
    
    let minCount = Infinity;
    let minTutorId = -1;
    
    applicantTutors.forEach(tutor => {
      const count = selectionCounts.get(tutor.id) || 0;
      if (count < minCount && apps.some(app => app.tutorId === tutor.id)) {
        minCount = count;
        minTutorId = tutor.id;
      }
    });
    
    // Find tutors with no selections
    const notSelectedTutors = tutors.filter(tutor => {
      const hasApplications = apps.some(app => app.tutorId === tutor.id);
      const isSelected = apps.some(app => app.tutorId === tutor.id && app.status === 'selected');
      return hasApplications && !isSelected;
    });
    
    // Count selected applications by role
    const selectedApps = apps.filter(app => app.status === 'selected');
    const tutorCount = selectedApps.filter(app => app.role === 'tutor').length;
    const labAssistantCount = selectedApps.filter(app => app.role === 'lab-assistant').length;
    
    // Update state
    setMostChosen({
      tutor: tutors.find(t => t.id === maxTutorId) || null,
      count: maxCount
    });
    
    setLeastChosen({
      tutor: tutors.find(t => t.id === minTutorId) || null,
      count: minCount === Infinity ? 0 : minCount
    });
    
    setNotSelected(notSelectedTutors);
    
    setRoleStats({
      tutors: tutorCount,
      labAssistants: labAssistantCount
    });
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-black text-2xl font-bold mb-6">Applicant Statistics</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-blue-300 p-4 rounded-lg">
          <h3 className="text-black text-lg font-semibold mb-2">Most Selected Applicant</h3>
          {mostChosen.tutor ? (
            <div>
              <p className="text-black font-medium">{mostChosen.tutor.name}</p>
              <p className="text-gray-600 text-sm">{mostChosen.tutor.email}</p>
              <p className="mt-2">
                Selected for <span className="font-bold">{mostChosen.count}</span> courses
              </p>
            </div>
          ) : (
            <p>No data available</p>
          )}
        </div>
        
        <div className="bg-yellow-200 p-4 rounded-lg">
          <h3 className="text-black text-lg font-semibold mb-2">Least Selected Applicant</h3>
          {leastChosen.tutor ? (
            <div>
              <p className="text-black font-medium">{leastChosen.tutor.name}</p>
              <p className="text-gray-600 text-sm">{leastChosen.tutor.email}</p>
              <p className="text-black mt-2">
                Selected for <span className="text-black font-bold">{leastChosen.count}</span> courses
              </p>
            </div>
          ) : (
            <p>No data available</p>
          )}
        </div>
        
        <div className="bg-red-300 p-4 rounded-lg">
          <h3 className="text-black text-lg font-semibold mb-2">Applicants Not Selected</h3>
          {notSelected.length > 0 ? (
            <div>
              <p className='text-black'><span className="text-black font-bold">{notSelected.length}</span> applicants not selected</p>
              <ul className="text-black mt-2 space-y-1">
                {notSelected.slice(0, 3).map(tutor => (
                  <li key={tutor.id} className="text-sm">{tutor.name}</li>
                ))}
                {notSelected.length > 3 && (
                  <li className="text-sm text-gray-500">+{notSelected.length - 3} more</li>
                )}
              </ul>
            </div>
          ) : (
            <p>No data available</p>
          )}
        </div>
      </div>
      
      <div className="mt-8">
        <h3 className="text-black text-lg font-semibold mb-4">Selection Visualization</h3>
        
        <div className="bg-gray-100 p-4 rounded-lg">
          <div className="flex items-center h-8 mb-2">
            <div className="text-black w-24 text-sm font-medium">Selected</div>
            <div className="flex-grow bg-gray-200 rounded-full h-6 overflow-hidden">
              {applications.length > 0 && (
                <div 
                  className="bg-green-500 h-full" 
                  style={{ 
                    width: `${(applications.filter(app => app.status === 'selected').length / applications.length) * 100}%` 
                  }}
                />
              )}
            </div>
            <div className="text-black font-bold w-12 text-right text-sm ml-2">
              {applications.filter(app => app.status === 'selected').length}
            </div>
          </div>
          
          <div className="flex items-center h-8">
            <div className="text-black w-24 text-sm font-medium">Pending</div>
            <div className="flex-grow bg-gray-200 rounded-full h-6 overflow-hidden">
              {applications.length > 0 && (
                <div 
                  className="bg-yellow-500 h-full" 
                  style={{ 
                    width: `${(applications.filter(app => app.status === 'pending').length / applications.length) * 100}%` 
                  }}
                />
              )}
            </div>
            <div className="text-black font-bold w-12 text-right text-sm ml-2">
              {applications.filter(app => app.status === 'pending').length}
            </div>
          </div>
        </div>
      </div>
      
      {/* New section for role statistics */}
      <div className="mt-8">
        <h3 className="text-black text-lg font-semibold mb-4">Selected Roles Distribution</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-blue-300 p-4 rounded-lg">
            <h4 className="text-black text-md font-medium mb-2">Tutors Selected</h4>
            <div className="flex items-center">
              <div className="h-16 w-16 bg-blue-500 text-white rounded-full flex items-center justify-center text-xl font-bold mr-4">
                {roleStats.tutors}
              </div>
              <div>
                <p className="text-sm text-gray-600">
                  {applications.filter(app => app.status === 'selected').length > 0 
                    ? `${Math.round((roleStats.tutors / applications.filter(app => app.status === 'selected').length) * 100)}% of all selections` 
                    : '0% of all selections'}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-purple-300 p-4 rounded-lg">
            <h4 className="text-black text-md font-medium mb-2">Lab Assistants Selected</h4>
            <div className="flex items-center">
              <div className="h-16 w-16 bg-purple-500 text-white rounded-full flex items-center justify-center text-xl font-bold mr-4">
                {roleStats.labAssistants}
              </div>
              <div>
                <p className="text-sm text-gray-600">
                  {applications.filter(app => app.status === 'selected').length > 0 
                    ? `${Math.round((roleStats.labAssistants / applications.filter(app => app.status === 'selected').length) * 100)}% of all selections` 
                    : '0% of all selections'}
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-100 p-4 rounded-lg mt-4">
          <div className="flex items-center h-8">
            <div className="text-black w-24 text-sm font-medium">Tutor</div>
            <div className="flex-grow bg-gray-200 rounded-full h-6 overflow-hidden">
              {applications.filter(app => app.status === 'selected').length > 0 && (
                <div 
                  className="bg-blue-500 h-full" 
                  style={{ 
                    width: `${(roleStats.tutors / applications.filter(app => app.status === 'selected').length) * 100}%` 
                  }}
                />
              )}
            </div>
            <div className="text-black font-bold w-12 text-right text-sm ml-2">
              {roleStats.tutors}
            </div>
          </div>
          
          <div className="flex items-center h-8 mt-2">
            <div className="text-black w-24 text-sm font-medium">Lab Assistant</div>
            <div className="flex-grow bg-gray-200 rounded-full h-6 overflow-hidden">
              {applications.filter(app => app.status === 'selected').length > 0 && (
                <div 
                  className="bg-purple-500 h-full" 
                  style={{ 
                    width: `${(roleStats.labAssistants / applications.filter(app => app.status === 'selected').length) * 100}%` 
                  }}
                />
              )}
            </div>
            <div className="text-black font-bold w-12 text-right text-sm ml-2">
              {roleStats.labAssistants}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisualData;