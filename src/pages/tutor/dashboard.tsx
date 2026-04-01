// pages/tutor/dashboard.tsx
import React, { useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import { AuthContext } from '../../contexts/AuthContext';
import Layout from '../../components/common/Layout';
import ApplicationForm from '../../components/tutor/ApplicationForm';
import CourseSelection from '../../components/tutor/CourseSelection';
import SkillsList from '../../components/tutor/SkillsList';

const TutorDashboard: React.FC = () => {
  const { isAuthenticated, userType } = useContext(AuthContext);
  const router = useRouter();
  
  useEffect(() => {
    // Redirect if not authenticated or not a tutor
    if (!isAuthenticated || userType !== 'tutor') {
      router.push('/signin');
    }
  }, [isAuthenticated, userType, router]);
  
  if (!isAuthenticated || userType !== 'tutor') {
    return null;
  }
  
  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-blue">Tutor Dashboard</h1>
        
        <div className="grid grid-cols-1 gap-8">
          <CourseSelection />
          <SkillsList />
          <ApplicationForm />
        </div>
      </div>
    </Layout>
  );
};

export default TutorDashboard;