import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { profile, skillGroups } from '@/data/portfolio';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(profile.portfolioUrl),
  title: `${profile.shortName} | ${profile.role}`,
  description: `${profile.name} — ${profile.education.degree} at ${profile.education.college}. ${profile.tagline}`,
  keywords: [
    profile.name,
    profile.shortName,
    'Full-Stack Developer',
    'Native Android Developer',
    'React.js',
    'Next.js',
    'TypeScript',
    'Kotlin',
    'Jetpack Compose',
    'Go',
    'PostgreSQL',
  ],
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
    },
  };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#1c1c1e] text-[#f4f4f5] font-sans selection:bg-[#22c55e] selection:text-black">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
