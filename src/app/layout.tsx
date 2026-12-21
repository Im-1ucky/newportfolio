import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { profile, skillGroups } from '@/data/portfolio';
import { PROJECTS } from '@/data/projects';
import { KeyboardNavProvider } from '@/components/KeyboardNav';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const viewport: Viewport = {
  themeColor: '#1c1c1e',
};

export const metadata: Metadata = {
  metadataBase: new URL(profile.portfolioUrl),
  title: {
    default: `${profile.shortName} | ${profile.role}`,
    template: `%s | ${profile.shortName}`,
  },
  description: `${profile.name} — ${profile.education.degree} at ${profile.education.college}. ${profile.tagline}`,
  keywords: Array.from(
    new Set([
      profile.name,
      profile.shortName,
      profile.role,
      'Full-Stack Developer',
      'Android Developer',
      'Systems & Linux',
      'Cloudflare Workers',
      'Docker',
      'Terraform',
      'SQLite',
      'Tailscale',
      ...skillGroups.flatMap((group) => group.items),
    ])
  ),
  authors: [{ name: profile.name, url: profile.github }],
  openGraph: {
    title: `${profile.shortName} | ${profile.role}`,
    description: profile.tagline,
    url: profile.portfolioUrl,
    siteName: `${profile.shortName} Portfolio`,
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${profile.shortName} | ${profile.role}`,
    description: profile.tagline,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: profile.name,
      alternateName: profile.shortName,
      jobTitle: profile.role,
      description: profile.tagline,
      url: profile.portfolioUrl,
      email: `mailto:${profile.email}`,
      sameAs: [profile.github, profile.linkedin],
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: profile.education.college,
      },
      knowsAbout: skillGroups.flatMap((group) => group.items),
      hasPart: PROJECTS.map((project) => ({
        '@type': 'SoftwareSourceCode',
        name: project.title,
        description: project.tagline,
        url:
          project.links?.live ||
          project.links?.github ||
          project.links?.pr ||
          profile.portfolioUrl,
        ...(project.links?.github && { codeRepository: project.links.github }),
        programmingLanguage: project.stack,
      })),
    },
  };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg-primary text-text-primary font-sans selection:bg-accent selection:text-bg-primary">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <KeyboardNavProvider>{children}</KeyboardNavProvider>
      </body>
    </html>
  );
}
