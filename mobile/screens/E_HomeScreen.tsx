import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../components/ui/ScreenContainer';
import { Card } from '../components/ui/Card';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function EmployerHomeScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  const firstName = user?.fullName?.split(' ')[0] || 'User';

  const mockJobPosts = [
    { id: '1', title: 'Senior Developer', applicants: 12, status: 'Active' },
    { id: '2', title: 'Product Designer', applicants: 8, status: 'Active' },
    { id: '3', title: 'Backend Engineer', applicants: 5, status: 'Active' },
  ];

  return (
    <ScreenContainer scrollable>
      <>
        {/* Header */}
        <View style={[styles.header, { marginBottom: theme.spacing.xl, marginTop: theme.spacing.xl }]}>
          <View>
            <Text
              style={{
                fontSize: theme.typography.h2.fontSize,
                fontWeight: theme.typography.h2.fontWeight,
                color: theme.colors.text,
              }}
            >
              Welcome Back
            </Text>
            <Text
              style={{
                fontSize: theme.typography.h3.fontSize,
                fontWeight: '600',
                color: theme.colors.primary,
                marginTop: theme.spacing.xs,
              }}
            >
              {firstName}
            </Text>
          </View>
          
          <TouchableOpacity
            onPress={() => router.push('/SHire/settings')}
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.full,
              padding: theme.spacing.sm,
            }}
          >
            <Text style={{ fontSize: 20 }}>⚙️</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions for Employer */}
        <View style={{ marginBottom: theme.spacing.xl, flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity
            style={{
              backgroundColor: theme.colors.primary,
              borderRadius: theme.borderRadius.lg,
              padding: theme.spacing.lg,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
            }}
            onPress={() => router.push('/SHire/post-job')}
          >
            <Ionicons name="add-circle-outline" size={24} color="#fff" />
            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600', marginLeft: 8 }}>
              Post Job
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              backgroundColor: '#10B981',
              borderRadius: theme.borderRadius.lg,
              padding: theme.spacing.lg,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
            }}
            onPress={() => alert('Hired Candidates - Coming Soon')}
          >
            <Ionicons name="checkmark-done-circle-outline" size={24} color="#fff" />
            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600', marginLeft: 8 }}>
              Hired
            </Text>
          </TouchableOpacity>
        </View>

        {/* Active Job Posts */}
        <View style={{ marginBottom: theme.spacing.lg }}>
          <Text
            style={{
              fontSize: theme.typography.h3.fontSize,
              fontWeight: theme.typography.h3.fontWeight,
              color: theme.colors.text,
              marginBottom: theme.spacing.md,
            }}
          >
            Your Active Jobs
          </Text>

          {mockJobPosts.map((job) => (
            <Card key={job.id} variant="elevated" style={{ marginBottom: theme.spacing.md }}>
              <TouchableOpacity onPress={() => router.push(`/SHire/job-details/${job.id}`)}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: theme.typography.h3.fontSize,
                        fontWeight: '600',
                        color: theme.colors.text,
                        marginBottom: theme.spacing.xs,
                      }}
                    >
                      {job.title}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: theme.spacing.xs }}>
                      <View
                        style={{
                          backgroundColor: theme.colors.primary + '20',
                          paddingHorizontal: theme.spacing.sm,
                          paddingVertical: theme.spacing.xs,
                          borderRadius: theme.borderRadius.full,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: theme.typography.caption.fontSize,
                            color: theme.colors.primary,
                            fontWeight: '600',
                          }}
                        >
                          {job.applicants} Applicants
                        </Text>
                      </View>
                      <View
                        style={{
                          backgroundColor: '#10B981' + '20',
                          paddingHorizontal: theme.spacing.sm,
                          paddingVertical: theme.spacing.xs,
                          borderRadius: theme.borderRadius.full,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: theme.typography.caption.fontSize,
                            color: '#10B981',
                            fontWeight: '600',
                          }}
                        >
                          {job.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color={theme.colors.textTertiary} />
                </View>
              </TouchableOpacity>
            </Card>
          ))}
        </View>

        {/* Quick Stats */}
        <View style={{ marginBottom: theme.spacing.xl }}>
          <Text
            style={{
              fontSize: theme.typography.h3.fontSize,
              fontWeight: theme.typography.h3.fontWeight,
              color: theme.colors.text,
              marginBottom: theme.spacing.md,
            }}
          >
            Quick Stats
          </Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Card variant="elevated" style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 32,
                  fontWeight: '700',
                  color: theme.colors.primary,
                  textAlign: 'center',
                }}
              >
                {mockJobPosts.length}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.body.fontSize,
                  color: theme.colors.textSecondary,
                  textAlign: 'center',
                  marginTop: theme.spacing.xs,
                }}
              >
                Active Jobs
              </Text>
            </Card>
            <Card variant="elevated" style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 32,
                  fontWeight: '700',
                  color: '#10B981',
                  textAlign: 'center',
                }}
              >
                {mockJobPosts.reduce((sum, job) => sum + job.applicants, 0)}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.body.fontSize,
                  color: theme.colors.textSecondary,
                  textAlign: 'center',
                  marginTop: theme.spacing.xs,
                }}
              >
                Total Applicants
              </Text>
            </Card>
          </View>
        </View>
      </>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
});

