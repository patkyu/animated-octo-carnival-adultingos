import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import { Text, View } from 'react-native';
import { BILL_CATEGORIES, billProviders, categoryMeta, orgMonogram, type BadgeTone } from '@adultingos/shared';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, type ColorTokens } from '@/theme/tokens';

type GlyphName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const TONE_TOKEN: Record<BadgeTone, keyof ColorTokens> = {
  mint: 'catPositive', lavender: 'catDocuments', peach: 'catFinance', sky: 'catCalendar', butter: 'catCelebrate', blush: 'catHome',
};

/** Rounded tile with a generic pictogram for a bill / subscription category. */
export function CategoryIcon({ icon, tone, size = 40 }: { icon: string; tone: BadgeTone; size?: number }) {
  const t = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.3), backgroundColor: t.c[TONE_TOKEN[tone]], alignItems: 'center', justifyContent: 'center' }}
    >
      <MaterialCommunityIcons name={icon as GlyphName} size={Math.round(size * 0.55)} color={t.c.onPrimarySoft} />
    </View>
  );
}

/**
 * Circular text monogram for an agency, issuer or provider. Deliberately not
 * an official seal or company logo (we have no licence to reproduce those).
 */
export function OrgBadge({ name, short, tone, size = 40 }: { name: string; short?: string; tone?: BadgeTone; size?: number }) {
  const t = useTheme();
  const auto = orgMonogram(name);
  const label = (short ?? auto.short).slice(0, 4);
  const bg = t.c[TONE_TOKEN[tone ?? auto.tone]];
  const fontSize = size * (label.length <= 2 ? 0.38 : label.length === 3 ? 0.3 : 0.25);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: t.c.border }}
    >
      <Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: fonts.brand, fontSize, letterSpacing: 0.2, color: t.c.onPrimarySoft }}>{label}</Text>
    </View>
  );
}

/** Category tile, with the provider's monogram tucked in the corner when one is set. */
export function BillAvatar({ category, provider, size = 44 }: { category: string; provider?: string | null; size?: number }) {
  const known = provider ? billProviders(category).find((p) => p.name === provider) : undefined;
  return (
    <View style={{ width: size + 6, height: size + 6 }}>
      <CategoryIcon {...categoryMeta(BILL_CATEGORIES, category)} size={size} />
      {provider ? (
        <View style={{ position: 'absolute', right: 0, bottom: 0 }}>
          <OrgBadge name={provider} short={known?.short} size={Math.round(size * 0.55)} />
        </View>
      ) : null}
    </View>
  );
}

/** Agency badge for a document issuer, or a generic pictogram for employers, schools and custom documents. */
export function IssuerBadge({ issuer, size = 40 }: { issuer: string; size?: number }) {
  if (orgMonogram(issuer).known) return <OrgBadge name={issuer} size={size} />;
  const icon = /school|university|college/i.test(issuer) ? 'school' : /employer|company/i.test(issuer) ? 'briefcase-outline' : 'file-document-outline';
  return <CategoryIcon icon={icon} tone="lavender" size={size} />;
}
