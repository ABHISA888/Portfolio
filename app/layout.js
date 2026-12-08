import './globals.css'
import { Outfit } from 'next/font/google'

const outfit = Outfit({ subsets: ['latin'] })

export const metadata = {
    title: 'Abhinivesh - Full Stack Developer',
    description: 'Portfolio of Abhinivesh S - Full Stack Developer specializing in modern web technologies',
}

export const viewport = {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
}

export default function RootLayout({ children }) {
    return (
        <html lang="en" className="relative">
            <body className={outfit.className}>{children}</body>
        </html>
    )
}
