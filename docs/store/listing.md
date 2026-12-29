# FITHER — App Store listing (1.0)

Promoted from `docs/copy/draft-strings.md` §5 on 2026-09-05. Written to
`fither-voice`; every line below has passed the forbidden-word filter
(weight, calorie, burn, fat, slim, streak, chain, tone, sculpt, bikini,
guilt, "miss you", "no excuses", "just a quick", "mini") and the
ten-minutes-is-complete rule. Prices follow ADR-0014. The lifetime plan is
never advertised and does not appear here.

Each fenced block is paste-ready for App Store Connect. Character counts
were measured by hand on the exact block contents; re-check in the
Connect field before saving (Connect counts newlines).

Locale: English (U.K.) is the primary locale. English (U.S.) can reuse
every block unchanged except the keyword field (see the note there).

---

## 1. Name

Limit 30. Measured: **26**.

```
FITHER: Strength That Fits
```

Kept from the draft. It carries the brand tagline's first two words, the
brand name is searchable on its own, and nothing shorter said more.

## 2. Subtitle

Limit 30. Measured: **27**.

```
Home workouts, no equipment
```

No word repeats the name (Apple indexes both fields; a repeat is a wasted
character). "Home" and "workouts" are the two highest-value search terms
the name does not already cover.

## 3. Keyword field

Limit 100. Comma-separated, no spaces, no words repeated from name or
subtitle. Measured: **100**.

```
calisthenics,bodyweight,women,exercise,fitness,minutes,quiet,travel,core,pushup,busy,mum,daily,plank
```

Apple combines terms across name, subtitle and keywords automatically, so
"10 minute workout" and "home exercise" are covered without spending
characters on phrases.

For the English (U.S.) locale, swap `mum` for `mom` (same length; the
count stays 100). Everything else is identical.

## 4. Promotional text

Limit 170. Editable without a new review. Measured: **149**.

```
A workout that fits today: 10, 20 or 30 minutes, no equipment, adapted daily to your time, energy and surroundings. Works fully offline. 7 days free.
```

This is the one line that can change between releases without a review.
If the trial or the offline claim ever changes, change it here first.

## 5. Description

Limit 4,000. Measured: **1,138** characters of text, **1,155** including
the eight paragraph breaks. The first two lines carry the value; they are
all most people see before "more".

```
A workout that fits today. 10, 20 or 30 minutes, no equipment, adapted every day to the day you're actually having.

FITHER builds your strength session in four taps: how much time you have, how your energy is, whether you need to be quiet right now, and anything to work around. Then you move.

No equipment, no gym. Sessions use your body and the floor you're standing on — quiet enough for a sleeping child in the next room, small enough for a hotel room.

Real progression. Sixty expert-authored movements across five patterns, six levels each. You advance when you're ready, and training twice a week is enough to keep moving forward.

Ten minutes is a complete workout here. Not a shorter version of a longer one — a session built to fit its time exactly.

Everything runs on your phone, so it works in airplane mode, in a basement, anywhere. No account needed.

Progress is what your body can do: your first full push-up, your first full plank. We will never ask what you want to look like.

$59.99 a year or $12.99 a month after a 7-day free trial. Cancel anytime.

Terms of Use: https://fither.pro/terms
Privacy Policy: https://fither.pro/privacy
```

<!--
The two links are App Review's requirement for auto-renewable
subscriptions (automated rejection 2026-09-14: "does not include a
functional link to the Terms of Use (EULA) in the app metadata"). They
are the same pages the paywall links, so the store and the app agree.
Metadata only: no build is needed to change them.
-->

<!--
Pricing: USD reference prices per ADR-0014. Apple localises the price
tiers per storefront, but the description text is static per locale, so
when pasting into a non-US locale (en-GB shows GBP) substitute that
storefront's tier price for the same two products, yearly then monthly.
Never add the lifetime plan to this field.
-->

Changes from the draft, and why:

- Pricing line moved from GBP (ADR-0002) to USD per ADR-0014, annual
  first.
- "a busy fortnight never sets you back" removed. It names lost progress
  in negation, which rule 3 (no guilt, ever) bars; the claim that stays —
  "training twice a week is enough to keep moving forward" — is the same
  engine rule stated as capability.
- "your first sixty-second hold" replaced with "your first full plank".
  Skill names come from the movement library; Full Plank is a real
  milestone (core, tier 4) and a sixty-second hold is not one.
- "across five patterns" added to the movements line so the number is
  legible; "on your device" became "on your phone", which is how she
  would say it.
- "No account needed." added. It is true (ADR-0011: guest is first-class)
  and it is a value claim a busy reader acts on.

## 6. What's New (1.0)

Limit 4,000. Measured: **241** including three line breaks.

```
First release.
10, 20 or 30 minute strength sessions, no equipment, built from four quick questions each day.
Sixty movements, five patterns, six levels each — you advance as you get stronger.
Works fully offline, with or without an account.
```

## 7. Screenshot overlays

Five screenshots. The first two must carry the message with no context;
the 10-minute preview gets the same visual dignity as a 30-minute one.
Carried forward from the draft unchanged; every line passed the voice
rules on re-read.

| # | Screen shown | Overlay text | Characters |
|---|---|---|---|
| 1 | Hero / brand mark | `Strength that fits your life.` | 29 |
| 2 | Session preview (10 min, full dignity) | `10, 20 or 30 minutes. Your call, every day.` | 43 |
| 3 | Daily prompt | `Four taps. Then you move.` | 25 |
| 4 | Session player, quiet adaptation line visible | `Quiet enough for nap time.` | 26 |
| 5 | Skill unlock (sage + gold) | `Your first full push-up. It counts.` | 35 |

Overlay 4 depends on the engine's quiet-mode adaptation line being
visible in the frame; the overlay must not repeat it word for word.

## 8. App Review notes

The "Notes" field under App Review Information. Plain facts.

```
FITHER is an equipment-free strength training app. Everything runs on the device: session generation, progress, points and entitlements. It works fully offline, including airplane mode.

No account is required. First launch goes directly to equipment choice, then four daily questions and the session preview. Sign in with Apple is optional under Settings > Account and requests no name or email.

There is one subscription, offered yearly or monthly. The yearly plan includes a 7-day introductory free trial through the App Store; the subscription screen shows a free trial only for a plan whose App Store product carries one. The first session is never paywalled. After the first completed session, new sessions require the trial or an active subscription. The paywall shows price, renewal terms, Terms of Use, Privacy Policy and Restore purchase.

Sign out and "Erase everything on this phone" are under Settings > Account.

Notifications are optional. The app asks once, after the first completed session; Settings can turn them off.

In-App Purchases: open the Settings tab, tap Subscription, then Start my free week. The subscription screen shows FITHER Yearly (7 days free) and FITHER Monthly, Restore purchase, Terms of Use and Privacy Policy. The same screen also appears on its own after the first completed session; those steps, in case they are useful: on first launch choose Floor, choose 10 minutes, answer the two remaining questions, start the session, then tap Done on the first set and Finish here. After the finish screen and the weekly choice, the subscription screen appears with FITHER Yearly (7 days free) and FITHER Monthly, Restore purchase, Terms of Use and Privacy Policy. Tapping Not now returns to Today; the same screen is shown there whenever a new session is requested. Purchases are configured for the Apple sandbox.

FITHER Lifetime is a one-time purchase. It is never on the subscription screen: it is offered once, on the third day of a free trial, to someone who has turned off the trial's auto-renew, on a screen that opens over Today. A sandbox trial ends within minutes, so the third day cannot be reached during review; the product's review screenshot shows that screen.

The app does not track users. It collects analytics and crash reports under an anonymous identifier for its own use only, shares nothing with data brokers and serves no advertising, so it does not use App Tracking Transparency.

The app has no widgets, no App Clip, no watch app and no Siri intents.
```

### Reply to the 2026-09-16 and 2026-09-21 rejections (5.1.2(i), 2.1(b), 2.1)

The 2.1(b) answer needs build 6: before it, the only way to the purchase
was a first session with a completed block, and a reviewer who skips
through never got there (docs/STATE.md, 2026-09-21). Build 6 adds
Settings > Subscription > Start my free week. Three parts: fix the App Privacy answers,
reply in App Store Connect, resubmit build 5.

1. **App Privacy** (Account Holder or Admin): App Store Connect → the
   app → App Privacy → Edit. The question "Do you or your third-party
   partners use data from this app to track users?" must be **No**. For
   every data type listed (Product Interaction, Device ID, User ID,
   Crash Data, Performance Data, Other Diagnostic Data, Purchase
   History) open it and make sure "Used to track you" is **off**; the
   purposes stay (Analytics / App Functionality). Publish.
2. **Paid Apps Agreement**: Business → Agreements → the Paid Apps
   agreement must be Active, with banking and tax complete. Without it
   the sandbox returns no products and the reviewer sees an empty
   subscription screen.
3. **Reply** in the submission thread:

```
Thank you for the review.

5.1.2(i): FITHER does not track users. It collects a small set of usage events and crash reports under an anonymous identifier for our own product use, shares nothing with data brokers or advertising networks, and serves no ads, so App Tracking Transparency is not used. The App Privacy answers have been corrected to say that no data is used for tracking.

2.1(b): the In-App Purchases are now reachable directly: Settings tab > Subscription > Start my free week opens the subscription screen with FITHER Yearly (7-day free trial), FITHER Monthly and Restore purchase. They also appear after the first session. Steps for that path: on first launch choose Floor, choose 10 minutes, answer the two remaining questions, start the session, tap Done on the first set, then Finish here. After the finish screen and the weekly choice, the subscription screen appears with FITHER Yearly (7-day free trial) and FITHER Monthly, plus Restore purchase. Tapping Not now returns to Today, where requesting another session shows the same screen. The products are configured for the sandbox. These steps are also in the Review Notes.

2.1: the app has no widgets, no App Clip, no watch app and no Siri intents. This is now stated in the Review Notes.
```

4. Paste the updated §8 notes into App Review Information → Notes, then
   Submit for Review again with build 5.

### TestFlight beta review (Guideline 2.1(a), build 1 rejected 2026-09-09)

Build 1 was rejected with "we were unable to successfully access all or
part of the app". The cause is the gate, not a crash: a fresh install
gets **one** free session (`freeSessions` control = 1,
`monetization/entitlement.ts`), and every session after it needs the
trial or a subscription. A reviewer who finishes one session meets the
paywall, and until the three products exist in App Store Connect there
is nothing there to buy — so the rest of the app is unreachable.

Two things fix it, and both are needed before resubmitting for external
review:

1. Create the products (`yearly`, `monthly`, `lifetime`) in App Store
   Connect. They do not have to be approved; they have to exist, so the
   purchase sheet opens in the sandbox.
2. Paste this into **Beta App Review Information → Review Notes**:

```
No account is needed. First launch goes directly to equipment choice, then four daily questions and the session preview. Sign in with Apple is optional under Settings > Account.

The first session is free. To reach the purchase path: choose Floor, choose 10 minutes and answer the remaining questions, start the session, then complete or end it after doing at least one movement. After the finish screens and weekly choice, the default cohort sees the trial offer. Not now returns to Today with the saved session visible; starting another session still requires access. The three-free-session experiment keeps its existing offer timing. Use a sandbox Apple ID and start the 7-day trial; no payment is taken during the trial. Restore purchase is on the same screen.

Session generation and saved training work in airplane mode. The App Store connection is needed only for purchase and restore.
```

Internal testing needs no review at all: TestFlight > Internal Testing >
new group > add the tester > attach the build.

## 9. Privacy nutrition summary

Not for pasting. A working sheet for the App Privacy questionnaire in App
Store Connect. Answers are per build: declare each row only in the first
build that actually ships that SDK with its key set. Facts from
`docs/posthog-setup.md`, ADR-0011, ADR-0014 and `docs/feature-set.md`.

**Tracking: No.** The questionnaire's first question ("Do you or your
third-party partners use data from this app to track users?") is No,
and "Used to track you" is off on every data type below. Answering Yes
there triggered a 5.1.2(i) rejection on 2026-09-16 (no App Tracking
Transparency prompt exists, because there is nothing to prompt for).

| Apple data type | Category | Collected via | Linked to identity | Used for tracking | Purpose | Notes |
|---|---|---|---|---|---|---|
| Product Interaction | Usage Data | PostHog | Yes, when signed in | No | Analytics | The funnel and the exit events, defined only in `app/src/analytics/events.ts` (ADR-0015, ADR-0024, ADR-0027): arrival, onboarding, preview, start, finish, intention, share, paywall, trial, plus one event per place she can leave — sign-in, each daily-prompt answer, the dead end, the care note, each block's outcome, a skill reached, the voice and reminder asks, the plan tapped, purchase and restore outcomes, the lifetime offer, share completion, sign-out and erase. Payloads are closed unions or small numbers: never a note, never which areas she works around, never anything about her body. PostHog's Application Opened / Backgrounded are on; autocapture, session replay, surveys and GeoIP are off. Person properties: entitlement, sessions completed, last length, intention, voice, signed in. Events queue offline. Ships only when `EXPO_PUBLIC_POSTHOG_KEY` is set in the production build. |
| Device ID | Identifiers | PostHog | Yes, when signed in | No | Analytics | PostHog's anonymous distinct id until she signs in with Apple; from then on a salted one-way SHA-256 of the Apple user id (`app/src/analytics/identity.ts`, ADR-0027), so she counts once across a reinstall or a second iPhone. The Apple id itself never leaves the phone. Sign-out and "Erase everything" reset the id. Declare the row as linked to identity for signed-in users. |
| Crash Data | Diagnostics | Sentry | No | No | App Functionality | Includes masked session replay from the build after 1.0.0 (7) (ADR-0032): a wireframe of screens and taps for 10% of sessions and every errored one, all text, images and figures masked. Declare Other Diagnostic Data as well; neither is used for tracking. |
| Purchase History | Purchases | RevenueCat / App Store | Yes, when signed in | No | App Functionality | Entitlement `fither_pro`; products yearly, monthly, lifetime. RevenueCat holds an anonymous app user id with the receipt, and that customer is tied to the analytics person (ADR-0027 §3): the store's anonymous id is aliased at configure time, and on Sign in with Apple the customer is logged in under the same salted hash. Confirm the row against RevenueCat's current App Privacy guidance before submitting; it may also ask for a User ID row under Identifiers. |
