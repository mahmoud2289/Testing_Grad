import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { apiService, Application } from '../../services/api';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { Card } from '../../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function ApplicationsScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [showRejectionModal, setShowRejectionModal] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const userApplications = await apiService.getUserApplications();
      setApplications(userApplications);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to fetch applications');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchApplications();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return '#10b981';
      case 'rejected':
        return '#ef4444';
      case 'interview':
        return '#3b82f6';
      case 'reviewing':
        return '#f59e0b';
      default:
        return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'checkmark-circle';
      case 'rejected':
        return 'close-circle';
      case 'interview':
        return 'videocam';
      case 'reviewing':
        return 'time';
      default:
        return 'document';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleApplicationPress = (application: Application) => {
    // View job details
    if (application.job) {
      router.push(`/SHire/job-details/${application.jobId}` as any);
    }
  };

  const handleTakeQuiz = (application: Application) => {
    router.push(`/SHire/exam/${application._id}` as any);
  };

  const viewRejectionReason = (application: Application) => {
    setSelectedApplication(application);
    setShowRejectionModal(true);
  };

  const getQuizStatus = (application: Application) => {
    if (application.quizCompleted) {
      const passed = (application.quizScore ?? 0) >= 70;
      return {
        text: `Score: ${application.quizScore}%`,
        color: passed ? '#10b981' : '#ef4444',
        icon: passed ? 'checkmark-circle' : 'close-circle',
      };
    } else if (application.quizAvailable) {
      return {
        text: 'Quiz Available',
        color: '#f59e0b',
        icon: 'alert-circle',
      };
    }
    return null;
  };

  if (loading) {
    return (
      <ScreenContainer>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Loading applications...
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text
            style={[
              styles.title,
              {
                color: theme.colors.text,
                fontSize: theme.typography.h2.fontSize,
              },
            ]}
          >
            My Applications
          </Text>
          <Text
            style={[
              styles.subtitle,
              {
                color: theme.colors.textSecondary,
                fontSize: theme.typography.body.fontSize,
              },
            ]}
          >
            {applications.length} {applications.length === 1 ? 'application' : 'applications'}
          </Text>
        </View>

        {/* Applications List */}
        {applications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="document-text-outline"
              size={64}
              color={theme.colors.textSecondary}
            />
            <Text
              style={[
                styles.emptyText,
                {
                  color: theme.colors.textSecondary,
                  fontSize: theme.typography.bodyLarge.fontSize,
                },
              ]}
            >
              You haven't applied to any jobs yet
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/SHire/jobs' as any)}
              style={[
                styles.emptyButton,
                {
                  backgroundColor: theme.colors.primary,
                  borderRadius: theme.borderRadius.md,
                },
              ]}
            >
              <Text style={styles.emptyButtonText}>Browse Jobs</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.applicationsList}>
            {applications.map((application) => (
              <TouchableOpacity
                key={application._id}
                onPress={() => handleApplicationPress(application)}
                activeOpacity={0.7}
              >
                <Card variant="elevated" style={{ marginBottom: 12 }}>
                  <View style={styles.applicationCard}>
                    {/* Status Badge */}
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: getStatusColor(application.status) + '20',
                          borderRadius: theme.borderRadius.md,
                        },
                      ]}
                    >
                      <Ionicons
                        name={getStatusIcon(application.status) as any}
                        size={16}
                        color={getStatusColor(application.status)}
                      />
                      <Text
                        style={[
                          styles.statusText,
                          {
                            color: getStatusColor(application.status),
                            fontSize: theme.typography.caption.fontSize,
                          },
                        ]}
                      >
                        {application.status.charAt(0).toUpperCase() +
                          application.status.slice(1)}
                      </Text>
                    </View>

                    {/* Job Info */}
                    <View style={styles.jobInfo}>
                      <Text
                        style={[
                          styles.jobTitle,
                          {
                            color: theme.colors.text,
                            fontSize: theme.typography.bodyLarge.fontSize,
                          },
                        ]}
                        numberOfLines={2}
                      >
                        {application.job?.jobTitle || 'Job Title'}
                      </Text>
                      <Text
                        style={[
                          styles.companyName,
                          {
                            color: theme.colors.textSecondary,
                            fontSize: theme.typography.body.fontSize,
                          },
                        ]}
                      >
                        {application.job?.companyName || 'Company'}
                      </Text>
                    </View>

                    {/* Details */}
                    <View style={styles.details}>
                      <View style={styles.detailItem}>
                        <Ionicons
                          name="calendar-outline"
                          size={16}
                          color={theme.colors.textSecondary}
                        />
                        <Text
                          style={[
                            styles.detailText,
                            { color: theme.colors.textSecondary },
                          ]}
                        >
                          Applied {formatDate(application.appliedAt)}
                        </Text>
                      </View>

                      {application.job?.location && (
                        <View style={styles.detailItem}>
                          <Ionicons
                            name="location-outline"
                            size={16}
                            color={theme.colors.textSecondary}
                          />
                          <Text
                            style={[
                              styles.detailText,
                              { color: theme.colors.textSecondary },
                            ]}
                          >
                            {application.job.location}
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* Quiz/Action Section */}
                    {(() => {
                      const quizStatus = getQuizStatus(application);
                      if (quizStatus) {
                        return (
                          <View
                            style={[
                              styles.quizBadge,
                              {
                                backgroundColor: quizStatus.color + '20',
                                borderRadius: theme.borderRadius.sm,
                              },
                            ]}
                          >
                            <Ionicons
                              name={quizStatus.icon as any}
                              size={14}
                              color={quizStatus.color}
                            />
                            <Text
                              style={[
                                styles.quizText,
                                {
                                  color: quizStatus.color,
                                  fontSize: theme.typography.caption.fontSize,
                                },
                              ]}
                            >
                              {quizStatus.text}
                            </Text>
                          </View>
                        );
                      }
                      return null;
                    })()}

                    {/* Take Quiz Button */}
                    {!application.quizCompleted && application.quizAvailable && (
                      <TouchableOpacity
                        style={[
                          styles.takeQuizButton,
                          {
                            backgroundColor: theme.colors.primary,
                            borderRadius: theme.borderRadius.md,
                          },
                        ]}
                        onPress={(e) => {
                          e.stopPropagation();
                          handleTakeQuiz(application);
                        }}
                      >
                        <Ionicons name="school-outline" size={18} color="#fff" />
                        <Text style={styles.takeQuizText}>Take Quiz</Text>
                      </TouchableOpacity>
                    )}

                    {/* Action Indicator */}
                    <View style={styles.actionIndicator}>
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={theme.colors.textSecondary}
                      />
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Rejection Reason Modal */}
      <Modal
        visible={showRejectionModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRejectionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                Rejection Reason
              </Text>
              <TouchableOpacity onPress={() => setShowRejectionModal(false)}>
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={[styles.reasonCard, { backgroundColor: theme.colors.backgroundCard }]}>
                <Ionicons name="information-circle" size={24} color="#ef4444" />
                <Text style={[styles.reasonText, { color: theme.colors.text }]}>
                  {selectedApplication?.rejectionReason ||
                    'No specific reason provided.'}
                </Text>
              </View>

              {selectedApplication?.job && (
                <View style={styles.jobInfoSmall}>
                  <Text style={[styles.jobTitleSmall, { color: theme.colors.text }]}>
                    {selectedApplication.job.jobTitle}
                  </Text>
                  <Text style={[styles.companyNameSmall, { color: theme.colors.textSecondary }]}>
                    {selectedApplication.job.companyName}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: theme.colors.primary }]}
                onPress={() => setShowRejectionModal(false)}
              >
                <Text style={[styles.modalButtonText, { color: '#fff' }]}>
                  OK
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {},
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  emptyButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  emptyButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  applicationsList: {
    paddingBottom: 20,
  },
  applicationCard: {
    position: 'relative',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
    marginBottom: 12,
  },
  statusText: {
    fontWeight: '600',
  },
  jobInfo: {
    marginBottom: 12,
  },
  jobTitle: {
    fontWeight: '700',
    marginBottom: 4,
  },
  companyName: {
    fontWeight: '500',
  },
  details: {
    gap: 8,
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 14,
  },
  quizBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
    marginTop: 4,
  },
  quizText: {
    fontWeight: '600',
  },
  takeQuizButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
    marginTop: 8,
  },
  takeQuizText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  rejectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
    marginTop: 8,
  },
  rejectionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionIndicator: {
    position: 'absolute',
    right: 0,
    top: '50%',
    transform: [{ translateY: -10 }],
  },
  viewResultsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
    marginTop: 8,
  },
  viewResultsText: {
    fontSize: 13,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 16,
    overflow: 'hidden',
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
    fontSize: 18,
    fontWeight: '700',
  },
  modalBody: {
    padding: 20,
  },
  reasonCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginBottom: 16,
  },
  reasonText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  jobInfoSmall: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  jobTitleSmall: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  companyNameSmall: {
    fontSize: 14,
  },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  modalButton: {
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
