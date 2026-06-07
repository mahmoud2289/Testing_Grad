import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import CandidateHomeScreen from './C_HomeScreen';
import EmployerHomeScreen from './E_HomeScreen';

export default function HomeScreen() {
  const { user } = useAuth();
  const isCandidate = user?.role === 'candidate';

  // Route to the correct home screen based on role
  if (isCandidate) {
    return <CandidateHomeScreen />;
  }

  return <EmployerHomeScreen />;
}
