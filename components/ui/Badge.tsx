import { View, Text } from 'react-native';
import { COLORS } from '@/lib/constants';

interface BadgeProps {
  label: string;
  color?: string;
  size?: 'sm' | 'md';
}

export function Badge({ label, color = COLORS.primary, size = 'sm' }: BadgeProps) {
  const isSmall = size === 'sm';

  return (
    <View
      style={{
        backgroundColor: color + '20',
        paddingHorizontal: isSmall ? 8 : 12,
        paddingVertical: isSmall ? 2 : 4,
        borderRadius: isSmall ? 6 : 8,
        borderWidth: 1,
        borderColor: color + '40',
      }}
    >
      <Text
        style={{
          color,
          fontSize: isSmall ? 11 : 13,
          fontFamily: 'Inter_500Medium',
          fontWeight: '600',
          letterSpacing: 0.5,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
