import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Check, Calendar, Sparkles, Monitor, Star, ArrowRight, Shield, Award } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CyberButton } from "@/components/ui/cyber-button"
import Header from "@/components/Header"
import Footer from "@/components/Footer"
import BookingForm from "@/components/BookingForm"
import { ServiceHighlights, ServiceGames, EventPhotoCollage, ServiceJourney, ServiceReviews } from "@/components/services/ServiceSections"
import { GALLERY } from "@/lib/event-photos"

// Re-fetch gallery photos at most once an hour so new event photos appear automatically
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Corporate Event Entertainment Cape Town | Premium VR Hire',
  description: 'Elevate your corporate events in Cape Town with premium mobile Virtual Reality hire. Ideal for year-end parties, product launches, and event entertainment.',
  alternates: {
    canonical: '/corporate-events',
  },
  openGraph: {
    title: 'Corporate Event Entertainment Cape Town | Premium VR Hire',
    description: 'Provide futuristic, premium event entertainment for your Cape Town corporate function. Multiplayer gaming setups and large spectator screens delivered.',
    url: 'https://virtualrealityguyz.co.za/corporate-events',
    images: [{ url: '/images/vr-corporate.jpg', alt: 'Corporate Event Entertainment Cape Town' }],
  }
}

export default function CorporateEventsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Corporate Event VR Entertainment",
    "serviceType": "Event Entertainment",
    "provider": {
      "@type": "LocalBusiness",
      "name": "Virtual Reality Guys",
      "image": "https://virtualrealityguyz.co.za/images/logo.png",
      "telephone": "+27717800323",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Cape Town",
        "addressRegion": "Western Cape",
        "addressCountry": "ZA"
      }
    },
    "areaServed": {
      "@type": "Place",
      "name": "Cape Town and surrounding Western Cape suburbs"
    },
    "description": "High-capacity virtual reality setups for large-scale corporate functions, conferences, end-of-year celebrations, and trade shows in Cape Town."
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What kinds of corporate events do you cater to?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "We cater to a wide range of corporate functions in Cape Town, including year-end parties, product launches, conferences, trade shows, office openings, and company family fun days."
        }
      },
      {
        "@type": "Question",
        "name": "How do you handle crowd flow and throughput at busy events?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "For high-traffic events, we focus on shorter, high-impact experiences (e.g., 2-3 minutes per player) like rhythm games or simulator rides. Our trained supervisors manage the queue efficiently, keeping wait times low and engagement high."
        }
      },
      {
        "@type": "Question",
        "name": "Is branding available for our company event?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, we can work with you to display company logos on secondary spectator displays, custom in-game leaderboard names, and match our physical setup styling to your brand colors."
        }
      }
    ]
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://virtualrealityguyz.co.za"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Corporate Events",
        "item": "https://virtualrealityguyz.co.za/corporate-events"
      }
    ]
  };

  return (
    <div className="min-h-screen bg-transparent text-foreground relative z-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Header />

      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden pt-32 pb-16">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/vr-corporate.jpg"
            alt="Corporate Event Entertainment Cape Town"
            fill
            className="object-cover opacity-20"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="px-4 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold tracking-wider uppercase inline-block">
            Immersive Corporate Event Entertainment
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight text-balance">
            Corporate <span className="text-primary">Events</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            Wow your clients, colleagues, and guests. We provide high-end, turn-key mobile VR setups that add a major "wow factor" to year-end parties, launches, and trade shows across Cape Town.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <CyberButton href="#booking" size="lg" variant="primary">
              Request Event Proposal
            </CyberButton>
            <CyberButton href="/vr-team-building" size="lg" variant="secondary">
              Explore Team Building
            </CyberButton>
          </div>
        </div>
      </section>

      <ServiceHighlights
        items={[
          { icon: "games", value: "60+ games", label: "Crowd-pleasing VR titles" },
          { icon: "users", value: "Up to 50+ guests", label: "Scales to big functions" },
          { icon: "shield", value: "Sanitised & supervised", label: "Every headset, every player" },
          { icon: "star", value: "5★ on Google", label: "Real client reviews" },
        ]}
      />

      {/* Value Propositions */}
      <section className="py-20 bg-background/50 border-t border-border/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-balance">
            Premium VR Entertainment Engineered for Corporate Venues
          </h2>
          <div className="grid md:grid-cols-3 gap-8 text-left">
            
            <div className="bg-secondary/40 border border-border/50 p-8 rounded-2xl relative overflow-hidden group">
              <Calendar className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Year-End Functions</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Add an unforgettable highlight to your annual celebration. Great for getting managers, staff, and directors playing and laughing together.
              </p>
            </div>

            <div className="bg-secondary/40 border border-border/50 p-8 rounded-2xl relative overflow-hidden group">
              <Monitor className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Trade Shows & Launches</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Draw massive crowds directly to your exhibition stand. Use the immersive visual power of VR to engage visitors and generate leads.
              </p>
            </div>

            <div className="bg-secondary/40 border border-border/50 p-8 rounded-2xl relative overflow-hidden group">
              <Sparkles className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Interactive Brand Feeds</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Perfect for showcasing your modern tech-savvy culture. Broaden your appeal with high-tech spectator setups and tournament brackets.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Featured VR experiences → catalogue */}
      <ServiceGames
        eyebrow="Crowd favourites"
        title="Experiences that pull a crowd at any function"
        subtitle="Year-end functions, product launches and expos all have one thing in common: a queue forms the moment guests see these on the big screen."
        gameIds={["beat-saber", "richies-plank", "formula-x", "rollercoasters-coastal", "everest-vr", "space-pirate", "the-blue", "escape-room"]}
      />

      {/* Testimonials */}
      <section className="py-20 border-t border-border/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl sm:text-4xl font-bold text-balance">
                High Capacity, Maximum Safety, Strict Cleanliness
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                We know how important smooth logistics and event safety are to corporate hosts. Whether you're organizing a grand year-end function, a high-profile product launch, an industry conference, or a busy trade show, we ensure your entertainment stands out. Our team sets up professional safety zoning with velvet-style barrier markers, handles crowd management with precision for large events, and enforces a strict single-use headset cleaning protocol using premium medical-grade sanitizing wipes.
              </p>
              
              <ul className="space-y-3 font-semibold text-sm">
                <li className="flex items-center gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0" />
                  <span>Interactive leaderboard setups for competitive year-end awards</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0" />
                  <span>Live visual screens showing what the active player sees in real time</span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="h-5 w-5 text-primary shrink-0" />
                  <span>Public liability cover and expert supervisors managing every event</span>
                </li>
              </ul>
            </div>

            <EventPhotoCollage categories={[GALLERY.public, GALLERY.personal]} />


          </div>
          
          <div className="flex flex-wrap gap-3 mt-12 pt-8 border-t border-border/30">
            <div className="w-full mb-4">
              <Link href="/vr-team-building" className="text-primary font-semibold hover:underline">
                Looking for team building? See our VR Team Building packages &rarr;
              </Link>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/mobile-vr-hire">Mobile VR Hire <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/family-fun-day-experiences">Family Fun Days <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      <ServiceJourney
        title="From booking to wow, we handle it all"
        steps={[
          { title: "Brief us", text: "Share your event date, venue, guest numbers and vibe. We recommend the right setup and send a formal quote." },
          { title: "Seamless setup", text: "We arrive early, mark safe play zones and connect live gameplay feeds to a spectator screen." },
          { title: "Guests play", text: "Supervisors onboard every guest in seconds, manage the queue and run optional leaderboard challenges." },
          { title: "Discreet pack-down", text: "When the function winds down we sanitise and pack away quickly and quietly." },
        ]}
      />

      <ServiceReviews prefer={["service", "birthday"]} title="What hosts say about working with us" />

      {/* FAQs */}
      <section className="py-20 bg-background/50 border-y border-border/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <h2 className="text-3xl font-bold text-center">Event Entertainment FAQs</h2>
          <div className="space-y-6">
            
            <div className="bg-secondary/30 p-6 rounded-xl border border-border">
              <h3 className="font-bold text-lg text-foreground">What kinds of corporate events do you cater to?</h3>
              <p className="text-muted-foreground text-sm mt-2">
                We cater to a wide range of corporate functions in Cape Town, including year-end parties, product launches, conferences, trade shows, office openings, and company family fun days.
              </p>
            </div>

            <div className="bg-secondary/30 p-6 rounded-xl border border-border">
              <h3 className="font-bold text-lg text-foreground">How do you handle crowd flow and throughput at busy events?</h3>
              <p className="text-muted-foreground text-sm mt-2">
                For high-traffic events, we focus on shorter, high-impact experiences (e.g., 2-3 minutes per player) like rhythm games or simulator rides. Our trained supervisors manage the queue efficiently, keeping wait times low and engagement high.
              </p>
            </div>

            <div className="bg-secondary/30 p-6 rounded-xl border border-border">
              <h3 className="font-bold text-lg text-foreground">Is branding available for our company event?</h3>
              <p className="text-muted-foreground text-sm mt-2">
                Yes, we can work with you to display company logos on secondary spectator displays, custom in-game leaderboard names, and match our physical setup styling to your brand colors.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Booking Form */}
      <section id="booking" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <h2 className="text-4xl font-bold">Secure Premium Entertainment for Your Event</h2>
            <p className="text-muted-foreground leading-relaxed">
              Dates during year-end function seasons (October - December) book out months in advance. Get in touch early to discuss package options and secure standard-setting entertainment for your Cape Town corporate function.
            </p>
            <div className="space-y-4 font-semibold text-sm">
              <p className="flex items-center gap-2">
                <Check className="h-5 w-5 text-primary" />
                <span>Responsive local coordination in Western Cape</span>
              </p>
              <p className="flex items-center gap-2">
                <Check className="h-5 w-5 text-primary" />
                <span>Scalable setups from 2 up to 10 VR headset stations</span>
              </p>
            </div>
          </div>

          <BookingForm defaultType="corporate" />
        </div>
      </section>

      <Footer />
    </div>
  )
}
