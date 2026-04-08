import { View, Text, ScrollView, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, User, Palette, Bell, Shield, LogOut, ChevronRight } from 'lucide-react-native';
import { useUserStore } from '@/store/userStore';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { COLORS, ZONE_COLORS } from '@/lib/constants';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const profile = useUserStore((s) => s.profile);
  const signOut = useUserStore((s) => s.signOut);
  const updateProfile = useUserStore((s) => s.updateProfile);

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const sections = [
    {
      title: 'Account',
      items: [
        {
          icon: <User size={20} color={COLORS.text} />,
          label: 'Edit Profile',
          sublabel: profile?.username ? `@${profile.username}` : undefined,
          onPress: () => {},
        },
        {
          icon: <Palette size={20} color={profile?.zoneColor ?? COLORS.primary} />,
          label: 'Zone Color',
          sublabel: 'Change your territory color',
          onPress: () => {},
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          icon: <Bell size={20} color={COLORS.text} />,
          label: 'Notifications',
          sublabel: 'Push notification settings',
          onPress: () => {},
        },
        {
          icon: <Shield size={20} color={COLORS.text} />,
          label: 'Privacy',
          sublabel: 'Profile visibility',
          onPress: () => {},
        },
      ],
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 16,
          paddingBottom: 12,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        }}
      >
        <Pressable onPress={() => router.back()}>
          <ArrowLeft size={24} color={COLORS.text} />
        </Pressable>
        <Text style={{ color: COLORS.text, fontSize: 20, fontFamily: 'SpaceGrotesk_600SemiBold', fontWeight: '600' }}>
          Settings
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 32 }}>
        {/* Profile preview */}
        <Card variant="elevated" padding={16} style={{ marginBottom: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar uri={profile?.avatarUrl} name={profile?.displayName ?? ''} size={48} borderColor={profile?.zoneColor} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: COLORS.text, fontSize: 16, fontFamily: 'Inter_500Medium', fontWeight: '600' }}>
                {profile?.displayName}
              </Text>
              <Text style={{ color: COLORS.textMuted, fontSize: 13, fontFamily: 'Inter_400Regular' }}>
                @{profile?.username}
              </Text>
            </View>
          </View>
        </Card>

        {/* Settings sections */}
        {sections.map((section) => (
          <View key={section.title} style={{ marginBottom: 24 }}>
            <Text
              style={{
                color: COLORS.textMuted,
                fontSize: 12,
                fontFamily: 'Inter_500Medium',
                fontWeight: '600',
                letterSpacing: 0.8,
                textTransform: 'uppercase',
                marginBottom: 8,
                marginLeft: 4,
              }}
            >
              {section.title}
            </Text>
            <Card variant="default" padding={0}>
              {section.items.map((item, index) => (
                <Pressable
                  key={item.label}
                  onPress={item.onPress}
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: 16,
                    gap: 12,
                    backgroundColor: pressed ? COLORS.surfaceDynamic : 'transparent',
                    borderBottomWidth: index < section.items.length - 1 ? 1 : 0,
                    borderBottomColor: COLORS.border,
                  })}
                >
                  {item.icon}
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: COLORS.text, fontSize: 15, fontFamily: 'Inter_400Regular' }}>
                      {item.label}
                    </Text>
                    {item.sublabel && (
                      <Text style={{ color: COLORS.textMuted, fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 }}>
                        {item.sublabel}
                      </Text>
                    )}
                  </View>
                  <ChevronRight size={18} color={COLORS.textFaint} />
                </Pressable>
              ))}
            </Card>
          </View>
        ))}

        {/* Sign out */}
        <Pressable
          onPress={handleSignOut}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            padding: 16,
            backgroundColor: COLORS.error + '10',
            borderRadius: 12,
          }}
        >
          <LogOut size={20} color={COLORS.error} />
          <Text style={{ color: COLORS.error, fontSize: 15, fontFamily: 'Inter_500Medium', fontWeight: '600' }}>
            Sign Out
          </Text>
        </Pressable>

        {/* App info */}
        <View style={{ marginTop: 32, alignItems: 'center' }}>
          <Text style={{ color: COLORS.textFaint, fontSize: 12, fontFamily: 'Inter_400Regular' }}>
            RUNZONE v1.0.0
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
