import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { Card } from '../../components/ui/Card';
import { useTheme } from '../../contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useQuiz } from '../../contexts/QuizContext';
import { applicationService } from '../../services/api/application.service';
import { Application } from '../../services/api/types';

export default function QuizzesScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { completedQuizzes } = useQuiz();
  
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadApplications();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
        loadApplications();
    }, [])
  );

  const loadApplications = async () => {
    try {
      const apps = await applicationService.getUserApplications();
      setApplications(apps);
    } catch (error) {
      console.error('Failed to load applications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadApplications();
  };

  // Filter for applications that are in 'interview' status or marked specifically for quiz
  // Adjust logic based on your backend business rules. 
  // Assuming 'interview' or 'received' status might imply potential for assessment, 
  // or checks for `quizAvailable` flag if it exists on your backend model.
  const quizPendingApps = applications.filter(app => {
      // Check if already completed locally or via status
      const isCompletedLocally = completedQuizzes.some(q => q.id === parseInt(app._id));
      
      // If backend says quizCompleted, respect that
      if (app.quizCompleted) return false;
      if (isCompletedLocally) return false;

      // Show if status is interview or explicitly has quizAvailable
      return app.status === 'interview' || app.quizAvailable;
  });

  return (
    <ScreenContainer>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={[styles.header, { marginBottom: theme.spacing.lg }]}>
          <Text
            style={[
              styles.title,
              {
                fontSize: theme.typography.h2.fontSize,
                fontWeight: theme.typography.h2.fontWeight,
                color: theme.colors.text,
              },
            ]}
          >
            Assessments
          </Text>
          <Text
            style={[
              styles.subtitle,
              {
                fontSize: theme.typography.body.fontSize,
                color: theme.colors.textSecondary,
                marginTop: theme.spacing.xs,
              },
            ]}
          >
            Complete your technical evaluations
          </Text>
        </View>

        {loading ? (
            <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 20 }} />
        ) : (
            <>
                 {/* Available Quizzes Section */}
                <Text
                style={{
                    fontSize: theme.typography.h3.fontSize,
                    fontWeight: '600',
                    color: theme.colors.text,
                    marginBottom: theme.spacing.md,
                    marginTop: theme.spacing.md,
                }}
                >
                Pending
                </Text>

                {quizPendingApps.length === 0 ? (
                     <Card variant="elevated" style={{ padding: 20, alignItems: 'center' }}>
                         <Text style={{ color: theme.colors.textSecondary }}>No pending assessments found.</Text>
                     </Card>
                ) : (
                    quizPendingApps.map((app) => (
                    <Card
                        key={app._id}
                        variant="elevated"
                        style={{ marginBottom: theme.spacing.md }}
                    >
                        <TouchableOpacity 
                        style={styles.quizCard}
                        onPress={() => router.push(`/SHire/quiz-detail?id=${app._id}&title=${encodeURIComponent(app.job?.jobTitle || 'Assessment')}` as any)}
                        >
                        <View style={{ flex: 1 }}>
                            <Text
                            style={{
                                fontSize: theme.typography.h3.fontSize,
                                fontWeight: '600',
                                color: theme.colors.text,
                                marginBottom: theme.spacing.xs,
                            }}
                            >
                            {app.job?.jobTitle || 'Technical Assessment'}
                            </Text>
                            <Text
                            style={{
                                fontSize: theme.typography.body.fontSize,
                                color: theme.colors.textSecondary,
                                marginBottom: theme.spacing.sm,
                            }}
                            >
                            {app.job?.companyName || 'Assessment'}
                            </Text>
                            <View style={styles.quizInfo}>
                            <View
                                style={[
                                styles.badge,
                                {
                                    backgroundColor: theme.colors.primary + '20',
                                    paddingHorizontal: theme.spacing.sm,
                                    paddingVertical: theme.spacing.xs,
                                    borderRadius: theme.borderRadius.full,
                                },
                                ]}
                            >
                                <Text
                                style={{
                                    fontSize: theme.typography.caption.fontSize,
                                    color: theme.colors.primary,
                                    fontWeight: '600',
                                }}
                                >
                                Start Now
                                </Text>
                            </View>
                            </View>
                        </View>
                        <View
                            style={{
                            width: 60,
                            height: 60,
                            backgroundColor: theme.colors.primary,
                            borderRadius: theme.borderRadius.lg,
                            justifyContent: 'center',
                            alignItems: 'center',
                            }}
                        >
                            <Ionicons name="play" size={28} color="#fff" />
                        </View>
                        </TouchableOpacity>
                    </Card>
                    ))
                )}

                {/* Finished Quizzes Section */}
                {completedQuizzes.length > 0 && (
                <>
                    <Text
                    style={{
                        fontSize: theme.typography.h3.fontSize,
                        fontWeight: '600',
                        color: theme.colors.text,
                        marginBottom: theme.spacing.md,
                        marginTop: theme.spacing.xl,
                    }}
                    >
                    Completed Logic
                    </Text>
                    {completedQuizzes.map((quiz, index) => (
                    <Card
                        key={`${quiz.id}-${index}`}
                        variant="elevated"
                        style={{ marginBottom: theme.spacing.md }}
                    >
                        <View style={styles.quizCard}>
                        <View style={{ flex: 1 }}>
                            <Text
                            style={{
                                fontSize: theme.typography.h3.fontSize,
                                fontWeight: '600',
                                color: theme.colors.text,
                                marginBottom: theme.spacing.xs,
                            }}
                            >
                            {quiz.title}
                            </Text>
                            <View style={styles.quizInfo}>
                            <View
                                style={[
                                styles.badge,
                                {
                                    backgroundColor: quiz.score >= 70 ? '#10B981' + '20' : quiz.score >= 50 ? '#F59E0B' + '20' : '#EF4444' + '20',
                                    paddingHorizontal: theme.spacing.sm,
                                    paddingVertical: theme.spacing.xs,
                                    borderRadius: theme.borderRadius.full,
                                },
                                ]}
                            >
                                <Text
                                style={{
                                    fontSize: theme.typography.caption.fontSize,
                                    color: quiz.score >= 70 ? '#10B981' : quiz.score >= 50 ? '#F59E0B' : '#EF4444',
                                    fontWeight: '600',
                                }}
                                >
                                Score: {quiz.score}%
                                </Text>
                            </View>
                            </View>
                        </View>
                        <View
                            style={{
                            width: 60,
                            height: 60,
                            backgroundColor: theme.colors.backgroundCard,
                            borderRadius: theme.borderRadius.lg,
                            justifyContent: 'center',
                            alignItems: 'center',
                            }}
                        >
                            <Ionicons name="checkmark-circle" size={36} color="#10B981" />
                        </View>
                        </View>
                    </Card>
                    ))}
                </>
                )}
            </>
        )}

      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {},
  title: {},
  subtitle: {},
  quizCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  quizInfo: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  badge: {
    alignSelf: 'flex-start',
  },
});
