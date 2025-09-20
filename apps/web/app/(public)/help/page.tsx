"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useI18n } from "@/lib/i18n"
import { Shield, Users, Heart, Clock, HelpCircle, AlertCircle } from "lucide-react"

export default function HelpPage() {
  const { t } = useI18n()

  const faqs = [
    {
      question: "What is Sadaqah Hours?",
      answer: "Sadaqah Hours connects professionals who want to offer their expertise as sadaqah (voluntary charity) with individuals and families who need professional help but may not be able to afford it."
    },
    {
      question: "How does the matching process work?",
      answer: "When you create a help request, our system matches you with professionals based on your needs, location, availability, language preferences, and safeguarding requirements."
    },
    {
      question: "Is there any cost involved?",
      answer: "The professional services are provided as sadaqah (free of charge). However, beneficiaries are responsible for any materials or expenses required for the service."
    },
    {
      question: "How do you ensure safety and modesty?",
      answer: "We have built-in safeguarding features including gender pairing preferences, mahram requirements when needed, and verification processes for all professionals."
    },
    {
      question: "What kinds of help are available?",
      answer: "Our professionals offer help in various fields including legal advice, tax assistance, business consulting, educational support, healthcare guidance, and more."
    },
    {
      question: "How are professionals verified?",
      answer: "All professionals go through a verification process including credential checks, background verification, and reference validation before joining the platform."
    }
  ]

  const safeguardingPrinciples = [
    {
      icon: Shield,
      title: "Identity Verification",
      description: "All professionals undergo thorough identity and credential verification before joining the platform."
    },
    {
      icon: Users,
      title: "Gender Pairing",
      description: "Flexible options for same-gender matching with consideration for real need situations and mahram requirements."
    },
    {
      icon: Heart,
      title: "Community Guidelines",
      description: "Clear guidelines based on Islamic principles of respectful interaction and professional conduct."
    },
    {
      icon: Clock,
      title: "Session Monitoring",
      description: "All sessions are logged with start/stop times and completion confirmations for transparency."
    }
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Help & Support</h1>
          <p className="text-xl text-muted-foreground">
            Everything you need to know about using Sadaqah Hours safely and effectively
          </p>
        </div>

        {/* Safeguarding Section */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4 flex items-center justify-center">
              <Shield className="w-8 h-8 mr-3 text-primary" />
              Safeguarding & Modesty
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Your safety and comfort are our top priorities. Here's how we ensure a secure and respectful environment.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {safeguardingPrinciples.map((principle, index) => {
              const Icon = principle.icon
              return (
                <Card key={index} className="card-hover">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <CardTitle className="text-lg">{principle.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">
                      {principle.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <Card className="bg-yellow-50 border-yellow-200">
            <CardHeader>
              <CardTitle className="flex items-center text-yellow-800">
                <AlertCircle className="w-5 h-5 mr-2" />
                Important Safeguarding Notice
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-yellow-800 space-y-2">
                <p>• All sessions should be conducted in appropriate settings (public spaces for in-person meetings, or with family members nearby)</p>
                <p>• If you feel uncomfortable at any point, you have the right to end the session immediately</p>
                <p>• Report any inappropriate behavior or concerns through our platform immediately</p>
                <p>• For situations requiring mahram presence, this should be arranged before the session begins</p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* FAQ Section */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4 flex items-center justify-center">
              <HelpCircle className="w-8 h-8 mr-3 text-primary" />
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Card key={index} className="card-hover">
                <CardHeader>
                  <CardTitle className="text-lg">{faq.question}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {faq.answer}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Contact Section */}
        <section>
          <Card className="bg-gradient-trust text-trust-foreground">
            <CardHeader>
              <CardTitle className="text-2xl text-center">Still Have Questions?</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="mb-4 opacity-90">
                Our support team is here to help you navigate the platform safely and effectively.
              </p>
              <div className="space-y-2">
                <p><strong>Email:</strong> support@sadaqahhours.org</p>
                <p><strong>Emergency:</strong> If you encounter any safety concerns, contact us immediately</p>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}