# AdultingOS Plus — billing setup (Google Play + RevenueCat)

AdultingOS stays free. **AdultingOS Plus** is an optional upgrade that adds:

| Plus adds | Free plan keeps |
|---|---|
| Ask Adu: up to **30 questions a day** (fair use) | Ask Adu: **10 questions a month** |
| **Money Insights** (`/insights`): monthly/yearly recurring costs by category, 12-month outlook, biggest costs | Tasks, bills, subscriptions, documents, reminders, calendar, guides, achievements, export — everything that existed before Plus |
| **Accent colours** (Ube Plum, Manila Bay Blue, Sampaguita Rose, Banahaw Green) | AdultingOS Teal |

Plans: **monthly** and **yearly** auto-renewing subscriptions, and a **lifetime** one-time purchase. Prices live in Play Console (suggested: ₱79/month, ₱699/year with a 7-day free trial, ₱1,499 lifetime).

## How it fits together

```
App (react-native-purchases) ──purchase──▶ Google Play Billing
        │ logs in with the Supabase user id
        ▼
   RevenueCat ──webhook──▶ supabase/functions/revenuecat-webhook ──▶ public.entitlements
                                                                         │
                              supabase/functions/ask-adu ◀── has_entitlement() ── decides free vs Plus allowance
```

- The app shows Plus from RevenueCat's CustomerInfo (instant, works offline).
- The **server** decides the Ask Adu allowance from `public.entitlements`, which only the webhook (service role) can write — a modified app cannot unlock it.
- If the RevenueCat key is missing, the build isn't Android, or the `premium` flag is off, every Plus entry point is hidden and nothing is locked.

## Steps (in this order)

1. **Play Console → Monetize → Products**
   - Subscriptions: create `plus_monthly` (base plan: monthly, auto-renewing) and `plus_annual` (base plan: yearly, auto-renewing). Optional: add a 7-day free-trial offer to each.
   - In-app products: create `plus_lifetime` (one-time). Activate all three.
   - Play Console requires an app with the BILLING permission to have been uploaded to a testing track first — upload this build (1.0.2+) to closed testing, then create the products.
2. **RevenueCat** (free until ~US$2,500/month revenue): create a project → add a **Google Play** app with package `com.adultingos.app` → upload a Google Cloud service-account JSON with Play access (RevenueCat's guide walks through it).
   - Entitlement: create `plus`, attach all three products.
   - Offering: make the default offering **current** with packages `$rc_monthly` → `plus_monthly`, `$rc_annual` → `plus_annual`, `$rc_lifetime` → `plus_lifetime`.
   - Copy the **public Google SDK key** (starts with `goog_`).
3. **App build:** set `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY=goog_…` in the build environment (EAS secret or `.env`), then build. The key is public by design.
4. **Supabase:**
   ```bash
   supabase db push
   ```
   ```bash
   supabase secrets set REVENUECAT_WEBHOOK_AUTH="<long random string>" REVENUECAT_SECRET_KEY="<RevenueCat secret API key, sk_…>" AI_FREE_MONTHLY_LIMIT=10 AI_DAILY_MESSAGE_LIMIT=30
   ```
   ```bash
   supabase functions deploy revenuecat-webhook --no-verify-jwt
   ```
   ```bash
   supabase functions deploy ask-adu
   ```
   `REVENUECAT_SECRET_KEY` is optional but recommended: with it, each webhook re-reads the subscriber from RevenueCat, so out-of-order events can't leave a wrong state.
5. **RevenueCat → Integrations → Webhooks:** URL `https://<project>.supabase.co/functions/v1/revenuecat-webhook`, Authorization header = the same `REVENUECAT_WEBHOOK_AUTH` value. Send a test event (expects `200 {"ok":true,"test":true}`).
6. **Test with license testers** (Play Console → Settings → License testing): buy monthly, yearly and lifetime; check `public.entitlements` gets a row and Ask Adu shows no free counter; cancel and confirm Plus ends at the period end; reinstall and use **Restore purchases**.
7. **Listing & policies:** say "Free to download. Optional AdultingOS Plus subscription." Declare in-app purchases in Play Console; update Data safety (Purchase history — see `docs/privacy/data-safety-worksheet.md`); publish the updated privacy policy and terms (`npx tsx scripts/build-public-site.ts`).

## Order matters
Deploy the database migration and the `ask-adu` function **together with** (not before) an app build that can sell Plus — the new free limit (10/month) applies to everyone as soon as `ask-adu` is deployed.

## Kill switch
`update public.feature_flags set enabled = false where key = 'premium';` hides the paywall once the app reads remote flags; Plus users keep their benefits on the server.

## Previewing without payments
Demo and web builds (`?demo=1`) use a simulated store with sample prices; "buying" there just flips a local flag.
