import { View, Image, Text } from 'react-native';
import { COLORS } from '@/lib/constants';

interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: number;
  borderColor?: string;
}

export function Avatar({ uri, name = '?', size = 40, borderColor }: AvatarProps) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: borderColor ? 2 : 0,
          borderColor,
        }}
      />
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: COLORS.surfaceDynamic,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: borderColor ? 2 : 0,
        borderColor,
      }}
    >
      <Text
        style={{
          color: COLORS.text,
          fontSize: size * 0.4,
          fontFamily: 'Inter_500Medium',
          fontWeight: '600',
        }}
      >
        {initials}
      </Text>
    </View>
  );
}
