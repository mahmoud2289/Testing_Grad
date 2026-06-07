import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { quizService } from '../services/api';

interface CompletedQuiz {
  id: number;
  title: string;
  score: number;
  questions: number;
  duration: string;
  completedAt: string;
}

interface ExamSession {
  applicationId: string;
  startTime: number;
  timeLeft: number;
  mcqAnswers: Record<string, string>;
  openAnswers: Record<string, string>;
  flaggedQuestions: number[];
  currentQuestionIndex: number;
}

interface QuizContextType {
  completedQuizzes: CompletedQuiz[];
  addCompletedQuiz: (quiz: CompletedQuiz) => void;
  // Exam session management
  currentExamSession: ExamSession | null;
  saveExamSession: (session: ExamSession) => Promise<void>;
  loadExamSession: (applicationId: string) => Promise<ExamSession | null>;
  clearExamSession: (applicationId: string) => Promise<void>;
  submitExam: (applicationId: string, mcqAnswers: Record<string, string>, openAnswers: Record<string, string>) => Promise<void>;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export function QuizProvider({ children }: { children: React.ReactNode }) {
  const [completedQuizzes, setCompletedQuizzes] = useState<CompletedQuiz[]>([]);
  const [currentExamSession, setCurrentExamSession] = useState<ExamSession | null>(null);

  // Load completed quizzes from storage on mount
  useEffect(() => {
    loadCompletedQuizzes();
  }, []);

  const loadCompletedQuizzes = async () => {
    try {
      const stored = await AsyncStorage.getItem('@completed_quizzes');
      if (stored) {
        setCompletedQuizzes(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading completed quizzes:', error);
    }
  };

  const addCompletedQuiz = async (quiz: CompletedQuiz) => {
    const updated = [...completedQuizzes];
    const existingIndex = updated.findIndex((q) => q.id === quiz.id);
    
    if (existingIndex >= 0) {
      updated[existingIndex] = quiz;
    } else {
      updated.push(quiz);
    }
    
    setCompletedQuizzes(updated);
    
    // Persist to storage
    try {
      await AsyncStorage.setItem('@completed_quizzes', JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving completed quizzes:', error);
    }
  };

  const saveExamSession = async (session: ExamSession) => {
    try {
      await AsyncStorage.setItem(
        `@exam_session_${session.applicationId}`,
        JSON.stringify(session)
      );
      setCurrentExamSession(session);
    } catch (error) {
      console.error('Error saving exam session:', error);
      throw error;
    }
  };

  const loadExamSession = async (applicationId: string): Promise<ExamSession | null> => {
    try {
      const stored = await AsyncStorage.getItem(`@exam_session_${applicationId}`);
      if (stored) {
        const session = JSON.parse(stored);
        setCurrentExamSession(session);
        return session;
      }
      return null;
    } catch (error) {
      console.error('Error loading exam session:', error);
      return null;
    }
  };

  const clearExamSession = async (applicationId: string) => {
    try {
      await AsyncStorage.removeItem(`@exam_session_${applicationId}`);
      if (currentExamSession?.applicationId === applicationId) {
        setCurrentExamSession(null);
      }
    } catch (error) {
      console.error('Error clearing exam session:', error);
    }
  };

  const submitExam = async (
    applicationId: string,
    mcqAnswers: Record<string, string>,
    openAnswers: Record<string, string>
  ) => {
    try {
      // Format answers for API
      const formattedAnswers = {
        mcq: Object.entries(mcqAnswers).map(([questionId, answer]) => ({
          questionId,
          answer,
        })),
        open: Object.entries(openAnswers).map(([questionId, answer]) => ({
          questionId,
          answer,
        })),
      };

      // Submit to backend
      await quizService.evaluateQuiz(applicationId, formattedAnswers);

      // Clear the session after successful submission
      await clearExamSession(applicationId);
    } catch (error) {
      console.error('Error submitting exam:', error);
      throw error;
    }
  };

  return (
    <QuizContext.Provider 
      value={{ 
        completedQuizzes, 
        addCompletedQuiz,
        currentExamSession,
        saveExamSession,
        loadExamSession,
        clearExamSession,
        submitExam,
      }}
    >
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within QuizProvider');
  }
  return context;
}
