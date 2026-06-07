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
import { useAuth } from '../../../contexts/AuthContext';
import { apiService, Job } from '../../../services/api';
import { ScreenContainer } from '../../../components/ui/ScreenContainer';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function JobDetailsScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  const isCandidate = user?.role === 'candidate';

  useEffect(() => {
    if (id) {
      fetchJobDetails();
    }
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const jobData = await apiService.getJobById(id as string);
      setJob(jobData);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to fetch job details');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!job) return;

    Alert.alert(
      'Apply for Job',
      `Are you sure you want to apply for ${job.jobTitle} at ${job.companyName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Apply',
          onPress: async () => {
            try {
              setApplying(true);
              await apiService.createApplication(job._id);
              Alert.alert(
                'Success!',
                'Your application has been submitted successfully.',
                [
                  {
                    text: 'View Applications',
                    onPress: () => router.push('/SHire/applications' as any),
                  },
                  { text: 'OK', onPress: () => router.back() },
                ]
              );
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to submit application');
            } finally {
              setApplying(false);
            }
          },
        },
      ]
    );
  };

  const handleViewApplicants = () => {
    router.push(`/SHire/applicants?jobId=${job?._id}` as any);
  };

  if (loading) {
    return (
      <ScreenContainer>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  if (!job) {
    return (
      <ScreenContainer>
        <View style={styles.centerContainer}>
          <Text style={{ color: theme.colors.text }}>Job not found</Text>
        </View>
      </ScreenContainer>
    );
  }

  const benefits = job.benefits
    ? Object.entries(job.benefits)
        .filter(([_, value]) => value === true)
        .map(([key]) => {
          const benefitLabels: Record<string, string> = {
            healthInsurance: 'Health Insurance',
            paidTimeOff: 'Paid Time Off',
            remoteWork: 'Remote Work',
            stockOptions: 'Stock Options',
            retirement401k: '401(k) Retirement Plan',
            gymMembership: 'Gym Membership',
          };
          return benefitLabels[key] || key;
        })
    : [];

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with Back Button */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[
              styles.backButton,
              {
                backgroundColor: theme.colors.card,
                borderRadius: theme.borderRadius.md,
              },
            ]}
          >
            <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
        </View>

        {/* Job Header */}
        <View style={styles.jobHeader}>
          <Text
            style={[
              styles.jobTitle,
              {
                color: theme.colors.text,
                fontSize: theme.typography.h2.fontSize,
              },
            ]}
          >
            {job.jobTitle}
          </Text>
          <Text
            style={[
              styles.companyName,
              {
                color: theme.colors.primary,
                fontSize: theme.typography.h3.fontSize,
              },
            ]}
          >
            {job.companyName}
          </Text>

          <View style={styles.metadata}>
            <View style={styles.metadataItem}>
              <Ionicons name="location" size={18} color={theme.colors.textSecondary} />
              <Text style={[styles.metadataText, { color: theme.colors.textSecondary }]}>
                {job.location}
              </Text>
            </View>

            <View style={styles.metadataItem}>
              <Ionicons name="briefcase" size={18} color={theme.colors.textSecondary} />
              <Text style={[styles.metadataText, { color: theme.colors.textSecondary }]}>
                {job.employmentType === 'fullTime'
                  ? 'Full-time'
                  : job.employmentType === 'partTime'
                  ? 'Part-time'
                  : job.employmentType === 'contract'
                  ? 'Contract'
                  : 'Internship'}
              </Text>
            </View>

            {job.salaryRange && (
              <View style={styles.metadataItem}>
                <Ionicons name="cash" size={18} color={theme.colors.textSecondary} />
                <Text style={[styles.metadataText, { color: theme.colors.textSecondary }]}>
                  {job.salaryRange}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Skills */}
        {job.skills && job.skills.length > 0 && (
          <View style={styles.section}>
            <Text
              style={[
                styles.sectionTitle,
                {
                  color: theme.colors.text,
                  fontSize: theme.typography.h3.fontSize,
                },
              ]}
            >
              Required Skills
            </Text>
            <View style={styles.skills}>
              {job.skills.map((skill: string, index: number) => (
                <View
                  key={index}
                  style={[
                    styles.skillBadge,
                    {
                      backgroundColor: theme.colors.primary + '20',
                      borderRadius: theme.borderRadius.md,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.skillText,
                      {
                        color: theme.colors.primary,
                        fontSize: theme.typography.body.fontSize,
                      },
                    ]}
                  >
                    {skill}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Job Description */}
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              {
                color: theme.colors.text,
                fontSize: theme.typography.h3.fontSize,
              },
            ]}
          >
            Job Description
          </Text>
          <Text
            style={[
              styles.description,
              {
                color: theme.colors.textSecondary,
                fontSize: theme.typography.body.fontSize,
              },
            ]}
          >
            {job.jobDescription}
          </Text>
        </View>

        {/* Requirements */}
        <View style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              {
                color: theme.colors.text,
                fontSize: theme.typography.h3.fontSize,
              },
            ]}
          >
            Requirements
          </Text>
          <Text
            style={[
              styles.description,
              {
                color: theme.colors.textSecondary,
                fontSize: theme.typography.body.fontSize,
              },
            ]}
          >
            {job.jobRequirements}
          </Text>
        </View>

        {/* Benefits */}
        {benefits.length > 0 && (
          <View style={styles.section}>
            <Text
              style={[
                styles.sectionTitle,
                {
                  color: theme.colors.text,
                  fontSize: theme.typography.h3.fontSize,
                },
              ]}
            >
              Benefits
            </Text>
            {benefits.map((benefit, index) => (
              <View key={index} style={styles.benefitItem}>
                <Ionicons name="checkmark-circle" size={20} color={theme.colors.primary} />
                <Text
                  style={[
                    styles.benefitText,
                    {
                      color: theme.colors.textSecondary,
                      fontSize: theme.typography.body.fontSize,
                    },
                  ]}
                >
                  {benefit}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Bottom Action Button */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: theme.colors.background,
            borderTopColor: theme.colors.card,
          },
        ]}
      >
        {isCandidate ? (
          <TouchableOpacity
            onPress={handleApply}
            disabled={applying}
            style={[
              styles.applyButton,
              {
                backgroundColor: theme.colors.primary,
                borderRadius: theme.borderRadius.md,
              },
            ]}
          >
            {applying ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="send" size={20} color="#fff" />
                <Text style={styles.applyButtonText}>Apply Now</Text>
              </>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleViewApplicants}
            style={[
              styles.applyButton,
              {
                backgroundColor: theme.colors.primary,
                borderRadius: theme.borderRadius.md,
              },
            ]}
          >
            <Ionicons name="people" size={20} color="#fff" />
            <Text style={styles.applyButtonText}>View Applicants</Text>
          </TouchableOpacity>
        )}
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
  header: {
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  jobHeader: {
    marginBottom: 24,
  },
  jobTitle: {
    fontWeight: '700',
    marginBottom: 8,
  },
  companyName: {
    fontWeight: '600',
    marginBottom: 16,
  },
  metadata: {
    gap: 12,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metadataText: {
    fontSize: 15,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontWeight: '700',
    marginBottom: 12,
  },
  skills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  skillText: {
    fontWeight: '600',
  },
  description: {
    lineHeight: 22,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  benefitText: {},
  bottomBar: {
    borderTopWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
