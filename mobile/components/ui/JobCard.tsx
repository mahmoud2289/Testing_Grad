import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { Job } from '../../services/api';
import { Ionicons } from '@expo/vector-icons';

interface JobCardProps {
  job: Job;
  onPress?: () => void;
  showStatus?: boolean;
}

export default function JobCard({ job, onPress, showStatus = false }: JobCardProps) {
  const { theme } = useTheme();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return '#10b981';
      case 'inactive':
        return '#ef4444';
      default:
        return theme.colors.textSecondary;
    }
  };

  const formatEmploymentType = (type: string) => {
    const types: Record<string, string> = {
      fullTime: 'Full-time',
      partTime: 'Part-time',
      contract: 'Contract',
      internship: 'Internship',
    };
    return types[type] || type;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.backgroundCard,
          borderRadius: theme.borderRadius.lg,
          shadowColor: theme.colors.text,
        },
      ]}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.title,
              {
                color: theme.colors.text,
                fontSize: theme.typography.bodyLarge.fontSize,
              },
            ]}
            numberOfLines={2}
          >
            {job.jobTitle}
          </Text>
          <Text
            style={[
              styles.company,
              {
                color: theme.colors.textSecondary,
                fontSize: theme.typography.body.fontSize,
              },
            ]}
          >
            {job.companyName}
          </Text>
        </View>

        {showStatus && (
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: getStatusColor(job.status) + '20',
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color: getStatusColor(job.status),
                  fontSize: theme.typography.caption.fontSize,
                },
              ]}
            >
              {job.status}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.details}>
        <View style={styles.detailItem}>
          <Ionicons name="location-outline" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
            {job.location}
          </Text>
        </View>

        <View style={styles.detailItem}>
          <Ionicons name="briefcase-outline" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
            {formatEmploymentType(job.employmentType)}
          </Text>
        </View>

        {job.salaryRange && (
          <View style={styles.detailItem}>
            <Ionicons name="cash-outline" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              {job.salaryRange}
            </Text>
          </View>
        )}
      </View>

      {job.skills && job.skills.length > 0 && (
        <View style={styles.skills}>
          {job.skills.slice(0, 3).map((skill, index) => (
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
                    fontSize: theme.typography.caption.fontSize,
                  },
                ]}
              >
                {skill}
              </Text>
            </View>
          ))}
          {job.skills.length > 3 && (
            <Text
              style={[
                styles.moreSkills,
                {
                  color: theme.colors.textSecondary,
                  fontSize: theme.typography.caption.fontSize,
                },
              ]}
            >
              +{job.skills.length - 3} more
            </Text>
          )}
        </View>
      )}

      <View style={styles.footer}>
        <Text
          style={[
            styles.date,
            {
              color: theme.colors.textSecondary,
              fontSize: theme.typography.caption.fontSize,
            },
          ]}
        >
          {formatDate(job.createdAt)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  title: {
    fontWeight: '700',
    marginBottom: 4,
  },
  company: {
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  statusText: {
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 14,
  },
  skills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  skillBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  skillText: {
    fontWeight: '600',
  },
  moreSkills: {
    alignSelf: 'center',
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {},
});
