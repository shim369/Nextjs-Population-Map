import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'JINKO 3D｜日本の人口を地形で見る',
  description: '47都道府県の人口を3Dの柱で表し、スクロールで100年の変化をたどる人口データビジュアライゼーション。データは政府統計の総合窓口（e-Stat）。',
}

export const viewport: Viewport = {
  themeColor: '#04060d',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body className={inter.variable}>{children}</body>
    </html>
  )
}
