import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { Package, CheckCircle, Scissors, Truck, Search, ArrowLeft } from 'lucide-react';
import { ordersAPI } from '@/services/api';

// Mock orders data
const statusIcons = {
  placed: Package,
  stitching: Scissors,
  ready: CheckCircle,
  delivered: Truck,
  cancelled: Package
};

const statusLabels = {
  placed: 'Order Placed',
  stitching: 'Stitching in Progress',
  ready: 'Ready for Pickup/Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled'
};

const statusTimeline = ['placed', 'stitching', 'ready', 'delivered'];

export default function OrderTracking() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [searchOrderId, setSearchOrderId] = useState(id || '');
  const [searchedOrder, setSearchedOrder] = useState<any | null>(null);
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState('');

  const fetchOrderDetails = async (orderIdToFetch: string) => {
    setLoading(true);
    setSearchError('');
    try {
      const response = await ordersAPI.getOrderById(orderIdToFetch);
      if (response.success) {
        setSearchedOrder(response.order);
      } else {
        setSearchError('Order not found.');
        setSearchedOrder(null);
      }
    } catch (error: any) {
      console.error('Fetch order error:', error);
      setSearchError('Order not found. Please check your order ID.');
      setSearchedOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchOrderDetails(id);
    }
  }, [id]);

  useEffect(() => {
    const fetchMyOrders = async () => {
      if (isAuthenticated) {
        try {
          const response = await ordersAPI.getMyOrders();
          if (response.success) {
            setMyOrders(response.orders);
          }
        } catch (error) {
          console.error('Fetch my orders error:', error);
        }
      }
    };
    
    fetchMyOrders();

    // Check if there's a specific order being searched and poll it too
    const pollInterval = setInterval(() => {
      fetchMyOrders();
      if (searchedOrder) {
        fetchOrderDetails(searchedOrder.orderId || searchedOrder._id);
      }
    }, 10000);

    return () => clearInterval(pollInterval);
  }, [isAuthenticated, searchedOrder?.orderId, searchedOrder?._id]);

  const handleSearch = () => {
    if (!searchOrderId.trim()) return;
    fetchOrderDetails(searchOrderId);
  };

  const OrderCard = ({ order }: { order: any }) => {
    const status = order.status.toLowerCase();
    const activeIndex = statusTimeline.indexOf(status);

    return (
      <Card className="overflow-hidden">
        <CardHeader className="bg-muted/50">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div>
              <CardTitle className="font-serif text-lg">{order.orderId}</CardTitle>
              <p className="text-sm text-muted-foreground capitalize">{order.orderType}</p>
            </div>
            <div className="text-right">
              <p className="text-primary font-bold text-lg">₹{order.totalPrice?.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Ordered: {new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="mb-6 grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm"><strong>Item:</strong> {order.orderType === 'custom' ? (order.designName || 'Custom Stitching') : (order.uniformType?.replace('_', ' ').toUpperCase() || 'Uniform')}</p>
              {order.fabricName && <p className="text-sm"><strong>Fabric:</strong> {order.fabricName}</p>}
              {order.schoolName && <p className="text-sm"><strong>School:</strong> {order.schoolName}</p>}
              {order.size && <p className="text-sm"><strong>Size:</strong> {order.size}</p>}
            </div>
            <div>
              <p className="text-sm"><strong>Status:</strong> <span className="capitalize">{order.status}</span></p>
              <p className="text-sm"><strong>Customer:</strong> {order.customerName}</p>
              <p className="text-sm"><strong>Payment:</strong> {order.paymentMethod?.toUpperCase() || 'COD'}</p>
            </div>
          </div>

          {/* Order Timeline */}
          {status !== 'cancelled' ? (
            <div className="relative mt-8">
              <div className="flex justify-between">
                {statusTimeline.map((step, index) => {
                  const Icon = statusIcons[step as keyof typeof statusIcons];
                  const isActive = index <= activeIndex;
                  const isCurrent = index === activeIndex;

                  return (
                    <div key={step} className="flex flex-col items-center relative z-10">
                      <div
                        className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all ${isActive
                          ? isCurrent
                            ? 'bg-primary text-primary-foreground ring-4 ring-primary/20'
                            : 'bg-green-500 text-white'
                          : 'bg-muted text-muted-foreground'
                          }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className={`text-[10px] md:text-xs mt-2 text-center max-w-[80px] ${isActive ? 'font-medium text-foreground' : 'text-muted-foreground'
                        }`}>
                        {statusLabels[step as keyof typeof statusLabels]}
                      </p>
                    </div>
                  );
                })}
              </div>
              {/* Progress Line */}
              <div className="absolute top-5 md:top-6 left-6 right-6 h-0.5 bg-muted -z-0">
                <div
                  className="h-full bg-green-500 transition-all"
                  style={{ width: `${activeIndex === -1 ? 0 : (activeIndex / (statusTimeline.length - 1)) * 100}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="p-4 bg-red-50 text-red-700 rounded-lg text-center">
              This order has been cancelled.
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <Layout>
      {/* Header */}
      <section className="bg-primary py-12">
        <div className="boutique-container">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-primary-foreground">
            Track Your Order
          </h1>
          <p className="text-primary-foreground/80 mt-2">
            Stay updated on your order status in real-time
          </p>
        </div>
      </section>

      <section className="boutique-section bg-background">
        <div className="boutique-container max-w-4xl">
          {/* Search Order */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="font-serif">Search by Order ID</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Input
                  placeholder="Enter order ID (e.g., ORD-2025-001)"
                  value={searchOrderId}
                  onChange={(e) => setSearchOrderId(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleSearch} disabled={loading}>
                  <Search className="h-4 w-4 mr-2" />
                  {loading ? 'Searching...' : 'Track'}
                </Button>
              </div>
              {searchError && (
                <p className="text-destructive text-sm mt-2">{searchError}</p>
              )}
            </CardContent>
          </Card>

          {/* Searched Order Result */}
          {searchedOrder && (
            <div className="mb-8">
              <h2 className="font-serif text-xl font-bold mb-4">Search Result</h2>
              <OrderCard order={searchedOrder} />
            </div>
          )}

          {/* User's Orders */}
          {isAuthenticated ? (
            <div>
              <h2 className="font-serif text-xl font-bold mb-4">Your Orders</h2>
              {myOrders.length > 0 ? (
                <div className="space-y-6">
                  {myOrders.map(order => (
                    <OrderCard key={order._id} order={order} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">You haven't placed any orders yet.</p>
                    <Button asChild>
                      <Link to="/order/custom">Place Your First Order</Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground mb-4">
                  Please login to view your order history and track orders.
                </p>
                <Button asChild>
                  <Link to="/login">Login to Continue</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </Layout>
  );
}
