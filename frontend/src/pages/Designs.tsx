import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sparkles, ShoppingBag } from 'lucide-react';
import { designs } from '@/data/mockData';
import { Design } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export default function Designs() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedDesign, setSelectedDesign] = useState<Design | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Set initial category from URL params
  useEffect(() => {
    const categoryFromUrl = searchParams.get('category');
    if (categoryFromUrl) {
      setSelectedCategory(categoryFromUrl);
    }
  }, [searchParams]);

  // Redirect admin to admin dashboard
  if (isAdmin) {
    navigate('/admin', { replace: true });
    return null;
  }

  const designCategories = ['all', ...new Set(designs.map(d => d.category))];

  const filteredDesigns = selectedCategory === 'all' 
    ? designs 
    : designs.filter(d => d.category === selectedCategory);

  const handleOrderDesign = (designId: string) => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login to place an order.",
        variant: "destructive"
      });
      navigate('/login');
      return;
    }
    navigate(`/order/custom?design=${designId}`);
  };

  return (
    <Layout>
      {/* Header */}
      <section className="bg-primary py-16">
        <div className="boutique-container text-center">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
            Design Gallery
          </h1>
          <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">
            Explore our exclusive collection of designs. Click on any design to view details.
          </p>
        </div>
      </section>

      {/* Category Filter */}
      <section className="py-6 border-b border-border bg-card">
        <div className="boutique-container">
          <div className="flex flex-wrap gap-2 justify-center">
            {designCategories.map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="capitalize"
              >
                {category === 'all' ? 'All Designs' : category}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Design Grid */}
      <section className="boutique-section bg-background">
        <div className="boutique-container">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDesigns.map((design, index) => (
              <Card 
                key={design.id} 
                className="group overflow-hidden border-none cursor-pointer animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
                onClick={() => setSelectedDesign(design)}
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  <img
                    src={design.image}
                    alt={design.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <Badge className="absolute top-4 left-4 bg-secondary text-secondary-foreground">
                    <Sparkles className="h-3 w-3 mr-1" />
                    {design.category}
                  </Badge>
                  <div className="absolute bottom-4 left-4 right-4 transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <Button variant="gold" className="w-full">
                      View Details
                    </Button>
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-serif text-lg font-semibold text-foreground mb-1">
                    {design.name}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-2 line-clamp-2">
                    {design.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs text-muted-foreground">Starting from</span>
                      <div className="text-primary font-bold text-lg">
                        ₹{design.basePrice.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Design Detail Modal */}
      <Dialog open={!!selectedDesign} onOpenChange={() => setSelectedDesign(null)}>
        <DialogContent className="max-w-3xl p-0 overflow-hidden">
          {selectedDesign && (
            <div className="grid md:grid-cols-2">
              <div className="aspect-[3/4] md:aspect-auto">
                <img
                  src={selectedDesign.image}
                  alt={selectedDesign.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex flex-col">
                <DialogHeader>
                  <Badge className="w-fit bg-secondary text-secondary-foreground mb-2">
                    <Sparkles className="h-3 w-3 mr-1" />
                    {selectedDesign.category}
                  </Badge>
                  <DialogTitle className="font-serif text-2xl">
                    {selectedDesign.name}
                  </DialogTitle>
                </DialogHeader>
                <p className="text-muted-foreground mt-4 flex-1">
                  {selectedDesign.description}
                </p>
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="mb-4">
                    <span className="text-sm text-muted-foreground">Starting from</span>
                    <div className="text-primary font-bold text-2xl">
                      ₹{selectedDesign.basePrice.toLocaleString()}
                    </div>
                  </div>
                  <Button 
                    variant="default" 
                    className="w-full"
                    onClick={() => {
                      setSelectedDesign(null);
                      handleOrderDesign(selectedDesign.id);
                    }}
                  >
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    {isAuthenticated ? 'Order This Design' : 'Login to Order'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
