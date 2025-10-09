"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { UserButton, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { Heart, Bell, User, Settings, Globe, Briefcase } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export function Navbar() {
  const { t, language, changeLanguage } = useI18n();
  const { isSignedIn } = useUser();
  const pathname = usePathname();

  const navigationItems: { href: Route; label: string; icon: LucideIcon }[] = [
    { href: "/profile" as Route,      label: t("nav.profile"),      icon: User },
    { href: "/requests" as Route,     label: t("nav.requests"),     icon: Heart },
    // NEW: Offers in navbar (marketplace/own offer landing)
    { href: "/offers" as Route,       label: "Offers",              icon: Briefcase },
    { href: "/invites" as Route,      label: t("nav.invites"),      icon: Bell },
    { href: "/bookings" as Route,     label: t("nav.bookings"),     icon: Heart },
    { href: "/notifications" as Route,label: t("nav.notifications"),icon: Bell },
  ];

  const isActive = (href: string) => pathname.startsWith(href);

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href={"/" as Route} className="flex items-center space-x-2">
              <Heart className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold text-primary">Sadaqah Hours</span>
            </Link>

            {isSignedIn && (
              <div className="hidden md:flex items-center space-x-1">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link key={item.href} href={item.href}>
                      <Button
                        variant={isActive(item.href as unknown as string) ? "secondary" : "ghost"}
                        size="sm"
                        className="h-9"
                      >
                        <Icon className="h-4 w-4 mr-2" />
                        {item.label}
                      </Button>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center space-x-4">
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
                <Link href={"/settings" as Route}>
                  <Button variant="ghost" size="icon">
                    <Settings className="h-4 w-4" />
                  </Button>
                </Link>
                <UserButton appearance={{ elements: { avatarBox: "h-8 w-8" } }} />
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link href={"/help" as Route}>
                  <Button variant="ghost" size="sm">
                    {t("nav.help")}
                  </Button>
                </Link>
                <Link href={"/sign-in" as Route}>
                  <Button size="sm">Sign In</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

