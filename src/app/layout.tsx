import type { Metadata } from 'next';
import './globals.css';
import './kitchen.css';
export const metadata: Metadata = { title: { default: 'Daylog · 나만의 레시피 노트', template: '%s · Daylog' }, description: '영상과 웹에서 발견한 요리를 모으고, 나의 주방에서 다시 만드는 개인 레시피 노트', robots: { index: false, follow: false } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="ko"><body>{children}</body></html>; }
