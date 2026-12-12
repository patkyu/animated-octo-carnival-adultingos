import { formatMinor } from '@adultingos/shared';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { loadInsights, type Insights } from '@/features/insights';
import { useIsPlus, usePlusStore } from '@/features/plus';
import { useData } from '@/lib/useData';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/ui/layout';
import { AppText, Card, Row, SectionHeader, Stack } from '@/ui/primitives';
import { EmptyState, ErrorState, LoadingList, Notice } from '@/ui/states';

const peso = (m: number) => formatMinor(m, 'PHP');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthLabel = (key: string) => MONTHS[Number(key.slice(5, 7)) - 1] ?? key;

/** Horizontal magnitude bar: one hue, label and value in text inks. */
function BarRow({ label, value, fraction, detail }: { label: string; value: string; fraction: number; detail?: string }) {
  const t = useTheme();
  return (
    <Stack gap={6} accessible accessibilityLabel={`${label}: ${value}${detail ? `, ${detail}` : ''}`}>
      <Row gap={8}>
        <AppText variant="support" style={{ flex: 1 }} numberOfLines={1}>{label}</AppText>
        <AppText variant="supportStrong">{value}</AppText>
      </Row>
      <View style={{ height: 10, borderRadius: 5, backgroundColor: t.c.surfaceSunken, overflow: 'hidden' }}>
        <View style={{ width: `${Math.max(2, Math.round(fraction * 100))}%`, height: '100%', borderRadius: 5, backgroundColor: t.c.primary }} />
      </View>
      {detail ? <AppText variant="caption" color="textMuted">{detail}</AppText> : null}
    </Stack>
  );
}

/** 12-month column chart; tap a month to read its exact total. */
function Outlook({ data }: { data: Insights['outlook'] }) {
  const t = useTheme();
  const max = Math.max(1, ...data.map((d) => d.totalMinor));
  const peak = data.reduce((a, b) => (b.totalMinor > a.totalMinor ? b : a), data[0]!);
  const [sel, setSel] = useState<string>(peak.month);
  const cur = data.find((d) => d.month === sel) ?? peak;
  return (
    <Stack gap={12}>
      <Row gap={8}>
        <AppText variant="bodyStrong" style={{ flex: 1 }}>{monthLabel(cur.month)} {cur.month.slice(0, 4)}</AppText>
        <AppText variant="bodyStrong">{peso(cur.totalMinor)}</AppText>
      </Row>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 140, gap: 2, borderBottomWidth: 1, borderColor: t.c.border }}>
        {data.map((d) => {
          const active = d.month === cur.month;
          return (
            <Pressable key={d.month} onPress={() => setSel(d.month)} accessibilityRole="button" accessibilityLabel={`${monthLabel(d.month)}: ${peso(d.totalMinor)}`}
              accessibilityState={{ selected: active }} style={{ flex: 1, height: '100%', justifyContent: 'flex-end' }} hitSlop={4}>
              <View style={{ height: `${Math.max(1.5, (d.totalMinor / max) * 100)}%`, borderTopLeftRadius: 4, borderTopRightRadius: 4,
                backgroundColor: active ? t.c.primary : t.c.primarySoft }} />
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 2 }}>
        {data.map((d, i) => (
          <AppText key={d.month} variant="caption" color={d.month === cur.month ? 'text' : 'textMuted'} align="center" style={{ flex: 1 }} numberOfLines={1}>
            {i % 2 === 0 || d.month === cur.month ? monthLabel(d.month).slice(0, 3) : ''}
          </AppText>
        ))}
      </View>
      <AppText variant="caption" color="textMuted">Based on due dates and amounts you entered. Tap a month to see its total.</AppText>
    </Stack>
  );
}

export default function InsightsScreen() {
  const isPlus = useIsPlus();
  const ready = usePlusStore((s) => s.ready);
  const { data, isLoading, error, refetch } = useData(['insights'], loadInsights);
  if (ready && !isPlus) return <Redirect href={{ pathname: '/plus', params: { from: 'insights' } }} />;

  return (
    <Screen title="Money Insights" largeTitle subtitle="Your recurring costs at a glance.">
      {isLoading || !ready ? <LoadingList rows={4} label="Loading insights" /> :
        error || !data ? <ErrorState onRetry={() => void refetch()} /> :
        data.itemCount === 0 ? (
          <EmptyState mascot="piso" title="Nothing to add up yet" body="Add bills or subscriptions with an amount and Piso will show what they cost each month and year."
            actionLabel="Add a bill" onAction={() => router.push('/bill/new')} />
        ) : (
          <>
            <Card tone="catFinance">
              <Stack gap={4}>
                <AppText variant="support" color="onCategory">Recurring costs per month</AppText>
                <AppText variant="display" color="onCategory" accessibilityRole="header">{peso(data.monthlyMinor)}</AppText>
                <AppText variant="support" color="onCategory">{peso(data.yearlyMinor)} a year · {data.itemCount} item{data.itemCount === 1 ? '' : 's'}</AppText>
              </Stack>
            </Card>

            <Row gap={12}>
              <Card style={{ flex: 1 }}>
                <AppText variant="caption" color="textMuted">Bills / month</AppText>
                <AppText variant="section">{peso(data.billsMonthlyMinor)}</AppText>
              </Card>
              <Card style={{ flex: 1 }}>
                <AppText variant="caption" color="textMuted">Subscriptions / month</AppText>
                <AppText variant="section">{peso(data.subscriptionsMonthlyMinor)}</AppText>
              </Card>
            </Row>

            <SectionHeader title="By category" />
            <Card>
              <Stack gap={16}>
                {data.byCategory.map((c) => (
                  <BarRow key={c.key} label={c.label} value={`${peso(c.monthlyMinor)}/mo`} fraction={c.monthlyMinor / (data.byCategory[0]?.monthlyMinor || 1)}
                    detail={`${c.share < 0.005 ? 'Less than 1%' : `${Math.round(c.share * 100)}%`} of your recurring costs`} />
                ))}
              </Stack>
            </Card>

            <SectionHeader title="Next 12 months" />
            <Card><Outlook data={data.outlook} /></Card>

            <SectionHeader title="Biggest costs" />
            <Card>
              <Stack gap={12}>
                {data.top.map((x, i) => (
                  <Row key={`${x.title}-${i}`} gap={10}>
                    <AppText variant="supportStrong" color="textMuted" style={{ width: 20 }}>{i + 1}</AppText>
                    <AppText style={{ flex: 1 }} numberOfLines={1}>{x.title}</AppText>
                    <AppText variant="supportStrong">{peso(x.monthlyMinor)}/mo</AppText>
                  </Row>
                ))}
              </Stack>
            </Card>

            {data.excluded.otherCurrency || data.excluded.variableAmount ? (
              <Notice tone="info" icon="info">
                Not included: {[data.excluded.variableAmount ? `${data.excluded.variableAmount} bill${data.excluded.variableAmount === 1 ? '' : 's'} with a changing amount` : '',
                  data.excluded.otherCurrency ? `${data.excluded.otherCurrency} item${data.excluded.otherCurrency === 1 ? '' : 's'} in another currency` : ''].filter(Boolean).join(' and ')}.
              </Notice>
            ) : null}
            <AppText variant="caption" color="textMuted" align="center">Monthly amounts are averages of each item's schedule. Calculated on your phone; nothing is sent anywhere.</AppText>
          </>
        )}
    </Screen>
  );
}
