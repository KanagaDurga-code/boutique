import { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { Trash2, ShoppingBag, ArrowRight, Eye, Info, Ruler } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function Cart() {
  const { items, removeItem, totalPrice, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [selectedItem, setSelectedItem] = useState<any>(null);

  if (items.length === 0) {
    return (
      <Layout>
        <section className="boutique-section bg-background">
          <div className="boutique-container">
            <div className="max-w-md mx-auto text-center">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                <ShoppingBag className="h-10 w-10 text-muted-foreground" />
              </div>
              <h1 className="font-serif text-2xl font-bold text-foreground mb-4">
                Your Cart is Empty
              </h1>
              <p className="text-muted-foreground mb-8">
                Looks like you haven't added anything to your cart yet.
                Browse our collection and find something you love!
              </p>
              <Button variant="default" asChild>
                <Link to="/collection">
                  Browse Collection
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="bg-primary py-12">
        <div className="boutique-container">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-primary-foreground">
            Shopping Cart
          </h1>
          <p className="text-primary-foreground/80 mt-2">
            {items.length} item(s) in your cart
          </p>
        </div>
      </section>

      <section className="boutique-section bg-background">
        <div className="boutique-container">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <Card
                  key={item.id}
                  className="cursor-pointer hover:border-primary/50 transition-colors group"
                  onClick={() => setSelectedItem(item)}
                >
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex gap-4">
                        <div className="w-12 h-12 rounded bg-primary/10 flex items-center justify-center text-primary shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                          <ShoppingBag className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground text-lg group-hover:text-primary transition-colors">
                            {item.type === 'uniform'
                              ? `${item.uniformDetails?.uniformType?.replace('_', ' ').toUpperCase()} (${item.uniformDetails?.schoolName})`
                              : item.designName || 'Custom Design Order'
                            }
                          </h3>
                          {item.type === 'custom' && (
                            <div className="text-sm text-muted-foreground mt-1">
                              <p>Fabric: {item.fabricName || 'Selected Fabric'}</p>
                              {item.fabricMeters && <p>Length: {item.fabricMeters} meters</p>}
                            </div>
                          )}
                          {item.type === 'uniform' && item.uniformDetails && (
                            <div className="text-sm text-muted-foreground mt-2 space-y-1">
                              <p>Size: {item.uniformDetails.size}</p>
                              <p>Quantity: {item.uniformDetails.quantity}</p>
                              <p>Service: {item.uniformDetails.orderType === 'fabric' ? 'Cloth Only' : 'Stitched'}</p>
                            </div>
                          )}
                          <div className="flex items-center gap-1 text-xs text-primary mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Info className="h-3 w-3" />
                            Click to see details & measurements
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex flex-col items-end gap-2">
                        <p className="font-bold text-primary text-xl">
                          ₹{item.price.toLocaleString()}
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive h-8 px-2 hover:bg-destructive/10"
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent opening modal
                            removeItem(item.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order Summary Sidebar */}
            <div>
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle className="font-serif">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{totalPrice.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Stitching Charges</span>
                    <span>Included</span>
                  </div>
                  <div className="border-t border-border pt-4">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-primary">₹{totalPrice.toLocaleString()}</span>
                    </div>
                  </div>

                  {isAuthenticated ? (
                    <Button variant="default" size="lg" className="w-full" asChild>
                      <Link to="/checkout">
                        Proceed to Checkout
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  ) : (
                    <div className="space-y-3">
                      <Button variant="default" size="lg" className="w-full" asChild>
                        <Link to="/login">
                          Login to Checkout
                        </Link>
                      </Button>
                      <p className="text-xs text-center text-muted-foreground">
                        New here?{' '}
                        <Link to="/register" className="text-primary hover:underline">
                          Create an account
                        </Link>
                      </p>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={clearCart}
                  >
                    Clear Cart
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Item Detail Modal */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl border-b pb-2">
              Item Details
            </DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-6 pt-4">
              <div className="space-y-2">
                <h4 className="font-bold text-primary uppercase text-xs tracking-wider">Order Type</h4>
                <p className="text-lg font-semibold capitalize">{selectedItem.type}</p>
              </div>

              {selectedItem.type === 'custom' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <h4 className="font-bold text-muted-foreground text-xs uppercase">Fabric</h4>
                      <p className="font-medium">{selectedItem.fabricName}</p>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-muted-foreground text-xs uppercase">Design</h4>
                      <p className="font-medium">{selectedItem.designName}</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-muted-foreground text-xs uppercase">Fabric Meters</h4>
                    <p className="font-medium">{selectedItem.fabricMeters} m</p>
                  </div>
                </>
              )}

              {selectedItem.type === 'uniform' && selectedItem.uniformDetails && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <h4 className="font-bold text-muted-foreground text-xs uppercase">School</h4>
                      <p className="font-medium">{selectedItem.uniformDetails.schoolName}</p>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-muted-foreground text-xs uppercase">Style</h4>
                      <p className="font-medium uppercase">{selectedItem.uniformDetails.uniformType}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <h4 className="font-bold text-muted-foreground text-xs uppercase">Size</h4>
                      <p className="font-medium">{selectedItem.uniformDetails.size}</p>
                    </div>
                    <div>
                      <h4 className="font-bold text-muted-foreground text-xs uppercase">Qty</h4>
                      <p className="font-medium">{selectedItem.uniformDetails.quantity}</p>
                    </div>
                    <div>
                      <h4 className="font-bold text-muted-foreground text-xs uppercase">Gender</h4>
                      <p className="font-medium capitalize">{selectedItem.uniformDetails.gender}</p>
                    </div>
                  </div>
                  {(selectedItem.uniformDetails.stitchPattern || selectedItem.uniformDetails.stitchColor) && (
                    <div className="grid grid-cols-2 gap-4 border-t pt-4">
                      {selectedItem.uniformDetails.stitchPattern && (
                        <div className="space-y-1">
                          <h4 className="font-bold text-muted-foreground text-xs uppercase">Stitch Pattern</h4>
                          <p className="font-medium capitalize">{selectedItem.uniformDetails.stitchPattern}</p>
                        </div>
                      )}
                      {selectedItem.uniformDetails.stitchColor && (
                        <div className="space-y-1">
                          <h4 className="font-bold text-muted-foreground text-xs uppercase">Stitch Color</h4>
                          <p className="font-medium capitalize">{selectedItem.uniformDetails.stitchColor}</p>
                        </div>
                      )}
                      {selectedItem.uniformDetails.shirtColor && (
                        <div className="space-y-1">
                          <h4 className="font-bold text-muted-foreground text-xs uppercase">Shirt Color</h4>
                          <p className="font-medium capitalize">{selectedItem.uniformDetails.shirtColor}</p>
                        </div>
                      )}
                      {selectedItem.uniformDetails.bottomColor && (
                        <div className="space-y-1">
                          <h4 className="font-bold text-muted-foreground text-xs uppercase">Bottom Color</h4>
                          <p className="font-medium capitalize">{selectedItem.uniformDetails.bottomColor}</p>
                        </div>
                      )}
                      <div className="space-y-1">
                        <h4 className="font-bold text-muted-foreground text-xs uppercase">Fabric Quality</h4>
                        <p className="font-medium capitalize">{selectedItem.uniformDetails.fabricType}</p>
                      </div>
                      {selectedItem.uniformDetails.studentName && (
                        <div className="space-y-1">
                          <h4 className="font-bold text-muted-foreground text-xs uppercase">Embroidery Name</h4>
                          <p className="font-medium">{selectedItem.uniformDetails.studentName}</p>
                        </div>
                      )}
                      {selectedItem.uniformDetails.hasLogo && (
                        <div className="space-y-1">
                          <h4 className="font-bold text-muted-foreground text-xs uppercase">Logo</h4>
                          <p className="font-medium">Requested</p>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {selectedItem.measurements && (
                <div className="space-y-3 bg-muted p-4 rounded-lg">
                  <h4 className="font-bold text-primary uppercase text-xs tracking-wider flex items-center gap-2">
                    <Ruler className="h-4 w-4" />
                    Measurements (Inches)
                  </h4>
                  <div className="grid grid-cols-3 gap-y-3 gap-x-2">
                    {Object.entries(selectedItem.measurements as any).map(([key, value]) => (
                      value && (
                        <div key={key}>
                          <p className="text-[10px] text-muted-foreground uppercase">{key}</p>
                          <p className="font-bold">{String(value)}"</p>
                        </div>
                      )
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t flex justify-between items-center">
                <span className="font-serif text-lg font-bold">Item Total</span>
                <span className="text-2xl font-bold text-primary">₹{selectedItem.price.toLocaleString()}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
