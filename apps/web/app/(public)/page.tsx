"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useI18n } from "@/lib/i18n"
import { Heart, Users, Shield, Clock, CheckCircle, Star } from "lucide-react"

export default function HomePage() {
  const { t } = useI18n()

  const features = [
    {
      icon: Users,
      title: "Professional Network",
      description: "Connect with verified professionals across various fields"
    },
    {
      icon: Shield,
      title: "Safe & Secure",
      description: "Built-in safeguarding and modesty considerations"
    },
    {
      icon: Clock,
      title: "Flexible Scheduling",
      description: "Book sessions that work with your availability"
    },
    {
      icon: CheckCircle,
      title: "Quality Assured",
      description: "Review system ensures high-quality help"
    }
  ]

  const testimonials = [
    {
      name: "Sarah Ahmed",
      role: "Beneficiary",
      content: "Found excellent legal advice when I needed it most. The professional was knowledgeable and respectful.",
      rating: 5
    },
    {
      name: "Omar Hassan",
      role: "Professional",
      content: "Meaningful way to give back to the community using my accounting skills. Very rewarding experience.",
      rating: 5
    }
  ]

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="hero-gradient geometric-pattern relative py-20 px-4">
        <div className="container mx-auto text-center relative z-10">
          <div className="animate-fade-in">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">
              {t("hero.title")}
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              {t("hero.subtitle")}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/onboarding?role=beneficiary">
                <Button variant="hero" size="xl" className="w-full sm:w-auto">
                  <Heart className="w-5 h-5 mr-2" />
                  {t("hero.cta.request")}
                </Button>
              </Link>
              <Link href="/onboarding?role=professional">
                <Button variant="trust" size="xl" className="w-full sm:w-auto">
                  <Users className="w-5 h-5 mr-2" />
                  {t("hero.cta.offer")}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How Sadaqah Hours Works
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A trusted platform connecting those who need help with professionals who want to give back
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <Card key={index} className="card-hover text-center">
                  <CardHeader>
                    <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Process Steps */}
      <section className="py-16 px-4 bg-secondary/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Simple 3-Step Process</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">
                1
              </div>
              <h3 className="text-xl font-semibold mb-2">Create Request</h3>
              <p className="text-muted-foreground">Describe what kind of help you need and your preferences</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-trust text-trust-foreground flex items-center justify-center text-2xl font-bold">
                2
              </div>
              <h3 className="text-xl font-semibold mb-2">Get Matched</h3>
              <p className="text-muted-foreground">We suggest the best professional matches based on your needs</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-ocean text-ocean-foreground flex items-center justify-center text-2xl font-bold">
                3
              </div>
              <h3 className="text-xl font-semibold mb-2">Get Help</h3>
              <p className="text-muted-foreground">Schedule and receive professional help from qualified experts</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">What Our Community Says</h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="card-hover">
                <CardHeader>
                  <div className="flex items-center space-x-1 mb-2">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-gold text-gold" />
                    ))}
                  </div>
                  <CardDescription className="text-base italic">
                    "{testimonial.content}"
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-sm">
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-muted-foreground">{testimonial.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-gradient-trust text-trust-foreground">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join our community of professionals and beneficiaries making a positive impact together
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/onboarding?role=beneficiary">
              <Button variant="secondary" size="xl" className="w-full sm:w-auto">
                <Heart className="w-5 h-5 mr-2" />
                I Need Help
              </Button>
            </Link>
            <Link href="/onboarding?role=professional">
              <Button variant="outline" size="xl" className="w-full sm:w-auto border-white text-white hover:bg-white hover:text-trust-foreground">
                <Users className="w-5 h-5 mr-2" />
                I Want to Help
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t bg-background">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Heart className="h-6 w-6 text-primary" />
              <span className="text-lg font-semibold">{t("site.title")}</span>
            </div>
            
            <div className="flex items-center space-x-6 text-sm text-muted-foreground">
              <Link href="/help" className="hover:text-foreground transition-colors">
                {t("nav.help")}
              </Link>
              <Link href="/privacy" className="hover:text-foreground transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">
                Terms of Service
              </Link>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t text-center text-sm text-muted-foreground">
            <p>&copy; 2024 Sadaqah Hours. Built with ❤️ for the community.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}