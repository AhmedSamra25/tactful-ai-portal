import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Tactful AI — Lead Qualification Portal',
  description: 'Internal lead qualification and pipeline management for Tactful AI',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-bg">
        {children}
      </body>
    </html>
  )
}
