import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '../components/ui/ScreenContainer';
import { TextInputField } from '../components/ui/TextInputField';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

export default function LoginScreen() {
  const { theme } = useTheme();
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (error: any) {
      Alert.alert('Login Failed', error.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.content}>
        {/* Welcome Header with Stats */}
        <View style={[styles.header, { marginBottom: theme.spacing.xl }]}>
          <Text style={styles.emoji}>👋</Text>
          <Text
            style={[
              styles.title,
              {
                fontSize: 28,
                fontWeight: '700',
                color: theme.colors.text,
                marginBottom: theme.spacing.xs,
              },
            ]}
          >
            Welcome Back!
          </Text>
          <Text
            style={[
              styles.subtitle,
              {
                fontSize: theme.typography.bodyLarge.fontSize,
                color: theme.colors.textSecondary,
                marginBottom: 4,
              },
            ]}
          >
            Ready to continue your journey?
          </Text>
          <Text
            style={[
              styles.tagline,
              {
                fontSize: theme.typography.body.fontSize,
                color: theme.colors.primary,
                fontWeight: '600',
                marginBottom: theme.spacing.md,
              },
            ]}
          >
            Sign in to access your dashboard
          </Text>

          {/* Stats Display */}
          <View style={styles.statsContainer}>
            <View style={styles.stat}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                10K+
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Active Users
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.colors.border }]} />
            <View style={styles.stat}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                500+
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Companies
              </Text>
            </View>
          </View>
        </View>

        {/* Form Fields */}
        <TextInputField
          label="Email Address"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (errors.email) setErrors({ ...errors, email: undefined });
          }}
          error={errors.email}
          placeholder="Enter your email address"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          required
        />

        <TextInputField
          label="Password"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (errors.password) setErrors({ ...errors, password: undefined });
          }}
          error={errors.password}
          placeholder="Enter your password"
          showPasswordToggle
          autoCapitalize="none"
          autoComplete="password"
          required
        />

        {/* Login Button */}
        <PrimaryButton
          title="Sign In"
          onPress={handleLogin}
          loading={loading}
          style={{ marginTop: theme.spacing.lg, marginBottom: theme.spacing.md }}
        />

        {/* Sign Up Link */}
        <View style={styles.signupContainer}>
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontSize: theme.typography.body.fontSize,
            }}
          >
            Don't have an account?{' '}
          </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
            <Text
              style={{
                color: theme.colors.primary,
                fontSize: theme.typography.body.fontSize,
                fontWeight: '600',
              }}
            >
              Sign up
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
  },
  emoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  tagline: {
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  stat: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
