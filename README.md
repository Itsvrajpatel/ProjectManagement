# Project Dashboard

A responsive project-management dashboard built with **React 19, TypeScript, Redux Toolkit and Tailwind CSS**. It lists projects with full add / edit / delete, search and multi-select filtering, and simulates **real-time status updates over a WebSocket**. A KPI row, a donut chart and a live activity feed react to those updates as they arrive.

No production backend is needed: data is mock data persisted in `localStorage`, and a tiny Node `ws` server plays the role of the real-time service.

<img src="https://github.com/user-attachments/assets/0cfc194c-bfa8-4f68-b6ab-61970d66c7dd" alt="Dashboard in light mode" width="560">

## Screenshots

### Dark mode

<img src="https://github.com/user-attachments/assets/b069969a-ae50-4132-b6c6-0cc8eba98139" alt="Dashboard in dark mode" width="400">

Same layout, own validated dark palette. Rows flash when a live update changes them.

### Multi-select filters

<img src="https://github.com/user-attachments/assets/a8cfb017-912e-4bbf-a38a-e94813878f0d" alt="Two statuses selected: KPI cards ringed, donut segments zoomed, list filtered" width="400">

Planning + On Hold selected: the chips, KPI cards, donut and list all stay in sync.

### Add / edit project

<img src="https://github.com/user-attachments/assets/f7f76c7a-b237-4fcd-a111-63b89b84e03a" alt="Add project dialog" width="300">

One accessible dialog for both add and edit, with validation.

### Mobile

<img src="https://github.com/user-attachments/assets/e79cdafb-2db6-455e-97f4-66a14d64de8d" alt="Mobile layout in dark mode" width="180"> <img src="https://github.com/user-attachments/assets/390da143-5315-416f-9e32-0e0de507950b" alt="Mobile sort dropdown open, pushing the filter chips down" width="180">

Stacked layout: KPIs, then chart and live activity, then the list as cards. On phones the sort dropdown opens **in the page flow**, pushing the chips and list down instead of covering them. On desktop it is a regular floating dropdown.

## Features

**Projects**
- List of projects showing **name, status, creation date** (plus owner). A table on tablet and desktop, cards on phones.
- **Add, edit and delete** with one shared form dialog. Validation (name needs 3 or more characters), a confirmation step before deleting, and a "no projects" empty state.
- Changes are saved to `localStorage`, so they survive a refresh.

**Search, filter and sort**
- **Search** by project name or owner, debounced by 300 ms.
- **Multi-select status filter:** pick any combination of Planning, In Progress, On Hold and Completed. "All" means nothing is selected.
- **Sort** by newest, oldest or name (A to Z). One-click "Clear filters". A live "Showing X of Y" count.

**Real-time updates (WebSocket)**
- A mock server pushes a random status change every 3 to 5 seconds.
- A **Live / Reconnecting** badge shows the connection state; the client **reconnects with exponential backoff** (1 s up to 15 s).
- Changed rows **flash**, and a **live activity feed** lists the latest changes ("Completed to In Progress, 12 s ago").
- Incoming messages are validated at runtime before they reach the store.

**Dashboard**
- A hero **Total projects** card with a completion bar, plus a KPI card per status.
- A **donut chart** of the status distribution with a legend (counts and percentages) and a "View as table" fallback.
- **Hover to explore:** hovering a donut segment or a KPI card previews that status in the list, zooms the segment and rings the card. Leaving restores your previous selection. Clicking the chips builds a permanent multi-selection.

**Interface**
- **Light and dark themes**, following the OS setting until you choose, with no flash on load.
- Loading skeletons, a themed select dropdown, keyboard-friendly dialogs and a skip link.
- A small **design system** in `src/index.css`: semantic colour tokens, a Bricolage Grotesque + Figtree type pairing, and a 4 px spacing scale. Status colours were run through a colour-blindness validator, and colour is never the only signal (legend labels, table view, text on badges).

## Tech stack

| Area | Choice |
| --- | --- |
| UI | React 19, TypeScript |
| State | Redux Toolkit, React-Redux (typed hooks, `createSelector`) |
| Styling | Tailwind CSS v4 (CSS-first config), self-hosted variable fonts |
| Charts | Recharts |
| Icons | lucide-react |
| Real-time | Browser `WebSocket` and a Node `ws` server |
| Build and lint | Vite 8, `tsc`, oxlint |

## Getting started

**Prerequisites:** Node.js 20.19 or newer (developed on Node 24) and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the app and the mock WebSocket server together
npm run dev:all
```

Open the URL Vite prints (usually <http://localhost:5173>). The badge should turn green and say **Live** within a second, and statuses start changing every few seconds.

The WebSocket server listens on `ws://localhost:8080`. To point the app somewhere else, set `VITE_WS_URL` (for example in a `.env.local` file).

Running only `npm run dev` also works: the app is fully usable and the badge shows "Reconnecting...", since there is no server to talk to.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run server` | Start the mock WebSocket server (port 8080) |
| `npm run dev:all` | Run both of the above together |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run oxlint |

**Resetting the data:** projects live in `localStorage`. To go back to the 12 mock projects, run `localStorage.clear()` in the browser console and refresh.

## Architecture

### Architecture flow

```mermaid
flowchart TB
  MAIN["main.tsx<br/>Redux Provider + ThemeProvider"] --> APP["App"]

  subgraph Client["Browser (React + TypeScript + Vite)"]
    APP --> HOOK["useProjectSocket<br/>WebSocket client"]
    APP --> VIEW["UI components<br/>Header, StatCards, SearchFilter,<br/>ProjectTable, StatusChart, ActivityFeed"]
    VIEW --> FORMS["ProjectForm / ConfirmDialog<br/>(built on Modal)"]
    VIEW -->|"dispatch actions"| STORE[("Redux Toolkit store<br/>projects slice")]
    FORMS -->|"add, edit, delete"| STORE
    HOOK -->|"updateStatusFromSocket"| STORE
    STORE -->|"memoized selectors"| VIEW
    STORE <-->|"persist / hydrate"| LS[("localStorage")]
  end

  subgraph Backend["Mock backend"]
    WS["server/socket-server.js<br/>Node + ws"]
  end

  HOOK <-->|"WebSocket: SYNC / STATUS_UPDATE"| WS
```

The app is a single-page React client with one Redux store as the source of truth. User actions and live WebSocket events both end up as dispatched actions on the same slice, and every component reads its data back through memoized selectors. The only server is a small Node WebSocket process that pushes simulated status changes.

### Data flow

```mermaid
flowchart LR
  subgraph Server["server/socket-server.js (Node + ws)"]
    TICK["Random STATUS_UPDATE<br/>every 3 to 5 seconds"]
  end

  subgraph Browser["Browser"]
    HOOK["useProjectSocket<br/>(connect, validate, reconnect)"]
    STORE[("Redux store<br/>projects slice")]
    SEL["Memoized selectors<br/>(filter, sort, stats)"]
    UI["React components"]
    LS[("localStorage")]
  end

  HOOK <-->|"SYNC / STATUS_UPDATE"| TICK
  HOOK -->|"updateStatusFromSocket"| STORE
  UI -->|"add, edit, delete,<br/>search, filter, sort"| STORE
  STORE --> SEL --> UI
  STORE -->|"subscribe: save items"| LS
  LS -->|"initial state"| STORE
```

1. On load, the store is initialised from `localStorage` (or the mock data).
2. `useProjectSocket` opens a WebSocket and sends a `SYNC` message listing the projects it has, so the server only ever updates real ones.
3. The server sends `STATUS_UPDATE { id, status, timestamp }` messages. The hook validates each one and dispatches `updateStatusFromSocket`.
4. That reducer changes the project's status, stamps `lastUpdated` (used for the row flash) and prepends an entry to the activity log.
5. Components never filter data themselves. They read **memoized selectors**, so the list, KPI cards, chips and donut all derive from one source and cannot drift apart.

### State

```ts
projects: {
  items: Project[]            // the data (persisted)
  search: string              // text query
  statusFilters: ProjectStatus[]  // selected statuses; [] means "All"
  sort: 'newest' | 'oldest' | 'name'
  activity: ActivityItem[]    // last 20 live changes, newest first
}
```

### Component tree

```
App
├── Header: ConnectionBadge, ThemeToggle, "Add project"
├── StatCards              (hero total + one KPI card per status)
├── Projects section
│   ├── SearchFilter       (search, Sort control, status chips)
│   │   └── InlineSelect   (mobile sort dropdown)
│   └── ProjectTable       (table on desktop, cards on mobile)
│       └── StatusBadge
├── Aside
│   ├── StatusChart        (donut, legend, table view)
│   └── ActivityFeed
├── ProjectForm            (add / edit)  ┐
└── ConfirmDialog          (delete)      ┴── both built on Modal
```

### Project structure

```
server/
  socket-server.js        Mock real-time server (ws)
src/
  app/                    store.ts, typed hooks
  features/projects/      projectsSlice.ts, selectors.ts
  components/             UI components (listed above)
  hooks/                  useProjectSocket, useStatusFilter, useTheme,
                          useDebounce, useSimulatedLoad
  data/mockProjects.ts    Seed data
  statusColors.ts         One colour per status, shared by badges, cards, chart
  types.ts                Project, ProjectStatus, socket message types
  index.css               Design tokens, fonts, base styles
docs/screenshots/         Images used in this README
```

### Notable design decisions

- **Redux Toolkit with `prepare` callbacks.** `addProject` generates its id and date in `prepare`, so the reducer stays pure. Immer lets reducers be written in a mutating style while the state stays immutable.
- **A single filter hook.** `useStatusFilter` is shared by the chips, KPI cards and donut. Hover preview remembers the selection from before the hover and restores it shortly after the pointer leaves (with a small delay, so sliding between segments does not flicker).
- **Defensive WebSocket client.** The effect cleans up on unmount (no duplicate sockets), reconnects with backoff, and type-checks messages from the network before dispatching them.
- **Semantic design tokens.** Components use names like `bg-surface` and `text-ink-muted`, which flip per theme, so there are almost no `dark:` colour overrides in the components.
- **Accessibility.** Focus is trapped in dialogs and restored on close, controls have visible keyboard focus, the donut has a legend and table alternative, the hidden mobile dropdown list is removed from the tab order, and animations respect `prefers-reduced-motion`.

## Known limitations

- **No real backend.** Data is mock data in `localStorage`, and the "real-time" feed is a local simulator.
- **The mock server only syncs once.** It learns the project list when the client connects, so if you change a status by hand it may later "change" it to the value it already has (the app ignores no-op updates).
- **The loading skeleton is fake.** The 600 ms delay simulates network latency. With a real API you would use RTK Query or `createAsyncThunk`.
- **Hover has no touch equivalent.** On a touch screen, tapping a KPI card or donut segment applies its filter until you tap elsewhere.
- **Native dropdown styling** (the desktop Sort and the form's Status select) uses a modern CSS feature supported by Chromium browsers; other browsers fall back to their normal dropdown list.
- **No automated tests yet.** Good next steps would be Vitest and React Testing Library for the slice, selectors and `useStatusFilter`.
- **Bundle size.** The production build is about 620 kB (about 185 kB gzipped), mostly Recharts. The chart could be lazy-loaded.

## Deployment

The frontend is static and deploys to any static host (Vercel, Netlify and so on) with `npm run build`. The WebSocket server needs a host that supports long-lived connections (for example Render or Railway). Deploy `server/socket-server.js` there and set `VITE_WS_URL` to its `wss://` address at build time.
