import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Seoul Trip · Travel Journal', description: 'Personal Seoul travel itinerary' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="zh-Hant"><body>{children}</body></html>; }
