import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { fabrics, designs } from '@/data/mockData';
import { CustomerMeasurements } from '@/types';
import { toast } from 'sonner';
import { Ruler, Scissors, Upload } from 'lucide-react';

export default function CustomOrder() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const { addToCart } = useCart();

  const [selectedFabric, setSelectedFabric] = useState<string>('');
  const [selectedDesign, setSelectedDesign] = useState<string>('');
  const [fabricMeters, setFabricMeters] = useState<number>(2.5);
  const [notes, setNotes] = useState('');
  const [measurements, setMeasurements] = useState<CustomerMeasurements>({
    bust: undefined,
    waist: undefined,
    hip: undefined,
    shoulder: undefined,
    armLength: undefined,
    dressLength: undefined,
  });

  const selectedFabricData = fabrics.find(f => f.id === selectedFabric);
  const selectedDesignData = designs.find(d => d.id === selectedDesign);

  const calculateTotal = () => {
    const fabricCost = selectedFabricData ? selectedFabricData.pricePerMeter * fabricMeters : 0;
    const stitchingCost = selectedDesignData ? selectedDesignData.basePrice : 0;
    return fabricCost + stitchingCost;
  };

  const handleMeasurementChange = (field: keyof CustomerMeasurements, value: string) => {
    setMeasurements(prev => ({
      ...prev,
      [field]: value ? parseFloat(value) : undefined
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please login to place an order');
      navigate('/login');
      return;
    }

    if (!selectedFabric || !selectedDesign) {
      toast.error('Please select both fabric and design');
      return;
    }

    addToCart({
      id: Date.now().toString(),
      type: 'custom',
      fabricId: selectedFabric,
      fabricName: selectedFabricData?.name,
      designId: selectedDesign,
      designName: selectedDesignData?.name,
      measurements,
      fabricMeters,
      price: calculateTotal()
    });

    toast.success('Custom order added to cart!');
    navigate('/cart');
  };

  return (
    <Layout>
      {/* Header */}
      <section className="bg-primary py-12">
        <div className="boutique-container">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-primary-foreground">
            Place Custom Order
          </h1>
          <p className="text-primary-foreground/80 mt-2">
            Create your perfect outfit with our custom stitching service
          </p>
        </div>
      </section>

      <section className="boutique-section bg-background">
        <div className="boutique-container">
          <form onSubmit={handleSubmit}>
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main Form */}
              <div className="lg:col-span-2 space-y-8">
                {/* Step 1: Select Fabric */}
                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif flex items-center gap-2">
                      <span className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
                      Select Fabric
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      {fabrics.map(fabric => (
                        <div
                          key={fabric.id}
                          onClick={() => setSelectedFabric(fabric.id)}
                          className={`cursor-pointer rounded-lg border-2 overflow-hidden transition-all ${selectedFabric === fabric.id
                            ? 'border-primary ring-2 ring-primary/20'
                            : 'border-border hover:border-primary/50'
                            }`}
                        >
                          <img
                            src={fabric.image}
                            alt={fabric.name}
                            className="w-full h-24 object-cover"
                          />
                          <div className="p-3">
                            <p className="font-medium text-sm">{fabric.name}</p>
                            <p className="text-xs text-muted-foreground">{fabric.color}</p>
                            <p className="text-primary font-bold text-sm mt-1">
                              ₹{fabric.pricePerMeter}/m
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6">
                      <Label className="text-base font-semibold mb-3 block">Select Fabric Quantity (Meters)</Label>
                      <div className="flex flex-wrap gap-3 mb-4">
                        {[0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((meter) => (
                          <button
                            key={meter}
                            type="button"
                            onClick={() => setFabricMeters(meter)}
                            className={`px-4 py-2 rounded-full border transition-all ${fabricMeters === meter
                              ? 'bg-primary text-primary-foreground border-primary shadow-md transform scale-105'
                              : 'bg-background text-foreground border-input hover:bg-muted'
                              }`}
                          >
                            {meter} m
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-4">
                        <Label htmlFor="custom-meters" className="whitespace-nowrap">Or enter custom:</Label>
                        <Input
                          id="custom-meters"
                          type="number"
                          min="0.5"
                          max="20"
                          step="0.1"
                          value={fabricMeters}
                          onChange={(e) => setFabricMeters(parseFloat(e.target.value) || 0)}
                          className="w-24"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Step 2: Select Design */}
                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif flex items-center gap-2">
                      <span className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
                      Select Design
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      {designs.map(design => (
                        <div
                          key={design.id}
                          onClick={() => setSelectedDesign(design.id)}
                          className={`cursor-pointer rounded-lg border-2 overflow-hidden transition-all ${selectedDesign === design.id
                            ? 'border-primary ring-2 ring-primary/20'
                            : 'border-border hover:border-primary/50'
                            }`}
                        >
                          <img
                            src={design.image}
                            alt={design.name}
                            className="w-full h-32 object-cover"
                          />
                          <div className="p-3">
                            <p className="font-medium text-sm">{design.name}</p>
                            <p className="text-xs text-muted-foreground capitalize">{design.category}</p>
                            <p className="text-primary font-bold text-sm mt-1">
                              ₹{design.basePrice.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Step 3: Measurements */}
                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif flex items-center gap-2">
                      <Ruler className="h-5 w-5" />
                      <span className="bg-primary text-primary-foreground w-8 h-8 rounded-full flex items-center justify-center text-sm">3</span>
                      Your Measurements (in inches)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="bust">Bust</Label>
                        <Input
                          id="bust"
                          type="number"
                          placeholder="e.g., 36"
                          value={measurements.bust || ''}
                          onChange={(e) => handleMeasurementChange('bust', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="waist">Waist</Label>
                        <Input
                          id="waist"
                          type="number"
                          placeholder="e.g., 30"
                          value={measurements.waist || ''}
                          onChange={(e) => handleMeasurementChange('waist', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="hip">Hip</Label>
                        <Input
                          id="hip"
                          type="number"
                          placeholder="e.g., 38"
                          value={measurements.hip || ''}
                          onChange={(e) => handleMeasurementChange('hip', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="shoulder">Shoulder</Label>
                        <Input
                          id="shoulder"
                          type="number"
                          placeholder="e.g., 15"
                          value={measurements.shoulder || ''}
                          onChange={(e) => handleMeasurementChange('shoulder', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="armLength">Arm Length</Label>
                        <Input
                          id="armLength"
                          type="number"
                          placeholder="e.g., 22"
                          value={measurements.armLength || ''}
                          onChange={(e) => handleMeasurementChange('armLength', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="dressLength">Dress Length</Label>
                        <Input
                          id="dressLength"
                          type="number"
                          placeholder="e.g., 42"
                          value={measurements.dressLength || ''}
                          onChange={(e) => handleMeasurementChange('dressLength', e.target.value)}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Step 4: Additional Notes */}
                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif flex items-center gap-2">
                      <Scissors className="h-5 w-5" />
                      Additional Requirements
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="notes">Special Instructions</Label>
                      <Textarea
                        id="notes"
                        placeholder="Any special requirements, design modifications, or notes for our tailors..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={4}
                      />
                    </div>
                    <div>
                      <Label className="flex items-center gap-2">
                        <Upload className="h-4 w-4" />
                        Reference Image (Optional)
                      </Label>
                      <Input type="file" accept="image/*" className="mt-2" />
                      <p className="text-xs text-muted-foreground mt-1">
                        Upload a reference image for custom design modifications
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Order Summary Sidebar */}
              <div>
                <Card className="sticky top-24">
                  <CardHeader>
                    <CardTitle className="font-serif">Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {selectedFabricData && (
                      <div className="flex justify-between items-center pb-3 border-b">
                        <div>
                          <p className="font-medium">{selectedFabricData.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {fabricMeters}m × ₹{selectedFabricData.pricePerMeter}
                          </p>
                        </div>
                        <p className="font-bold">
                          ₹{(selectedFabricData.pricePerMeter * fabricMeters).toLocaleString()}
                        </p>
                      </div>
                    )}

                    {selectedDesignData && (
                      <div className="flex justify-between items-center pb-3 border-b">
                        <div>
                          <p className="font-medium">{selectedDesignData.name}</p>
                          <p className="text-sm text-muted-foreground">Stitching Charge</p>
                        </div>
                        <p className="font-bold">
                          ₹{selectedDesignData.basePrice.toLocaleString()}
                        </p>
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-2">
                      <p className="text-lg font-bold">Total</p>
                      <p className="text-xl font-bold text-primary">
                        ₹{calculateTotal().toLocaleString()}
                      </p>
                    </div>

                    <Button
                      type="submit"
                      className="w-full mt-4"
                      size="lg"
                      disabled={!selectedFabric || !selectedDesign}
                    >
                      Add to Cart
                    </Button>

                    <p className="text-xs text-center text-muted-foreground">
                      Estimated delivery: 7-10 business days
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </form>
        </div>
      </section>
    </Layout>
  );
}
