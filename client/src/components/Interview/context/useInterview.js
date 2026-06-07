import { useContext } from 'react';
import InterviewContext from './InterviewContext';

/**
 * Hook to use the interview context
 */
export function useInterview() {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  return context;
}
