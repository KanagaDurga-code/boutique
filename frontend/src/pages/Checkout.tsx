import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, Wallet, Truck, CheckCircle, ArrowLeft, ShoppingBag, Shield } from 'lucide-react';
import { ordersAPI, API_BASE_URL } from '@/services/api';


// Stripe & Invoice
import { loadStripe } from '@stripe/stripe-js';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Dummy key for dev if no real key is present
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_TYooMQauvdEDq54NiTphI7jx');

function CheckoutFormContent() {
  const { items, totalPrice, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [upiId, setUpiId] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePlaceOrder = async () => {
    if (!address.trim()) {
      toast({ title: "Address Required", description: "Please enter your delivery address.", variant: "destructive" });
      return;
    }
    if (!phone.trim()) {
      toast({ title: "Phone Required", description: "Please enter your phone number.", variant: "destructive" });
      return;
    }
    if (paymentMethod === 'upi' && !upiId.trim()) {
      toast({ title: "UPI ID Required", description: "Please enter your UPI ID for payment.", variant: "destructive" });
      return;
    }

    setIsProcessing(true);

    try {
      let transactionId = undefined;

      // 1. Create Order in Backend first
      const orderResponse = await ordersAPI.checkout({
        address,
        phone,
        paymentMethod
      });

      if (!orderResponse.success) {
        throw new Error(orderResponse.message || "Failed to create order.");
      }

      const newOrderId = orderResponse.orders[0]?.orderId || `ORD-${Date.now().toString().slice(-8)}`;

      // 2. If Stripe (Card), redirect to Hosted Checkout
      if (paymentMethod === 'card') {
        const token = localStorage.getItem('authToken');
        const stripeItems = items.map(item => ({
          name: item.type === 'uniform' ? item.uniformDetails?.uniformType : (item.designName || 'Custom Tailoring'),
          price: item.price,
          quantity: item.uniformDetails?.quantity || 1
        }));

        const response = await fetch(`${API_BASE_URL}/payment/create-checkout-session`, {

          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            amount: totalPrice,
            orderId: newOrderId,
            items: stripeItems
          })
        });

        const data = await response.json();
        if (data.success && data.url) {
          window.location.href = data.url;
          return;
        } else {
          throw new Error(data.message || "Failed to initiate Stripe checkout.");
        }
      }

      // 3. For COD/UPI, Create Payment Record on Backend
      const token = localStorage.getItem('authToken');
      await fetch(`${API_BASE_URL}/payment/create`, {

        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          orderId: newOrderId,
          amount: totalPrice,
          paymentMethod: paymentMethod === 'card' ? 'credit_card' : paymentMethod,
          paymentDetails: {
            transactionId: transactionId,
            upiId: paymentMethod === 'upi' ? upiId : undefined
          }
        })
      });

      // 4. Redirect to colorful success page
      navigate(`/payment-success?orderId=${newOrderId}`);

    } catch (error: any) {
      console.error('Checkout error:', error);
      toast({
        title: "Order Failed",
        description: error.message || "Something went wrong while placing your order.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (items.length === 0) {
    return (
      <Layout>
        <section className="boutique-section bg-background">
          <div className="boutique-container">
            <div className="max-w-md mx-auto text-center">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                <ShoppingBag className="h-10 w-10 text-muted-foreground" />
              </div>
              <h1 className="font-serif text-2xl font-bold text-foreground mb-4">Your Cart is Empty</h1>
              <p className="text-muted-foreground mb-8">Add items to your cart before checking out.</p>
              <Button variant="default" asChild>
                <Link to="/collection">Browse Collection</Link>
              </Button>
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Page Loader / Loading Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="relative">
            <div className="w-24 h-24 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <ShoppingBag className="h-8 w-8 text-primary animate-pulse" />
            </div>
          </div>
          <h2 className="mt-8 font-serif text-2xl font-bold text-foreground">Please Wait</h2>
          <p className="mt-2 text-muted-foreground animate-pulse">We are processing your secure payment...</p>
          <div className="mt-6 flex gap-2">
            <Shield className="h-4 w-4 text-gold animate-bounce" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Secure Encryption Active</span>
          </div>
        </div>
      )}

      <section className="bg-primary py-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="boutique-container relative z-10">
          <Button variant="ghost" className="text-primary-foreground mb-4 hover:bg-white/10" asChild>
            <Link to="/cart">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Cart
            </Link>
          </Button>
          <h1 className="font-serif text-3xl md:text-5xl font-bold text-primary-foreground mb-2">
            Finalize Your Order
          </h1>
          <p className="text-primary-foreground/70 font-medium">
            Review your items and complete the payment securely
          </p>
        </div>
      </section>

      <section className="boutique-section bg-background">
        <div className="boutique-container">
          <div className="grid lg:grid-cols-3 gap-12">

            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-8">
              {/* Delivery Details */}
              <Card className="border-none shadow-boutique overflow-hidden">
                <div className="h-1 bg-primary/20" />
                <CardHeader>
                  <CardTitle className="font-serif text-xl flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Truck className="h-4 w-4 text-primary" />
                    </div>
                    Delivery Destination
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Full Name</Label>
                      <Input value={user?.name || ''} disabled className="bg-muted h-11 border-none" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Phone Number *</Label>
                      <Input
                        placeholder="Enter your phone number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="bg-muted/30 h-11 border-none focus:ring-primary/20"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Full Delivery Address *</Label>
                    <Input
                      placeholder="Street, Landmark, City, Pincode"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="bg-muted/30 h-11 border-none focus:ring-primary/20"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Payment Selection */}
              <Card className="border-none shadow-boutique overflow-hidden">
                <div className="h-1 bg-gold/30" />
                <CardHeader>
                  <CardTitle className="font-serif text-xl flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center">
                      <CreditCard className="h-4 w-4 text-gold-dark" />
                    </div>
                    Payment Option
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
                    <div className={`group flex items - center space - x - 3 p - 4 rounded - xl border - 2 transition - all ${paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/30'}`}>
                      <RadioGroupItem value="card" id="card" className="sr-only" />
                      <Label htmlFor="card" className="flex items-center gap-4 cursor-pointer flex-1">
                        <div className={`w - 12 h - 12 rounded - full flex items - center justify - center transition - colors ${paymentMethod === 'card' ? 'bg-primary text-white' : 'bg-muted text-muted-foreground group-hover:bg-primary/20'}`}>
                          <CreditCard className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="font-bold text-lg">Online Payment (Stripe)</p>
                          <p className="text-sm text-muted-foreground">Credit/Debit Cards securely</p>
                        </div>
                        {paymentMethod === 'card' && <CheckCircle className="ml-auto h-6 w-6 text-primary animate-scale-in" />}
                      </Label>
                    </div>

                    <div className={`group flex items - center space - x - 3 p - 4 rounded - xl border - 2 transition - all ${paymentMethod === 'upi' ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/30'} `}>
                      <RadioGroupItem value="upi" id="upi" className="sr-only" />
                      <Label htmlFor="upi" className="flex items-center gap-4 cursor-pointer flex-1">
                        <div className={`w - 12 h - 12 rounded - full flex items - center justify - center transition - colors ${paymentMethod === 'upi' ? 'bg-primary text-white' : 'bg-muted text-muted-foreground group-hover:bg-primary/20'} `}>
                          <Wallet className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="font-bold text-lg">UPI Instant Pay</p>
                          <p className="text-sm text-muted-foreground">GPay, PhonePe, Paytm</p>
                        </div>
                        {paymentMethod === 'upi' && <CheckCircle className="ml-auto h-6 w-6 text-primary animate-scale-in" />}
                      </Label>
                    </div>

                    <div className={`group flex items - center space - x - 3 p - 4 rounded - xl border - 2 transition - all ${paymentMethod === 'cod' ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/30'} `}>
                      <RadioGroupItem value="cod" id="cod" className="sr-only" />
                      <Label htmlFor="cod" className="flex items-center gap-4 cursor-pointer flex-1">
                        <div className={`w - 12 h - 12 rounded - full flex items - center justify - center transition - colors ${paymentMethod === 'cod' ? 'bg-primary text-white' : 'bg-muted text-muted-foreground group-hover:bg-primary/20'} `}>
                          <Truck className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="font-bold text-lg">Cash on Delivery</p>
                          <p className="text-sm text-muted-foreground">Pay at doorstep</p>
                        </div>
                        {paymentMethod === 'cod' && <CheckCircle className="ml-auto h-6 w-6 text-primary animate-scale-in" />}
                      </Label>
                    </div>
                  </RadioGroup>

                  {/* Payment Forms */}
                  {paymentMethod === 'card' && (
                    <div className="mt-8 space-y-4 p-6 bg-muted/20 rounded-2xl border border-primary/10 animate-fade-in text-center">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                          <Shield className="h-8 w-8 text-primary" />
                        </div>
                        <div>
                          <p className="font-bold text-lg">Secure Stripe Checkout</p>
                          <p className="text-sm text-muted-foreground max-w-[280px] mx-auto">
                            You will be redirected to Stripe's highly secure encrypted payment page to finalize your payment.
                          </p>
                        </div>
                        <div className="flex gap-4 items-center opacity-60 grayscale hover:grayscale-0 transition-all">
                          <CreditCard className="h-6 w-6 text-blue-600" />
                          <div className="h-4 w-[1px] bg-muted-foreground/30" />
                          <ShoppingBag className="h-6 w-6 text-gray-800" />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'upi' && (
                    <div className="mt-6 p-6 bg-muted/20 rounded-2xl border border-primary/10 animate-fade-in">
                      <Label className="text-[10px] font-bold uppercase text-muted-foreground block mb-2">UPI Identifier</Label>
                      <div className="relative">
                        <Input
                          placeholder="username@bank"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          className="h-12 bg-card border-none ring-1 ring-primary/5 focus:ring-primary/40 pr-12 transition-all"
                        />
                        <Wallet className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/40" />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Order Summary Sticky Card */}
            <div className="relative">
              <Card className="sticky top-24 border-none shadow-gold overflow-hidden">
                <div className="burgundy-gradient h-2" />
                <CardHeader>
                  <CardTitle className="font-serif text-2xl font-bold">Bill Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="max-h-[30vh] overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                    {items.map((item) => (
                      <div key={item.id} className="flex flex-col gap-1 py-1">
                        <div className="flex justify-between items-start">
                          <p className="font-semibold text-sm leading-tight max-w-[70%]">
                            {item.type === 'uniform' ? item.uniformDetails?.uniformType : 'Custom Tailoring'}
                          </p>
                          <p className="font-bold text-primary">₹{item.price.toLocaleString()}</p>
                        </div>
                        {item.uniformDetails?.quantity && (
                          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">
                            QTY: {item.uniformDetails.quantity} Units
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 pt-4 border-t border-muted-foreground/10">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Items Total</span>
                      <span className="font-medium">₹{totalPrice.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-green-600 font-bold">
                      <span>Delivery Fee</span>
                      <span>FREE</span>
                    </div>
                    <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 mt-4">
                      <div className="flex justify-between items-center">
                        <span className="font-serif text-lg font-bold">Grand Total</span>
                        <span className="text-2xl font-serif font-bold text-primary">₹{totalPrice.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="default"
                    size="lg"
                    className="w-full h-14 bg-primary hover:bg-burgundy-dark font-bold text-lg rounded-xl shadow-xl hover:shadow-2xl transition-all active:scale-[0.98] mt-4"
                    onClick={handlePlaceOrder}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <div className="flex items-center gap-2">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        <span>Processing securely...</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5" />
                        <span>{paymentMethod === 'cod' ? 'Confirm Order' : `Pay ₹${totalPrice} `}</span>
                      </div>
                    )}
                  </Button>

                  <div className="text-[10px] text-center text-muted-foreground flex items-center justify-center gap-2">
                    <Shield className="h-3 w-3 text-gold" />
                    <span>256-bit SSL Secure Payment Gateway</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}

export default function Checkout() {
  return (
    <CheckoutFormContent />
  );
}
