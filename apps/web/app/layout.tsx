import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'FoodDealFinder — Find Restaurant Deals Near You',
  description: 'Discover the best restaurant, pub, and takeaway deals in the UK. Search by vibe, day, and meal period.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-gray-900 antialiased">
        <header className="border-b border-gray-100 bg-white sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
            <a href="/" className="font-bold text-xl text-brand-600">
              FoodDealFinder
            </a>
            <nav className="flex gap-6 text-sm text-gray-600">
              <a href="/deals" className="hover:text-brand-600 transition-colors">Find Deals</a>
              <a href="/submit" className="hover:text-brand-600 transition-colors">Submit a Deal</a>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="border-t border-gray-100 mt-16 py-8 text-center text-sm text-gray-400">
          FoodDealFinder &mdash; UK restaurant &amp; takeaway deals
        </footer>
      </body>
    </html>
  )
}
