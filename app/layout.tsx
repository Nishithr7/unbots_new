import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Unbots',
  description: '3D ceramic toy characters',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
