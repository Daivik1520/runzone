import { View, type ViewProps } from 'react-native';
import { COLORS } from '@/lib/constants';

interface CardProps extends ViewProps {
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: number;
}

export function Card({ children, variant = 'default', padding = 16, style, ...props }: CardProps) {
  const backgrounds = {
    default: COLORS.surface,
    elevated: COLORS.surface2,
    outlined: 'transparent',
  };

  return (
    <View
      style={[
        {
          backgroundColor: backgrounds[variant],
          borderRadius: 16,
          padding,
          borderWidth: variant === 'outlined' ? 1 : 0,
          borderColor: COLORS.border,
        },
        variant === 'elevated' && {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}
