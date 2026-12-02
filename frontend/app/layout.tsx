import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ServerWakeNotice } from "@/components/server-wake-notice"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  title: "Task Manager",
  description: "Gestión de tareas personal",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="antialiased">
        {children}
        <ServerWakeNotice />
      </body>
    </html>
  )
}
