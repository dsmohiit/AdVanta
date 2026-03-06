import './globals.css';
import Providers from '@/components/providers';

export const metadata = {
  title: 'AdVanta',
  description: 'AdTech monetization platform MVP for developers, advertisers, and admins.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans text-ink antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

