import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { Card } from '../../components/ui/Card';
import { useTheme } from '../../contexts/ThemeContext';
import { useQuiz } from '../../contexts/QuizContext';
import { quizService } from '../../services/api/quiz.service';
import { QuizQuestion } from '../../services/api/types';

export default function QuizDetailScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { addCompletedQuiz } = useQuiz();
  const params = useLocalSearchParams();
  const applicationId = params.id as string; // This is now applicationId
  const quizTitle = params.title ? decodeURIComponent(params.title as string) : 'Assessment';
  
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Map<string, string>>(new Map());
  const [showResults, setShowResults] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completedInfo, setCompletedInfo] = useState<{ score: number, passed: boolean } | null>(null);

  useEffect(() => {
    loadQuiz();
  }, [applicationId]);

  const loadQuiz = async () => {
    try {
      setLoading(true);
      if (!applicationId) {
          // If accessing directly or via dev without params
          console.log('No application ID provided');
      }

      const data = await quizService.getQuizQuestions(applicationId);
      
      if (data && data.questions) {
        // Flatten questions, start with MCQ
        setQuestions(data.questions.mcq || []);
      } else if (data && !data.isReady) {
        Alert.alert('Notice', 'Quiz is not ready yet. Please check back later.');
        router.back();
      } else {
        Alert.alert('Notice', 'No questions found.');
        router.back();
      }
    } catch (error: any) {
      console.error('Error loading quiz:', error);
      Alert.alert('Error', 'Failed to load quiz. Please try again later.');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (selectedAnswer !== null) {
      const newAnswers = new Map(answers);
      newAnswers.set(questions[currentQuestion]._id, selectedAnswer);
      setAnswers(newAnswers);
    }

    if (currentQuestion < questions.length - 1) {
      const nextQ = currentQuestion + 1;
      setCurrentQuestion(nextQ);
      // Restore previous answer if exists
      const nextQId = questions[nextQ]._id;
      setSelectedAnswer(answers.get(nextQId) || null);
    }
  };

  const handlePrevious = () => {
     if (selectedAnswer !== null) {
      const newAnswers = new Map(answers);
      newAnswers.set(questions[currentQuestion]._id, selectedAnswer);
      setAnswers(newAnswers);
    }

    if (currentQuestion > 0) {
      const prevQ = currentQuestion - 1;
      setCurrentQuestion(prevQ);
      const prevQId = questions[prevQ]._id;
      setSelectedAnswer(answers.get(prevQId) || null);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      
      const finalAnswers = new Map(answers);
      if (selectedAnswer) {
        finalAnswers.set(questions[currentQuestion]._id, selectedAnswer);
      }

      const mcqAnswers = Array.from(finalAnswers.entries()).map(([qId, ans]) => ({
        questionId: qId,
        answer: ans
      }));

      await quizService.evaluateQuiz(applicationId, {
        mcq: mcqAnswers,
        open: [] // TODO: Handle open ended questions
      });

      // We don't get the score immediately from evaluateQuiz usually in this architecture, 
      // but let's assume successful submission.
      
      const resultPercentage = 100; // Placeholder until we fetch result

      addCompletedQuiz({
        id: parseInt(applicationId) || Date.now(),
        title: quizTitle,
        score: resultPercentage,
        questions: questions.length,
        duration: 'N/A',
        completedAt: new Date().toISOString(),
      });
      
      setCompletedInfo({ score: resultPercentage, passed: true });
      setShowResults(true);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to submit quiz: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <ScreenContainer>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Loading assessment...
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  if (showResults) {
    return (
      <ScreenContainer>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={[styles.header, { marginBottom: theme.spacing.xl }]}>
            <Text
              style={{
                fontSize: theme.typography.h2.fontSize,
                fontWeight: theme.typography.h2.fontWeight,
                color: theme.colors.text,
                textAlign: 'center',
              }}
            >
              Assessment Submitted
            </Text>
          </View>

          <Card variant="elevated" style={{ marginBottom: theme.spacing.lg }}>
            <View style={styles.scoreContainer}>
              <View style={{ marginBottom: 20 }}>
                 <Text style={{ fontSize: 60 }}>✅</Text>
              </View>
              <Text
                style={{
                  fontSize: theme.typography.h3.fontSize,
                  fontWeight: '600',
                  color: theme.colors.text,
                  textAlign: 'center',
                  marginTop: theme.spacing.sm,
                }}
              >
                Thank You
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.body.fontSize,
                  color: theme.colors.textSecondary,
                  textAlign: 'center',
                  marginTop: theme.spacing.xs,
                }}
              >
                Your responses have been recorded.
              </Text>
            </View>
          </Card>

          <TouchableOpacity
            onPress={() => router.push('/SHire/quizzes')}
            style={[
              styles.backButton,
              {
                backgroundColor: theme.colors.primary,
                borderRadius: theme.borderRadius.md,
                padding: theme.spacing.md,
              },
            ]}
          >
            <Text
              style={{
                textAlign: 'center',
                fontWeight: '600',
                color: '#fff',
                fontSize: theme.typography.bodyLarge.fontSize,
              }}
            >
              Back to Dashboard
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </ScreenContainer>
    );
  }

  if (questions.length === 0) {
    return (
      <ScreenContainer>
        <View style={styles.centerContent}>
           <Text style={{color: theme.colors.text}}>No questions available.</Text>
        </View>
      </ScreenContainer>
    );
  }

  const currentQ = questions[currentQuestion];
  // Map options object to array
  const optionsList = currentQ.options 
    ? Object.entries(currentQ.options).map(([key, val]) => ({ key, val })) 
    : [];

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { marginBottom: theme.spacing.lg }]}>
          <Text
            style={{
              fontSize: theme.typography.h2.fontSize,
              fontWeight: theme.typography.h2.fontWeight,
              color: theme.colors.text,
            }}
          >
            {quizTitle}
          </Text>
          <Text
            style={{
              fontSize: theme.typography.body.fontSize,
              color: theme.colors.textSecondary,
              marginTop: theme.spacing.xs,
            }}
          >
            Question {currentQuestion + 1} of {questions.length}
          </Text>
        </View>

        <View
          style={{
            height: 8,
            backgroundColor: theme.colors.border,
            borderRadius: theme.borderRadius.full,
            marginBottom: theme.spacing.xl,
          }}
        >
          <View
            style={{
              width: `${((currentQuestion + 1) / questions.length) * 100}%`,
              height: '100%',
              backgroundColor: theme.colors.primary,
              borderRadius: theme.borderRadius.full,
            }}
          />
        </View>

        <Card variant="elevated" style={{ marginBottom: theme.spacing.lg }}>
          <Text
            style={{
              fontSize: theme.typography.h3.fontSize,
              fontWeight: '600',
              color: theme.colors.text,
              marginBottom: theme.spacing.lg,
            }}
          >
            {currentQ.question}
          </Text>

          {optionsList.map((opt) => (
            <TouchableOpacity
              key={opt.key}
              onPress={() => setSelectedAnswer(opt.key)}
              style={[
                styles.optionButton,
                {
                  backgroundColor:
                    selectedAnswer === opt.key
                      ? theme.colors.primary
                      : theme.colors.backgroundCard,
                  borderColor: theme.colors.border,
                  borderWidth: 1,
                  borderRadius: theme.borderRadius.md,
                  marginBottom: theme.spacing.sm,
                  padding: theme.spacing.md,
                },
              ]}
            >
             <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ 
                    width: 24, height: 24, borderRadius: 12, 
                    backgroundColor: selectedAnswer === opt.key ? '#fff' : 'rgba(0,0,0,0.1)',
                    alignItems: 'center', justifyContent: 'center', marginRight: 10
                }}>
                    <Text style={{ fontWeight: 'bold', color: selectedAnswer === opt.key ? theme.colors.primary : theme.colors.text }}>{opt.key}</Text>
                </View>
                <Text
                    style={{
                    fontSize: theme.typography.body.fontSize,
                    color:
                        selectedAnswer === opt.key ? '#fff' : theme.colors.text,
                    fontWeight: selectedAnswer === opt.key ? '600' : '400',
                    flex: 1
                    }}
                >
                    {opt.val}
                </Text>
             </View>
            </TouchableOpacity>
          ))}
        </Card>

        <View style={styles.navigationButtons}>
          <TouchableOpacity
            onPress={handlePrevious}
            disabled={currentQuestion === 0}
            style={[
              styles.navButton,
              {
                backgroundColor:
                  currentQuestion === 0
                    ? theme.colors.border
                    : theme.colors.backgroundCard,
                borderRadius: theme.borderRadius.md,
                padding: theme.spacing.md,
                flex: 1,
                marginRight: theme.spacing.sm,
              },
            ]}
          >
            <Text
              style={{
                textAlign: 'center',
                fontWeight: '600',
                color:
                  currentQuestion === 0
                    ? theme.colors.textSecondary
                    : theme.colors.text,
              }}
            >
              Previous
            </Text>
          </TouchableOpacity>

          {currentQuestion === questions.length - 1 ? (
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={submitting}
              style={[
                styles.navButton,
                {
                  backgroundColor: '#10B981',
                  borderRadius: theme.borderRadius.md,
                  padding: theme.spacing.md,
                  flex: 1,
                  marginLeft: theme.spacing.sm,
                  opacity: submitting ? 0.7 : 1
                },
              ]}
            >
               {submitting ? (
                   <ActivityIndicator color="#fff" />
               ) : (
                  <Text
                    style={{
                      textAlign: 'center',
                      fontWeight: '600',
                      color: '#fff',
                    }}
                  >
                    Submit
                  </Text>
               )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={handleNext}
              style={[
                styles.navButton,
                {
                  backgroundColor: theme.colors.primary,
                  borderRadius: theme.borderRadius.md,
                  padding: theme.spacing.md,
                  flex: 1,
                  marginLeft: theme.spacing.sm,
                },
              ]}
            >
              <Text
                style={{
                  textAlign: 'center',
                  fontWeight: '600',
                  color: '#fff',
                }}
              >
                Next
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {},
  optionButton: {},
  navigationButtons: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  navButton: {},
  scoreContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  backButton: {},
});
