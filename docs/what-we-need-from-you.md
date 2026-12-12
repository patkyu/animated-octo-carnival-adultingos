# What's needed from the owner to launch AdultingOS

Everything the code can do without your accounts, keys or decisions is done and tested (`docs/testing/test-report.md`). These items need you. Order = what unblocks the most.

## 1. Accounts and keys (unblocks sign-in, sync, Ask Adu)
| # | Item | Why | Where it goes |
|---|---|---|---|
| 1 | ✅ **Development Supabase project** — done (`vmjinibzebnzaplbqjgb`, Tokyo): schema, seed, functions, auth settings deployed and tested. Still needed: a separate **production** project (choose Singapore) before launch | Accounts, sync, Ask Adu | — |
| 2 | ✅ **Anthropic API key** — done (Supabase secret), verified with live answers | Ask Adu | — |
| 3 | ✅ **No e-mail/SMTP needed** — the app now uses no-sign-in (anonymous) accounts; enabled on the dev project. For the production project: turn on *Allow anonymous sign-ins* and turn off the Email provider (`docs/deployment/backend.md` §3) | — | Supabase dashboard |
| 3a | *(Optional, later)* SMTP + Google OAuth only if you want e-mail/Google sign-in for account recovery (flag `account_sign_in`) | Lets people recover their account on a new phone | Supabase dashboard |
| 4 | ✅ **Support e-mail** — work.patkyu@gmail.com (app, policy, store listing) | — | — |
| 5 | ✅ **Public privacy policy + deletion page** — live on GitHub Pages (https://patkyu.github.io/animated-octo-carnival-adultingos/privacy/). Optional later: your own domain | Play requires them | `docs/deployment/public-site.md` |

## 2. Google Play
| # | Item | Why |
|---|---|---|
| 6 | **Play Console developer account** with identity verification | Required to publish |
| 7 | Confirm package name **com.adultingos.app** (or choose another) | Reserved on first upload; can never change |
| 8 | ✅ **Upload signing key** — created 2026-11-25 and sent to you with its password. **Back both up** (password manager + offline copy); they are not in git or anywhere else permanent | Needed for every future update |
| 9 | **12+ real testers** for 14 continuous days (if your account is a personal account created after Nov 2023) | Required before production access |
| 10 | Answers for the content rating, target audience and Data safety forms (draft answers in `docs/privacy/data-safety-worksheet.md`) | Console declarations |

## 3. People and reviews
| # | Item | Why |
|---|---|---|
| 11 | **A content reviewer** to verify the 9 government guides against official sites and publish them in the admin portal | I couldn't reach any .gov.ph site; unverified guides stay hidden in production. Without this, launch with general guides only |
| 12 | **Lawyer review** of the privacy policy and terms (operator, contact and dates are filled in; recommended before the public launch) | Data Privacy Act compliance |
| 13 | **Native Filipino speaker** — or decide to launch English-only | Filipino currently covers navigation/onboarding only |
| 14 | Name/trademark/domain availability check for "AdultingOS" | Brand guidelines require it before launch |

## 4. Testing on hardware
| # | Item | Why |
|---|---|---|
| 15 | **An Android phone** (or let me attach a computer with an emulator via Remote Control) | Notifications, reboot persistence, TalkBack, back gestures and the Maestro flows can't run here |
| 16 | Re-capture store screenshots on a device; screenshot #6 (Ask Adu) once the backend + AI key exist | Store must show the real Android app |

## 5. Decisions
| # | Decision | Default if you don't decide |
|---|---|---|
| 17 | GitHub repo visibility (currently **public**) | Recommend private until launch |
| 18 | Launch with or without Ask Adu | Can ship with `AI_PROVIDER=disabled` and turn it on later |
| 19 | Crash reporting (e.g. Sentry) | None in v1.0 — recommended; needs a privacy-policy/Data safety update |
| 20 | AdultingOS Plus prices (set in Play Console) | Built (RevenueCat + Play Billing). Until you add the RevenueCat key and products, the paywall stays hidden. Setup: `docs/deployment/plus-billing.md` |
| 21 | Mascot animation files (Lottie) — hire an animator? | In-app code animation only |

## Optional: let me do more here
- Allow the `.gov.ph` domains in this environment's network settings and I can pre-check official pages and prepare reviewer notes (a human must still verify and publish).
