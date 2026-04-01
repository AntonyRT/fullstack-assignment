import React, { useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { AuthContext } from '../../contexts/AuthContext';
import Layout from '../../components/common/Layout';
import ApplicantList from '../../components/lecturer/ApplicantList';
import SearchSort from '../../components/lecturer/SearchSort';
import VisualData from '../../components/lecturer/VisualData';
import { getItem } from '../../utils/localStorage';
import { Application, Tutor } from '../../types/user';

const LecturerDashboard: React.FC = () => {
  const { isAuthenticated, userType } = useContext(AuthContext);
  const router = useRouter();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [selectedAvailability, setSelectedAvailability] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [selectedRole, setSelectedRole] = useState(''); // Add this state
  const [availableSkills, setAvailableSkills] = useState<string[]>([]);
  
  useEffect(() => {
    // Redirect if not authenticated or not a lecturer
    if (!isAuthenticated || userType !== 'lecturer') {
      router.push('/signin');
    }
    
    // Get all unique skills from tutors
    const tutors = getItem<Tutor[]>('tt_users') || [];
    const allSkills = new Set<string>();
    
    tutors.forEach(tutor => {
      if (tutor.type === 'tutor' && tutor.skills) {
        tutor.skills.forEach(skill => allSkills.add(skill));
      }
    });
    
    setAvailableSkills(Array.from(allSkills));
  }, [isAuthenticated, userType, router]);
  
  if (!isAuthenticated || userType !== 'lecturer') {
    return null;
  }
  
  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Lecturer Dashboard</h1>
        
        <SearchSort
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          sortBy={sortBy}
          onSortChange={setSortBy}
          selectedAvailability={selectedAvailability}
          onAvailabilityChange={setSelectedAvailability}
          selectedSkill={selectedSkill}
          onSkillChange={setSelectedSkill}
          selectedRole={selectedRole}       
          onRoleChange={setSelectedRole}     
          availableSkills={availableSkills}
        />
        
        <div className="grid grid-cols-1 gap-8">
          <ApplicantList 
            searchTerm={searchTerm}
            sortBy={sortBy}
            selectedAvailability={selectedAvailability}
            selectedSkill={selectedSkill}
            selectedRole={selectedRole} 
          />
          <VisualData />
        </div>
      </div>
    </Layout>
  );
};

export default LecturerDashboard;