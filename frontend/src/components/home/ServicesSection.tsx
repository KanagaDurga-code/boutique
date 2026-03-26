import { Scissors, Shirt, GraduationCap, Ruler } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const services = [
  {
    icon: Scissors,
    title: 'Custom Stitching',
    description: 'Get your outfits tailored to perfection with precise measurements and expert craftsmanship.'
  },
  {
    icon: Shirt,
    title: 'Fabric Selection',
    description: 'Choose from our wide range of premium fabrics including silk, cotton, linen, and more.'
  },
  {
    icon: GraduationCap,
    title: 'School Uniforms',
    description: 'Professional school uniform stitching with standard sizes and quality materials.'
  },
  {
    icon: Ruler,
    title: 'Alterations',
    description: 'Expert alteration services to ensure your clothes fit you perfectly.'
  }
];

export default function ServicesSection() {
  return (
    <section className="boutique-section bg-primary text-primary-foreground">
      <div className="boutique-container">
        <div className="text-center mb-12">
          <span className="text-secondary font-medium uppercase tracking-wider text-sm">
            What We Offer
          </span>
          <h2 className="font-serif text-3xl md:text-4xl font-bold mt-2">
            Our Services
          </h2>
          <p className="text-primary-foreground/80 mt-4 max-w-2xl mx-auto">
            From fabric selection to final stitching, we provide comprehensive 
            tailoring services to bring your fashion vision to life.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => (
            <Card 
              key={service.title}
              className="bg-primary-foreground/10 border-primary-foreground/20 backdrop-blur-sm animate-slide-up hover:bg-primary-foreground/15 transition-colors"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardContent className="p-6 text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-secondary mb-4">
                  <service.icon className="h-7 w-7 text-secondary-foreground" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-primary-foreground mb-3">
                  {service.title}
                </h3>
                <p className="text-primary-foreground/70 text-sm leading-relaxed">
                  {service.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
