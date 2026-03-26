import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { CheckCircle, Home, ShoppingBag, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import confetti from 'canvas-confetti';
import { useCart } from '@/contexts/CartContext';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    // 1. Clear the cart immediately
    clearCart();

    // 2. Fire confetti for a "designed colorful party wrap"
    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);

    // 3. Auto redirect to home after 10 seconds
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
      clearInterval(timer);
    };
  }, [clearCart, navigate]);

  return (
    <Layout>
      <div className="min-h-[80vh] flex items-center justify-center bg-background relative overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-10">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-gold rounded-full blur-[120px] animate-pulse" />
        </div>

        <div className="boutique-container relative z-10">
          <div className="max-w-2xl mx-auto text-center space-y-8 animate-in fade-in zoom-in duration-700">
            <div className="relative inline-block">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-green-100 flex items-center justify-center mx-auto shadow-xl ring-8 ring-green-50/50">
                <CheckCircle className="h-12 w-12 md:h-16 md:w-16 text-green-600 animate-bounce" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gold flex items-center justify-center animate-spin-slow">
                 <span className="text-white text-xs">✨</span>
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="font-serif text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary via-burgundy to-gold animate-gradient-x">
                Success!
              </h1>
              <h2 className="text-2xl md:text-3xl font-serif font-semibold text-foreground">
                Successfully Placed Order
              </h2>
              <p className="text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed">
                Your beautiful design is now in our hands. We're getting ready to stitch your masterpiece with love and precision.
              </p>
            </div>

            {orderId && (
              <div className="inline-flex items-center gap-2 px-6 py-2 bg-muted/50 rounded-full border border-primary/10">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Order ID:</span>
                <span className="text-sm font-mono font-bold text-primary">{orderId}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
              <Button size="lg" className="bg-primary hover:bg-burgundy h-14 px-8 rounded-full shadow-lg hover:shadow-primary/20 transition-all gap-2 min-w-[200px]" asChild>
                <a href="/">
                  <Home className="w-5 h-5" />
                  Return Home
                </a>
              </Button>
              <Button size="lg" variant="outline" className="h-14 px-8 rounded-full border-primary text-primary hover:bg-primary/5 min-w-[200px]" onClick={() => navigate('/dashboard')}>
                <ShoppingBag className="w-5 h-5 mr-2" />
                View My Orders
              </Button>
            </div>

            <div className="pt-12 text-muted-foreground flex items-center justify-center gap-2 animate-pulse">
                <span className="text-sm">Redirecting to Home in {countdown}s</span>
                <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
