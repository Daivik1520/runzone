import { useState } from 'react';
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { COLORS } from '@/lib/constants';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { signIn, signInWithApple, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await signIn(email, password);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + 60,
          paddingBottom: insets.bottom + 20,
          paddingHorizontal: 24,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View entering={FadeInDown.duration(500)}>
          {/* Logo area */}
          <Text
            style={{
              color: COLORS.primary,
              fontSize: 48,
              fontFamily: 'SpaceGrotesk_700Bold',
              fontWeight: '700',
              marginBottom: 8,
            }}
          >
            RUNZONE
          </Text>
          <Text
            style={{
              color: COLORS.textMuted,
              fontSize: 16,
              fontFamily: 'Inter_400Regular',
              marginBottom: 48,
            }}
          >
            Run. Claim. Conquer.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(500).delay(100)} style={{ gap: 16 }}>
          {error ? (
            <View
              style={{
                backgroundColor: COLORS.error + '15',
                borderRadius: 12,
                padding: 12,
                borderWidth: 1,
                borderColor: COLORS.error + '30',
              }}
            >
              <Text style={{ color: COLORS.error, fontSize: 14, fontFamily: 'Inter_400Regular' }}>
                {error}
              </Text>
            </View>
          ) : null}

          <View>
            <Text
              style={{
                color: COLORS.textMuted,
                fontSize: 13,
                fontFamily: 'Inter_500Medium',
                fontWeight: '500',
                marginBottom: 6,
                letterSpacing: 0.5,
              }}
            >
              EMAIL
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.textFaint}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={{
                backgroundColor: COLORS.surface,
                borderRadius: 12,
                padding: 16,
                color: COLORS.text,
                fontSize: 16,
                fontFamily: 'Inter_400Regular',
                borderWidth: 1,
                borderColor: COLORS.border,
              }}
            />
          </View>

          <View>
            <Text
              style={{
                color: COLORS.textMuted,
                fontSize: 13,
                fontFamily: 'Inter_500Medium',
                fontWeight: '500',
                marginBottom: 6,
                letterSpacing: 0.5,
              }}
            >
              PASSWORD
            </Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor={COLORS.textFaint}
              secureTextEntry
              style={{
                backgroundColor: COLORS.surface,
                borderRadius: 12,
                padding: 16,
                color: COLORS.text,
                fontSize: 16,
                fontFamily: 'Inter_400Regular',
                borderWidth: 1,
                borderColor: COLORS.border,
              }}
            />
          </View>

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            fullWidth
            size="lg"
          />

          {/* Divider */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 16 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: COLORS.border }} />
            <Text
              style={{
                color: COLORS.textFaint,
                fontSize: 12,
                fontFamily: 'Inter_400Regular',
                marginHorizontal: 16,
              }}
            >
              OR
            </Text>
            <View style={{ flex: 1, height: 1, backgroundColor: COLORS.border }} />
          </View>

          {/* Social buttons */}
          <Button
            title="Continue with Apple"
            onPress={signInWithApple}
            variant="secondary"
            fullWidth
            size="lg"
          />
          <Button
            title="Continue with Google"
            onPress={signInWithGoogle}
            variant="secondary"
            fullWidth
            size="lg"
          />
        </Animated.View>

        <View style={{ marginTop: 'auto', paddingTop: 32, alignItems: 'center' }}>
          <Link href="/(auth)/register" asChild>
            <Pressable>
              <Text style={{ color: COLORS.textMuted, fontSize: 15, fontFamily: 'Inter_400Regular' }}>
                Don't have an account?{' '}
                <Text style={{ color: COLORS.primary, fontFamily: 'Inter_500Medium', fontWeight: '600' }}>
                  Sign Up
                </Text>
              </Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
