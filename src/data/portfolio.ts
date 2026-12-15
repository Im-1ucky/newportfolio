export interface Project {
  id: string;
  title: string;
  category: 'Full-Stack' | 'Android' | 'Systems';
  summary: string;
  architecture: string[];
  tech: string[];
  liveUrl?: string;
  githubUrl?: string;
  image?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  isoDate: string;
  type: 'Internship' | 'Leadership';
  highlights: string[];
}

export interface SkillGroup {
  id: string;
  label: string;
  items: string[];
}

export interface ActivityItem {
  id: string;
  title: string;
  event: string;
  date: string;
  detail: string;
}

export const profile = {
  name: 'Lakkam Lucky Reddy',
  shortName: 'Lucky Reddy',
  handle: 'Im-1ucky',
  role: 'Full-Stack & Android Developer',
  tagline:
    'Building scalable full-stack web platforms and Android applications with clean architecture.',
  location: 'Kurnool, India',
  email: 'luckymi11lite@gmail.com',
  github: 'https://github.com/Im-1ucky',
  linkedin: 'https://www.linkedin.com/in/lucky-reddy',
  portfolioUrl: 'https://im-1ucky.github.io/portfolio/',
  education: {
    degree: 'B.Tech in Computer Science Engineering',
    college: 'G. Pulla Reddy Engineering College (GPREC)',
    graduation: '2027',
  },
  terminal: {
    user: 'lucky@dev',
    path: '~/portfolio',
  },
};

export const skillGroups: SkillGroup[] = [
  {
    id: 'languages',
    label: '01 // LANGUAGES',
    items: ['TypeScript', 'Go', 'Kotlin', 'SQL', 'Python', 'JavaScript', 'C', '/C++', 'Bash', 'Java'],
  },
  {
    id: 'fullstack',
    label: '02 // FULL-STACK WEB',
    items: ['React.js', 'Next.js', 'Node.js', 'Express', 'PostgreSQL', 'Prisma'],
  },
  {
    id: 'android',
    label: '03 // ANDROID',
    items: ['Jetpack Compose', 'RoomDB', 'Android SDK', 'Material 3'],
  },
  {
    id: 'devops',
    label: '04 // DEVOPS & SYSTEMS',
    items: ['Docker', 'Linux', 'Git', 'GitHub Actions', 'Cloudflare Workers'],
  },
];

export const projects: Project[] = [
  {
    id: 'the-estate',
    title: 'The Estate — Resort Booking & Management Platform',
    category: 'Full-Stack',
    summary:
      'Full-stack hotel booking and property operations platform with live room availability, promotional pricing, and role-based admin dashboards.',
    architecture: [
      'Engineered end-to-end reservation and checkout workflows backed by PostgreSQL and Prisma ORM.',
      'Built role-based access control (RBAC) dashboards for staff and administrators alongside AI-assisted guest enquiry management.',
      'Deployed frontend on Vercel and backend APIs on Railway with automated schema migrations.',
    ],
    tech: ['Next.js', 'React.js', 'Node.js', 'Express', 'PostgreSQL', 'Prisma'],
    liveUrl: 'https://resort-ten-beta.vercel.app',
    githubUrl: 'https://github.com/Im-1ucky',
  },
  {
    id: 'gprec-tnp',
    title: 'GPREC Training & Placement Cell Portal',
    category: 'Full-Stack',
    summary:
      'Official placement portal for G. Pulla Reddy Engineering College featuring dynamic recruitment announcements, staff moderation, and traffic analytics.',
    architecture: [
      'Built responsive React frontend deployed on Cloudflare Workers edge infrastructure.',
      'Implemented staff role permissions, pinned announcements with automatic link parsing, and real-time analytics dashboards.',
      'Automated builds and deployments via GitHub Actions CI/CD pipelines.',
    ],
    tech: ['React.js', 'Cloudflare Workers', 'JavaScript', 'GitHub Actions'],
    liveUrl: 'https://tnp-website.tnpwebsite2026.workers.dev',
    githubUrl: 'https://github.com/Im-1ucky',
  },
  {
    id: 'banking-reader',
    title: 'Native Android Transaction & Banking Reader',
    category: 'Android',
    summary:
      'Offline-first Android utility that parses banking notifications to automatically categorize financial credits and debits.',
    architecture: [
      'Designed sender validation and weighted keyword-scoring heuristics to classify transactional notifications accurately.',
      'Persisted structured transaction histories locally using RoomDB and built reactive UI views in Jetpack Compose.',
    ],
    tech: ['Kotlin', 'Jetpack Compose', 'RoomDB', 'Android SDK'],
    githubUrl: 'https://github.com/Im-1ucky',
  },
  {
    id: 'sidebar-android',
    title: 'Sidebar — Native Android Quick-Access Launcher',
    category: 'Android',
    summary:
      'Lightweight native Android overlay utility providing instant gesture-driven access to pinned apps and tools.',
    architecture: [
      'Built modular UI components in Jetpack Compose with local state persistence via RoomDB.',
      'Optimized background service lifecycle and touch responsiveness for low-overhead daily usage.',
    ],
    tech: ['Kotlin', 'Jetpack Compose', 'RoomDB'],
    githubUrl: 'https://github.com/Im-1ucky',
  },
];

export const experiences: ExperienceItem[] = [
  {
    id: 'devit',
    role: 'Web Development Intern',
    organization: 'DevIT (HippocampOS Platform)',
    period: '2026',
    isoDate: '2026-11',
    type: 'Internship',
    highlights: [
      'Designed UI/UX assets and built responsive frontend interfaces for the HippocampOS web platform.',
      'Contributed to architectural discussions around backend workflows and API integrations.',
    ],
  },
  {
    id: 'zaalima',
    role: 'Web Development Intern',
    organization: 'Zaalima Development Pvt. Ltd.',
    period: '2026',
    isoDate: '2026-09',
    type: 'Internship',
    highlights: [
      'Developed full-stack web features and responsive client components following modern engineering workflows.',
    ],
  },
  {
    id: 'tnp-coordinator',
    role: 'Training & Placement Cell Coordinator',
    organization: 'G. Pulla Reddy Engineering College (GPREC)',
    period: '2025 — Present',
    isoDate: '2025-08',
    type: 'Leadership',
    highlights: [
      'Coordinated campus recruitment drives and engineered the official T&P web portal used by students and placement staff.',
    ],
  },
];

export const activities: ActivityItem[] = [
  {
    id: 'hackindia',
    title: 'National Hackathon Competitor (Team Dev Dynasty)',
    event: 'HackIndia — AgentVerse & Spark 11',
    date: '2026',
    detail: 'Competed in national AI & full-stack hackathon tracks building rapid functional prototypes.',
  },
  {
    id: 'innov8',
    title: 'Registered Delegate — Wall Street & Deal or No Deal',
    event: "INNOV8 '26 (Kurnool)",
    date: 'Feb 2026',
    detail: 'Participated in strategy, product pitching, and financial simulation tracks.',
  },
];
