import { Building2, Users, MapPin, Shield, Star, Target } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AboutPage() {
  const features = [
    {
      icon: MapPin,
      title: "Tanzania Wide Coverage",
      description: "Properties available across all major cities and regions in Tanzania",
      color: "text-blue-600"
    },
    {
      icon: Users,
      title: "Verified Agents",
      description: "All our agents are verified and licensed to ensure trustworthy service",
      color: "text-green-600"
    },
    {
      icon: Shield,
      title: "Secure Transactions",
      description: "Safe and secure payment processing with M-Pesa integration",
      color: "text-purple-600"
    },
    {
      icon: Star,
      title: "Premium Properties",
      description: "Handpicked selection of high-quality properties and real estate",
      color: "text-yellow-600"
    }
  ];

  const stats = [
    { label: "Properties Listed", value: "10,000+" },
    { label: "Verified Agents", value: "500+" },
    { label: "Happy Customers", value: "50,000+" },
    { label: "Cities Covered", value: "20+" }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 to-accent/10 py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              About SmartDalaliTZ
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Tanzania's leading real estate platform connecting property seekers with trusted agents and premium properties across the nation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/properties">
                <Button size="lg" className="gap-2">
                  <Building2 className="h-5 w-5" />
                  Browse Properties
                </Button>
              </Link>
              <Link href="/contact">
                <Button variant="outline" size="lg">
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Our Mission</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              To revolutionize Tanzania's real estate market by providing a transparent, efficient, and trustworthy platform that connects property seekers with verified agents and premium properties, making the process of buying, selling, and renting properties seamless and secure.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold mb-4">Why Choose SmartDalaliTZ?</h3>
              <p className="text-muted-foreground mb-6">
                We are committed to transforming the real estate experience in Tanzania through innovation, trust, and exceptional service. Our platform is designed to meet the unique needs of the Tanzanian property market.
              </p>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Target className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold">Focused on Tanzania</h4>
                    <p className="text-sm text-muted-foreground">
                      Deep understanding of local market dynamics and regulations
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold">Trust & Security</h4>
                    <p className="text-sm text-muted-foreground">
                      Verified agents and secure payment processing
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold">Community Driven</h4>
                    <p className="text-sm text-muted-foreground">
                      Built by Tanzanians, for Tanzanians
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <Card key={index} className="text-center">
                  <CardHeader>
                    <div className={`mx-auto mb-2 ${feature.color}`}>
                      <feature.icon className="h-8 w-8" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Our Values</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Trust</h3>
                <p className="text-muted-foreground">
                  Building trust through transparency, verified agents, and secure transactions
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Excellence</h3>
                <p className="text-muted-foreground">
                  Delivering exceptional service and premium quality properties
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Community</h3>
                <p className="text-muted-foreground">
                  Supporting local communities and fostering meaningful connections
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready to Find Your Dream Property?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join thousands of satisfied customers who have found their perfect property through SmartDalaliTZ.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/properties">
                <Button size="lg" className="gap-2">
                  <Building2 className="h-5 w-5" />
                  Start Searching
                </Button>
              </Link>
              <Link href="/signup">
                <Button variant="outline" size="lg">
                  Create Account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}