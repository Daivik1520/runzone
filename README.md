<div align="center">

# 🏃‍♂️ RUNZONE

**A territory-capture running mobile app. Run in the real world, claim hex zones on a global map, and compete with runners worldwide.**

[![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-181818?style=for-the-badge&logo=supabase&logoColor=3ECF8E)](https://supabase.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
</div>

---

## 🌟 Features

- 🗺️ **Live Territory Capture**: Track your runs using GPS to capture H3 hexagonal grid zones (~15m diameter).
- 🏆 **Global Leaderboard**: Compete with other runners for territory dominance.
- ⚡ **Real-Time Synergy**: Powered by Supabase Realtime for instant map updates.
- 🎨 **Beautiful UI**: Polished modern styling powered by NativeWind (Tailwind CSS).
- 🧑‍🤝‍🧑 **Social Clubs**: Form squads and claim zones as a team.

---

## 🏗️ Architecture & Tech Stack

RunZone is built on a robust modern technical foundation:

- **Frontend:** React Native + Expo SDK 54, TypeScript, Expo Router
- **Map Engine:** `react-native-maps` + Google Maps (Custom Dark Theme)
- **Geospatial Core:** H3 hexagonal grid system (Resolution 10)
- **State Management:** Zustand (local) + TanStack React Query (server state & caching)
- **Backend & Database:** Supabase (PostgreSQL + PostGIS + Realtime + Auth + Edge Functions)
- **Styling:** NativeWind v4 (Tailwind CSS for React Native)
- **Animations:** React Native Reanimated 3

---

## 🚀 Getting Started

Follow these steps to get RunZone up and running on your local machine.

### Prerequisites

- Node.js 18+
- [Expo CLI](https://expo.dev/)
- A Supabase Project with **PostGIS** enabled
- Mapbox / Google Maps API keys

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Daivik1520/runzone.git
   cd runzone
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   ```bash
   cp .env.example .env.local
   ```
   Add your keys to `.env.local`:
   
   | Variable | Description |
   |----------|-------------|
   | `EXPO_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
   | `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous public key |
   | `EXPO_PUBLIC_MAPBOX_TOKEN` | Mapbox access token |
   | `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Maps API key (for iOS mapping) |

---

## 🗄️ Database Setup (Supabase)

1. Create a new [Supabase](https://supabase.com) project.
2. Enable the PostGIS extension in the SQL editor:
   ```sql
   CREATE EXTENSION IF NOT EXISTS postgis;
   ```
3. Run migrations consecutively (`supabase/migrations/`):
   ```bash
   # Run these migrations in order:
   # 001_postgis_setup.sql
   # 002_users_table.sql
   # 003_runs_table.sql
   # 004_zones_table.sql
   # 005_clubs_table.sql
   ```
4. Deploy Supabase Edge Functions:
   ```bash
   supabase functions deploy calculate-zones
   supabase functions deploy update-leaderboard
   ```

---

## 📱 Running the App

Start the Expo development server:

```bash
npm start
```

Press `i` to open in an iOS Simulator, or `a` to open in an Android Emulator.

---

## 🧠 Core Algorithm: How Territory Capture Works

The territory logic is powered by the [H3 Geospatial Grid System](https://h3geo.org/).
1. **Tracking**: GPS coordinates are collected continuously during an active run.
2. **Mapping**: Each coordinate is natively converted to an H3 cell ID.
3. **Interpolation**: Micro-gaps between GPS ticks are smoothly filled via `gridPathCells`.
4. **Claiming**: Unique cells are upserted into the `zones` PostGIS table.
5. **Stealing**: If a recorded cell was actively owned by another user/club, it triggers a "Steal" event!
6. **Real-time Engine**: WebSockets broadcast zone transfers out to all nearby active clients instantly.

---

## 🛠️ Project Structure

```
runzone/
├── app/                    # Expo Router screens (Tabs, Modals, Auth)
├── components/             # Reusable UI & Feature components (Map, Run, Social)
├── hooks/                  # Custom React hooks (useAuth, useGPS, etc.)
├── lib/                    # Supabase client, H3 algorithms, geo utils
├── store/                  # Zustand stores for global app state
├── types/                  # TS definitions
├── supabase/               # Migrations & Edge Functions
└── __tests__/              # Jest test suites
```

---

<div align="center">
  <p>Built with ❤️ for runners everywhere. 🏅</p>
  <i>All rights reserved.</i>
</div>
