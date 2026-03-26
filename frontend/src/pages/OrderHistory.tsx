import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { Package, Eye, ArrowRight } from 'lucide-react';
import { ordersAPI, API_BASE_URL } from '@/services/api';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Star, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  placed: { label: 'Order Placed', variant: 'secondary' },
  stitching: { label: 'Stitching', variant: 'default' },
  ready: { label: 'Ready', variant: 'outline' },
  delivered: { label: 'Delivered', variant: 'outline' },
  cancelled: { label: 'Cancelled', variant: 'destructive' }
};

export default function OrderHistory() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [showFeedbackDialog, setShowFeedbackDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await ordersAPI.getMyOrders();
        if (response.success) {
          setOrders(response.orders);
        }
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated && !isAdmin) {
      fetchOrders();
    }
  }, [isAuthenticated, isAdmin]);

  const handleSubmitFeedback = async () => {
    if (!selectedOrder) return;
    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/orders/${selectedOrder._id}/feedback`, {

        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify({ feedback, rating })
      });

      const data = await response.json();
      if (data.success) {
        toast({
          title: "Feedback Submitted",
          description: "Thank you for your valuable feedback!",
        });
        // Update local state
        setOrders(prev => prev.map(o => o._id === selectedOrder._id ? { ...o, feedback, rating } : o));
        setShowFeedbackDialog(false);
        setFeedback('');
        setRating(5);
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <Layout>
      {/* Header */}
      <section className="bg-primary py-12">
        <div className="boutique-container">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-primary-foreground">
            Order History
          </h1>
          <p className="text-primary-foreground/80 mt-2">
            View all your past and current orders
          </p>
        </div>
      </section>

      <section className="boutique-section bg-background">
        <div className="boutique-container">
          {loading ? (
            <div className="py-12 text-center">Loading your orders...</div>
          ) : orders.length > 0 ? (
            <div className="space-y-4">
              {orders.map(order => (
                <Card key={order._id} className="overflow-hidden hover:shadow-md transition-shadow">
                  <CardContent className="p-0">
                    <div className="flex flex-col md:flex-row">
                      {/* Order Image */}
                      <div className="md:w-32 h-32 bg-muted flex items-center justify-center border-r">
                        <Package className="h-12 w-12 text-muted-foreground" />
                      </div>

                      {/* Order Details */}
                      <div className="flex-1 p-4 md:p-6">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-serif font-bold text-lg">
                                {order.orderType === 'custom' ? order.designName || 'Custom Order' :
                                  order.orderType === 'uniform' ? `${order.uniformType ? order.uniformType.replace('_', ' ').toUpperCase() : 'Uniform'}` : 'Fabric Order'}
                              </h3>
                              <Badge variant={statusConfig[order.status]?.variant || 'default'}>
                                {statusConfig[order.status]?.label || order.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-1">
                              Order ID: <span className="font-mono font-medium">{order.orderId}</span>
                            </p>
                            {order.orderType === 'custom' && (
                              <>
                                <p className="text-sm text-muted-foreground">Fabric: {order.fabricName}</p>
                                <p className="text-sm text-muted-foreground">Style: {order.designName}</p>
                              </>
                            )}
                            {order.orderType === 'uniform' && (
                              <>
                                <p className="text-sm text-muted-foreground">School: {order.schoolName}</p>
                                <p className="text-sm text-muted-foreground">Size: {order.size || 'N/A'} | Qty: {order.quantity}</p>
                              </>
                            )}
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <p className="text-xl font-bold text-primary">₹{order.totalPrice.toLocaleString()}</p>
                            <p className="text-xs text-muted-foreground">
                              Ordered on {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                            <div className="flex gap-2 mt-2">
                              <Button variant="outline" size="sm" asChild>
                                <Link to={`/track-order/${order.orderId}`}>
                                  <Eye className="h-4 w-4 mr-1" />
                                  Track
                                </Link>
                              </Button>
                              {order.status === 'delivered' && !order.feedback && (
                                <Button 
                                  variant="gold" 
                                  size="sm" 
                                  onClick={() => {
                                    setSelectedOrder(order);
                                    setShowFeedbackDialog(true);
                                  }}
                                >
                                  <MessageSquare className="h-4 w-4 mr-1" />
                                  Give Feedback
                                </Button>
                              )}
                              {order.feedback && (
                                <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-1 rounded text-xs font-medium">
                                  <Star className="h-3 w-3 fill-green-700" />
                                  <span>{order.rating}/5 Rated</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-16 text-center">
                <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h2 className="font-serif text-xl font-bold mb-2">No Orders Yet</h2>
                <p className="text-muted-foreground mb-6">
                  You haven't placed any orders yet. Start shopping to see your order history here.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button asChild>
                    <Link to="/order/custom">Place Custom Order</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/collection">Browse Collection</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Feedback Dialog */}
          <Dialog open={showFeedbackDialog} onOpenChange={setShowFeedbackDialog}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-serif text-xl">Order Feedback</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="flex flex-col items-center gap-2">
                  <p className="text-sm font-medium text-muted-foreground">How was your experience?</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="transition-transform hover:scale-110"
                      >
                        <Star className={`h-8 w-8 ${star <= rating ? 'fill-secondary text-secondary' : 'text-muted-foreground'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Your Message</label>
                  <Textarea
                    placeholder="Tell us what you liked (or what we can improve)..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows={4}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowFeedbackDialog(false)}>Cancel</Button>
                <Button 
                  onClick={handleSubmitFeedback} 
                  disabled={submitting || !feedback.trim()}
                  className="bg-primary hover:bg-burgundy-dark"
                >
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </section>
    </Layout>
  );
}
