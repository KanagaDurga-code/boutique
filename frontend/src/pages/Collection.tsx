import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, Calculator, ShoppingBag } from 'lucide-react';
import { fabrics, getMeterPriceBreakdown } from '@/data/mockData';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function Collection() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedFabric, setSelectedFabric] = useState<typeof fabrics[0] | null>(null);

  // Redirect admin to admin dashboard (admins should not browse collection)
  if (isAdmin) {
    navigate('/admin', { replace: true });
    return null;
  }

  const fabricTypes = ['all', ...new Set(fabrics.map(f => f.type))];

  const filteredFabrics = fabrics.filter(fabric => {
    const matchesSearch = fabric.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          fabric.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || fabric.type === selectedType;
    return matchesSearch && matchesType;
  });

  const handleSelectFabric = (fabricId: string) => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login to place an order.",
        variant: "destructive"
      });
      navigate('/login');
      return;
    }
    navigate(`/order/custom?fabric=${fabricId}`);
  };

  return (
    <Layout>
      {/* Header */}
      <section className="bg-primary py-16">
        <div className="boutique-container text-center">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
            Our Fabric Collection
          </h1>
          <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">
            Explore our premium selection of fabrics, from luxurious silks to comfortable cottons.
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 border-b border-border bg-card">
        <div className="boutique-container">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 max-w-md w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search fabrics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Fabric Type" />
                </SelectTrigger>
                <SelectContent className="bg-card border shadow-lg z-50">
                  {fabricTypes.map(type => (
                    <SelectItem key={type} value={type}>
                      {type === 'all' ? 'All Types' : type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      {/* Fabric Grid */}
      <section className="boutique-section bg-background">
        <div className="boutique-container">
          {filteredFabrics.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">No fabrics found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFabrics.map((fabric, index) => {
                const priceBreakdown = getMeterPriceBreakdown(fabric.pricePerMeter);
                return (
                  <Card 
                    key={fabric.id} 
                    className="group overflow-hidden border-none animate-slide-up"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <img
                        src={fabric.image}
                        alt={fabric.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <Badge className="absolute top-4 left-4 bg-secondary text-secondary-foreground">
                        {fabric.type}
                      </Badge>
                      {fabric.stockInMeters < 50 && (
                        <Badge variant="destructive" className="absolute top-4 right-4">
                          Low Stock
                        </Badge>
                      )}
                    </div>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm text-muted-foreground">{fabric.color}</span>
                      </div>
                      <h3 className="font-serif text-xl font-semibold text-foreground mb-2">
                        {fabric.name}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                        {fabric.description}
                      </p>
                      
                      {/* Price Calculation Display */}
                      <div className="bg-muted/50 rounded-lg p-3 mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Calculator className="h-4 w-4 text-primary" />
                          <span className="text-sm font-medium">Price Calculator</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">½ meter:</span>
                            <span className="font-medium">₹{priceBreakdown.halfMeter}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">1 meter:</span>
                            <span className="font-medium">₹{priceBreakdown.oneMeter}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">1½ meters:</span>
                            <span className="font-medium">₹{priceBreakdown.oneHalfMeter}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">2 meters:</span>
                            <span className="font-medium">₹{priceBreakdown.twoMeters}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mb-4">
                        <div className="text-primary font-bold text-xl">
                          ₹{fabric.pricePerMeter}/meter
                        </div>
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                          {fabric.stockInMeters}m available
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedFabric(fabric)}
                        >
                          <Calculator className="mr-1 h-4 w-4" />
                          Calculate
                        </Button>
                        <Button 
                          variant="default" 
                          className="flex-1"
                          onClick={() => handleSelectFabric(fabric.id)}
                        >
                          <ShoppingBag className="mr-1 h-4 w-4" />
                          {isAuthenticated ? 'Select Fabric' : 'Login to Order'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Price Calculator Modal */}
      <Dialog open={!!selectedFabric} onOpenChange={() => setSelectedFabric(null)}>
        <DialogContent className="max-w-md">
          {selectedFabric && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif">
                  {selectedFabric.name} - Price Calculator
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="aspect-video overflow-hidden rounded-lg">
                  <img
                    src={selectedFabric.image}
                    alt={selectedFabric.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-center">
                  <span className="text-2xl font-bold text-primary">
                    ₹{selectedFabric.pricePerMeter}/meter
                  </span>
                </div>
                <div className="bg-muted rounded-lg p-4">
                  <h4 className="font-semibold mb-3">Price by Length</h4>
                  <div className="space-y-2">
                    {[0.5, 1, 1.5, 2, 2.5, 3, 4, 5].map(meters => (
                      <div key={meters} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                        <span className="text-muted-foreground">
                          {meters} {meters === 1 ? 'meter' : 'meters'}
                        </span>
                        <span className="font-bold text-primary">
                          ₹{(selectedFabric.pricePerMeter * meters).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <Button 
                  variant="default" 
                  className="w-full"
                  onClick={() => {
                    setSelectedFabric(null);
                    handleSelectFabric(selectedFabric.id);
                  }}
                >
                  {isAuthenticated ? 'Select This Fabric' : 'Login to Order'}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
