import { View, Pressable } from 'react-native';
import { MapPin, Layers, Minus, Plus } from 'lucide-react-native';
import { COLORS } from '@/lib/constants';

interface MapControlsProps {
  onRecenter: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleLayers: () => void;
}

function ControlButton({ onPress, children }: { onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: pressed ? COLORS.surfaceDynamic : COLORS.surface,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
      })}
    >
      {children}
    </Pressable>
  );
}

export function MapControls({ onRecenter, onZoomIn, onZoomOut, onToggleLayers }: MapControlsProps) {
  return (
    <View
      style={{
        position: 'absolute',
        right: 16,
        top: 120,
        gap: 8,
      }}
    >
      <ControlButton onPress={onRecenter}>
        <MapPin size={20} color={COLORS.primary} />
      </ControlButton>
      <ControlButton onPress={onToggleLayers}>
        <Layers size={20} color={COLORS.text} />
      </ControlButton>
      <ControlButton onPress={onZoomIn}>
        <Plus size={20} color={COLORS.text} />
      </ControlButton>
      <ControlButton onPress={onZoomOut}>
        <Minus size={20} color={COLORS.text} />
      </ControlButton>
    </View>
  );
}
