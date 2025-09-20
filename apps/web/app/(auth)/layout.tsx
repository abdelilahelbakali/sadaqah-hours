import { auth } from "@clerk/nextjs"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/layout/navbar"

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { userId } = auth()
  
  if (!userId) {
    redirect("/sign-in")
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  )
}