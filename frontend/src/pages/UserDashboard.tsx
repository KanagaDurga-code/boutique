import { useState, useEffect } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { ShoppingBag, Package, User, Heart, Clock, CheckCircle, Edit2, Save, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ordersAPI } from '@/services/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

export default function UserDashboard() {
  const { user, isAuthenticated, isAdmin, updateProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || ''
  });
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || ''
      });
    }
  }, [user]);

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
      
      // Dynamic polling: check for updates every 10 seconds
      const pollInterval = setInterval(fetchOrders, 10000);
      return () => clearInterval(pollInterval);
    }
  }, [isAuthenticated, isAdmin]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const result = await updateProfile(profileData);

      if (result.success) {
        toast({
          title: "Profile Updated",
          description: "Your information has been successfully updated.",
        });
        setShowEditDialog(false);
      } else {
        throw new Error(result.message);
      }
    } catch (error: any) {
      toast({
        title: "Update Failed",
        description: error.message || "Something went wrong.",
        variant: "destructive"
      });
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const todayDate = new Date().toISOString().split('T')[0];
  const todayOrders = orders.filter(o =>
    new Date(o.createdAt).toISOString().split('T')[0] === todayDate
  );
  const inProgressOrders = orders.filter(o => ['placed', 'stitching'].includes(o.status.toLowerCase()));
  const deliveredOrders = orders.filter(o => o.status.toLowerCase() === 'delivered');

  const statusColors: Record<string, string> = {
    'placed': 'bg-blue-100 text-blue-800',
    'stitching': 'bg-yellow-100 text-yellow-800',
    'ready': 'bg-green-100 text-green-800',
    'delivered': 'bg-gray-100 text-gray-800',
    'cancelled': 'bg-red-100 text-red-800'
  };

  return (
    <Layout>
      <section className="bg-primary py-12">
        <div className="boutique-container">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-primary-foreground">
            Welcome, {user?.name}!
          </h1>
          <p className="text-primary-foreground/80 mt-2">
            Manage your orders and account from your personal dashboard
          </p>
        </div>
      </section>

      <section className="boutique-section bg-background">
        <div className="boutique-container">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow border-primary/20 bg-primary/5"
              onClick={() => navigate('/order-history')}
            >
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-full bg-primary/10">
                  <ShoppingBag className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{todayOrders.length}</p>
                  <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Today's Orders</p>
                </div>
              </CardContent>
            </Card>
            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => navigate('/order-history')}
            >
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-full bg-primary/10">
                  <Package className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{orders.length}</p>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                </div>
              </CardContent>
            </Card>
            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => navigate('/track-order')}
            >
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-full bg-yellow-100">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{inProgressOrders.length}</p>
                  <p className="text-sm text-muted-foreground">In Progress</p>
                </div>
              </CardContent>
            </Card>
            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => navigate('/order-history')}
            >
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-full bg-green-100">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{deliveredOrders.length}</p>
                  <p className="text-sm text-muted-foreground">Delivered</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Recent Orders */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="font-serif text-primary">Today's Orders</CardTitle>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/order-history">View All</Link>
                  </Button>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <p className="text-center py-8">Loading orders...</p>
                  ) : todayOrders.length > 0 ? (
                    <div className="space-y-4">
                      {todayOrders.map(order => (
                        <div key={order._id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                          <div>
                            <p className="font-medium text-foreground capitalize">
                              {order.orderType === 'uniform' ? 'Uniform Order' : 'Custom Stitching'}
                            </p>
                            <p className="text-[10px] font-mono text-muted-foreground uppercase">{order.orderId}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${statusColors[order.status.toLowerCase()]}`}>
                              {order.status}
                            </span>
                            <p className="text-primary font-bold mt-1">₹{order.totalPrice?.toLocaleString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-muted/20 rounded-lg">
                      <ShoppingBag className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-muted-foreground font-medium">
                        No orders placed today.
                      </p>
                      <Button variant="link" asChild className="mt-2">
                        <Link to="/order/custom">Start shopping now</Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Delivered Orders Section */}
              <Card className="mt-8 border-green-100 bg-green-50/10">
                <CardHeader>
                  <CardTitle className="font-serif text-green-800 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Delivered Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {deliveredOrders.length > 0 ? (
                    <div className="grid sm:grid-cols-2 gap-4">
                      {deliveredOrders.slice(0, 4).map(order => (
                        <div key={order._id} className="p-4 bg-white border border-green-100 rounded-lg shadow-sm">
                          <div className="flex justify-between items-start mb-2">
                            <p className="font-bold text-sm text-foreground">{order.orderType === 'uniform' ? 'Uniform' : 'Custom'}</p>
                            <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">Delivered</Badge>
                          </div>
                          <p className="text-[10px] text-muted-foreground font-mono">{order.orderId}</p>
                          <div className="mt-2 flex justify-between items-center">
                            <p className="text-primary font-bold">₹{order.totalPrice?.toLocaleString()}</p>
                            <Button variant="link" size="sm" className="h-auto p-0 text-xs" asChild>
                              <Link to={`/order-history`}>Details</Link>
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8 italic">
                      No orders delivered yet.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="default" className="w-full justify-start" asChild>
                    <Link to="/order/custom">
                      <ShoppingBag className="mr-2 h-4 w-4" />
                      Place Custom Order
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link to="/uniforms">
                      <Package className="mr-2 h-4 w-4" />
                      Order School Uniform
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link to="/track-order">
                      <Clock className="mr-2 h-4 w-4" />
                      Track Order
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link to="/order-history">
                      <Package className="mr-2 h-4 w-4" />
                      Order History
                    </Link>
                  </Button>
                  <Button variant="ghost" className="w-full justify-start" asChild>
                    <Link to="/collection">
                      Browse Collection
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-serif">Account Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Name</p>
                    <p className="font-medium">{user?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{user?.email}</p>
                  </div>
                  {user?.phone && (
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium">{user?.phone}</p>
                    </div>
                  )}
                  <Button variant="ghost" size="sm" className="w-full" onClick={() => setShowEditDialog(true)}>
                    <User className="mr-2 h-4 w-4" />
                    Edit Profile
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Edit Profile Dialog */}
          <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-serif">Edit Profile</DialogTitle>
                <DialogDescription>
                  Update your personal information for better delivery.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Full Name</Label>
                  <Input 
                    id="edit-name" 
                    value={profileData.name} 
                    onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-phone">Phone Number</Label>
                  <Input 
                    id="edit-phone" 
                    type="tel"
                    value={profileData.phone} 
                    onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-address">Delivery Address</Label>
                  <Textarea 
                    id="edit-address" 
                    value={profileData.address} 
                    onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                    required
                    rows={3}
                  />
                </div>
                <DialogFooter className="mt-6">
                  <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>Cancel</Button>
                  <Button type="submit" disabled={isUpdating}>
                    {isUpdating ? 'Saving...' : 'Save Changes'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </section>
    </Layout>
  );
}
