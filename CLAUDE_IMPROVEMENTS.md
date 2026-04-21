# VolCall – Full Improvement Instructions for Claude Code

## Project Context

You are working on **VolCall**, a React Native (TypeScript) volunteer coordination app. It has two user types: **Individual volunteers** and **Institutions/Organizations**. The app is built with:

- React Native 0.71.7 + TypeScript 4.8.4
- Supabase (primary backend — PostgreSQL, Auth, Storage, Realtime)
- Firebase (legacy — still referenced in code but should be fully removed)
- React Navigation v6 (Bottom Tabs + Native Stack)
- Formik + Yup (forms & validation)
- react-native-gifted-chat (messaging)
- React Context API (state management via `UsersContext`)

**Project structure:**
```
/src
  /Assets
  /components
    /cards       – BloodDonorCard, SocialCard
    /chat        – RenderSend
    /functional  – DateAndTimePickerComponent
    /general     – ErrorMessage, PasswordInput, RenderLabel
  /hooks/context – UsersContext
  /navigation    – auth.stack, individual.tab, institutions.tab + nested stacks
  /res           – strings, firebase refs, SVGs
  /screens
    /auth        – SignIn/SignUp (individuals & institutions), ForgotPassword
    /individual  – 16 screens (home, events, financial, professional, blood donation, chat, profile)
    /institutions – 16 screens (home, manage events/financial/professional, participants, chat, profile)
    /general     – LoadingScreen
  /services      – supabase.ts, auth.services.ts, utils/
  /styles        – auth.styles.ts, general styles, event styles
  /types         – users.ts, navigation types
App.tsx          – Root with NavigationContainer + role-based routing
```

---

## IMPORTANT RULES BEFORE YOU START

1. **Read all relevant files before editing** — never assume file contents.
2. **Work in priority order** — complete each phase before moving to the next.
3. **Do not break existing functionality** — test navigation and auth flow after each major change.
4. **Commit after each phase** using conventional commits (`feat:`, `fix:`, `refactor:`, `chore:`).
5. **Never hardcode credentials** — all keys must go into `.env`.
6. **Use TypeScript strictly** — no `any` types unless absolutely unavoidable.
7. **Remove Firebase completely** — Supabase is the single source of truth.

---

## PHASE 1 — Infrastructure Cleanup (Do This First)

### 1.1 Environment Variables (.env)

Create a `.env` file in the project root:

```
SUPABASE_URL=https://urzkqcsdfqjiktazyqik.supabase.co
SUPABASE_ANON_KEY=<existing key from src/services/supabase.ts>
```

Install the package:
```bash
npm install react-native-dotenv
```

Update `babel.config.js` to include:
```js
plugins: [
  ['module:react-native-dotenv', {
    moduleName: '@env',
    path: '.env',
  }]
]
```

Update `src/services/supabase.ts` to import from `@env` instead of hardcoding values.

Create a `.env.example` file with placeholder values (safe to commit).

Add `.env` to `.gitignore` — verify it is not already tracked by git.

Create `src/config/env.ts` that imports and re-exports env vars with type declarations:
```ts
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@env';
export { SUPABASE_URL, SUPABASE_ANON_KEY };
```

---

### 1.2 Remove Firebase Completely

This is the most important cleanup task. Do the following:

1. **Search the entire codebase** for all Firebase imports:
   - `@react-native-firebase/app`
   - `@react-native-firebase/auth`
   - `@react-native-firebase/firestore`
   - `@react-native-firebase/storage`
   - Any references to `src/res/firebase/refs.ts`

2. **For each Firebase usage, identify the equivalent Supabase implementation:**
   - Firestore reads/writes → Supabase table queries
   - Firebase Storage → Supabase Storage (already partially migrated)
   - Firebase Auth → Supabase Auth (already the primary auth)
   - Firebase real-time listeners → Supabase `channel().on()` subscriptions

3. **Migrate all remaining Firebase calls to Supabase**, then:
   - Delete `src/res/firebase/refs.ts`
   - Remove all Firebase packages from `package.json`
   - Delete `google-services.json` and `GoogleService-Info.plist` from the repo
   - Add both files to `.gitignore`
   - Remove Firebase native linking from `android/app/build.gradle` and `ios/Podfile`
   - Run `npm install` and `cd ios && pod install` after removal

4. Verify the app compiles and all screens function after Firebase removal.

---

### 1.3 Fix Real-Time Subscription Cleanup

In every screen that sets up a Supabase real-time subscription (`supabase.channel(...).subscribe()`), ensure the subscription is unsubscribed in the `useEffect` cleanup function:

```ts
useEffect(() => {
  const subscription = supabase
    .channel('my-channel')
    .on(...)
    .subscribe();

  return () => {
    supabase.removeChannel(subscription);
  };
}, []);
```

Search for all `.subscribe()` calls and audit every one for missing cleanup.

---

### 1.4 Centralized Error Handling

Create `src/services/errorHandler.ts`:

```ts
export const handleError = (error: unknown, context: string): void => {
  if (__DEV__) {
    console.error(`[${context}]`, error);
  }
  // In future: send to crash reporting (Sentry, etc.)
};

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'An unexpected error occurred.';
};
```

Replace all `console.log`, `console.error`, and bare `catch` blocks across the entire codebase with calls to `handleError`. There are approximately 79 console statements — find and replace all of them.

---

### 1.5 Consistent Service Layer

Currently, some screens make direct Supabase calls inside components. Create dedicated service files so UI components never call the database directly.

Ensure the following service files exist and are complete:
- `src/services/events.service.ts` — CRUD for social_events
- `src/services/financial.service.ts` — CRUD for financial_requests
- `src/services/professional.service.ts` — CRUD for professional_requests
- `src/services/messages.service.ts` — send/receive messages
- `src/services/users.service.ts` — profile read/update
- `src/services/bloodDonation.service.ts` — blood donation operations

Each service function should:
- Accept typed parameters
- Return typed results
- Handle errors internally using `handleError`
- Never import navigation or React hooks (pure logic only)

Refactor all screens to use these service functions instead of calling `supabase` directly.

---

### 1.6 Clean Up Dead Code

- Remove all unused imports across the codebase
- Remove all `console.log` debug statements (use `handleError` instead)
- Remove commented-out code blocks
- Remove any unused variables flagged by TypeScript/ESLint
- Run `npm run lint` and fix all reported issues
- Run `npm run format` to apply consistent formatting

---

## PHASE 2 — UI/UX Basics (High Value, Easy Wins)

### 2.1 Design System (theme.ts)

Create `src/styles/theme.ts` with a single source of truth for all design tokens:

```ts
export const Colors = {
  primary: '#YourPrimaryColor',
  secondary: '#YourSecondaryColor',
  background: '#FFFFFF',
  backgroundDark: '#121212',
  text: '#1A1A1A',
  textDark: '#F5F5F5',
  textSecondary: '#6B6B6B',
  error: '#D32F2F',
  success: '#388E3C',
  border: '#E0E0E0',
  card: '#F9F9F9',
  cardDark: '#1E1E1E',
};

export const Spacing = {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48,
};

export const FontSize = {
  xs: 11, sm: 13, md: 15, lg: 17, xl: 20, xxl: 24, title: 28,
};

export const BorderRadius = {
  sm: 6, md: 12, lg: 20, full: 9999,
};
```

Audit all existing style files and replace hardcoded values with theme tokens. Both light and dark mode values should come from this file.

---

### 2.2 Empty State Component

Create `src/components/general/EmptyState.tsx`:

```tsx
interface EmptyStateProps {
  icon: string;         // vector icon name
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}
```

It should display a centered illustration/icon, title, optional subtitle, and optional action button.

Add `EmptyState` to every list screen that currently shows nothing when data is empty:
- `IndividualSocialEventsScreen`
- `IndividualFinancialRequestScreen`
- `IndividualProfessionalRequestScreen`
- `BloodDonorsListScreen`
- `IndividualEventsScreen`
- `IndividualMessagesScreen`
- `InstitutionsMessagesScreen`
- All institution list screens

---

### 2.3 Loading States

Create `src/components/general/SkeletonCard.tsx` — a shimmer placeholder that matches the shape of your event cards. Use the `react-native-skeleton-placeholder` package (install it).

Create `src/components/general/LoadingOverlay.tsx` — a full-screen semi-transparent spinner for operations like form submission.

Replace all existing loading patterns (raw `ActivityIndicator`, conditional renders) with these components for consistency.

---

### 2.4 Better Form Validation UX

In all forms (auth screens, create/edit event screens):

1. Show inline validation errors directly below each field (not just on submit)
2. Show errors only after the field has been touched (`touched.fieldName && errors.fieldName`)
3. Disable the submit button while the form is submitting (`isSubmitting`) or invalid
4. Add a visual loading spinner inside the submit button while submitting
5. Show a success state briefly before navigating away

The `ErrorMessage` component already exists — ensure it is used consistently in all forms.

---

### 2.5 Better Card Layouts

Redesign `SocialCard` and `BloodDonorCard` components to include:
- Event cover image with fallback placeholder
- Institution name and avatar
- Date/time formatted nicely using `moment`
- Location/district chip
- Participant count badge
- Action button (Join / View / Donate)
- Proper shadow and border radius using the design system

Ensure cards look consistent across Individual and Institution screens.

---

### 2.6 Profile Image Editing UX

On both `IndividualProfileScreen` and `InstitutionsEditProfileScreen`:
- Show the current profile image with an overlay edit icon (pencil/camera icon)
- On tap, show a bottom sheet or action sheet with options: "Take Photo" or "Choose from Gallery"
- Show an upload progress indicator while the image is uploading
- Preview the new image immediately before saving

---

## PHASE 3 — Search & Filter

### 3.1 Search Functionality

Add a search bar to these screens:
- `IndividualSocialEventsScreen`
- `IndividualFinancialRequestScreen`
- `IndividualProfessionalRequestScreen`
- `BloodDonorsListScreen`

Create `src/components/general/SearchBar.tsx` — a reusable search input component with:
- Debounced input (300ms) using `useCallback` + `setTimeout`
- Clear button when text is present
- Search icon
- Consistent styling from theme

Search should filter by event title, description, and district/location. Implement client-side filtering on the loaded data for now (no need for server-side search in this phase).

---

### 3.2 Filter System

Add a filter panel to event list screens. Create `src/components/general/FilterSheet.tsx` — a bottom sheet with filter options:

**For Social Events / Financial Requests / Professional Requests:**
- District/location (dropdown using existing `react-native-element-dropdown`)
- Date range (from / to using `DateAndTimePickerComponent`)
- Type of event (where applicable)

**For Blood Donors:**
- Blood group filter (A+, A-, B+, B-, O+, O-, AB+, AB-)

Store active filters in local component state. Apply filters on top of search results. Show a badge on the filter button indicating how many filters are active.

---

## PHASE 4 — Real-World Enhancements

### 4.1 Rating & Review System

Add a `ratings` table to Supabase:
```sql
CREATE TABLE ratings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id TEXT NOT NULL,
  event_type TEXT NOT NULL, -- 'social' | 'financial' | 'professional'
  reviewer_id TEXT NOT NULL,
  institution_id TEXT NOT NULL,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  review TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

Create `src/services/ratings.service.ts` with functions to submit and fetch ratings.

Add a rating UI to `IndividualSocialEventsDetailedScreen`, `IndividualFinancialRequestDetailedScreen`, and `IndividualProfessionalRequestDetailedScreen` — show only after the user has already joined/donated/applied.

Display average rating on event cards and institution profiles.

---

### 4.2 Improved Chat

In `IndividualChatScreen` and `InstitutionsChatScreen`:

1. Enable image preview — when a user taps an image in chat, open a full-screen modal with zoom support
2. Add image sending — allow users to pick an image from the gallery and send it in chat (already partially implemented, ensure it works end-to-end)
3. Show message timestamps on tap (GiftedChat supports this)
4. Add "sending..." indicator while a message is being sent
5. Auto-scroll to latest message on open

---

### 4.3 Online / Last Seen Status

Add `last_seen` and `is_online` columns to the `users` Supabase table:
```sql
ALTER TABLE users ADD COLUMN last_seen TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ADD COLUMN is_online BOOLEAN DEFAULT FALSE;
```

Create a hook `src/hooks/usePresence.ts` that:
- Sets `is_online = true` and updates `last_seen` on app foreground
- Sets `is_online = false` on app background (use `AppState` from React Native)

Display a green dot or "Online" / "Last seen X minutes ago" in the chat header and on participant cards.

---

### 4.4 Event Reminder System (Local Notifications)

Install `@notifee/react-native` (or `react-native-push-notification` for simpler setup).

When a user joins a social event, schedule a local notification 1 hour before the event's `timeOfEvent`. Create `src/services/notifications.service.ts` with:
- `scheduleEventReminder(event)` — schedules the notification
- `cancelEventReminder(eventId)` — cancels on unjoin
- `requestPermissions()` — requests notification permissions on first use

---

### 4.5 User Activity Dashboard

Add a new screen `IndividualActivityScreen` accessible from the profile tab.

Display:
- Total events joined (social, financial, professional breakdown)
- Activity points total
- Donations made (count and estimated total amount)
- Member since date
- A simple bar chart or progress indicator using `recharts` or `react-native-chart-kit`

Fetch this data by querying the `event_participants` table filtered by the current user.

---

## PHASE 5 — Smart / Academic Features

### 5.1 Gamification System

Add a `badges` table to Supabase:
```sql
CREATE TABLE user_badges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  badge_type TEXT NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

Define badge types and their unlock conditions:
| Badge | Condition |
|-------|-----------|
| `first_join` | Joined first event |
| `social_butterfly` | Joined 5 social events |
| `fundraiser` | Donated to 3 financial requests |
| `professional` | Applied to 3 professional requests |
| `blood_hero` | Is a registered blood donor |
| `super_volunteer` | Earned 100 activity points |

Create `src/services/gamification.service.ts`:
- `checkAndAwardBadges(userId)` — called after every join/donate/apply action
- `getUserBadges(userId)` — fetch user's earned badges

Display badges on the `IndividualProfileScreen` as a horizontal scrollable list of badge icons with labels.

---

### 5.2 Recommendation System

Create `src/services/recommendations.service.ts`.

Implement a scoring algorithm that recommends events to individual users:

```
score = (district_match ? 40 : 0)
      + (category_match_from_history ? 30 : 0)
      + (recency_bonus for events posted in last 7 days ? 20 : 0)
      + (institution_rating_bonus if avg_rating > 4 ? 10 : 0)
```

On `IndividualHomeScreen`, add a "Recommended for You" horizontal scroll section showing the top 5 scored events across all types.

If the user has no history, fall back to showing the most recently posted events in their district.

---

### 5.3 Analytics Tracking

Create `src/services/analytics.service.ts` that logs key events to a Supabase `analytics_events` table:

```sql
CREATE TABLE analytics_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT,
  event_type TEXT NOT NULL,
  event_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

Track the following:
- `event_join` — user joined a social event
- `donation_made` — user donated to a financial request
- `application_submitted` — user applied for professional request
- `profile_viewed` — institution profile was viewed
- `search_performed` — search query with result count
- `chat_started` — first message in a new conversation

On `InstitutionsHomeScreen`, display basic stats for the institution: total participants across all events, total messages received, most popular event.

---

## PHASE 6 — Security & Permissions

### 6.1 Role-Based Access Control

Audit every edit and delete operation in the app. Ensure:
- An individual user cannot call any institution-only service function
- An institution cannot edit events it did not create (check `uid === currentUser.uid` before allowing edit/delete)
- Add Supabase Row Level Security (RLS) policies for all tables:

```sql
-- Example for social_events
ALTER TABLE social_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Institutions can manage own events"
ON social_events
FOR ALL
USING (uid = auth.uid());

CREATE POLICY "Everyone can read events"
ON social_events
FOR SELECT
USING (true);
```

Apply similar policies to `financial_requests`, `professional_requests`, `messages`, `ratings`, `user_badges`, `analytics_events`.

---

### 6.2 Input Validation Everywhere

Audit all Formik forms across the app. Every field must have a Yup validation rule. Minimum requirements:

- All text fields: `required()` with meaningful message
- Email fields: `.email('Enter a valid email')`
- Phone fields: `.matches(/^[0-9]{10}$/, 'Enter a valid 10-digit phone number')`
- Description fields: `.min(20, 'Description must be at least 20 characters')`
- Numeric fields (donation amount): `.number().positive().min(1, 'Minimum donation is ₹1')`
- Date fields: `.required()` with validation that date is not in the past for new events

---

## PHASE 7 — Location-Based Discovery

### 7.1 Geolocation Setup

Install `@react-native-community/geolocation`:
```bash
npm install @react-native-community/geolocation
```

Add permissions to `AndroidManifest.xml` and `Info.plist`.

Create `src/hooks/useLocation.ts` — a hook that:
- Requests location permission
- Returns `{ latitude, longitude, district }`
- Caches the result for the session

---

### 7.2 Location-Based Event Discovery

Add `latitude` and `longitude` columns to `social_events`, `financial_requests`, and `professional_requests` tables.

When an institution creates an event, capture their device location and store it with the event.

On Individual home screen and event list screens, add a "Near Me" toggle that sorts events by distance from the user's current location. Use the Haversine formula for distance calculation:

```ts
export const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat/2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
```

Display distance (e.g. "2.3 km away") on event cards when "Near Me" is active.

---

## PHASE 8 — Push Notifications

### 8.1 Setup

Use Firebase Cloud Messaging (FCM) via Supabase Edge Functions for server-triggered push notifications.

Install `@notifee/react-native` for local notification handling.

Add a `push_token` column to the `users` table. On app startup, register the device for push notifications and save the token to Supabase:

```ts
const token = await messaging().getToken();
await supabase.from('users').update({ push_token: token }).eq('uid', currentUser.uid);
```

---

### 8.2 Notification Triggers

Trigger push notifications for:
- New message received → notify the recipient
- User joins your event → notify the institution
- New event posted in user's district → notify relevant individual users (batch, once daily max)
- Event is 1 hour away → local notification reminder

Create a Supabase Edge Function `send-notification` that accepts `{ token, title, body, data }` and sends via FCM.

---

## PHASE 9 — Quality & Testing

### 9.1 Unit Tests

Create test files using Jest + `@testing-library/react-native`:

- `src/services/__tests__/auth.services.test.ts` — test sign in, sign up, sign out
- `src/services/__tests__/events.service.test.ts` — test create, read, update, delete social event
- `src/services/__tests__/recommendations.service.test.ts` — test the scoring algorithm with mock data
- `src/hooks/__tests__/useLocation.test.ts` — test location hook with mocked geolocation

Use `jest.mock` to mock Supabase calls. Aim for at least 10 meaningful test cases total.

---

### 9.2 README

Create a comprehensive `README.md` in the project root covering:

1. **Project Overview** — what VolCall is and who it's for
2. **Architecture Diagram** — text-based diagram showing the tech stack layers
3. **Features List** — organised by user type
4. **Tech Stack Table** — package name, version, purpose
5. **Setup Instructions** — clone → install → configure .env → run on Android/iOS
6. **Project Structure** — annotated directory tree
7. **Supabase Schema** — list of all tables and key columns
8. **Navigation Flow** — describe the auth → role → tab → stack hierarchy
9. **Key Architectural Decisions** — why Supabase over Firebase, Context vs Redux, etc.
10. **Contributing Guide** — commit conventions, branch naming

---

## PHASE 10 — DevOps (Optional but Impressive)

### 10.1 Android Release Build

In `android/app/build.gradle`, set up signing config for release:
- Create a keystore file
- Add signing config for `releaseConfig`
- Ensure `buildTypes.release` uses it

Create a `scripts/build-android-release.sh` helper script.

---

### 10.2 CI/CD with GitHub Actions

Create `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm test -- --coverage
```

---

## FINAL CHECKLIST

Before considering the project complete, verify:

- [ ] `.env` file exists and is in `.gitignore`
- [ ] No Firebase imports remain anywhere in the codebase
- [ ] No `google-services.json` or `GoogleService-Info.plist` in git history (use `git filter-branch` or BFG if needed)
- [ ] All Supabase subscriptions have cleanup functions
- [ ] All service functions are typed — no `any`
- [ ] All list screens have empty states
- [ ] All forms have inline validation
- [ ] Search works on all event list screens
- [ ] Filters work on all event list screens
- [ ] Rating system works end-to-end
- [ ] Gamification badges are awarded correctly
- [ ] Recommendations appear on home screen
- [ ] Location-based discovery works (or is gracefully disabled without permission)
- [ ] Push notifications work on a real device
- [ ] All unit tests pass (`npm test`)
- [ ] ESLint passes with zero errors (`npm run lint`)
- [ ] App builds successfully in release mode on Android
- [ ] README is complete and accurate

---

## COMMIT STRATEGY

Use conventional commits throughout:
- `chore: setup .env and remove hardcoded credentials`
- `refactor: remove Firebase and unify backend to Supabase`
- `fix: add subscription cleanup to all real-time screens`
- `feat: add centralized error handling service`
- `feat: add search and filter to event list screens`
- `feat: add rating and review system`
- `feat: add gamification badges`
- `feat: add recommendation engine`
- `feat: add location-based event discovery`
- `feat: add push notifications`
- `test: add unit tests for core services`
- `docs: add comprehensive README`
- `ci: add GitHub Actions workflow`
