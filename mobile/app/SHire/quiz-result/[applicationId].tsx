import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useTheme } from '../../../contexts/ThemeContext';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { Card } from '../../../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../../../services/api';

interface QuizResult {
  application: {
    jobTitle: string;
    companyName: string;
    appliedAt: string;
    applicationStatus: string;
  };
  quiz: {
    score: number;
    totalQuestions: number;
    mcqCorrect: number;
    mcqTotal: number;
    openAnswered: number;
    openTotal: number;
    answers: {
      mcq: Record<string, string>;
      open: Record<string, string>;
    };
    questions: {
      mcq: Array<{
        _id: string;
        question: string;
        options: Record<string, string>;
        answer: string;
      }>;
      open: Array<{
        _id: string;
        question: string;
      }>;
    };
  };
}

export default function QuizResultScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { applicationId } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<QuizResult | null>(null);

  useEffect(() => {
    fetchQuizResult();
  }, []);

  const fetchQuizResult = async () => {
    try {
      setLoading(true);
      const data: any = await apiService.getQuizResult(applicationId as string);
      setResult(data);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load quiz results');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getScoreColor = (score: number, total: number) => {
    const percentage = (score / total) * 100;
    if (percentage >= 70) return theme.colors.success;
    if (percentage >= 50) return '#F59E0B';
    return theme.colors.error;
  };

  if (loading) {
    return (
      <ScreenContainer>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>
            Loading quiz results...
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!result) {
    return (
      <ScreenContainer>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color={theme.colors.error} />
          <Text style={[styles.errorText, { color: theme.colors.text }]}>
            No results available
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  const { application, quiz } = result;
  const passed = (quiz.score / quiz.totalQuestions) * 100 >= 70;

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Quiz Results
          </Text>
        </View>

        {/* Score Card */}
        <Card style={{ marginBottom: theme.spacing.md }}>
          <View style={styles.scoreHeader}>
            <View style={[styles.scoreCircle, { borderColor: getScoreColor(quiz.score, quiz.totalQuestions) }]}>
              <Text style={[styles.scoreText, { color: getScoreColor(quiz.score, quiz.totalQuestions) }]}>
                {Math.round((quiz.score / quiz.totalQuestions) * 100)}%
              </Text>
              <Text style={[styles.scoreSubtext, { color: theme.colors.textSecondary }]}>
                {quiz.score}/{quiz.totalQuestions}
              </Text>
            </View>
          </View>
          
          <View style={[styles.resultBadge, { backgroundColor: passed ? theme.colors.success + '20' : theme.colors.error + '20' }]}>
            <Ionicons 
              name={passed ? "checkmark-circle" : "close-circle"} 
              size={24} 
              color={passed ? theme.colors.success : theme.colors.error} 
            />
            <Text style={[styles.resultText, { color: passed ? theme.colors.success : theme.colors.error }]}>
              {passed ? 'You Passed!' : 'Not Passed'}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

          <View style={styles.jobInfo}>
            <Text style={[styles.jobTitle, { color: theme.colors.text }]}>
              {application.jobTitle}
            </Text>
            <Text style={[styles.companyName, { color: theme.colors.textSecondary }]}>
              {application.companyName}
            </Text>
          </View>
        </Card>

        {/* Breakdown Card */}
        <Card style={{ marginBottom: theme.spacing.md }}>
          <View style={styles.sectionHeader}>
            <Ionicons name="bar-chart" size={24} color={theme.colors.primary} />
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Breakdown
            </Text>
          </View>

          <View style={styles.breakdownItem}>
            <View style={styles.breakdownLeft}>
              <Ionicons name="list" size={20} color={theme.colors.primary} />
              <Text style={[styles.breakdownLabel, { color: theme.colors.text }]}>
                Multiple Choice
              </Text>
            </View>
            <Text style={[styles.breakdownValue, { color: theme.colors.text }]}>
              {quiz.mcqCorrect}/{quiz.mcqTotal}
            </Text>
          </View>

          <View style={styles.breakdownItem}>
            <View style={styles.breakdownLeft}>
              <Ionicons name="document-text" size={20} color={theme.colors.primary} />
              <Text style={[styles.breakdownLabel, { color: theme.colors.text }]}>
                Open-Ended
              </Text>
            </View>
            <Text style={[styles.breakdownValue, { color: theme.colors.text }]}>
              {quiz.openAnswered}/{quiz.openTotal}
            </Text>
          </View>

          <View style={[styles.progressBarContainer, { marginTop: theme.spacing.md }]}>
            <View style={[styles.progressBar, { backgroundColor: theme.colors.border }]}>
              <View
                style={[
                  styles.progressFill,
                  { 
                    width: `${(quiz.score / quiz.totalQuestions) * 100}%`,
                    backgroundColor: getScoreColor(quiz.score, quiz.totalQuestions),
                  },
                ]}
              />
            </View>
          </View>
        </Card>

        {/* MCQ Review */}
        {quiz.questions?.mcq && quiz.questions.mcq.length > 0 && (
          <Card style={{ marginBottom: theme.spacing.md }}>
            <View style={styles.sectionHeader}>
              <Ionicons name="list-circle" size={24} color={theme.colors.primary} />
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Answer Review
              </Text>
            </View>

            {quiz.questions.mcq.map((question, index) => {
              const userAnswer = quiz.answers?.mcq?.[question._id];
              const correctAnswer = question.answer;
              const isCorrect = userAnswer === correctAnswer;
              
              return (
                <View
                  key={question._id}
                  style={[
                    styles.questionCard,
                    { backgroundColor: theme.colors.backgroundCard, borderColor: theme.colors.border },
                  ]}
                >
                  <View style={styles.questionHeader}>
                    <Text style={[styles.questionNumber, { color: theme.colors.textSecondary }]}>
                      Question {index + 1}
                    </Text>
                    {isCorrect ? (
                      <View style={styles.correctBadge}>
                        <Ionicons name="checkmark-circle" size={18} color={theme.colors.success} />
                        <Text style={[styles.badgeText, { color: theme.colors.success }]}>
                          Correct
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.incorrectBadge}>
                        <Ionicons name="close-circle" size={18} color={theme.colors.error} />
                        <Text style={[styles.badgeText, { color: theme.colors.error }]}>
                          Incorrect
                        </Text>
                      </View>
                    )}
                  </View>
                  
                  <Text style={[styles.questionText, { color: theme.colors.text }]}>
                    {question.question}
                  </Text>
                  
                  {/* Show Your Answer */}
                  {userAnswer && (
                    <View style={styles.answerSection}>
                      <Text style={[styles.answerLabel, { color: theme.colors.textSecondary }]}>
                        Your Answer:
                      </Text>
                      <Text style={[styles.answerText, { color: isCorrect ? theme.colors.success : theme.colors.error }]}>
                        {userAnswer}. {question.options[userAnswer]}
                      </Text>
                    </View>
                  )}
                  
                  {/* Show Correct Answer if wrong */}
                  {!isCorrect && (
                    <View style={styles.answerSection}>
                      <Text style={[styles.answerLabel, { color: theme.colors.textSecondary }]}>
                        Correct Answer:
                      </Text>
                      <Text style={[styles.answerText, { color: theme.colors.success }]}>
                        {correctAnswer}. {question.options[correctAnswer]}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </Card>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.colors.backgroundCard }]}
            onPress={() => router.push('/SHire/applications')}
          >
            <Ionicons name="list" size={20} color={theme.colors.text} />
            <Text style={[styles.actionButtonText, { color: theme.colors.text }]}>
              View Applications
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => router.push('/SHire/jobs')}
          >
            <Ionicons name="search" size={20} color="#fff" />
            <Text style={[styles.actionButtonText, { color: '#fff' }]}>
              Find More Jobs
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  scoreHeader: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  scoreCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  scoreSubtext: {
    fontSize: 14,
    marginTop: 4,
  },
  resultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  resultText: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
  jobInfo: {
    alignItems: 'center',
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },
  breakdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  breakdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  breakdownLabel: {
    fontSize: 15,
    marginLeft: 12,
  },
  breakdownValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  progressBarContainer: {},
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  questionCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionNumber: {
    fontSize: 12,
    fontWeight: '600',
  },
  correctBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  incorrectBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  questionText: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  answerSection: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  answerLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  answerText: {
    fontSize: 14,
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});
