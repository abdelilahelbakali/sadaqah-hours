"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { UserButton, useUser } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/lib/i18n"
import { Heart, Bell, User, Settings, Globe } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export function Navbar() {
  const { t, language, changeLanguage } = useI18n()
  const { isSignedIn } = useUser()
  const pathname = usePathname()

  const navigationItems = [
    { href: "/profile", label: t("nav.profile"), icon: User },
    { href: "/requests", label: t("nav.requests"), icon: Heart },
    { href: "/invites", label: t("nav.invites"), icon: Bell },
    { href: "/bookings", label: t("nav.bookings"), icon: Heart },
    { href: "/notifications", label: t("nav.notifications"), icon: Bell },
  ]

  const isActive = (href: string) => pathname.startsWith(href)

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2">
              <Heart className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold text-primary">{t("site.title")}</span>
            </Link>

            {isSignedIn && (
              <div className="hidden md:flex items-center space-x-1">
                {navigationItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link key={item.href} href={item.href}>
                      <Button 
                        variant={isActive(item.href) ? "secondary" : "ghost"}
                        size="sm"
                        className="h-9"
                      >
                        <Icon className="h-4 w-4 mr-2" />
                        {item.label}
                      </Button>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {/* Language Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => changeLanguage(language === "en" ? "nl" : "en")}
              className="hidden sm:flex"
            >
              <Globe className="h-4 w-4 mr-1" />
              {language.toUpperCase()}
            </Button>

            {isSignedIn ? (
              <div className="flex items-center space-x-3">
                <Link href="/settings">
                  <Button variant="ghost" size="icon">
                    <Settings className="h-4 w-4" />
                  </Button>
                </Link>
                <UserButton 
                  appearance={{
                    elements: {
                      avatarBox: "h-8 w-8"
                    }
                  }}
                />
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link href="/help">
                  <Button variant="ghost" size="sm">
                    {t("nav.help")}
                  </Button>
                </Link>
                <Link href="/sign-in">
                  <Button size="sm">
                    Sign In
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}