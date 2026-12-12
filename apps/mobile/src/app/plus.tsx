import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { PRIVACY_URL, TERMS_URL } from '@/config/env';
import {
  FREE_ASK_ADU_PER_MONTH, PLUS_ASK_ADU_PER_DAY, buyPlus, getPlusPlans, manageSubscription, restorePlus, usePlusStore, type PlanKind, type PlusPlan,
} from '@/features/plus';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/ui/layout';
import { Mascot } from '@/ui/Mascot';
import { toast } from '@/ui/overlays';
import { AppText, Button, Card, Icon, Row, Stack, StatusBadge, type IconName } from '@/ui/primitives';
import { ErrorState, LoadingList, Notice } from '@/ui/states';

const BENEFITS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'message-circle', title: 'More Ask Adu', body: `Up to ${PLUS_ASK_ADU_PER_DAY} questions a day, instead of ${FREE_ASK_ADU_PER_MONTH} a month.` },
  { icon: 'bar-chart-2', title: 'Money Insights', body: 'See what your bills and subscriptions cost each month and year, by category, plus the next 12 months.' },
  { icon: 'droplet', title: 'Plus colour themes', body: 'Make AdultingOS yours with extra accent colours.' },
  { icon: 'heart', title: 'Support a small PH team', body: 'Help keep AdultingOS growing — the free app stays free.' },
];

const CONTEXT: Record<string, string> = {
  'ask-adu': `You've used your ${FREE_ASK_ADU_PER_MONTH} free Ask Adu questions this month.`,
  insights: 'Money Insights is part of AdultingOS Plus.',
  themes: 'Plus colour themes are part of AdultingOS Plus.',
};

const LABEL: Record<PlanKind, string> = { monthly: 'Monthly', annual: 'Yearly', lifetime: 'Lifetime' };
const PERIOD: Record<PlanKind, string> = { monthly: '/ month', annual: '/ year', lifetime: 'one time' };

function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function PlanCard({ plan, selected, onPress, saving }: { plan: PlusPlan; selected: boolean; onPress: () => void; saving: number | null }) {
  const t = useTheme();
  const sub =
    plan.kind === 'annual' ? `${money(plan.priceAmount / 12, plan.currency)} a month, billed yearly` :
    plan.kind === 'lifetime' ? 'Pay once, keep Plus forever' : 'Billed every month';
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${LABEL[plan.kind]}, ${plan.price} ${PERIOD[plan.kind]}${plan.trial ? `, ${plan.trial}` : ''}`}
      onPress={onPress}
      style={({ pressed }) => ({
        borderRadius: t.radius.lg, padding: t.space.lg, borderWidth: selected ? 2.5 : 1.5,
        borderColor: selected ? t.c.primary : t.c.border, backgroundColor: selected ? t.c.primarySoft : t.c.surface,
        transform: [{ scale: pressed ? 0.985 : 1 }],
      })}
    >
      <Row gap={12}>
        <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: selected ? t.c.primary : t.c.borderStrong, alignItems: 'center', justifyContent: 'center' }}>
          {selected ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: t.c.primary }} /> : null}
        </View>
        <Stack gap={2} style={{ flex: 1 }}>
          <Row gap={8} wrap>
            <AppText variant="bodyStrong">{LABEL[plan.kind]}</AppText>
            {saving ? <StatusBadge label={`Save ${saving}%`} tone="success" /> : null}
            {plan.trial ? <StatusBadge label={plan.trial} tone="info" /> : null}
          </Row>
          <AppText variant="caption" color="textMuted">{sub}</AppText>
        </Stack>
        <Stack gap={0} style={{ alignItems: 'flex-end' }}>
          <AppText variant="bodyStrong">{plan.price}</AppText>
          <AppText variant="caption" color="textMuted">{PERIOD[plan.kind]}</AppText>
        </Stack>
      </Row>
    </Pressable>
  );
}

export default function PlusScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const plus = usePlusStore();
  const [plans, setPlans] = useState<PlusPlan[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState<PlanKind>('annual');
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null);

  const fetchPlans = () =>
    getPlusPlans()
      .then((p) => {
        setPlans(p);
        if (p.length && !p.some((x) => x.kind === 'annual')) setSelected(p[0]!.kind);
      })
      .catch(() => setLoadError(true));
  const load = () => {
    setLoadError(false);
    setPlans(null);
    void fetchPlans();
  };
  useEffect(() => {
    if (plus.available && !plus.isPlus) void fetchPlans();
  }, [plus.available, plus.isPlus]);

  const monthly = plans?.find((p) => p.kind === 'monthly');
  const savingFor = (p: PlusPlan) =>
    p.kind === 'annual' && monthly && monthly.currency === p.currency && monthly.priceAmount > 0
      ? Math.round((1 - p.priceAmount / (monthly.priceAmount * 12)) * 100) || null : null;
  const plan = plans?.find((p) => p.kind === selected) ?? null;

  const buy = async () => {
    if (!plan) return;
    setBusy('buy');
    try {
      if ((await buyPlus(plan)) === 'purchased') {
        toast('Welcome to AdultingOS Plus! Salamat sa suporta 💚', 'success');
        if (router.canGoBack()) router.back();
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : 'The purchase did not go through.', 'error');
    } finally {
      setBusy(null);
    }
  };
  const restore = async () => {
    setBusy('restore');
    try {
      toast((await restorePlus()) ? 'Plus restored. Welcome back!' : 'No Plus purchase found for this Google account.', 'info');
    } catch {
      toast('Could not reach Google Play. Please try again.', 'error');
    } finally {
      setBusy(null);
    }
  };

  const cta = !plan ? 'Continue' : plan.trial ? `Start ${plan.trial}` : plan.kind === 'lifetime' ? `Get Plus for ${plan.price}` : `Continue — ${plan.price} ${PERIOD[plan.kind]}`;
  const fine = !plan ? '' :
    plan.kind === 'lifetime'
      ? `One-time payment of ${plan.price} through Google Play. No subscription, nothing renews.`
      : `${plan.trial ? `Free for the trial, then ${plan.price}` : plan.price} ${PERIOD[plan.kind]}, charged to your Google Play account. Renews automatically until you cancel. Cancel anytime in Google Play → Subscriptions, at least 24 hours before renewal.`;

  return (
    <Screen
      title="AdultingOS Plus"
      footer={!plus.isPlus && plus.available && plans?.length ? (
        <Stack gap={8}>
          <Button label={cta} icon="star" full loading={busy === 'buy'} disabled={!!busy} onPress={buy} />
          <AppText variant="caption" color="textMuted" align="center">{fine}</AppText>
        </Stack>
      ) : undefined}
    >
      <Stack gap={6} style={{ alignItems: 'center' }}>
        <Mascot id="adu" expression={plus.isPlus ? 'celebrating' : 'excited'} pose="wave" size={120} animation="celebrate" force label="Adu" />
        <AppText variant="title" align="center">{plus.isPlus ? "You're on Plus!" : 'AdultingOS Plus'}</AppText>
        <AppText color="textMuted" align="center">
          {plus.isPlus ? 'Thank you for supporting AdultingOS. 💚' : 'AdultingOS stays free. Plus adds extra help for when adulting gets extra.'}
        </AppText>
      </Stack>

      {from && CONTEXT[from] && !plus.isPlus ? <Notice tone="info" icon="info">{CONTEXT[from]}</Notice> : null}

      <Card>
        <Stack gap={14}>
          {BENEFITS.map((b) => (
            <Row key={b.title} gap={14} style={{ alignItems: 'flex-start' }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={b.icon} color="primary" size={22} />
              </View>
              <Stack gap={2} style={{ flex: 1 }}>
                <AppText variant="bodyStrong">{b.title}</AppText>
                <AppText variant="support" color="textMuted">{b.body}</AppText>
              </Stack>
            </Row>
          ))}
        </Stack>
      </Card>

      {plus.isPlus ? (
        <Card tone="catPositive">
          <Stack gap={10}>
            <Row gap={10}><Icon name="check-circle" color="success" /><AppText variant="bodyStrong" color="onCategory">Plus is active</AppText></Row>
            <AppText variant="support" color="onCategory">
              {plus.expiresAt === null ? 'Lifetime — no renewals.' :
                `${plus.willRenew ? 'Renews' : 'Ends'} on ${new Date(plus.expiresAt).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}.`}
            </AppText>
            {plus.expiresAt !== null ? <Button label="Manage in Google Play" variant="secondary" icon="external-link" onPress={() => void manageSubscription()} /> : null}
          </Stack>
        </Card>
      ) : !plus.available ? (
        <Notice tone="info" icon="info">Plus isn't available in this version of the app yet. Everything else keeps working for free.</Notice>
      ) : loadError ? (
        <ErrorState title="Couldn't load the plans" body="Check your internet connection and that you're signed in to Google Play." onRetry={load} />
      ) : !plans ? (
        <LoadingList rows={3} label="Loading plans" />
      ) : plans.length === 0 ? (
        <Notice tone="info" icon="info">Plans aren't available right now. Please try again later.</Notice>
      ) : (
        <Stack gap={10} accessibilityRole="radiogroup">
          {plans.map((p) => <PlanCard key={p.kind} plan={p} selected={p.kind === selected} onPress={() => setSelected(p.kind)} saving={savingFor(p)} />)}
        </Stack>
      )}

      <Card tone="surfaceSunken">
        <Stack gap={6}>
          <AppText variant="supportStrong">Always free</AppText>
          <AppText variant="support" color="textMuted">
            Tasks, bills, subscriptions, documents, reminders, calendar, guides, achievements, backup &amp; export, and {FREE_ASK_ADU_PER_MONTH} Ask Adu questions a month. No ads.
          </AppText>
        </Stack>
      </Card>

      <Row gap={4} wrap style={{ justifyContent: 'center' }}>
        {plus.available ? <Button label="Restore purchases" variant="ghost" compact loading={busy === 'restore'} disabled={!!busy} onPress={restore} /> : null}
        <Button label="Terms" variant="ghost" compact onPress={() => Linking.openURL(TERMS_URL)} />
        <Button label="Privacy" variant="ghost" compact onPress={() => Linking.openURL(PRIVACY_URL)} />
      </Row>
    </Screen>
  );
}
