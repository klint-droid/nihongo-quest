import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/onboarding';
import { Button, Card, Input, ScreenHeader } from '@/components/ui';
import { Layout, Radius, Spacing, Typography } from '@/constants/designSystem';
import { RegisterFormValues, registerSchema } from '@/features/auth';
import { useColorTheme, useGoogleAuth } from '@/hooks';
import { authApi } from '@/services/api/authApi';
import { useAuthStore } from '@/stores';
import { ApiErrorResponse } from '@/types/api';

function extractApiError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const candidate = (error as Partial<ApiErrorResponse>).message;
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate;
    }
  }
  return "Can't reach the server right now. Please check your internet connection and try again.";
}

export default function RegisterScreen() {
  const { colors } = useColorTheme();
  const setAuthenticatedSession = useAuthStore((state) => state.setAuthenticatedSession);
  const googleAuth = useGoogleAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const response = await authApi.register({
        displayName: values.displayName,
        email: values.email,
        password: values.password,
      });
      setAuthenticatedSession(response.user);
      router.replace('/(tabs)');
    } catch (error) {
      setServerError(extractApiError(error));
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            title="Create Account"
            subtitle="Save your Japanese progress"
            showBack
            onBack={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/(auth)/welcome');
              }
            }}
          />

          <View style={styles.brandCenter}>
            <BrandMark size={38} />
          </View>

          {serverError ? (
            <View
              style={[styles.errorBanner, { backgroundColor: colors.errorSoft }]}
              accessibilityRole="alert">
              <Ionicons name="alert-circle" size={18} color={colors.error} />
              <Text style={[styles.errorText, { color: colors.error }]}>{serverError}</Text>
            </View>
          ) : null}

          <Card style={styles.formCard}>
            <Controller
              control={control}
              name="displayName"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Display Name"
                  placeholder="e.g. Kenji"
                  leftIcon="person-outline"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.displayName?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Email"
                  placeholder="you@example.com"
                  leftIcon="mail-outline"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.email?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Password"
                  placeholder="At least 6 characters"
                  leftIcon="lock-closed-outline"
                  secureTextEntry
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.password?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Confirm Password"
                  placeholder="Repeat your password"
                  leftIcon="shield-checkmark-outline"
                  secureTextEntry
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  error={errors.confirmPassword?.message}
                />
              )}
            />
            <Button
              title="Create Account"
              onPress={handleSubmit(onSubmit)}
              loading={isSubmitting}
              pill
              fullWidth
            />
          </Card>

          <View style={styles.dividerRow}>
            <View style={[styles.dividerLine, { backgroundColor: colors.borderStrong }]} />
            <Text style={[styles.dividerText, { color: colors.textMuted }]}>or</Text>
            <View style={[styles.dividerLine, { backgroundColor: colors.borderStrong }]} />
          </View>

          <Button
            title="Continue with Google"
            variant="outline"
            leftIcon="logo-google"
            pill
            fullWidth
            loading={googleAuth.isLoading}
            onPress={() => {
              void (async () => {
                setServerError(null);
                const result = await googleAuth.signInWithGoogle();
                if (result.success) {
                  router.replace('/(tabs)');
                } else if (result.errorMessage) {
                  setServerError(result.errorMessage);
                }
              })();
            }}
          />

          <Button
            title="Already have an account? Log In"
            variant="ghost"
            onPress={() => router.replace('/(auth)/login')}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.md,
    width: '100%',
    maxWidth: Layout.maxContentWidth,
    alignSelf: 'center',
  },
  brandCenter: {
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.lg,
  },
  errorText: {
    ...Typography.caption,
    flex: 1,
  },
  formCard: {
    gap: Spacing.md,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginVertical: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    ...Typography.caption,
  },
  noticeText: {
    ...Typography.caption,
    textAlign: 'center',
    fontFamily: Typography.label.fontFamily,
  },
});
