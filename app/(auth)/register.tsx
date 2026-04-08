import { useState } from 'react';
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { COLORS } from '@/lib/constants';

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!email || !password || !username || !displayName) {
      setError('Please fill in all fields');
      return;
    }
    if (username.length < 3 || username.length > 20) {
      setError('Username must be 3-20 characters');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await signUp(email, password, username, displayName);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    color: COLORS.text,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    borderWidth: 1,
    borderColor: COLORS.border,
  };

  const labelStyle = {
    color: COLORS.textMuted,
    fontSize: 13,
    fontFamily: 'Inter_500Medium' as const,
    fontWeight: '500' as const,
    marginBottom: 6,
    letterSpacing: 0.5,
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + 40,
          paddingBottom: insets.bottom + 20,
          paddingHorizontal: 24,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View entering={FadeInDown.duration(500)}>
          <Text
            style={{
              color: COLORS.text,
              fontSize: 32,
              fontFamily: 'SpaceGrotesk_700Bold',
              fontWeight: '700',
              marginBottom: 8,
            }}
          >
            Create Account
          </Text>
          <Text
            style={{
              color: COLORS.textMuted,
              fontSize: 16,
              fontFamily: 'Inter_400Regular',
              marginBottom: 32,
            }}
          >
            Join the global territory race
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
            <Text style={labelStyle}>DISPLAY NAME</Text>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Your Name"
              placeholderTextColor={COLORS.textFaint}
              style={inputStyle}
            />
          </View>

          <View>
            <Text style={labelStyle}>USERNAME</Text>
            <TextInput
              value={username}
              onChangeText={(t) => setUsername(t.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
              placeholder="runnerking"
              placeholderTextColor={COLORS.textFaint}
              autoCapitalize="none"
              style={inputStyle}
            />
          </View>

          <View>
            <Text style={labelStyle}>EMAIL</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.textFaint}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={inputStyle}
            />
          </View>

          <View>
            <Text style={labelStyle}>PASSWORD</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="At least 6 characters"
              placeholderTextColor={COLORS.textFaint}
              secureTextEntry
              style={inputStyle}
            />
          </View>

          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={loading}
            fullWidth
            size="lg"
          />
        </Animated.View>

        <View style={{ marginTop: 'auto', paddingTop: 32, alignItems: 'center' }}>
          <Link href="/(auth)/login" asChild>
            <Pressable>
              <Text style={{ color: COLORS.textMuted, fontSize: 15, fontFamily: 'Inter_400Regular' }}>
                Already have an account?{' '}
                <Text style={{ color: COLORS.primary, fontFamily: 'Inter_500Medium', fontWeight: '600' }}>
                  Sign In
                </Text>
              </Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
