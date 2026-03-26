import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowRight, Package } from 'lucide-react';
import heroBoutique from '@/assets/hero-boutique.jpg';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect } from 'react';
import { ordersAPI } from '@/services/api';

export default function HeroSection() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [hasActiveOrders, setHasActiveOrders] = useState(false);

  useEffect(() => {
    const checkOrders = async () => {
      if (isAuthenticated && !isAdmin) {
        try {
          const response = await ordersAPI.getMyOrders();
          if (response.success && response.orders.length > 0) {
            // Check if any order is not delivered
            const active = response.orders.some((o: any) => o.status !== 'delivered');
            setHasActiveOrders(active);
          }
        } catch (error) {
          console.error('Error checking orders:', error);
        }
      }
    };
    checkOrders();
  }, [isAuthenticated, isAdmin]);

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={heroBoutique}
          alt="Boutique Interior"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/95 via-primary/80 to-primary/60" />
      </div>

      {/* Content */}
      <div className="boutique-container relative z-10 py-20">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-6 animate-fade-in">
            <Sparkles className="h-5 w-5 text-secondary" />
            <span className="text-secondary font-medium uppercase tracking-wider text-sm">
              Premium Boutique Experience
            </span>
          </div>

          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground leading-tight mb-6 animate-slide-up">
            Exquisite Fabrics &{' '}
            <span className="text-secondary">Custom Stitching</span>{' '}
            Services
          </h1>

          <p className="text-primary-foreground/90 text-lg md:text-xl leading-relaxed mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Discover our collection of premium fabrics and get your dream outfit
            tailored to perfection. From elegant traditional wear to school uniforms,
            we bring your vision to life.
          </p>

          <div className="flex flex-wrap gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            {hasActiveOrders ? (
              <Button variant="gold" size="xl" asChild className="animate-bounce-subtle">
                <Link to="/order-history">
                  <Package className="mr-2 h-5 w-5" />
                  Update Your Orders
                </Link>
              </Button>
            ) : (
              <Button variant="hero" size="xl" asChild>
                <Link to={isAuthenticated ? "/order/custom" : "/login"}>
                  Start Your Order
                </Link>
              </Button>
            )}
            <Button variant="heroOutline" size="xl" asChild>
              <Link to="/designs">
                View Designs
              </Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-12 pt-8 border-t border-primary-foreground/20 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div>
              <div className="font-serif text-3xl md:text-4xl font-bold text-secondary">500+</div>
              <div className="text-primary-foreground/70 text-sm mt-1">Happy Customers</div>
            </div>
            <div>
              <div className="font-serif text-3xl md:text-4xl font-bold text-secondary">50+</div>
              <div className="text-primary-foreground/70 text-sm mt-1">Fabric Varieties</div>
            </div>
            <div>
              <div className="font-serif text-3xl md:text-4xl font-bold text-secondary">15+</div>
              <div className="text-primary-foreground/70 text-sm mt-1">Years Experience</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
