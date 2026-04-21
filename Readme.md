# VolCall — Volunteer Connection Platform

A cross-platform mobile application that bridges individual volunteers with institutions, enabling meaningful community engagement through social events, professional contributions, and financial support.

---

## Problem Statement

Volunteer coordination is fragmented — individuals willing to contribute their time, skills, or resources have no unified way to discover opportunities, and institutions lack a structured platform to reach and manage volunteers. VolCall solves this by providing a role-based mobile platform where both sides of this relationship can connect, communicate, and collaborate in real time.

---

## Key Features

### For Individual Volunteers
- Browse and join **Social Events**, **Financial Requests**, and **Professional Requests** from institutions
- **Blood Donor Finder** — search registered donors by blood group and location
- Register as a blood donor and be discoverable by others
- **Real-time messaging** with institutions per event
- **Points system** — earn points for each type of contribution
- Manage personal profile including blood group, location, and donation history

### For Institutions
- Create and manage all three event types with full CRUD support
- View and manage the list of volunteers who have joined events
- **Real-time messaging** with individual volunteers
- Manage institutional profile with registration details

### General
- Dual-role authentication (Individual / Institution)
- Dark mode support across all screens
- Image upload for profiles and event/chat media
- Forgot password / email reset flow

---

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   React Native App                       │
│                                                          │
│  ┌──────────┐   ┌─────────────────┐   ┌──────────────┐  │
│  │   Auth   │   │  Individual     │   │ Institution  │  │
│  │  Stack   │   │  Tab Navigator  │   │Tab Navigator │  │
│  └────┬─────┘   └────────┬────────┘   └──────┬───────┘  │
│       │                  │                   │           │
│  ┌────▼──────────────────▼───────────────────▼───────┐   │
│  │              UsersContext (Global State)           │   │
│  └────────────────────────┬──────────────────────────┘   │
└───────────────────────────┼─────────────────────────────┘
                            │
            ┌───────────────▼──────────────────┐
            │           Supabase               │
            │                                  │
            │  ┌──────────┐  ┌──────────────┐  │
            │  │   Auth   │  │  PostgreSQL  │  │
            │  └──────────┘  └──────────────┘  │
            │  ┌──────────┐  ┌──────────────┐  │
            │  │ Realtime │  │   Storage    │  │
            │  │ (PubSub) │  │  (Images)    │  │
            │  └──────────┘  └──────────────┘  │
            └──────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| Mobile Framework | React Native 0.71 + TypeScript | Cross-platform iOS/Android from a single codebase; TypeScript adds compile-time safety |
| Backend-as-a-Service | Supabase | PostgreSQL gives relational querying flexibility over Firestore's document model; built-in Realtime subscriptions; open-source |
| Authentication | Supabase Auth | Integrated with the database via Row Level Security; handles JWT lifecycle |
| Real-time | Supabase Postgres Changes | Live event updates and chat without a separate WebSocket server |
| File Storage | Supabase Storage | Co-located with database; consistent auth model |
| Navigation | React Navigation v6 | Industry standard; supports typed navigation params |
| Forms | Formik + Yup | Declarative validation schema separate from form state; reduces boilerplate |
| State Management | React Context | Scope is limited to user session data; no need for Redux complexity |
| Payments | Razorpay SDK | Financial request contribution flow |

---

## Design Decisions

**Why Supabase over Firebase?**
Firebase's Firestore uses a document/collection model that makes relational queries (e.g., "all events in this district joined by users with blood type A+") verbose and expensive. PostgreSQL's relational model handles these naturally. Supabase's Realtime layer also integrates directly with Postgres CDC, meaning there is no separate sync layer to maintain.

**Why a dual-role model rather than a single user type?**
Individuals and institutions have fundamentally different data shapes, navigation flows, and capabilities. Merging them into one user type would require defensive checks everywhere. The role-based split at the navigation root (App.tsx) keeps each flow clean and independently evolvable.

**Why React Context over Redux?**
The only global state needed is the authenticated user's profile. Passing this through a single context provider at the root is sufficient — Redux would add unnecessary boilerplate and indirection for this scope.

**Real-time subscription strategy**
Each screen that requires live updates creates its own Supabase channel on mount and unsubscribes in the cleanup function. This avoids a centralised subscription manager at the cost of slightly more setup per screen — acceptable at this application scale.

---

## Project Structure

```
src/
├── config/         # Environment configuration (API keys, endpoints)
├── screens/
│   ├── auth/       # Sign in, sign up, forgot password
│   ├── individual/ # All individual volunteer screens
│   └── institutions/ # All institution screens
├── navigation/     # Stack and tab navigators per role
├── components/     # Reusable UI: cards, chat, forms, pickers
├── services/       # Supabase client, auth functions, upload utils
├── hooks/          # UsersContext
├── styles/         # Shared styles and theme constants
├── types/          # TypeScript interfaces and types
└── res/            # Static data (blood groups, districts, default assets)
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- React Native CLI
- Xcode (iOS) or Android Studio (Android)

### Installation

```bash
git clone <repo-url>
cd volunteer-app-react-native
npm install

# iOS
cd ios && pod install && cd ..
npx react-native run-ios

# Android
npx react-native run-android
```

### Configuration

All environment-specific values are centralised in `src/config/index.ts`. In a CI/CD pipeline these would be injected as environment variables at build time.

---

## Running Tests

```bash
npm test
```

Tests cover the core authentication service layer: sign up (individual and institution), sign in, and password reset — including error handling for duplicate emails, invalid credentials, and network failures.

---

## Academic Context

This project was developed as a Masters final project. The primary research contribution is the design and implementation of a dual-role volunteer coordination platform with real-time capabilities on a mobile-first architecture.

**Key engineering challenges addressed:**
1. Role-based navigation architecture where user type is determined post-authentication via database lookup with realtime sync
2. Real-time subscription lifecycle management (subscribe on mount, unsubscribe on unmount) across multiple concurrent screens
3. Unified chat system shared between two distinct user roles using a common data schema
4. Points/gamification system to incentivise volunteer participation across three event types
