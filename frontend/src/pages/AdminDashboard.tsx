import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import {
  Package,
  ShoppingCart,
  ShoppingBag,
  Plus,
  Eye,
  Clock,
  CheckCircle,
  Truck,
  AlertCircle,
  X
} from 'lucide-react';
import { fabrics, designs, getMeterPriceBreakdown } from '@/data/mockData';
import { ordersAPI } from '@/services/api';

interface OrderDetails {
  design?: string;
  fabric?: string;
  uniformType?: string;
  quantity?: number;
  size?: string;
  school?: string;
  measurements?: Record<string, string>;
}

interface Order {
  id: string;
  displayId: string;
  customer: string;
  phone?: string;
  type: string;
  status: string;
  amount: number;
  date: string;
  details?: OrderDetails;
}

export default function AdminDashboard() {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [apiStats, setApiStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [fabricList, setFabricList] = useState(fabrics);
  const [designList, setDesignList] = useState(designs);
  const [showAddFabric, setShowAddFabric] = useState(false);
  const [showAddDesign, setShowAddDesign] = useState(false);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          ordersAPI.getStats(),
          ordersAPI.getAllOrders('All', 1, 50)
        ]);

        if (statsRes.success) {
          setApiStats(statsRes.stats);
        }

        if (ordersRes.success) {
          // Map backend orders to frontend interface
          const mappedOrders = ordersRes.orders.map((o: any) => ({
            id: o._id,
            displayId: o.orderId || o._id,
            customer: o.customerName || o.userId?.name || 'Unknown',
            phone: o.customerPhone || o.userId?.phone || '',
            type: o.orderType === 'uniform' ? 'Uniform' : 'Custom',
            status: o.status === 'placed' ? 'Placed' :
              o.status === 'stitching' ? 'Stitching' :
                o.status === 'ready' ? 'Ready' :
                  o.status === 'cancelled' ? 'Cancelled' : 'Delivered',
            amount: o.totalPrice,
            date: new Date(o.createdAt).toISOString().split('T')[0],
            details: {
              ...(o.uniformDetails || {}),
              measurements: o.measurements || o.uniformDetails?.measurements
            }
          }));
          setOrders(mappedOrders);
        }
      } catch (error) {
        console.error('Error fetching admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated && isAdmin) {
      fetchData();
      
      // Dynamic polling: Refresh data every 15 seconds
      const pollInterval = setInterval(fetchData, 15000);
      return () => clearInterval(pollInterval);
    }
  }, [isAuthenticated, isAdmin]);

  // Form states
  const [newFabric, setNewFabric] = useState({ name: '', type: '', color: '', pricePerMeter: '', stockInMeters: '', description: '' });
  const [newDesign, setNewDesign] = useState({ name: '', category: '', basePrice: '', description: '' });

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  // Calculate order statistics - using API values if available
  const today = new Date().toISOString().split('T')[0];
  const inProgressOrdersCount = apiStats ? apiStats.stitchingOrders : orders.filter(o => o.status === 'Stitching').length;
  const readyOrdersCount = apiStats ? apiStats.readyOrders : orders.filter(o => o.status === 'Ready').length;
  const deliveredOrdersCount = apiStats ? apiStats.deliveredOrders : orders.filter(o => o.status === 'Delivered').length;
  const pendingOrdersCount = apiStats ? apiStats.placedOrders : orders.filter(o => o.status === 'Placed').length;
  const todayOrdersCount = apiStats ? apiStats.todayOrders : orders.filter(o => o.date === today).length;

  const stats = [
    { label: "Today's Orders", value: todayOrdersCount.toString(), icon: ShoppingBag, color: 'bg-blue-100 text-blue-800', filter: 'Today' },
    { label: 'In Progress', value: inProgressOrdersCount.toString(), icon: Clock, color: 'bg-yellow-100 text-yellow-800', filter: 'Stitching' },
    { label: 'Ready for Delivery', value: readyOrdersCount.toString(), icon: CheckCircle, color: 'bg-green-100 text-green-800', filter: 'Ready' },
    { label: 'Delivered', value: deliveredOrdersCount.toString(), icon: Truck, color: 'bg-gray-100 text-gray-800', filter: 'Delivered' },
    { label: 'Pending Orders', value: pendingOrdersCount.toString(), icon: AlertCircle, color: 'bg-red-100 text-red-800', filter: 'Placed' },
  ];

  const filteredOrders = orders.filter(order => {
    if (filterStatus === 'All') return true;
    if (filterStatus === 'Today') return order.date === today;
    return order.status === filterStatus;
  });

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      // Map frontend status labels back to backend enum
      const backendStatus = newStatus.toLowerCase();
      const response = await ordersAPI.updateStatus(orderId, backendStatus);

      if (response.success) {
        setOrders(prev => prev.map(order =>
          order.id === orderId ? { ...order, status: newStatus } : order
        ));

        // Refresh stats
        const statsRes = await ordersAPI.getStats();
        if (statsRes.success) {
          setApiStats(statsRes.stats);
        }

        toast({
          title: "Status Updated",
          description: `Order ${orderId} status changed to ${newStatus}`,
        });
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: "Update Failed",
        description: "Could not update order status on the server.",
        variant: "destructive"
      });
    }
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setShowOrderDetails(true);
  };

  const handleAddFabric = () => {
    if (!newFabric.name || !newFabric.type || !newFabric.pricePerMeter) {
      toast({ title: "Error", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    const fabric = {
      id: Date.now().toString(),
      name: newFabric.name,
      type: newFabric.type,
      color: newFabric.color,
      pricePerMeter: parseInt(newFabric.pricePerMeter),
      stockInMeters: parseInt(newFabric.stockInMeters) || 0,
      image: fabrics[0].image, // Default image
      description: newFabric.description
    };

    setFabricList(prev => [...prev, fabric]);
    setNewFabric({ name: '', type: '', color: '', pricePerMeter: '', stockInMeters: '', description: '' });
    setShowAddFabric(false);
    toast({ title: "Success", description: "Fabric added successfully!" });
  };

  const handleAddDesign = () => {
    if (!newDesign.name || !newDesign.category || !newDesign.basePrice) {
      toast({ title: "Error", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    const design = {
      id: Date.now().toString(),
      name: newDesign.name,
      category: newDesign.category,
      basePrice: parseInt(newDesign.basePrice),
      image: designs[0].image, // Default image
      description: newDesign.description
    };

    setDesignList(prev => [...prev, design]);
    setNewDesign({ name: '', category: '', basePrice: '', description: '' });
    setShowAddDesign(false);
    toast({ title: "Success", description: "Design added successfully!" });
  };

  return (
    <Layout>
      <section className="bg-primary py-12">
        <div className="boutique-container flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-primary-foreground">
              Admin Dashboard
            </h1>
            <p className="text-primary-foreground/80 mt-2">
              Welcome back, {user?.name}. Manage Riniya Fashions operations here.
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="gold" onClick={() => setShowAddFabric(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Fabric
            </Button>
            <Button variant="heroOutline" onClick={() => setShowAddDesign(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Design
            </Button>
          </div>
        </div>
      </section>

      <section className="boutique-section bg-background">
        <div className="boutique-container">
          {/* Today's Progress Section */}
          <Card className="mb-8 border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="font-serif text-xl flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Today's Progress ({today})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className={`text-center p-4 rounded-lg bg-muted cursor-pointer transition-all hover:shadow-md ${filterStatus === stat.filter ? 'ring-2 ring-primary' : ''}`}
                    onClick={() => setFilterStatus(stat.filter === filterStatus ? 'All' : stat.filter)}
                  >
                    <div className={`inline-flex p-2 rounded-full ${stat.color} mb-2`}>
                      <stat.icon className="h-5 w-5" />
                    </div>
                    <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Main Content */}
          <Tabs defaultValue="orders" className="space-y-6">
            <TabsList>
              <TabsTrigger value="orders">All Orders</TabsTrigger>
              <TabsTrigger value="fabrics">Fabrics</TabsTrigger>
              <TabsTrigger value="designs">Designs</TabsTrigger>
            </TabsList>

            <TabsContent value="orders">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="font-serif">Order Management {filterStatus !== 'All' && `(${filterStatus})`}</CardTitle>
                  <div className="flex gap-2">
                    {filterStatus !== 'All' && (
                      <Button variant="ghost" size="sm" onClick={() => setFilterStatus('All')}>
                        <X className="h-4 w-4 mr-1" /> Clear Filter
                      </Button>
                    )}
                    <Badge variant="secondary">{filteredOrders.length} Orders</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Order ID</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Customer</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Type</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Amount</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map((order) => (
                          <tr key={order.id} className="border-b border-border last:border-0">
                            <td className="py-3 px-4 font-medium">{order.displayId}</td>
                            <td className="py-3 px-4">{order.customer}</td>
                            <td className="py-3 px-4">{order.type}</td>
                            <td className="py-3 px-4 text-sm text-muted-foreground">{order.date}</td>
                            <td className="py-3 px-4">
                              <Select
                                value={order.status}
                                onValueChange={(value) => handleStatusChange(order.id, value)}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-card border shadow-lg z-50">
                                  <SelectItem value="Placed">Placed</SelectItem>
                                  <SelectItem value="Stitching">Stitching</SelectItem>
                                  <SelectItem value="Ready">Ready</SelectItem>
                                  <SelectItem value="Delivered">Delivered</SelectItem>
                                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="py-3 px-4 font-medium text-primary">₹{order.amount.toLocaleString()}</td>
                            <td className="py-3 px-4">
                              <Button variant="ghost" size="sm" onClick={() => handleViewOrder(order)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="fabrics">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="font-serif">Fabric Inventory</CardTitle>
                  <Button variant="default" size="sm" onClick={() => setShowAddFabric(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add New Fabric
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {fabricList.map((fabric) => {
                      const priceBreakdown = getMeterPriceBreakdown(fabric.pricePerMeter);
                      return (
                        <div key={fabric.id} className="p-4 bg-muted rounded-lg">
                          <div className="flex items-center gap-4 mb-3">
                            <img
                              src={fabric.image}
                              alt={fabric.name}
                              className="w-16 h-16 rounded object-cover"
                            />
                            <div className="flex-1">
                              <h4 className="font-medium text-foreground">{fabric.name}</h4>
                              <p className="text-sm text-muted-foreground">{fabric.type}</p>
                              <span className="text-xs text-muted-foreground">{fabric.stockInMeters}m stock</span>
                            </div>
                          </div>
                          <div className="bg-background p-2 rounded text-xs space-y-1">
                            <div className="flex justify-between">
                              <span>½ meter:</span>
                              <span className="font-medium">₹{priceBreakdown.halfMeter}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>1 meter:</span>
                              <span className="font-medium">₹{priceBreakdown.oneMeter}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>1½ meters:</span>
                              <span className="font-medium">₹{priceBreakdown.oneHalfMeter}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="designs">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="font-serif">Design Gallery</CardTitle>
                  <Button variant="default" size="sm" onClick={() => setShowAddDesign(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add New Design
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {designList.map((design) => (
                      <div key={design.id} className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                        <img
                          src={design.image}
                          alt={design.name}
                          className="w-16 h-16 rounded object-cover"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-foreground">{design.name}</h4>
                          <Badge variant="secondary" className="text-xs mt-1">{design.category}</Badge>
                          <p className="text-primary font-bold mt-1">₹{design.basePrice.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Add Fabric Dialog */}
      <Dialog open={showAddFabric} onOpenChange={setShowAddFabric}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Add New Fabric</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="fabricName">Fabric Name *</Label>
              <Input
                id="fabricName"
                value={newFabric.name}
                onChange={(e) => setNewFabric({ ...newFabric, name: e.target.value })}
                placeholder="e.g., Premium Cotton"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="fabricImage">Fabric Image</Label>
              <Input
                id="fabricImage"
                type="file"
                accept="image/*"
                className="mt-1"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    toast({ title: "Image Selected", description: e.target.files[0].name });
                  }
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fabricType">Type *</Label>
                <Input
                  id="fabricType"
                  value={newFabric.type}
                  onChange={(e) => setNewFabric({ ...newFabric, type: e.target.value })}
                  placeholder="e.g., Cotton"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="fabricColor">Color</Label>
                <Input
                  id="fabricColor"
                  value={newFabric.color}
                  onChange={(e) => setNewFabric({ ...newFabric, color: e.target.value })}
                  placeholder="e.g., Red"
                  className="mt-1"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fabricPrice">Price/Meter (₹) *</Label>
                <Input
                  id="fabricPrice"
                  type="number"
                  value={newFabric.pricePerMeter}
                  onChange={(e) => setNewFabric({ ...newFabric, pricePerMeter: e.target.value })}
                  placeholder="100"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="fabricStock">Stock (meters)</Label>
                <Input
                  id="fabricStock"
                  type="number"
                  value={newFabric.stockInMeters}
                  onChange={(e) => setNewFabric({ ...newFabric, stockInMeters: e.target.value })}
                  placeholder="50"
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="fabricDesc">Description</Label>
              <Textarea
                id="fabricDesc"
                value={newFabric.description}
                onChange={(e) => setNewFabric({ ...newFabric, description: e.target.value })}
                placeholder="Describe the fabric..."
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddFabric(false)}>Cancel</Button>
            <Button onClick={handleAddFabric}>Add Fabric</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Design Dialog */}
      <Dialog open={showAddDesign} onOpenChange={setShowAddDesign}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Add New Design</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="designName">Design Name *</Label>
              <Input
                id="designName"
                value={newDesign.name}
                onChange={(e) => setNewDesign({ ...newDesign, name: e.target.value })}
                placeholder="e.g., Royal Anarkali"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="designImage">Design Image</Label>
              <Input
                id="designImage"
                type="file"
                accept="image/*"
                className="mt-1"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    toast({ title: "Image Selected", description: e.target.files[0].name });
                  }
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="designCategory">Category *</Label>
                <Select value={newDesign.category} onValueChange={(v) => setNewDesign({ ...newDesign, category: v })}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border shadow-lg z-50">
                    <SelectItem value="anarkali">Anarkali</SelectItem>
                    <SelectItem value="salwar">Salwar</SelectItem>
                    <SelectItem value="lehenga">Lehenga</SelectItem>
                    <SelectItem value="frock">Frock</SelectItem>
                    <SelectItem value="kurti">Kurti</SelectItem>
                    <SelectItem value="chudidar">Chudidar</SelectItem>
                    <SelectItem value="palazzo">Palazzo</SelectItem>
                    <SelectItem value="sharara">Sharara</SelectItem>
                    <SelectItem value="gown">Gown</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="designPrice">Base Price (₹) *</Label>
                <Input
                  id="designPrice"
                  type="number"
                  value={newDesign.basePrice}
                  onChange={(e) => setNewDesign({ ...newDesign, basePrice: e.target.value })}
                  placeholder="2500"
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="designDesc">Description</Label>
              <Textarea
                id="designDesc"
                value={newDesign.description}
                onChange={(e) => setNewDesign({ ...newDesign, description: e.target.value })}
                placeholder="Describe the design..."
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDesign(false)}>Cancel</Button>
            <Button onClick={handleAddDesign}>Add Design</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Order Details Dialog */}
      <Dialog open={showOrderDetails} onOpenChange={setShowOrderDetails}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif flex items-center justify-between">
              Order Details - {selectedOrder?.id}
            </DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium">{selectedOrder.customer}</p>
                </div>
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{selectedOrder.phone || 'N/A'}</p>
                </div>
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground">Order Type</p>
                  <p className="font-medium">{selectedOrder.type}</p>
                </div>
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground">Order Date</p>
                  <p className="font-medium">{selectedOrder.date}</p>
                </div>
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge className={
                    selectedOrder.status === 'Delivered' ? 'bg-gray-100 text-gray-800' :
                      selectedOrder.status === 'Ready' ? 'bg-green-100 text-green-800' :
                        selectedOrder.status === 'Stitching' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                  }>
                    {selectedOrder.status}
                  </Badge>
                </div>
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="font-bold text-primary text-lg">₹{selectedOrder.amount.toLocaleString()}</p>
                </div>
              </div>

              {selectedOrder.details && (
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Order Specifications</h4>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    {selectedOrder.details.design && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Design:</span>
                        <span className="font-medium">{selectedOrder.details.design}</span>
                      </div>
                    )}
                    {selectedOrder.details.fabric && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Fabric:</span>
                        <span className="font-medium">{selectedOrder.details.fabric}</span>
                      </div>
                    )}
                    {selectedOrder.details.uniformType && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Uniform Type:</span>
                        <span className="font-medium">{selectedOrder.details.uniformType}</span>
                      </div>
                    )}
                    {selectedOrder.details.school && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">School:</span>
                        <span className="font-medium">{selectedOrder.details.school}</span>
                      </div>
                    )}
                    {selectedOrder.details.quantity && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Quantity:</span>
                        <span className="font-medium">{selectedOrder.details.quantity}</span>
                      </div>
                    )}
                    {selectedOrder.details.size && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Size:</span>
                        <span className="font-medium">{selectedOrder.details.size}</span>
                      </div>
                    )}
                    {selectedOrder.details.measurements && (
                      <div className="border-t pt-2 mt-2">
                        <p className="text-muted-foreground mb-2">Measurements:</p>
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(selectedOrder.details.measurements).map(([key, value]) => (
                            <div key={key} className="flex justify-between text-sm">
                              <span className="capitalize">{key}:</span>
                              <span className="font-medium">{value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOrderDetails(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
