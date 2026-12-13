import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ELF COUNCIL — Three Elves. Three Opinions. One Santa.',
  description:
    'An interactive AI-powered Christmas workshop where Oliver, Holly, and Jingles debate your gift options before Santa makes the final call.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#102D25] text-[#FFF7E9] font-sans selection:bg-[#D8AC60]/30 selection:text-[#FDFCF8] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
