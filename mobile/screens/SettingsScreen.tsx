import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../components/ui/ScreenContainer';
import { Card } from '../components/ui/Card';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { ThemeMode } from '../theme/theme';

export default function SettingsScreen() {
  const { theme, themeMode, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();

  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);

  const handleLogout = async () => {
    console.log('Logout button pressed');
    await logout();
    console.log('Navigating to login...');
    router.replace('/(auth)/login');
  };

  const themeOptions = [
    { label: 'Light', value: 'light' },
    { label: 'Dark', value: 'dark' },
  ];

  return (
    <ScreenContainer scrollable>
      {/* Header */}
      <View style={[styles.header, { marginBottom: theme.spacing.lg }]}>
        <Text
          style={{
            fontSize: theme.typography.h2.fontSize,
            fontWeight: theme.typography.h2.fontWeight,
            color: theme.colors.text,
          }}
        >
          Settings
        </Text>
        <Text
          style={{
            fontSize: theme.typography.body.fontSize,
            color: theme.colors.textSecondary,
            marginTop: theme.spacing.xs,
          }}
        >
          Manage your account and preferences
        </Text>
      </View>

      {/* Account Section */}
      <View style={{ marginBottom: theme.spacing.lg }}>
        <Text
          style={[
            styles.sectionTitle,
            {
              fontSize: theme.typography.bodyLarge.fontSize,
              fontWeight: '600',
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.sm,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            },
          ]}
        >
          Account
        </Text>

        <Card variant="elevated">
          {/* User Info Display */}
          <View
            style={[
              styles.userInfo,
              {
                paddingBottom: theme.spacing.md,
                borderBottomWidth: 1,
                borderBottomColor: theme.colors.border,
                marginBottom: theme.spacing.md,
              },
            ]}
          >
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: theme.colors.primary + '20',
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: theme.spacing.md,
                },
              ]}
            >
              <Text style={{ fontSize: 24 }}>
                {user?.fullName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: theme.typography.bodyLarge.fontSize,
                  fontWeight: '600',
                  color: theme.colors.text,
                  marginBottom: theme.spacing.xs,
                }}
              >
                {user?.fullName}
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.body.fontSize,
                  color: theme.colors.textSecondary,
                }}
              >
                {user?.email}
              </Text>
              <View
                style={[
                  styles.roleBadge,
                  {
                    backgroundColor: theme.colors.primary + '20',
                    paddingHorizontal: theme.spacing.sm,
                    paddingVertical: 2,
                    borderRadius: theme.borderRadius.full,
                    alignSelf: 'flex-start',
                    marginTop: theme.spacing.xs,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: theme.typography.caption.fontSize,
                    color: theme.colors.primary,
                    fontWeight: '600',
                    textTransform: 'capitalize',
                  }}
                >
                  {user?.role}
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => Alert.alert(
              'Delete Account',
              'Are you sure you want to delete your account? This action cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => Alert.alert('Account Deleted', 'Feature coming soon') }
              ]
            )}
          >
            <Text
              style={{
                fontSize: theme.typography.bodyLarge.fontSize,
                color: '#EF4444',
              }}
            >
              Delete Account
            </Text>
          </TouchableOpacity>
        </Card>
      </View>

      {/* Appearance Section */}
      <View style={{ marginBottom: theme.spacing.lg }}>
        <Text
          style={[
            styles.sectionTitle,
            {
              fontSize: theme.typography.bodyLarge.fontSize,
              fontWeight: '600',
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.sm,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            },
          ]}
        >
          Appearance
        </Text>

        <Card variant="elevated">
          <Text
            style={{
              fontSize: theme.typography.bodyLarge.fontSize,
              fontWeight: '600',
              color: theme.colors.text,
              marginBottom: theme.spacing.md,
            }}
          >
            Theme
          </Text>

          <SegmentedControl
            options={themeOptions}
            selectedValue={themeMode}
            onChange={(value) => setTheme(value as ThemeMode)}
          />

          <View
          >
            <Text
              style={{
                fontSize: theme.typography.caption.fontSize,
                color: theme.colors.textSecondary,
                marginBottom: theme.spacing.xs,
              }}
            >
            
            </Text>
            <View style={styles.previewRow}>

            </View>
          </View>
        </Card>
      </View>

      {/* Preferences Section */}
      <View style={{ marginBottom: theme.spacing.xl }}>
        <Text
          style={[
            styles.sectionTitle,
            {
              fontSize: theme.typography.bodyLarge.fontSize,
              fontWeight: '600',
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.sm,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            },
          ]}
        >
          Preferences
        </Text>

        <Card variant="elevated">
          <View
            style={[
              styles.menuItem,
              {
                paddingVertical: theme.spacing.sm,
                justifyContent: 'space-between',
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: theme.typography.bodyLarge.fontSize,
                  fontWeight: '600',
                  color: theme.colors.text,
                  marginBottom: 2,
                }}
              >
                Notifications
              </Text>
              <Text
                style={{
                  fontSize: theme.typography.caption.fontSize,
                  color: theme.colors.textSecondary,
                }}
              >
                Receive updates about applications
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: theme.colors.disabled, true: theme.colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </Card>
      </View>



      {/* App Version */}
      <Text
        style={{
          fontSize: theme.typography.caption.fontSize,
          color: theme.colors.textTertiary,
          textAlign: 'center',
          marginBottom: theme.spacing.lg,
        }}
      >
        Hirey v0.0.3
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {},
  sectionTitle: {},
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {},
  roleBadge: {},
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  themePreview: {},
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorSwatch: {},
});
