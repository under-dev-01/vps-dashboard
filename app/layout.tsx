import './globals.css'

export const metadata = { title: 'VPS Dashboard' }
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="fr"><body className="bg-gray-50 text-gray-900">{children}</body></html>
}
