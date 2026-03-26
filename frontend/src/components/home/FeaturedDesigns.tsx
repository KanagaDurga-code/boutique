import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Sparkles } from 'lucide-react';
import { designs } from '@/data/mockData';

export default function FeaturedDesigns() {
  const featuredDesigns = designs.slice(0, 3);

  return (
    <section className="boutique-section bg-background">
      <div className="boutique-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-secondary font-medium uppercase tracking-wider text-sm">
              Handcrafted Excellence
            </span>
            <h2 className="boutique-heading text-foreground mt-2">
              Popular Designs
            </h2>
          </div>
          <Button variant="outline" asChild>
            <Link to="/designs">
              View Design Gallery
            </Link>
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {featuredDesigns.map((design, index) => (
            <Card
              key={design.id}
              className="group overflow-hidden border-none animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="relative aspect-[3/4] overflow-hidden">
                <img
                  src={design.image}
                  alt={design.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <Badge className="absolute top-4 left-4 bg-secondary text-secondary-foreground">
                  <Sparkles className="h-3 w-3 mr-1" />
                  {design.category}
                </Badge>
              </div>
              <CardContent className="p-6">
                <h3 className="font-serif text-xl font-semibold text-foreground mb-2">
                  {design.name}
                </h3>
                <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                  {design.description}
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-muted-foreground">Starting from</span>
                    <div className="text-primary font-bold text-lg">
                      ₹{design.basePrice.toLocaleString()}
                    </div>
                  </div>
                  <Button variant="default" size="sm" asChild>
                    <Link to={`/order/custom?design=${design.id}`}>
                      Order Now
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
