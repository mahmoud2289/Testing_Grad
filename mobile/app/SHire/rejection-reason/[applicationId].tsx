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

interface RejectionData {
  application: {
    jobTitle: string;
    companyName: string;
    appliedAt: string;
    rejectionReason?: string;
    applicationStatus: string;
  };
  quiz?: {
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

export default function RejectionReasonScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { applicationId } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<RejectionData | null>(null);

  useEffect(() => {
    fetchRejectionData();
  }, []);

  const fetchRejectionData = async () => {
    try {
      setLoading(true);
      const result: any = await apiService.getQuizResult(applicationId as string);
      setData(result);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load rejection details');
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

  const getOptionLabel = (index: number) => {
    return String.fromCharCode(65 + index); // A, B, C, D
  };

  if (loading) {
    return (
      <ScreenContainer>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>
            Loading rejection details...
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!data) {
    return (
      <ScreenContainer>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color={theme.colors.error} />
          <Text style={[styles.errorText, { color: theme.colors.text }]}>
            No data available
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  const { application, quiz } = data;

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Application Details
          </Text>
        </View>

        {/* Job Info Card */}
        <Card style={{ marginBottom: theme.spacing.md }}>
          <View style={styles.jobHeader}>
            <Ionicons name="briefcase" size={24} color={theme.colors.primary} />
            <View style={styles.jobInfo}>
              <Text style={[styles.jobTitle, { color: theme.colors.text }]}>
                {application.jobTitle}
              </Text>
              <Text style={[styles.companyName, { color: theme.colors.textSecondary }]}>
                {application.companyName}
              </Text>
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <View style={styles.infoRow}>
            <Ionicons name="calendar" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
              Applied on {formatDate(application.appliedAt)}
            </Text>
          </View>
          <View style={styles.statusBadge}>
            <View style={[styles.statusDot, { backgroundColor: theme.colors.error }]} />
            <Text style={[styles.statusText, { color: theme.colors.error }]}>
              Rejected
            </Text>
          </View>
        </Card>

        {/* Rejection Reason Card */}
        {application.rejectionReason && (
          <Card style={{ marginBottom: theme.spacing.md }}>
            <View style={styles.sectionHeader}>
              <Ionicons name="information-circle" size={24} color={theme.colors.error} />
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Rejection Reason
              </Text>
            </View>
            <Text style={[styles.rejectionText, { color: theme.colors.text }]}>
              {application.rejectionReason}
            </Text>
          </Card>
        )}

        {/* Quiz Results Card */}
        {quiz && (
          <Card style={{ marginBottom: theme.spacing.md }}>
            <View style={styles.sectionHeader}>
              <Ionicons name="clipboard" size={24} color={theme.colors.primary} />
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Assessment Results
              </Text>
            </View>

            {/* Score Summary */}
            <View style={[styles.scoreContainer, { backgroundColor: theme.colors.backgroundCard }]}>
              <View style={styles.scoreRow}>
                <Text style={[styles.scoreLabel, { color: theme.colors.textSecondary }]}>
                  Overall Score
                </Text>
                <Text style={[styles.scoreValue, { color: theme.colors.primary }]}>
                  {quiz.score}/{quiz.totalQuestions}
                </Text>
              </View>
              <View style={styles.scoreRow}>
                <Text style={[styles.scoreLabel, { color: theme.colors.textSecondary }]}>
                  MCQ Correct
                </Text>
                <Text style={[styles.scoreValue, { color: theme.colors.text }]}>
                  {quiz.mcqCorrect}/{quiz.mcqTotal}
                </Text>
              </View>
              <View style={styles.scoreRow}>
                <Text style={[styles.scoreLabel, { color: theme.colors.textSecondary }]}>
                  Open Answered
                </Text>
                <Text style={[styles.scoreValue, { color: theme.colors.text }]}>
                  {quiz.openAnswered}/{quiz.openTotal}
                </Text>
              </View>
            </View>

            {/* MCQ Review */}
            {quiz.questions?.mcq && quiz.questions.mcq.length > 0 && (
              <View style={styles.questionsSection}>
                <Text style={[styles.questionsSectionTitle, { color: theme.colors.text }]}>
                  Multiple Choice Questions
                </Text>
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
                            <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
                            <Text style={[styles.badgeText, { color: theme.colors.success }]}>
                              Correct
                            </Text>
                          </View>
                        ) : (
                          <View style={styles.incorrectBadge}>
                            <Ionicons name="close-circle" size={20} color={theme.colors.error} />
                            <Text style={[styles.badgeText, { color: theme.colors.error }]}>
                              Incorrect
                            </Text>
                          </View>
                        )}
                      </View>
                      
                      <Text style={[styles.questionText, { color: theme.colors.text }]}>
                        {question.question}
                      </Text>
                      
                      {/* Options */}
                      {question.options && Object.entries(question.options).map(([key, value]) => {
                        const isUserAnswer = userAnswer === key;
                        const isCorrectOption = correctAnswer === key;
                        
                        let optionStyle = styles.option;
                        let optionColor = theme.colors.text;
                        
                        if (isCorrectOption) {
                          optionStyle = styles.correctOption;
                          optionColor = theme.colors.success;
                        } else if (isUserAnswer && !isCorrect) {
                          optionStyle = styles.incorrectOption;
                          optionColor = theme.colors.error;
                        }
                        
                        return (
                          <View
                            key={key}
                            style={[
                              styles.optionContainer,
                              optionStyle,
                              { borderColor: theme.colors.border },
                            ]}
                          >
                            <Text style={[styles.optionLabel, { color: optionColor }]}>
                              {key}.
                            </Text>
                            <Text style={[styles.optionText, { color: optionColor }]}>
                              {value}
                            </Text>
                            {isCorrectOption && (
                              <Ionicons name="checkmark" size={20} color={theme.colors.success} />
                            )}
                            {isUserAnswer && !isCorrect && (
                              <Ionicons name="close" size={20} color={theme.colors.error} />
                            )}
                          </View>
                        );
                      })}
                    </View>
                  );
                })}
              </View>
            )}

            {/* Open Questions */}
            {quiz.questions?.open && quiz.questions.open.length > 0 && (
              <View style={styles.questionsSection}>
                <Text style={[styles.questionsSectionTitle, { color: theme.colors.text }]}>
                  Open-Ended Questions
                </Text>
                {quiz.questions.open.map((question, index) => {
                  const userAnswer = quiz.answers?.open?.[question._id];
                  
                  return (
                    <View
                      key={question._id}
                      style={[
                        styles.questionCard,
                        { backgroundColor: theme.colors.backgroundCard, borderColor: theme.colors.border },
                      ]}
                    >
                      <Text style={[styles.questionNumber, { color: theme.colors.textSecondary }]}>
                        Question {index + 1}
                      </Text>
                      <Text style={[styles.questionText, { color: theme.colors.text }]}>
                        {question.question}
                      </Text>
                      <View style={styles.answerContainer}>
                        <Text style={[styles.answerLabel, { color: theme.colors.textSecondary }]}>
                          Your Answer:
                        </Text>
                        <Text style={[styles.answerText, { color: theme.colors.text }]}>
                          {userAnswer || 'No answer provided'}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </Card>
        )}

        {/* Action Button */}
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => router.push('/SHire/jobs')}
        >
          <Ionicons name="search" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Find New Opportunities</Text>
        </TouchableOpacity>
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
  jobHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  jobInfo: {
    marginLeft: 12,
    flex: 1,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 14,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    marginLeft: 8,
    fontSize: 14,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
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
  rejectionText: {
    fontSize: 15,
    lineHeight: 22,
  },
  scoreContainer: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  scoreLabel: {
    fontSize: 14,
  },
  scoreValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  questionsSection: {
    marginTop: 16,
  },
  questionsSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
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
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  option: {},
  correctOption: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
  },
  incorrectOption: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
  },
  optionText: {
    flex: 1,
    fontSize: 14,
  },
  answerContainer: {
    marginTop: 8,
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
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    marginBottom: 24,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
