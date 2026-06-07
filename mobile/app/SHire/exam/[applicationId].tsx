import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal,
} from 'react-native';
import { useTheme } from '../../../contexts/ThemeContext';
import { useQuiz } from '../../../contexts/QuizContext';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { Card } from '../../../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';
import { quizService, QuizQuestion, QuizAnswers } from '../../../services/api';

export default function ExamScreen() {
  const { theme } = useTheme();
  const { saveExamSession, loadExamSession, submitExam } = useQuiz();
  const router = useRouter();
  const { applicationId } = useLocalSearchParams();
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [questions, setQuestions] = useState<{ mcq: QuizQuestion[]; open: QuizQuestion[] }>({ mcq: [], open: [] });
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [openAnswers, setOpenAnswers] = useState<Record<string, string>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set());
  const [showResults, setShowResults] = useState(false);
  const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes in seconds
  const [examStarted, setExamStarted] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  
  const timerRef = useRef<any>(null);
  const allQuestions = [...questions.mcq, ...questions.open];
  const currentQuestion = allQuestions[currentQuestionIndex];
  const isMcq = currentQuestion?.type === 'mcq';

  useEffect(() => {
    fetchQuestions();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Auto-save exam session every 30 seconds
  useEffect(() => {
    if (examStarted && applicationId) {
      const saveInterval = setInterval(() => {
        saveExamSession({
          applicationId: applicationId as string,
          startTime: Date.now() - (1800 - timeLeft) * 1000,
          timeLeft,
          mcqAnswers,
          openAnswers,
          flaggedQuestions: Array.from(flaggedQuestions),
          currentQuestionIndex,
        });
      }, 30000); // Save every 30 seconds

      return () => clearInterval(saveInterval);
    }
  }, [examStarted, timeLeft, mcqAnswers, openAnswers, flaggedQuestions, currentQuestionIndex]);

  useEffect(() => {
    if (examStarted && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [examStarted, timeLeft]);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      
      // Try to load existing session first
      const savedSession = await loadExamSession(applicationId as string);
      
      const data = await quizService.getQuizQuestions(applicationId as string);
      
      if (!data.isReady || !data.questions) {
        Alert.alert('Quiz Not Ready', 'The quiz is not available yet. Please try again later.', [
          { text: 'OK', onPress: () => router.back() }
        ]);
        return;
      }

      setQuestions(data.questions);
      
      // Restore session if exists
      if (savedSession) {
        Alert.alert(
          'Resume Exam',
          'You have an in-progress exam. Would you like to resume where you left off?',
          [
            {
              text: 'Start Over',
              onPress: () => {
                setExamStarted(true);
              },
              style: 'cancel'
            },
            {
              text: 'Resume',
              onPress: () => {
                setTimeLeft(savedSession.timeLeft);
                setMcqAnswers(savedSession.mcqAnswers);
                setOpenAnswers(savedSession.openAnswers);
                setFlaggedQuestions(new Set(savedSession.flaggedQuestions));
                setCurrentQuestionIndex(savedSession.currentQuestionIndex);
                setExamStarted(true);
              }
            }
          ]
        );
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load quiz questions', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const startExam = () => {
    setExamStarted(true);
  };

  const handleTimeUp = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    Alert.alert('Time\'s Up!', 'The exam time has ended. Submitting your answers...', [
      { text: 'OK', onPress: handleSubmit }
    ]);
  };

  const handleMcqAnswer = (answer: string) => {
    if (currentQuestion) {
      setMcqAnswers(prev => ({ ...prev, [currentQuestion._id]: answer }));
    }
  };

  const handleOpenAnswer = (text: string) => {
    if (currentQuestion) {
      setOpenAnswers(prev => ({ ...prev, [currentQuestion._id]: text }));
    }
  };

  const toggleFlag = () => {
    setFlaggedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(currentQuestionIndex)) {
        newSet.delete(currentQuestionIndex);
      } else {
        newSet.add(currentQuestionIndex);
      }
      return newSet;
    });
  };

  const goToQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
    setShowSummary(false);
  };

  const handleNext = () => {
    if (currentQuestionIndex < allQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    // Check if all questions are answered
    const unansweredCount = allQuestions.filter(q => {
      if (q.type === 'mcq') {
        return !mcqAnswers[q._id];
      } else {
        return !openAnswers[q._id] || openAnswers[q._id].trim() === '';
      }
    }).length;

    if (unansweredCount > 0) {
      Alert.alert(
        'Incomplete Exam',
        `You have ${unansweredCount} unanswered question(s). Do you want to submit anyway?`,
        [
          { text: 'Review', style: 'cancel' },
          { text: 'Submit', onPress: submitExamNow }
        ]
      );
    } else {
      Alert.alert(
        'Submit Exam',
        'Are you sure you want to submit your exam?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Submit', onPress: submitExamNow }
        ]
      );
    }
  };

  const submitExamNow = async () => {
    try {
      setSubmitting(true);
      if (timerRef.current) clearInterval(timerRef.current);

      // Use QuizContext to submit exam
      await submitExam(applicationId as string, mcqAnswers, openAnswers);
      
      Alert.alert(
        'Success!',
        'Your exam has been submitted successfully. Results will be available shortly.',
        [
          {
            text: 'View Applications',
            onPress: () => router.push('/SHire/applications' as any)
          }
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit exam');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getQuestionStatus = (index: number) => {
    const question = allQuestions[index];
    if (question.type === 'mcq') {
      return mcqAnswers[question._id] ? 'answered' : 'unanswered';
    } else {
      return openAnswers[question._id] && openAnswers[question._id].trim() !== '' ? 'answered' : 'unanswered';
    }
  };

  if (loading) {
    return (
      <ScreenContainer>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Loading exam...
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!examStarted) {
    return (
      <ScreenContainer>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Card variant="elevated" style={{ marginBottom: 20 }}>
            <View style={{ alignItems: 'center', marginBottom: 24 }}>
              <Ionicons name="document-text" size={64} color={theme.colors.primary} />
              <Text style={[styles.title, { color: theme.colors.text, marginTop: 16 }]}>
                Job Assessment Exam
              </Text>
            </View>

            <View style={styles.infoSection}>
              <View style={styles.infoRow}>
                <Ionicons name="help-circle-outline" size={24} color={theme.colors.primary} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[styles.infoTitle, { color: theme.colors.text }]}>
                    Total Questions
                  </Text>
                  <Text style={[styles.infoValue, { color: theme.colors.textSecondary }]}>
                    {questions.mcq.length + questions.open.length} questions
                    ({questions.mcq.length} MCQ, {questions.open.length} Open-ended)
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={24} color={theme.colors.primary} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[styles.infoTitle, { color: theme.colors.text }]}>
                    Duration
                  </Text>
                  <Text style={[styles.infoValue, { color: theme.colors.textSecondary }]}>
                    30 minutes
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="checkmark-circle-outline" size={24} color={theme.colors.primary} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[styles.infoTitle, { color: theme.colors.text }]}>
                    Passing Score
                  </Text>
                  <Text style={[styles.infoValue, { color: theme.colors.textSecondary }]}>
                    70%
                  </Text>
                </View>
              </View>
            </View>

            <View style={[styles.instructionsSection, { borderTopColor: theme.colors.card }]}>
              <Text style={[styles.instructionsTitle, { color: theme.colors.text }]}>
                Instructions:
              </Text>
              <Text style={[styles.instructionText, { color: theme.colors.textSecondary }]}>
                • Read each question carefully before answering
              </Text>
              <Text style={[styles.instructionText, { color: theme.colors.textSecondary }]}>
                • You can flag questions to review later
              </Text>
              <Text style={[styles.instructionText, { color: theme.colors.textSecondary }]}>
                • The exam will auto-submit when time runs out
              </Text>
              <Text style={[styles.instructionText, { color: theme.colors.textSecondary }]}>
                • Make sure you have a stable internet connection
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.startButton, { backgroundColor: theme.colors.primary }]}
              onPress={startExam}
            >
              <Text style={styles.startButtonText}>Start Exam</Text>
            </TouchableOpacity>
          </Card>
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.examContainer}>
        {/* Header with timer */}
        <View style={[styles.header, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
          <View style={styles.headerLeft}>
            <Text style={[styles.questionCounter, { color: theme.colors.text }]}>
              Question {currentQuestionIndex + 1} of {allQuestions.length}
            </Text>
          </View>
          <View style={[styles.timerContainer, { backgroundColor: timeLeft < 300 ? '#ef4444' : theme.colors.primary }]}>
            <Ionicons name="time" size={18} color="#fff" />
            <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
          </View>
        </View>

        {/* Question Navigation */}
        <View style={styles.questionNav}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {allQuestions.map((_, index) => {
              const status = getQuestionStatus(index);
              const isFlagged = flaggedQuestions.has(index);
              const isCurrent = index === currentQuestionIndex;
              
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.questionNavItem,
                    {
                      backgroundColor: isCurrent 
                        ? theme.colors.primary 
                        : status === 'answered' 
                        ? '#10b981' 
                        : theme.colors.card,
                      borderColor: isFlagged ? '#fbbf24' : 'transparent',
                      borderWidth: isFlagged ? 2 : 0,
                    }
                  ]}
                  onPress={() => goToQuestion(index)}
                >
                  <Text style={[
                    styles.questionNavText,
                    { color: (isCurrent || status === 'answered') ? '#fff' : theme.colors.text }
                  ]}>
                    {index + 1}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <TouchableOpacity
            style={[styles.summaryButton, { backgroundColor: theme.colors.card }]}
            onPress={() => setShowSummary(true)}
          >
            <Ionicons name="list" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Question Content */}
        <ScrollView style={styles.questionContent} showsVerticalScrollIndicator={false}>
          {currentQuestion && (
            <Card variant="elevated">
              <View style={styles.questionHeader}>
                <View style={[styles.questionTypeBadge, { backgroundColor: theme.colors.primary + '20' }]}>
                  <Text style={[styles.questionType, { color: theme.colors.primary }]}>
                    {isMcq ? 'Multiple Choice' : 'Open-Ended'}
                  </Text>
                </View>
                <TouchableOpacity onPress={toggleFlag}>
                  <Ionicons 
                    name={flaggedQuestions.has(currentQuestionIndex) ? 'flag' : 'flag-outline'} 
                    size={24} 
                    color={flaggedQuestions.has(currentQuestionIndex) ? '#fbbf24' : theme.colors.textSecondary} 
                  />
                </TouchableOpacity>
              </View>

              <Text style={[styles.questionText, { color: theme.colors.text }]}>
                {currentQuestion.question}
              </Text>

              {isMcq && currentQuestion.options ? (
                <View style={styles.optionsContainer}>
                  {['A', 'B', 'C', 'D'].map((key) => {
                    const option = currentQuestion.options?.[key as keyof typeof currentQuestion.options];
                    if (!option) return null;
                    
                    const isSelected = mcqAnswers[currentQuestion._id] === key;
                    
                    return (
                      <TouchableOpacity
                        key={key}
                        style={[
                          styles.option,
                          {
                            backgroundColor: isSelected ? theme.colors.primary + '20' : theme.colors.card,
                            borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                          }
                        ]}
                        onPress={() => handleMcqAnswer(key)}
                      >
                        <View style={[
                          styles.optionCircle,
                          {
                            borderColor: isSelected ? theme.colors.primary : theme.colors.textSecondary,
                            backgroundColor: isSelected ? theme.colors.primary : 'transparent',
                          }
                        ]}>
                          {isSelected && <View style={styles.optionCircleInner} />}
                        </View>
                        <Text style={[
                          styles.optionText,
                          { color: isSelected ? theme.colors.primary : theme.colors.text }
                        ]}>
                          {key}. {option}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.openAnswerContainer}>
                  <TextInput
                    style={[
                      styles.openAnswerInput,
                      {
                        backgroundColor: theme.colors.card,
                        color: theme.colors.text,
                        borderColor: theme.colors.border,
                      }
                    ]}
                    placeholder="Type your answer here..."
                    placeholderTextColor={theme.colors.textSecondary}
                    multiline
                    numberOfLines={8}
                    value={openAnswers[currentQuestion._id] || ''}
                    onChangeText={handleOpenAnswer}
                    textAlignVertical="top"
                  />
                  <Text style={[styles.charCount, { color: theme.colors.textSecondary }]}>
                    {(openAnswers[currentQuestion._id] || '').length} characters
                  </Text>
                </View>
              )}
            </Card>
          )}
        </ScrollView>

        {/* Navigation Buttons */}
        <View style={[styles.footer, { backgroundColor: theme.colors.card, borderTopColor: theme.colors.border }]}>
          <View style={styles.footerButtons}>
            <TouchableOpacity
              style={[
                styles.navButton,
                { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                currentQuestionIndex === 0 && styles.navButtonDisabled
              ]}
              onPress={handlePrevious}
              disabled={currentQuestionIndex === 0}
            >
              <Ionicons 
                name="chevron-back" 
                size={20} 
                color={currentQuestionIndex === 0 ? theme.colors.textSecondary : theme.colors.text} 
              />
              <Text style={[
                styles.navButtonText,
                { color: currentQuestionIndex === 0 ? theme.colors.textSecondary : theme.colors.text }
              ]}>
                Previous
              </Text>
            </TouchableOpacity>

            {currentQuestionIndex === allQuestions.length - 1 ? (
              <TouchableOpacity
                style={[styles.submitButton, { backgroundColor: '#10b981' }]}
                onPress={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Text style={styles.submitButtonText}>Submit Exam</Text>
                    <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  </>
                )}
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.navButton, { backgroundColor: theme.colors.primary }]}
                onPress={handleNext}
              >
                <Text style={[styles.navButtonText, { color: '#fff' }]}>Next</Text>
                <Ionicons name="chevron-forward" size={20} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Summary Modal */}
        <Modal visible={showSummary} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: theme.colors.background }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                  Exam Summary
                </Text>
                <TouchableOpacity onPress={() => setShowSummary(false)}>
                  <Ionicons name="close" size={24} color={theme.colors.text} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                <View style={styles.summaryStats}>
                  <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: '#10b981' }]}>
                      {allQuestions.filter((_, i) => getQuestionStatus(i) === 'answered').length}
                    </Text>
                    <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                      Answered
                    </Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: '#ef4444' }]}>
                      {allQuestions.filter((_, i) => getQuestionStatus(i) === 'unanswered').length}
                    </Text>
                    <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                      Unanswered
                    </Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: '#fbbf24' }]}>
                      {flaggedQuestions.size}
                    </Text>
                    <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                      Flagged
                    </Text>
                  </View>
                </View>

                <View style={styles.questionsList}>
                  {allQuestions.map((q, index) => {
                    const status = getQuestionStatus(index);
                    const isFlagged = flaggedQuestions.has(index);
                    
                    return (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.summaryQuestionItem,
                          { backgroundColor: theme.colors.card, borderColor: theme.colors.border }
                        ]}
                        onPress={() => {
                          goToQuestion(index);
                          setShowSummary(false);
                        }}
                      >
                        <View style={styles.summaryQuestionLeft}>
                          <View style={[
                            styles.summaryQuestionNumber,
                            {
                              backgroundColor: status === 'answered' ? '#10b981' : '#ef4444'
                            }
                          ]}>
                            <Text style={styles.summaryQuestionNumberText}>{index + 1}</Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text 
                              style={[styles.summaryQuestionText, { color: theme.colors.text }]}
                              numberOfLines={1}
                            >
                              {q.question}
                            </Text>
                            <Text style={[styles.summaryQuestionType, { color: theme.colors.textSecondary }]}>
                              {q.type === 'mcq' ? 'Multiple Choice' : 'Open-Ended'}
                            </Text>
                          </View>
                        </View>
                        {isFlagged && <Ionicons name="flag" size={20} color="#fbbf24" />}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>

              <View style={[styles.modalFooter, { borderTopColor: theme.colors.border }]}>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: theme.colors.card }]}
                  onPress={() => setShowSummary(false)}
                >
                  <Text style={[styles.modalButtonText, { color: theme.colors.text }]}>
                    Continue Exam
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, { backgroundColor: '#10b981' }]}
                  onPress={() => {
                    setShowSummary(false);
                    handleSubmit();
                  }}
                >
                  <Text style={[styles.modalButtonText, { color: '#fff' }]}>
                    Submit Now
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  infoSection: {
    gap: 16,
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
  },
  instructionsSection: {
    borderTopWidth: 1,
    paddingTop: 20,
    marginTop: 20,
    marginBottom: 24,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  instructionText: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  startButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  examContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flex: 1,
  },
  questionCounter: {
    fontSize: 16,
    fontWeight: '600',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  timerText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  questionNav: {
    flexDirection: 'row',
    padding: 12,
    alignItems: 'center',
    gap: 8,
  },
  questionNavItem: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  questionNavText: {
    fontSize: 14,
    fontWeight: '600',
  },
  summaryButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  questionContent: {
    flex: 1,
    padding: 16,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  questionTypeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  questionType: {
    fontSize: 12,
    fontWeight: '600',
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
    lineHeight: 26,
  },
  optionsContainer: {
    gap: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  optionCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionCircleInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  optionText: {
    fontSize: 16,
    flex: 1,
    lineHeight: 22,
  },
  openAnswerContainer: {
    gap: 8,
  },
  openAnswerInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 200,
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  footerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
    borderWidth: 1,
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    flex: 1,
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  modalBody: {
    padding: 20,
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
  },
  questionsList: {
    gap: 12,
  },
  summaryQuestionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  summaryQuestionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  summaryQuestionNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryQuestionNumberText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  summaryQuestionText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  summaryQuestionType: {
    fontSize: 12,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
