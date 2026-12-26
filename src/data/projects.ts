export type ProjectCategory = 'fullstack' | 'systems' | 'android';
export type ProjectStatus = 'live' | 'released' | 'wip' | 'archived';

export const STATUS_STYLES: Record<ProjectStatus, string> = {
  live: 'border-accent/40 text-accent bg-accent/10',
  released: 'border-released/40 text-released bg-released/10',
  wip: 'border-yellow-500/40 text-yellow-500 bg-yellow-500/10',
  archived: 'border-text-muted/40 text-text-muted bg-text-muted/10',
};

const numberedGallery = (dir: string, count: number, ext = 'png') =>
  Array.from({ length: count }, (_, i) => `/projects/${dir}/${i + 1}.${ext}`);

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  category: ProjectCategory;
  priority?: number;
  status: 'live' | 'released' | 'wip' | 'archived';
  year: string;
  stack: string[];
  highlights: string[];
  description: string;
  thumbnail: string;
  gallery?: string[];
  links: {
    live?: string;
    apk?: string;
    github?: string;
    pr?: string;
    docs?: string;
  };
}

export const PROJECTS: Project[] = [
  {
    slug: 'resort-management',
    title: 'Resort Booking & Management Platform',
    tagline: 'Full-stack resort booking and property operations platform with live room availability, checkout payments and admin/staff dashboards.',
    category: 'fullstack',
    priority: 2,
    status: 'live',
    year: '2026',
    stack: ['Next.js', 'Node.js/Express', 'PostgreSQL', 'Prisma', 'Tailwind CSS', 'GitHub Actions'],
    highlights: [
      'Built live room availability, dynamic pricing, promo codes and a checkout payment flow with room holds to prevent overbookings.',
      'Created role-based admin and staff dashboards to manage inventory, rate calendars, maintenance, revenue tracking, payment statuses and guest enquiries.',
      'Integrated an AI guest concierge for instant 24/7 automated answers on rooms, pricing and policies.'
    ],
    description: 'A full-stack hotel booking engine and property management platform built to handle direct guest reservations, front desk operations and guest support in one place. Guests can check real-time availability, hold rooms temporarily during checkout, complete payments and ask questions through an AI concierge. Admins and staff manage room categories, daily rates, blocked dates, enquiries, payment statuses and sales performance from a role-based workspace.',
    thumbnail: '/projects/resort/1.png',
    gallery: numberedGallery('resort', 7),
    links: {
      live: 'https://resort-ten-beta.vercel.app',
      github: 'https://github.com/Im-1ucky/Resort/blob/main/README.md'
    }
  },
  {
    slug: 'gprec-tnp-portal',
    title: 'GPREC Training & Placement Cell Portal',
    tagline: 'Official GPREC Placement portal for college updates, drives and news.',
    category: 'fullstack',
    priority: 1,
    status: 'live',
    year: '2026',
    stack: ['React', 'Serverless API', 'Terraform', 'GitHub Actions', 'D1', 'Supabase'],
    highlights: [
      'Built on a serverless architecture (frontend and backend) deployed with Terraform managed infrastructure and GitHub Actions CI/CD.',
      'Designed an admin dashboard with staff role-based permissions, traffic analytics, stats caching and audit logs.',
      'Added dynamic news publishing with image uploads and automated link parsing.'
    ],
    description: 'The official Training & Placement Cell portal for G. Pulla Reddy Engineering College (Autonomous), Kurnool. Serves placement information, team directories, drives and news from a single serverless deployment, with a separate backend API handling authentication, staff workflows, news management, traffic analytics and object storage.',
    thumbnail: '/projects/gprec/1.png',
    gallery: numberedGallery('gprec', 7),
    links: {
      live: 'https://tnp-website.tnpwebsite2026.workers.dev',
      github: 'https://github.com/Im-1ucky/tnp-website/blob/main/README.md'
    }
  },
  {
    slug: 'stock-sim',
    title: 'Stock-Sim & Trading',
    tagline: 'High-throughput algorithmic stock market simulation engine with real market mechanics and live order book matching for human and bot trading.',
    category: 'fullstack',
    priority: 2,
    status: 'wip',
    year: '2026',
    stack: ['React', 'Go (Gin)', 'PostgreSQL', 'Redis', 'Redpanda', 'PySpark', 'Airflow', 'Docker', 'Kubernetes', 'Prometheus', 'Grafana'],
    highlights: [
      'Engineered a low-latency, high-throughput order matching engine with IPO seeding and event streaming over Redpanda.',
      'Processing internal trade events with PySpark and Apache Airflow into market analytics and historical data.',
      'Containerizing microservices orchestration with Docker and Kubernetes paired with Prometheus and Grafana for observability dashboards.'
    ],
    description: 'A stock market and algorithmic trading engine, with exchange mechanics built-in for human traders and bots. Stocks launch via IPO seeding (company name, initial price and share count), with all price movement driven by supply and demand across market and limit orders. Uses Go (Gin) for order matching and ledgers, Redis for book caching and Redpanda for event streaming.',
    thumbnail: '',
    gallery: [],
    links: {
      github: 'https://github.com/Im-1ucky/Stock-Sim/blob/main/README.md'
    }
  },
  {
    slug: 'tor-messenger',
    title: 'Tor-Routed Messenger',
    tagline: 'Decentralized peer-to-peer encrypted messaging application routed over Tor v3 onion services.',
    category: 'systems',
    priority: 2,
    status: 'wip',
    year: '2026',
    stack: ['Go', 'bine (Tor)', 'Kotlin', 'Compose Multiplatform'],
    highlights: [
      'Designed a Go networking core using bine to host v3 onion services and route P2P traffic over Tor.',
      'Building shared Android and desktop UI using Kotlin Multiplatform and Compose Multiplatform.',
      'Planning local-first storage (SQLDelight/SQLite) with encrypted, portable backup and restore.'
    ],
    description: 'A privacy-first, decentralized peer-to-peer messenger built to communicate without a central message server. Uses a shared Compose Multiplatform UI backed by a Go core that routes messages directly between peers via Tor v3 onion services, keeping chat history local on-device.',
    thumbnail: '',
    gallery: [],
    links: {
      github: 'https://github.com/Im-1ucky/Tormessenger/blob/main/README.md'
    }
  },
  {
    slug: 'sidebar-android',
    title: 'Sidebar: Access Launcher',
    tagline: 'Lightweight native Android overlay utility for quick app shortcuts, screenshots, screen recording and tools.',
    category: 'android',
    priority: 4,
    status: 'released',
    year: '2026',
    stack: ['Kotlin', 'Jetpack Compose', 'RoomDB'],
    highlights: [
      'Built a persistent edge-triggered overlay with app shortcuts, custom storage folders and MediaProjection capture/recording.',
      'Integrated screenshot capture, recording controls with quick access to pinned apps.',
      'Added area-selection cropping and a sketch overlay for freehand highlighting, plus touch pass-through so underlying apps stay usable.'
    ],
    description: 'Sidebar is a lightweight, non-root native Android utility built for quick multitasking. Accessible via an edge swipe gesture, it presents an instant floating drawer of pinned apps, quick toggles, alongside screenshot cropping, screen recording controls and lightweight annotation tools without blocking underlying navigation.',
    thumbnail: '/projects/sidebar/1.png',
    gallery: numberedGallery('sidebar', 5),
    links: {
      github: 'https://github.com/Im-1ucky/Sidebar/blob/main/README.md',
      apk: 'https://github.com/Im-1ucky/Sidebar/releases/latest'
    }
  },
  {
    slug: 'payment-git',
    title: 'PaymentGit',
    tagline: 'Offline Android finance tracker that auto detects transactions, loans and repayments from notifications and models them into git structure with branches and nodes.',
    category: 'android',
    priority: 4,
    status: 'released',
    year: '2026',
    stack: ['Kotlin', 'Jetpack Compose', 'RoomDB'],
    highlights: [
      'Models balances as branches, transactions as commits, loans as feature branches, and repayments as merges across workspaces.',
      'Parses bank SMS and NotificationListenerService alerts alongside tagging, categorization and time based summaries.',
      'Supports local Room storage and PDF export/import with embedded backup data.'
    ],
    description: 'An offline-first Android application that listens to incoming bank SMS and notification alerts, automatically parsing credits, debits, merchant names and balances. It uses weighted keywords to categorize transactions into custom spending buckets. All financial data is stored locally in RoomDB, ensuring absolute data privacy.',
    thumbnail: '/projects/trackit/1.png',
    gallery: numberedGallery('trackit', 6),
    links: {
      github: 'https://github.com/Im-1ucky/TrackIt/blob/main/README.md',
      apk: 'https://github.com/Im-1ucky/TrackIt/releases/latest'
    }
  },
  {
    slug: 'attendance-tracker',
    title: 'Attendance Tracker',
    tagline: 'Offline Flutter app for subject-wise attendance, requirement forecasts, 15-day logs and timetable storage.',
    category: 'android',
    priority: 4,
    status: 'released',
    year: '2025',
    stack: ['Flutter', 'Dart', 'SharedPreferences'],
    highlights: [
      'Tracks overall and subject-wise attendance with daily present/absent marking and future attendance predictions.',
      'Maintains a 15-day attendance log with analytics views and local timetable image storage.',
      'Runs completely offline with SharedPreferences persistence and distributes Android APKs via GitHub Releases.'
    ],
    description: 'Attendance Tracker is a lightweight Flutter app built for students to manage class schedules and attendance without a backend. It combines weekday subject setup, attendance forecasting, a 15-day history log, analytics and saved timetable images on top of local SharedPreferences storage.',
    thumbnail: '/projects/attendance/1.png',
    gallery: numberedGallery('attendance', 5),
    links: {
      github: 'https://github.com/Im-1ucky/Attendance_Tracker/blob/main/README.md',
      apk: 'https://github.com/Im-1ucky/Attendance_Tracker/releases/latest'
    }
  },
  {
    slug: 'linux-df',
    title: 'Linux dotfiles (Arch)',
    tagline: 'Minimal, keyboard-first Arch Linux desktop built around Niri and Hyprland with a centralized theme generator.',
    category: 'systems',
    priority: 3,
    status: 'released',
    year: '2026',
    stack: ['Bash', 'Shell', 'CSS', 'Lua', 'Niri', 'Hyprland'],
    highlights: [
      'Centralized theme engine that regenerates runtime configs for Niri, Waybar, SwayNC, Rofi, Kitty and Neovim from a single theme file and restores state on boot.',
      'Modular runtime scripts for audio, brightness, caffeine mode, screen locking, power management and live-to-repo synchronization.',
      'Reproducible installer with timestamped config backups and automated package lists across pacman, AUR, Flatpak and npm.'
    ],
    description: 'It is my personal Arch Linux desktop environment built around Niri as the primary Wayland compositor and Hyprland as an alternative. It pairs a terminal-first workflow (Kitty, LazyVim, Yazi) with a unified theme selector (Rofi), centralized shell scripts and a backup-safe install script for moving setups across machines.',
    thumbnail: '/projects/niri/1.png',
    gallery: numberedGallery('niri', 4),
    links: {
      github: 'https://github.com/Im-1ucky/niri-dotfiles/blob/main/README.md'
    }
  },
  {
    slug: 'linux-server',
    title: 'Headless Linux Server',
    tagline: 'Headless 24/7 Linux server with zero-trust WireGuard networking and cron-scheduled Go automation.',
    category: 'systems',
    priority: 3,
    status: 'live',
    year: '2026',
    stack: ['Go', 'SQLite', 'Bash', 'SSH'],
    highlights: [
      'Configured a self-recovering headless server (no root or container runtime) with SSH access.',
      'Architected a split compute pipeline: a Go + SQLite service scheduled via cron for concurrent JSON API polling and alerts, offloading heavy workloads to my workstation.',
      'Capable of self-hosting lightweight sites, dashboards and APIs locally or publicly via reverse tunneling without router port forwarding.',
    ],
    description: 'Started as an open-source contribution documenting persistent wireless ADB access and firmware-level receiver behaviour on constrained ARM hardware, then evolved into an always-on, low-power headless micro-server. Engineered around the absence of root access, Docker and swap memory, it supports lightweight web hosting and scheduled Go microservices over a zero-trust Tailscale (WireGuard) mesh with persistent state stored in SQLite.',
    thumbnail: '',
    gallery: [],
    links: {
      github: 'https://github.com/Im-1ucky/Micro-Server/blob/main/README.md',
      docs: 'https://github.com/naviyanka/EnableGreyedADB/tree/master/skyworth-hy0001',
      pr: 'https://github.com/naviyanka/EnableGreyedADB/pull/23'
    }
  }
];
