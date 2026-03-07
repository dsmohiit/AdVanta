import './globals.css';
import Providers from '@/components/providers';

export const metadata = {
  title: 'BidFulx Media',
  description: 'AdTech monetization platform for developers, advertisers, and admins.',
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
