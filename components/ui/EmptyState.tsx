import { View, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { COLORS } from '@/lib/constants';
import { Button } from './Button';

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <Animated.View
      entering={FadeIn.duration(400)}
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
      }}
    >
      <Text style={{ fontSize: 64, marginBottom: 16 }}>{icon}</Text>
      <Text
        style={{
          color: COLORS.text,
          fontSize: 20,
          fontFamily: 'SpaceGrotesk_600SemiBold',
          fontWeight: '600',
          textAlign: 'center',
          marginBottom: 8,
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          color: COLORS.textMuted,
          fontSize: 15,
          fontFamily: 'Inter_400Regular',
          textAlign: 'center',
          lineHeight: 22,
          marginBottom: 24,
        }}
      >
        {description}
      </Text>
      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} variant="primary" size="md" />
      )}
    </Animated.View>
  );
}
