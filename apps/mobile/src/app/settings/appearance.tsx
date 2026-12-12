import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { updatePreferences } from '@/db/settings';
import { isEnabled } from '@/config/env';
import { useIsPlus } from '@/features/plus';
import { useTheme } from '@/theme/ThemeProvider';
import { ACCENTS, darkColors, lightColors } from '@/theme/tokens';
import { useAppStore } from '@/state/appStore';
import { AppText, Card, Icon, Row, Stack } from '@/ui/primitives';
import { Segmented, ToggleRow } from '@/ui/forms';
import { Screen } from '@/ui/layout';
import { Mascot } from '@/ui/Mascot';

export default function Appearance() {
  const p = useAppStore((s) => s.prefs);
  const sysReduce = useAppStore((s) => s.systemReduceMotion);
  const isPlus = useIsPlus();
  const t = useTheme();
  const current = isPlus ? p.accent : 'teal';
  return (
    <Screen title="Appearance">
      <Stack gap={8}>
        <AppText variant="supportStrong">Theme</AppText>
        <Segmented label="Theme" value={p.theme} onChange={(theme) => updatePreferences({ theme })} options={[{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
      </Stack>
      {isEnabled('premium') ? (
        <Stack gap={8}>
          <Row gap={8}>
            <AppText variant="supportStrong" style={{ flex: 1 }}>Accent colour</AppText>
            {!isPlus ? <AppText variant="caption" color="textMuted">Plus</AppText> : null}
          </Row>
          <Row gap={12} wrap accessibilityRole="radiogroup">
            {ACCENTS.map((a) => {
              const locked = a.plus && !isPlus;
              const swatch = (t.dark ? a.dark : a.light)?.primary ?? t.c.primary;
              const selected = current === a.id;
              return (
                <Pressable key={a.id} accessibilityRole="radio" accessibilityState={{ checked: selected }}
                  accessibilityLabel={`${a.name}${locked ? ', AdultingOS Plus' : ''}`}
                  onPress={() => (locked ? router.push({ pathname: '/plus', params: { from: 'themes' } }) : updatePreferences({ accent: a.id }))}
                  style={{ alignItems: 'center', gap: 4, width: 64 }}>
                  <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: a.id === 'teal' ? (t.dark ? darkColors : lightColors).primary : swatch,
                    borderWidth: selected ? 3 : 0, borderColor: t.c.text, alignItems: 'center', justifyContent: 'center' }}>
                    {locked ? <Icon name="lock" size={16} color="onPrimary" /> : selected ? <Icon name="check" size={18} color="onPrimary" /> : null}
                  </View>
                  <AppText variant="caption" align="center" numberOfLines={2}>{a.name.split(' ').slice(-1)[0]}</AppText>
                </Pressable>
              );
            })}
          </Row>
        </Stack>
      ) : null}
      <Card>
        <Stack gap={4}>
          <ToggleRow label="Reduce motion" helper={sysReduce ? 'Your phone already asks apps to reduce motion.' : 'Turns off decorative animations.'} value={p.reducedMotion || sysReduce} disabled={sysReduce} onChange={(reducedMotion) => updatePreferences({ reducedMotion })} />
          <ToggleRow label="Show mascots" helper="Hide decorative character illustrations." value={p.showMascots} onChange={(showMascots) => updatePreferences({ showMascots })} />
          <ToggleRow label="Mascot animations" value={p.mascotAnimations} disabled={!p.showMascots} onChange={(mascotAnimations) => updatePreferences({ mascotAnimations })} />
          <ToggleRow label="Adulting Milestones" helper="Optional achievements for real accomplishments. No streaks, no penalties." value={p.gamificationEnabled} onChange={(gamificationEnabled) => updatePreferences({ gamificationEnabled })} />
        </Stack>
      </Card>
      <Mascot id="sunny" expression="happy" size={96} style={{ alignSelf: 'center' }} label="Preview of Sunny" />
      <AppText variant="caption" color="textMuted" align="center">Text size follows your phone's font size setting.</AppText>
    </Screen>
  );
}
