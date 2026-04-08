import { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/userStore';
import { Button } from '@/components/ui/Button';
import { COLORS, ZONE_COLORS } from '@/lib/constants';

export default function CreateClubScreen() {
  const insets = useSafeAreaInsets();
  const profile = useUserStore((s) => s.profile);
  const updateProfile = useUserStore((s) => s.updateProfile);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(ZONE_COLORS[0].hex);
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!profile) return;
    if (name.length < 2) {
      setError('Club name must be at least 2 characters');
      return;
    }

    setLoading(true);
    setError('');

    const { data, error: dbError } = await supabase
      .from('clubs')
      .insert({
        name,
        description: description || null,
        color,
        owner_id: profile.id,
        is_public: isPublic,
      })
      .select('id')
      .single();

    if (dbError) {
      setError(dbError.message);
      setLoading(false);
      return;
    }

    if (data) {
      await updateProfile({ clubId: data.id });
      router.replace(`/club/${data.id}`);
    }
    setLoading(false);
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

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
        <View
          style={{
            paddingTop: insets.top + 8,
            paddingHorizontal: 16,
            paddingBottom: 12,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Text style={{ color: COLORS.text, fontSize: 20, fontFamily: 'SpaceGrotesk_600SemiBold', fontWeight: '600' }}>
            Create Club
          </Text>
          <Pressable onPress={() => router.back()}>
            <X size={24} color={COLORS.text} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: 16, gap: 20, paddingBottom: insets.bottom + 32 }}>
          {error ? (
            <View style={{ backgroundColor: COLORS.error + '15', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: COLORS.error + '30' }}>
              <Text style={{ color: COLORS.error, fontSize: 14, fontFamily: 'Inter_400Regular' }}>{error}</Text>
            </View>
          ) : null}

          <View>
            <Text style={{ color: COLORS.textMuted, fontSize: 13, fontFamily: 'Inter_500Medium', marginBottom: 6, letterSpacing: 0.5 }}>
              CLUB NAME
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g., City Runners"
              placeholderTextColor={COLORS.textFaint}
              maxLength={30}
              style={inputStyle}
            />
          </View>

          <View>
            <Text style={{ color: COLORS.textMuted, fontSize: 13, fontFamily: 'Inter_500Medium', marginBottom: 6, letterSpacing: 0.5 }}>
              DESCRIPTION
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="What's your club about?"
              placeholderTextColor={COLORS.textFaint}
              multiline
              numberOfLines={3}
              style={{ ...inputStyle, minHeight: 80, textAlignVertical: 'top' }}
            />
          </View>

          <View>
            <Text style={{ color: COLORS.textMuted, fontSize: 13, fontFamily: 'Inter_500Medium', marginBottom: 12, letterSpacing: 0.5 }}>
              CLUB COLOR
            </Text>
            <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
              {ZONE_COLORS.map((c) => (
                <Pressable
                  key={c.hex}
                  onPress={() => setColor(c.hex)}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: c.hex,
                    borderWidth: color === c.hex ? 3 : 0,
                    borderColor: '#FFFFFF',
                    opacity: color === c.hex ? 1 : 0.5,
                  }}
                />
              ))}
            </View>
          </View>

          <Pressable
            onPress={() => setIsPublic(!isPublic)}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: COLORS.surface, borderRadius: 12 }}
          >
            <View>
              <Text style={{ color: COLORS.text, fontSize: 15, fontFamily: 'Inter_500Medium', fontWeight: '600' }}>Public Club</Text>
              <Text style={{ color: COLORS.textMuted, fontSize: 13, fontFamily: 'Inter_400Regular', marginTop: 2 }}>
                Anyone can find and join
              </Text>
            </View>
            <View
              style={{
                width: 48,
                height: 28,
                borderRadius: 14,
                backgroundColor: isPublic ? COLORS.primary : COLORS.border,
                justifyContent: 'center',
                paddingHorizontal: 2,
              }}
            >
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                  backgroundColor: '#FFFFFF',
                  alignSelf: isPublic ? 'flex-end' : 'flex-start',
                }}
              />
            </View>
          </Pressable>

          <Button title="Create Club" onPress={handleCreate} loading={loading} fullWidth size="lg" />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}
