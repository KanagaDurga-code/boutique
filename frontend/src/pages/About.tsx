import Layout from '@/components/layout/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Award, Heart, Users, Clock } from 'lucide-react';
import heroBoutique from '@/assets/hero-boutique.jpg';

const values = [
  {
    icon: Award,
    title: 'Quality Craftsmanship',
    description: 'Every stitch is made with precision and care, ensuring the highest quality in every piece.'
  },
  {
    icon: Heart,
    title: 'Customer First',
    description: 'Your satisfaction is our priority. We work closely with you to bring your vision to life.'
  },
  {
    icon: Users,
    title: 'Expert Team',
    description: 'Our skilled tailors bring years of experience and expertise to every project.'
  },
  {
    icon: Clock,
    title: 'Timely Delivery',
    description: 'We respect your time and ensure your orders are delivered as promised.'
  }
];

export default function About() {
  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroBoutique}
            alt="Boutique"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-primary/90" />
        </div>
        <div className="boutique-container relative z-10 text-center">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
            About Soniya's Boutique
          </h1>
          <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">
            Your trusted destination for premium fabrics and expert tailoring services since 2010.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="boutique-section bg-background">
        <div className="boutique-container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-secondary font-medium uppercase tracking-wider text-sm">
                Our Story
              </span>
              <h2 className="font-serif text-3xl md:text-4xl font-semibold text-foreground mt-2 mb-6">
                A Legacy of Elegance
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Founded with a passion for fashion and a commitment to excellence, 
                  Soniya's Boutique has been serving the Chennai community for over 15 years. 
                  What started as a small tailoring shop has grown into a trusted destination 
                  for premium fabrics and custom stitching services.
                </p>
                <p>
                  We believe that every person deserves to wear clothes that fit perfectly 
                  and make them feel confident. That's why we combine traditional craftsmanship 
                  with modern designs to create outfits that are truly unique.
                </p>
                <p>
                  From elegant bridal lehengas to comfortable school uniforms, we cater to 
                  all your clothing needs with the same dedication and attention to detail.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl overflow-hidden">
                <img
                  src={heroBoutique}
                  alt="Our Boutique"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-primary text-primary-foreground p-6 rounded-xl">
                <div className="font-serif text-4xl font-bold text-secondary">15+</div>
                <div className="text-sm">Years of Excellence</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="boutique-section bg-muted/30">
        <div className="boutique-container">
          <div className="text-center mb-12">
            <span className="text-secondary font-medium uppercase tracking-wider text-sm">
              What We Stand For
            </span>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-foreground mt-2">
              Our Values
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <Card 
                key={value.title}
                className="text-center border-none animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardContent className="p-6">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mb-4">
                    <value.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-foreground mb-2">
                    {value.title}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {value.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
