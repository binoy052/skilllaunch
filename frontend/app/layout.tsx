import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SkillLaunch — Turn Your Skills Into a Thriving Business',
  description: 'India\'s premier micro-business enablement platform. Discover business ideas, follow structured roadmaps, connect with mentors, and launch your entrepreneurial journey.',
  keywords: ['micro business', 'India', 'skill development', 'entrepreneurship', 'startup'],
  openGraph: {
    title: 'SkillLaunch',
    description: 'Turn Your Skills Into a Thriving Business',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="bg-[#0A0A0F] text-white antialiased min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
