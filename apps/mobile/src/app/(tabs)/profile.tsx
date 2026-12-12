import { router } from 'expo-router';
import { useState } from 'react';
import { MASCOTS } from '@adultingos/brand';
import { APP_VERSION, BACKEND_CONFIGURED, IS_DEMO, isEnabled } from '@/config/env';
import { useAppStore } from '@/state/appStore';
import { ensureAnonymousSession, isAnonymousSession, signOut, useAuthStore } from '@/sync/auth';
import { syncNow, useSyncStore } from '@/sync/engine';
import { AppText, Button, Card, Divider, Icon, Row, Stack, type IconName } from '@/ui/primitives';
import { Screen } from '@/ui/layout';
import { Mascot } from '@/ui/Mascot';
import { ConfirmDialog, toast } from '@/ui/overlays';
import { Pressable } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { cancelAllReminders } from '@/notifications/scheduler';
import { usePlusStore } from '@/features/plus';

function Item({ icon, label, to, detail }: { icon: IconName; label: string; to: string; detail?: string }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={detail ? `${label}, ${detail}` : label} onPress={() => router.push(to as never)}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingHorizontal: 4, backgroundColor: pressed ? t.c.surfaceSunken : 'transparent', borderRadius: 12 })}>
      <Icon name={icon} color="primary" />
      <AppText style={{ flex: 1 }}>{label}</AppText>
      {detail ? <AppText variant="caption" color="textMuted">{detail}</AppText> : null}
      <Icon name="chevron-right" color="textMuted" />
    </Pressable>
  );
}

export default function Profile() {
  const profile = useAppStore((s) => s.profile);
  const app = useAppStore((s) => s.app);
  const prefs = useAppStore((s) => s.prefs);
  const session = useAuthStore((s) => s.session);
  const sync = useSyncStore();
  const [confirmOut, setConfirmOut] = useState(false);
  const anonymous = isAnonymousSession(session);
  const plus = usePlusStore();
  const showPlus = isEnabled('premium') && plus.available;
  const m = MASCOTS[profile.favoriteMascot];
  const syncText =
    sync.status === 'syncing' ? 'Syncing…' : sync.status === 'offline' ? 'Offline — will sync later' : sync.status === 'error' ? 'Sync paused — will retry' :
    sync.pending ? `${sync.pending} change${sync.pending === 1 ? '' : 's'} waiting to sync` : app.lastSyncAt ? `Synced ${app.lastSyncAt.slice(0, 16).replace('T', ' ')}` : 'Synced';

  return (
    <Screen title="Profile" back={false} largeTitle>
      <Card tone="catPositive">
        <Row gap={14}>
          <Mascot id={profile.avatar} expression="happy" size={72} force />
          <Stack gap={2} style={{ flex: 1 }}>
            <AppText variant="section" color="onCategory">{profile.preferredName || 'Hello there'}</AppText>
            <AppText variant="support" color="onCategory">{session ? (anonymous ? 'Private account on this phone' : session.user.email) : IS_DEMO ? 'Demo mode · sample data' : 'Using AdultingOS on this device'}</AppText>
            <AppText variant="caption" color="onCategory">Companion: {m.name} — “{m.phrase}”</AppText>
          </Stack>
        </Row>
      </Card>

      {session ? (
        <Card>
          <Stack gap={10}>
          <Row gap={12}>
            <Icon name={sync.status === 'error' || sync.status === 'offline' ? 'cloud-off' : 'cloud'} color={sync.status === 'error' ? 'warning' : 'success'} />
            <AppText style={{ flex: 1 }} accessibilityLiveRegion="polite">{syncText}</AppText>
            <Button label="Sync now" compact variant="ghost" onPress={() => void syncNow()} />
          </Row>
          {anonymous ? (
            <AppText variant="caption" color="textMuted">
              No sign-in: this account lives only in this app. If you uninstall it, clear its data or change phones, it can't be recovered — export your data now and then.
            </AppText>
          ) : null}
          </Stack>
        </Card>
      ) : BACKEND_CONFIGURED && !IS_DEMO && app.mode ? (
        <Card>
          <Stack gap={8}>
            <AppText variant="bodyStrong">Not connected yet</AppText>
            <AppText variant="support" color="textMuted">Your items are saved on this phone. When you're online, AdultingOS sets up your private account automatically so they sync and Ask Adu works.</AppText>
            <Button label="Connect now" compact onPress={async () => { if (!(await ensureAnonymousSession())) toast('Still offline — we\'ll try again later.'); }} />
          </Stack>
        </Card>
      ) : null}

      {showPlus ? (
        <Card tone={plus.isPlus ? 'catPositive' : 'catCelebrate'} onPress={() => router.push('/plus')}
          accessibilityLabel={plus.isPlus ? 'AdultingOS Plus is active. Manage Plus.' : 'Get AdultingOS Plus'}>
          <Row gap={12}>
            <Mascot id="adu" expression={plus.isPlus ? 'celebrating' : 'excited'} size={52} force />
            <Stack gap={2} style={{ flex: 1 }}>
              <AppText variant="bodyStrong" color="onCategory">{plus.isPlus ? 'AdultingOS Plus' : 'Get AdultingOS Plus'}</AppText>
              <AppText variant="support" color="onCategory">{plus.isPlus ? 'Thank you for your support! Tap to manage.' : 'More Ask Adu, Money Insights and colour themes.'}</AppText>
            </Stack>
            <Icon name="chevron-right" color="onCategory" />
          </Row>
        </Card>
      ) : null}

      <Card>
        <Stack gap={0}>
          <Item icon="user" label="Personal profile" to="/settings/profile" />
          <Item icon="smile" label="Companion & mascots" to="/mascots" detail={m.name} />
          {isEnabled('achievements') && prefs.gamificationEnabled ? <Item icon="award" label="Adulting Milestones" to="/achievements" /> : null}
          <Item icon="sun" label="Appearance" to="/settings/appearance" />
          <Item icon="bell" label="Notifications" to="/settings/notifications" />
          <Item icon="tag" label="Custom categories" to="/settings/categories" />
        </Stack>
      </Card>
      <Card>
        <Stack gap={0}>
          <Item icon="file-text" label="Documents" to="/documents" />
          <Item icon="credit-card" label="Bills" to="/bills" />
          {showPlus ? <Item icon="bar-chart-2" label="Money Insights" to="/insights" detail={plus.isPlus ? undefined : 'Plus'} /> : null}
          {isEnabled('subscriptions') ? <Item icon="repeat" label="Subscriptions" to="/subscriptions" /> : null}
          <Item icon="calendar" label="Calendar" to="/calendar" />
          <Item icon="search" label="Search" to="/search" />
        </Stack>
      </Card>
      <Card>
        <Stack gap={0}>
          <Item icon="shield" label="Privacy and security" to="/settings/privacy" />
          <Item icon="download" label="Export my data" to="/settings/export" />
          <Item icon="help-circle" label="Help center" to="/settings/help" />
          <Item icon="message-square" label="Feedback and reports" to="/settings/feedback" />
          <Item icon="info" label="About AdultingOS" to="/settings/about" detail={`v${APP_VERSION}`} />
        </Stack>
      </Card>
      {session && !anonymous ? <Button label="Sign out" icon="log-out" variant="secondary" full onPress={() => setConfirmOut(true)} /> : null}
      <Divider />
      <AppText variant="caption" color="textMuted" align="center">AdultingOS is an independent app, not affiliated with any government agency.</AppText>

      <ConfirmDialog
        visible={confirmOut}
        title="Sign out?"
        message="For your privacy, signing out removes your data from this phone. Everything that's backed up stays in your account. Changes waiting to sync will be lost."
        confirmLabel="Sign out"
        onCancel={() => setConfirmOut(false)}
        onConfirm={async () => {
          setConfirmOut(false);
          await cancelAllReminders();
          await signOut({ keepLocalData: false });
          toast('Signed out.');
          router.replace('/welcome');
        }}
      />
    </Screen>
  );
}
