import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { fabrics } from '@/data/mockData';

export default function FeaturedFabrics() {
  const featuredFabrics = fabrics.slice(0, 3);

  return (
    <section className="boutique-section bg-muted/30">
      <div className="boutique-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-secondary font-medium uppercase tracking-wider text-sm">
              Premium Quality
            </span>
            <h2 className="boutique-heading text-foreground mt-2">
              Featured Fabrics
            </h2>
          </div>
          <Button variant="outline" asChild>
            <Link to="/collection">
              View All Fabrics
            </Link>
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {featuredFabrics.map((fabric, index) => (
            <Card
              key={fabric.id}
              className="group overflow-hidden border-none animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={fabric.image}
                  alt={fabric.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium text-secondary uppercase tracking-wider">
                    {fabric.type}
                  </span>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-xs text-muted-foreground">{fabric.color}</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-foreground mb-2">
                  {fabric.name}
                </h3>
                <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                  {fabric.description}
                </p>
                <div className="flex items-center justify-between">
                  <div className="text-primary font-bold text-lg">
                    ₹{fabric.pricePerMeter}/meter
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {fabric.stockInMeters}m in stock
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
