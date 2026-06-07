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
  TextInput,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { apiService, Application } from '../../services/api';
import { ScreenContainer } from '../../components/ui/ScreenContainer';
import { Card } from '../../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function ApplicantsScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { jobId } = useLocalSearchParams();
  const [applicants, setApplicants] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<string>('all');
  const [selectedApplicant, setSelectedApplicant] = useState<Application | null>(null);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState<'accept' | 'reject' | 'interview' | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchApplicants();
  }, [jobId]);

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      const data = jobId
        ? await apiService.getJobApplications(jobId as string)
        : await apiService.getApplicantsByEmployer();
      setApplicants(data);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to fetch applicants');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchApplicants();
  };

  const openActionModal = (applicant: Application, action: 'accept' | 'reject' | 'interview') => {
    setSelectedApplicant(applicant);
    setActionType(action);
    setRejectionReason('');
    setShowActionModal(true);
  };

  const handleAction = async () => {
    if (!selectedApplicant || !actionType) return;

    if (actionType === 'reject' && !rejectionReason.trim()) {
      Alert.alert('Rejection Reason Required', 'Please provide a reason for rejection');
      return;
    }

    try {
      setActionLoading(true);
      // Note: This will fail until backend implements the endpoint
      await apiService.updateApplicationStatus(
        selectedApplicant._id,
        actionType === 'accept' ? 'accepted' : actionType === 'reject' ? 'rejected' : 'interview',
        actionType === 'reject' ? rejectionReason : undefined
      );

      Alert.alert(
        'Success',
        `Applicant ${actionType === 'accept' ? 'accepted' : actionType === 'reject' ? 'rejected' : 'moved to interview'} successfully`
      );
      setShowActionModal(false);
      fetchApplicants();
    } catch (error: any) {
      // Show info message that backend doesn't support this yet
      Alert.alert(
        'Feature Not Available',
        'The applicant status update feature is not yet implemented on the backend. This will be available in a future update.'
      );
    } finally {
      setActionLoading(false);
    }
  };

  const viewQuizResult = (applicant: Application) => {
    if (applicant.quizCompleted && applicant.quizScore !== undefined) {
      Alert.alert(
        'Quiz Result',
        `Score: ${applicant.quizScore}%\n${applicant.quizScore >= 70 ? '✅ Passed' : '❌ Failed'}`,
        [{ text: 'OK' }]
      );
    } else {
      Alert.alert('Quiz Not Completed', 'This applicant has not completed the quiz yet');
    }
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

  const filteredApplicants =
    filter === 'all'
      ? applicants
      : applicants.filter((app) => app.status === filter);

  const statusFilters = [
    { label: 'All', value: 'all', count: applicants.length },
    {
      label: 'Pending',
      value: 'pending',
      count: applicants.filter((a) => a.status === 'pending').length,
    },
    {
      label: 'Reviewing',
      value: 'reviewing',
      count: applicants.filter((a) => a.status === 'reviewing').length,
    },
    {
      label: 'Interview',
      value: 'interview',
      count: applicants.filter((a) => a.status === 'interview').length,
    },
    {
      label: 'Accepted',
      value: 'accepted',
      count: applicants.filter((a) => a.status === 'accepted').length,
    },
    {
      label: 'Rejected',
      value: 'rejected',
      count: applicants.filter((a) => a.status === 'rejected').length,
    },
  ];

  if (loading) {
    return (
      <ScreenContainer>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Loading applicants...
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
            {jobId ? 'Job Applicants' : 'All Applicants'}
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
            {filteredApplicants.length}{' '}
            {filteredApplicants.length === 1 ? 'applicant' : 'applicants'}
          </Text>
        </View>

        {/* Status Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {statusFilters.map((statusFilter) => (
            <TouchableOpacity
              key={statusFilter.value}
              onPress={() => setFilter(statusFilter.value)}
              style={[
                styles.filterChip,
                {
                  backgroundColor:
                    filter === statusFilter.value
                      ? theme.colors.primary
                      : theme.colors.card,
                  borderRadius: theme.borderRadius.full,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color:
                      filter === statusFilter.value ? '#fff' : theme.colors.text,
                    fontSize: theme.typography.body.fontSize,
                  },
                ]}
              >
                {statusFilter.label} ({statusFilter.count})
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Applicants List */}
        {filteredApplicants.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="people-outline"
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
              {filter === 'all'
                ? 'No applicants yet'
                : `No ${filter} applicants`}
            </Text>
          </View>
        ) : (
          <View style={styles.applicantsList}>
            {filteredApplicants.map((applicant) => (
              <Card key={applicant._id} variant="elevated" style={{ marginBottom: 12 }}>
                <View style={styles.applicantCard}>
                  {/* Status Badge */}
                  <View style={styles.cardHeader}>
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: getStatusColor(applicant.status) + '20',
                          borderRadius: theme.borderRadius.md,
                        },
                      ]}
                    >
                      <Ionicons
                        name={getStatusIcon(applicant.status) as any}
                        size={16}
                        color={getStatusColor(applicant.status)}
                      />
                      <Text
                        style={[
                          styles.statusText,
                          {
                            color: getStatusColor(applicant.status),
                            fontSize: theme.typography.caption.fontSize,
                          },
                        ]}
                      >
                        {applicant.status.charAt(0).toUpperCase() +
                          applicant.status.slice(1)}
                      </Text>
                    </View>
                  </View>

                  {/* Applicant Info */}
                  <View style={styles.applicantInfo}>
                    <View style={styles.infoRow}>
                      <Ionicons
                        name="person-circle-outline"
                        size={20}
                        color={theme.colors.primary}
                      />
                      <Text
                        style={[
                          styles.applicantName,
                          {
                            color: theme.colors.text,
                            fontSize: theme.typography.bodyLarge.fontSize,
                          },
                        ]}
                      >
                        Applicant ID: {applicant.userId.substring(0, 8)}...
                      </Text>
                    </View>

                    {applicant.job && (
                      <View style={styles.infoRow}>
                        <Ionicons
                          name="briefcase-outline"
                          size={18}
                          color={theme.colors.textSecondary}
                        />
                        <Text
                          style={[
                            styles.jobTitle,
                            {
                              color: theme.colors.textSecondary,
                              fontSize: theme.typography.body.fontSize,
                            },
                          ]}
                        >
                          {applicant.job.jobTitle}
                        </Text>
                      </View>
                    )}

                    <View style={styles.infoRow}>
                      <Ionicons
                        name="calendar-outline"
                        size={18}
                        color={theme.colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.date,
                          {
                            color: theme.colors.textSecondary,
                            fontSize: theme.typography.body.fontSize,
                          },
                        ]}
                      >
                        Applied {formatDate(applicant.appliedAt)}
                      </Text>
                    </View>

                    {/* Quiz Status */}
                    {applicant.quizCompleted && applicant.quizScore !== undefined && (
                      <TouchableOpacity
                        onPress={() => viewQuizResult(applicant)}
                        style={[
                          styles.quizBadge,
                          {
                            backgroundColor: theme.colors.primary + '15',
                            borderRadius: theme.borderRadius.sm,
                          },
                        ]}
                      >
                        <Ionicons
                          name="school-outline"
                          size={16}
                          color={theme.colors.primary}
                        />
                        <Text
                          style={[
                            styles.quizText,
                            {
                              color: theme.colors.primary,
                              fontSize: theme.typography.body.fontSize,
                            },
                          ]}
                        >
                          Quiz Score: {applicant.quizScore}%
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Action Buttons */}
                  {applicant.status === 'pending' || applicant.status === 'reviewing' ? (
                    <View style={styles.actions}>
                      <TouchableOpacity
                        style={[
                          styles.actionButton,
                          {
                            backgroundColor: '#10b981',
                            borderRadius: theme.borderRadius.md,
                          },
                        ]}
                        onPress={() => openActionModal(applicant, 'accept')}
                      >
                        <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
                        <Text style={[styles.actionText, { color: '#fff' }]}>
                          Accept
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.actionButton,
                          {
                            backgroundColor: '#3b82f6',
                            borderRadius: theme.borderRadius.md,
                          },
                        ]}
                        onPress={() => openActionModal(applicant, 'interview')}
                      >
                        <Ionicons name="videocam-outline" size={18} color="#fff" />
                        <Text style={[styles.actionText, { color: '#fff' }]}>
                          Interview
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.actionButton,
                          {
                            backgroundColor: '#ef4444',
                            borderRadius: theme.borderRadius.md,
                          },
                        ]}
                        onPress={() => openActionModal(applicant, 'reject')}
                      >
                        <Ionicons name="close-circle-outline" size={18} color="#fff" />
                        <Text style={[styles.actionText, { color: '#fff' }]}>
                          Reject
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.actions}>
                      <TouchableOpacity
                        style={[
                          styles.actionButton,
                          {
                            backgroundColor: theme.colors.card,
                            borderRadius: theme.borderRadius.md,
                          },
                        ]}
                        onPress={() => Alert.alert('Coming Soon', 'View resume functionality')}
                      >
                        <Ionicons
                          name="document-text-outline"
                          size={18}
                          color={theme.colors.text}
                        />
                        <Text style={[styles.actionText, { color: theme.colors.text }]}>
                          View Resume
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.actionButton,
                          {
                            backgroundColor: theme.colors.primary,
                            borderRadius: theme.borderRadius.md,
                          },
                        ]}
                        onPress={() => Alert.alert('Coming Soon', 'Contact functionality')}
                      >
                        <Ionicons name="mail-outline" size={18} color="#fff" />
                        <Text style={[styles.actionText, { color: '#fff' }]}>
                          Contact
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Action Modal */}
      <Modal
        visible={showActionModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowActionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                {actionType === 'accept' && 'Accept Applicant'}
                {actionType === 'reject' && 'Reject Applicant'}
                {actionType === 'interview' && 'Move to Interview'}
              </Text>
              <TouchableOpacity onPress={() => setShowActionModal(false)}>
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={[styles.modalText, { color: theme.colors.textSecondary }]}>
                {actionType === 'accept' && 'Are you sure you want to accept this applicant?'}
                {actionType === 'interview' && 'This will move the applicant to the interview stage.'}
                {actionType === 'reject' && 'Please provide a reason for rejection:'}
              </Text>

              {actionType === 'reject' && (
                <TextInput
                  style={[
                    styles.rejectionInput,
                    {
                      backgroundColor: theme.colors.card,
                      color: theme.colors.text,
                      borderColor: theme.colors.border,
                    }
                  ]}
                  placeholder="Enter rejection reason..."
                  placeholderTextColor={theme.colors.textSecondary}
                  value={rejectionReason}
                  onChangeText={setRejectionReason}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              )}
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: theme.colors.card }]}
                onPress={() => setShowActionModal(false)}
              >
                <Text style={[styles.modalButtonText, { color: theme.colors.text }]}>
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalButton,
                  {
                    backgroundColor:
                      actionType === 'accept' ? '#10b981' :
                      actionType === 'reject' ? '#ef4444' : '#3b82f6'
                  }
                ]}
                onPress={handleAction}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={[styles.modalButtonText, { color: '#fff' }]}>
                    Confirm
                  </Text>
                )}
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
  filterContainer: {
    gap: 8,
    marginBottom: 20,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterChipText: {
    fontWeight: '600',
  },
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
  },
  applicantsList: {
    paddingBottom: 20,
  },
  applicantCard: {},
  cardHeader: {
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
  },
  statusText: {
    fontWeight: '600',
  },
  applicantInfo: {
    gap: 10,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  applicantName: {
    fontWeight: '700',
  },
  jobTitle: {},
  date: {},
  quizBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
    marginTop: 4,
  },
  quizText: {
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 6,
  },
  actionText: {
    fontSize: 14,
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
  modalText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  rejectionInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
