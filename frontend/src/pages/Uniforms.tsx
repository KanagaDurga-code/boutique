import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { GraduationCap, Plus, Minus, CheckCircle, Ruler, Scissors, Palette, DraftingCompass, Shirt, Sparkles, Star, Layers } from 'lucide-react';
import { uniformTypes, shirtMeasurements, pantMeasurements, skirtMeasurements, stitchPatterns, stitchColors, uniformFabricColors, annualDayDresses, materials } from '@/data/mockData';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { API_BASE_URL } from '@/services/api';


export default function Uniforms() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [schoolName, setSchoolName] = useState('');
  const [selectedUniform, setSelectedUniform] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // New States
  const [gender, setGender] = useState('girl');
  const [orderType, setOrderType] = useState('stitched');
  const [selectedMaterial, setSelectedMaterial] = useState('standard'); // 'stitched' or 'fabric'
  const [selectedPattern, setSelectedPattern] = useState('standard');
  const [selectedStitchColor, setSelectedStitchColor] = useState('match');
  const [shirtColor, setShirtColor] = useState('white');
  const [bottomColor, setBottomColor] = useState('navy');
  const [fabricType, setFabricType] = useState('standard');
  const [studentName, setStudentName] = useState('');
  const [hasLogo, setHasLogo] = useState(false);
  const [uniformImage, setUniformImage] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [mobile, setMobile] = useState('');
  const [logoImage, setLogoImage] = useState('');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  // Handle Image Upload
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, isLogo: boolean) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Local Preview
    const reader = new FileReader();
    reader.onloadend = () => {
      // setShowing local while uploading if we wanted, but let's just upload
    };
    reader.readAsDataURL(file);

    if (isLogo) setIsUploadingLogo(true);
    else setIsUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`${API_BASE_URL}/upload/uniform-image`, {

        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        if (isLogo) setLogoImage(data.imageUrl);
        else setUniformImage(data.imageUrl);
        toast({ title: "Success", description: "Image uploaded successfully!" });
      } else {
        toast({ title: "Error", description: data.message || "Upload failed", variant: "destructive" });
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast({ title: "Error", description: "Failed to upload image. Server error.", variant: "destructive" });
    } finally {
      if (isLogo) setIsUploadingLogo(false);
      else setIsUploading(false);
    }
  };

  // Fabric meter states for combinations
  const [shirtMeters, setShirtMeters] = useState(1.5);
  const [bottomMeters, setBottomMeters] = useState(1.5);

  // Measurement states
  const [chest, setChest] = useState('');
  const [shirtLength, setShirtLength] = useState('');
  const [sleeve, setSleeve] = useState('');
  const [shoulder, setShoulder] = useState('');
  const [waist, setWaist] = useState('');
  const [pantLength, setPantLength] = useState('');
  const [hip, setHip] = useState('');
  const [skirtLength, setSkirtLength] = useState('');

  const { addItem } = useCart();
  const { toast } = useToast();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const selectedUniformData = [...uniformTypes, ...annualDayDresses].find(u => u.id === selectedUniform);

  // Pricing: Fabric = 200/meter, Stitched = basePrice
  const fabricPricePerMeter = 200;

  const scrollToForm = () => {
    const formElement = document.getElementById('ordering-form');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const selectDress = (id: string) => {
    setSelectedUniform(id);
    const dress = annualDayDresses.find(d => d.id === id);
    if (dress) {
      setQuantity(15);
    }
    scrollToForm();
    toast({
      title: "Design Selected",
      description: "Minimum order of 15 pieces applied. Customize your material below.",
    });
  };

  const calculateSinglePrice = () => {
    let base = 0;
    const materialAddon = materials.find(m => m.id === selectedMaterial)?.priceMod || 0;
    
    if (orderType === 'fabric') {
      const type = selectedUniformData?.type || '';
      if (type === 'shirt') base = shirtMeters * fabricPricePerMeter;
      else if (type === 'pant' || type === 'skirt') base = bottomMeters * fabricPricePerMeter;
      else base = (shirtMeters + bottomMeters) * fabricPricePerMeter;
    } else {
      base = selectedUniformData ? selectedUniformData.basePrice : 0;
    }

    // Add Material Quality cost
    base += materialAddon;
    
    // Add Embroidery & Extra costs
    if (studentName) base += 50;
    if (hasLogo) base += 100;

    return base;
  };

  const totalPrice = calculateSinglePrice() * quantity;

  const getMeasurementsForType = () => {
    if (!selectedUniformData) return null;

    const type = selectedUniformData.type;
    if (type === 'shirt') {
      return { chest, length: shirtLength, sleeve, shoulder };
    } else if (type === 'pant') {
      return { waist, length: pantLength, hip };
    } else if (type === 'skirt') {
      return { waist, length: skirtLength, hip };
    } else if (type === 'boy_set') {
      return { chest, shirtLength, sleeve, shoulder, waist, pantLength, hip };
    } else if (type === 'girl_set') {
      return { chest, shirtLength, sleeve, shoulder, waist, skirtLength, hip };
    } else if (type === 'full_set') {
      return { chest, shirtLength, sleeve, shoulder, waist, pantLength, skirtLength, hip };
    }
    return null;
  };

  const handleAddToCart = () => {
    if (!schoolName || !selectedUniform) {
      toast({ title: "Missing Information", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }

    if ((selectedUniformData as any)?.category === 'annual_day' && quantity < 15) {
      toast({ 
        title: "Minimum Order Required", 
        description: "Annual Day Collection requires a minimum order of 15 pieces for production.", 
        variant: "destructive" 
      });
      return;
    }

    const measurements = getMeasurementsForType();

    addItem({
      id: Date.now().toString(),
      type: 'uniform',
      uniformDetails: {
        schoolName,
        uniformType: selectedUniformData?.name || '',
        orderType,
        gender,
        fabricMeters: orderType === 'fabric' ? (selectedUniformData?.type.includes('set') ? shirtMeters + bottomMeters : (selectedUniformData?.type === 'shirt' ? shirtMeters : bottomMeters)) : undefined,
        shirtMeters: (orderType === 'fabric' && (selectedUniformData?.type === 'shirt' || selectedUniformData?.type.includes('set'))) ? shirtMeters : undefined,
        bottomMeters: (orderType === 'fabric' && (selectedUniformData?.type !== 'shirt' || selectedUniformData?.type.includes('set'))) ? bottomMeters : undefined,
        size: 'Custom',
        quantity,
        measurements: orderType === 'stitched' ? measurements : undefined,
        stitchPattern: orderType === 'stitched' ? selectedPattern : undefined,
        stitchColor: orderType === 'stitched' ? selectedStitchColor : undefined,
        shirtColor: (selectedUniformData?.type === 'shirt' || selectedUniformData?.type?.includes('_set')) ? shirtColor : undefined,
        bottomColor: (selectedUniformData?.type !== 'shirt' || selectedUniformData?.type?.includes('_set')) ? bottomColor : undefined,
        materialQuality: selectedMaterial,
        studentName,
        mobile,
        hasLogo: !!logoImage || hasLogo,
        logoImage,
        uniformImage
      },
      price: totalPrice
    } as any);

    setOrderSuccess(true);
    toast({ title: "✅ Order Added Successfully!", description: `${quantity}x ${selectedUniformData?.name} has been added to your cart.` });

    setTimeout(() => {
      setOrderSuccess(false);
      setSchoolName('');
      setSelectedUniform('');
      setQuantity(1);
      setChest(''); setShirtLength(''); setSleeve(''); setShoulder('');
      setWaist(''); setPantLength(''); setHip(''); setSkirtLength('');
      setSelectedPattern('standard');
      setSelectedStitchColor('match');
      setShirtColor('white');
      setBottomColor('navy');
      setFabricType('standard');
      setStudentName('');
      setMobile('');
      setHasLogo(false);
      setUniformImage('');
      setLogoImage('');
    }, 2000);
  };

  const renderMeasurementFields = () => {
    if (!selectedUniformData || orderType !== 'stitched') return null;
    const type = selectedUniformData.type;

    // Filter logic based on Gender (optional, e.g. Skirts for girls only?)
    // keeping it simple for now as per request "for both girls and boys"

    return (
      <div className="space-y-4 border-t pt-4 mt-4 animate-in fade-in slide-in-from-top-4">
        <div className="flex items-center gap-2 mb-2">
          <Ruler className="h-5 w-5 text-primary" />
          <Label className="text-base font-semibold">Measurements ({gender === 'boy' ? 'Boy' : 'Girl'}) *</Label>
        </div>

        {(type === 'shirt' || type === 'boy_set' || type === 'girl_set' || type === 'full_set') && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <Label className="text-xs">Chest</Label>
              <Select value={chest} onValueChange={setChest}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent className="bg-card border shadow-lg z-50 h-48">
                  {shirtMeasurements.chest.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Length</Label>
              <Select value={shirtLength} onValueChange={setShirtLength}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent className="bg-card border shadow-lg z-50 h-48">
                  {shirtMeasurements.length.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Sleeve</Label>
              <Select value={sleeve} onValueChange={setSleeve}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent className="bg-card border shadow-lg z-50 h-48">
                  {shirtMeasurements.sleeve.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Shoulder</Label>
              <Select value={shoulder} onValueChange={setShoulder}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent className="bg-card border shadow-lg z-50 h-48">
                  {shirtMeasurements?.shoulder?.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {(type === 'pant' || type === 'boy_set' || type === 'full_set') && (
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-xs">Waist</Label>
              <Select value={waist} onValueChange={setWaist}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent className="bg-card border shadow-lg z-50">
                  {pantMeasurements.waist.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Length</Label>
              <Select value={pantLength} onValueChange={setPantLength}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent className="bg-card border shadow-lg z-50">
                  {pantMeasurements.length.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Hip</Label>
              <Select value={hip} onValueChange={setHip}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent className="bg-card border shadow-lg z-50">
                  {pantMeasurements.hip.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {(type === 'skirt' || type === 'girl_set' || type === 'full_set') && (
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-xs">Waist</Label>
              <Select value={waist} onValueChange={setWaist}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent className="bg-card border shadow-lg z-50">
                  {skirtMeasurements.waist.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Length</Label>
              <Select value={skirtLength} onValueChange={setSkirtLength}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent className="bg-card border shadow-lg z-50">
                  {skirtMeasurements.length.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Hip</Label>
              <Select value={hip} onValueChange={setHip}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent className="bg-card border shadow-lg z-50">
                  {skirtMeasurements.hip.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <Layout>
      <section className="bg-primary py-16">
        <div className="boutique-container text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary mb-6">
            <GraduationCap className="h-8 w-8 text-secondary-foreground" />
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary-foreground mb-4">School Uniform Stitching</h1>
          <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">Quality school uniforms with custom measurements.</p>
        </div>
      </section>

      <section className="boutique-section bg-background">
        <div className="boutique-container" id="ordering-form">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-6">Available Uniform Types</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {uniformTypes.map((uniform) => (
                  <Card key={uniform.id} className={`cursor-pointer transition-all ${selectedUniform === uniform.id ? 'ring-2 ring-primary' : 'hover:shadow-boutique'}`} onClick={() => setSelectedUniform(uniform.id)}>
                    <div className="aspect-[4/3] overflow-hidden rounded-t-lg">
                      <img src={uniform.image} alt={uniform.name} className="w-full h-full object-cover" />
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-foreground">{uniform.name}</h3>
                      <p className="text-xs text-muted-foreground capitalize mb-1">Type: {uniform.type.replace('_', ' ')}</p>
                      <p className="text-primary font-bold mt-1">₹{uniform.basePrice}/piece</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <Card className={orderSuccess ? 'ring-2 ring-green-500' : ''}>
                <CardHeader>
                  <CardTitle className="font-serif flex items-center gap-2">
                    {orderSuccess && <CheckCircle className="h-5 w-5 text-green-500" />}
                    Place Uniform Order
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="schoolName">School Name *</Label>
                    <Input id="schoolName" placeholder="Enter school name" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className="mt-2" />
                  </div>
                  <div>
                    <Label>Uniform Type *</Label>
                    <div className="flex gap-4 items-start">
                      <Select value={selectedUniform} onValueChange={setSelectedUniform}>
                        <SelectTrigger className="mt-2 flex-1"><SelectValue placeholder="Select uniform type" /></SelectTrigger>
                        <SelectContent className="bg-card border shadow-lg z-50">
                          <optgroup label="School Uniforms">
                            {uniformTypes.map(uniform => <SelectItem key={uniform.id} value={uniform.id}>{uniform.name}</SelectItem>)}
                          </optgroup>
                          <optgroup label="Annual Day Collection">
                            {annualDayDresses.map(dress => <SelectItem key={dress.id} value={dress.id}>{dress.name}</SelectItem>)}
                          </optgroup>
                        </SelectContent>
                      </Select>

                      {/* Visual Preview Box */}
                      {selectedUniform && (
                        <div className="mt-2 w-12 h-12 rounded border flex flex-col items-center justify-center bg-card shrink-0" title="Color Preview">
                          {(selectedUniformData?.type === 'shirt' || selectedUniformData?.type?.includes('_set')) && (
                            <div className="w-full h-1/2 rounded-t" style={{ backgroundColor: uniformFabricColors.find(c => c.id === shirtColor)?.hex }} />
                          )}
                          {(selectedUniformData?.type !== 'shirt' || selectedUniformData?.type?.includes('_set')) && (
                            <div className="w-full h-full rounded-b" style={{ backgroundColor: uniformFabricColors.find(c => c.id === bottomColor)?.hex }} />
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Gender Selection */}
                  <div>
                    <Label className="mb-2 block">Gender *</Label>
                    <RadioGroup defaultValue="girl" value={gender} onValueChange={setGender} className="flex gap-4">
                      <div className="flex items-center space-x-2 border p-3 rounded-lg cursor-pointer hover:bg-muted w-full">
                        <RadioGroupItem value="girl" id="girl" />
                        <Label htmlFor="girl" className="cursor-pointer">Girl</Label>
                      </div>
                      <div className="flex items-center space-x-2 border p-3 rounded-lg cursor-pointer hover:bg-muted w-full">
                        <RadioGroupItem value="boy" id="boy" />
                        <Label htmlFor="boy" className="cursor-pointer">Boy</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Fabric Color Selection */}
                  {selectedUniformData && (
                    <div className="space-y-4 border p-4 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2 mb-2">
                        <Palette className="h-5 w-5 text-primary" />
                        <Label className="text-base font-semibold">Uniform Color Selection</Label>
                      </div>

                      <div className="grid gap-4">
                        {(selectedUniformData.type === 'shirt' || selectedUniformData.type.includes('_set')) && (
                          <div>
                            <Label className="text-sm mb-2 block">Shirt Fabric Color</Label>
                            <div className="flex flex-wrap gap-2">
                              {uniformFabricColors.map((color) => (
                                <button
                                  key={`shirt-${color.id}`}
                                  title={color.name}
                                  onClick={() => setShirtColor(color.id)}
                                  className={`w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center ${shirtColor === color.id ? 'border-primary ring-2 ring-primary/20' : 'border-muted'
                                    }`}
                                  style={{ backgroundColor: color.hex }}
                                >
                                  {shirtColor === color.id && (
                                    <CheckCircle className={`h-4 w-4 ${color.id === 'white' || color.id === 'khaki' || color.id === 'sky' ? 'text-black' : 'text-white'}`} />
                                  )}
                                </button>
                              ))}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-1">
                              Selected: <span className="font-medium text-foreground capitalize">{shirtColor}</span>
                            </p>
                          </div>
                        )}

                        {(selectedUniformData.type !== 'shirt' || selectedUniformData.type.includes('_set')) && (
                          <div>
                            <Label className="text-sm mb-2 block">
                              {selectedUniformData.type === 'pant' ? 'Pant' : selectedUniformData.type === 'skirt' ? 'Skirt' : 'Bottom'} Fabric Color
                            </Label>
                            <div className="flex flex-wrap gap-2">
                              {uniformFabricColors.map((color) => (
                                <button
                                  key={`bottom-${color.id}`}
                                  title={color.name}
                                  onClick={() => setBottomColor(color.id)}
                                  className={`w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center ${bottomColor === color.id ? 'border-primary ring-2 ring-primary/20' : 'border-muted'
                                    }`}
                                  style={{ backgroundColor: color.hex }}
                                >
                                  {bottomColor === color.id && (
                                    <CheckCircle className={`h-4 w-4 ${color.id === 'white' || color.id === 'khaki' || color.id === 'sky' ? 'text-black' : 'text-white'}`} />
                                  )}
                                </button>
                              ))}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-1">
                              Selected: <span className="font-medium text-foreground capitalize">{bottomColor}</span>
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Material Quality Selection */}
                      <div className="space-y-4 pt-4 border-t border-dashed">
                        <div className="flex items-center gap-2 mb-2">
                          <Layers className="h-5 w-5 text-primary" />
                          <Label className="text-base font-semibold">Material Quality</Label>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          {materials.filter(m => !(selectedUniformData as any).materials || (selectedUniformData as any).materials.includes(m.id)).map((mat) => (
                            <div
                              key={mat.id}
                              onClick={() => setSelectedMaterial(mat.id)}
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${selectedMaterial === mat.id
                                ? 'border-primary bg-primary/5 shadow-md'
                                : 'border-muted hover:border-primary/30'
                                }`}
                            >
                              <div className="flex justify-between items-start">
                                <span className="font-bold text-sm">{mat.name}</span>
                                {selectedMaterial === mat.id && <CheckCircle className="h-4 w-4 text-primary" />}
                              </div>
                              <span className="text-[10px] text-muted-foreground mt-1">
                                {mat.priceMod > 0 ? `+ ₹${mat.priceMod}` : 'Standard price'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Service Type Tabs - Stitched vs Fabric */}
                  <Tabs defaultValue="stitched" value={orderType} onValueChange={setOrderType} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="stitched">Stitched Uniform</TabsTrigger>
                      <TabsTrigger value="fabric">Buy Cloth Only</TabsTrigger>
                    </TabsList>

                    <TabsContent value="fabric" className="space-y-4">
                      <div className="bg-muted/50 p-4 rounded-lg mt-4 animate-in fade-in">
                        <div className="space-y-6">
                          {(selectedUniformData?.type === 'shirt' || selectedUniformData?.type.includes('set')) && (
                            <div>
                              <div className="flex items-center gap-2 mb-3">
                                <Scissors className="h-4 w-4 text-primary" />
                                <Label className="font-semibold text-sm">Shirt Cloth length</Label>
                              </div>
                              <div className="grid grid-cols-3 gap-2">
                                {[1, 1.5, 2, 2.5, 3].map((meter) => (
                                  <button
                                    key={meter}
                                    type="button"
                                    onClick={() => setShirtMeters(meter)}
                                    className={`p-2 text-xs rounded-md border transition-all ${shirtMeters === meter
                                      ? 'bg-primary text-primary-foreground border-primary'
                                      : 'bg-background hover:bg-muted'
                                      }`}
                                  >
                                    {meter} m
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {(selectedUniformData?.type !== 'shirt' || selectedUniformData?.type.includes('set')) && (
                            <div>
                              <div className="flex items-center gap-2 mb-3">
                                <Scissors className="h-4 w-4 text-primary" />
                                <Label className="font-semibold text-sm">
                                  {selectedUniformData?.type === 'pant' ? 'Pant' : selectedUniformData?.type === 'skirt' ? 'Skirt' : 'Bottom'} Cloth length
                                </Label>
                              </div>
                              <div className="grid grid-cols-3 gap-2">
                                {[1, 1.5, 2, 2.5, 3].map((meter) => (
                                  <button
                                    key={meter}
                                    type="button"
                                    onClick={() => setBottomMeters(meter)}
                                    className={`p-2 text-xs rounded-md border transition-all ${bottomMeters === meter
                                      ? 'bg-primary text-primary-foreground border-primary'
                                      : 'bg-background hover:bg-muted'
                                      }`}
                                  >
                                    {meter} m
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-4 text-center">
                          Rate: ₹200 / meter
                        </p>
                      </div>
                    </TabsContent>

                    <TabsContent value="stitched">
                      <div className="space-y-6 animate-in fade-in slide-in-from-top-4 py-4">
                        {/* Stitch Pattern & Color */}
                        <div className="space-y-4 border-b pb-6">
                          <div className="flex items-center gap-2 mb-2">
                            <DraftingCompass className="h-5 w-5 text-primary" />
                            <Label className="text-base font-semibold">Stitch Pattern & Color</Label>
                          </div>

                          <div className="grid gap-4">
                            <div>
                              <Label className="text-sm mb-2 block">Choose Pattern</Label>
                              <div className="grid grid-cols-2 gap-2">
                                {stitchPatterns.map((pattern) => (
                                  <div
                                    key={pattern.id}
                                    onClick={() => setSelectedPattern(pattern.id)}
                                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${selectedPattern === pattern.id
                                      ? 'border-primary bg-primary/5'
                                      : 'border-muted hover:border-primary/50'
                                      }`}
                                  >
                                    <div className="flex justify-between items-start">
                                      <p className="text-sm font-semibold">{pattern.name}</p>
                                      {selectedPattern === pattern.id && <CheckCircle className="h-4 w-4 text-primary" />}
                                    </div>
                                    <p className="text-[10px] text-muted-foreground leading-tight mt-1">{pattern.description}</p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div>
                              <Label className="text-sm mb-2 block">Stitch/Piping Color</Label>
                              <div className="flex flex-wrap gap-2">
                                {stitchColors.map((color) => (
                                  <button
                                    key={color.id}
                                    title={color.name}
                                    onClick={() => setSelectedStitchColor(color.id)}
                                    className={`w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center ${selectedStitchColor === color.id ? 'border-primary ring-2 ring-primary/20' : 'border-muted'
                                      }`}
                                    style={{
                                      backgroundColor: color.hex === 'transparent' ? '#f3f4f6' : color.hex,
                                      backgroundImage: color.hex === 'transparent' ? 'linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 50%, #ccc 50%, #ccc 75%, transparent 75%, transparent)' : 'none',
                                      backgroundSize: '4px 4px'
                                    }}
                                  >
                                    {selectedStitchColor === color.id && (
                                      <CheckCircle className={`h-4 w-4 ${color.id === 'white' || color.id === 'gold' || color.id === 'sky' ? 'text-black' : 'text-white'}`} />
                                    )}
                                  </button>
                                ))}
                              </div>
                              <p className="text-xs text-muted-foreground mt-2">
                                Selected: <span className="font-medium text-foreground">{stitchColors.find(c => c.id === selectedStitchColor)?.name}</span>
                              </p>
                            </div>
                          </div>
                        </div>

                        {renderMeasurementFields()}
                      </div>
                    </TabsContent>
                  </Tabs>
                  <div>
                    <Label>Quantity *</Label>
                    <div className="flex items-center gap-4 mt-2">
                      <Button variant="outline" size="icon" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus className="h-4 w-4" /></Button>
                      <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                      <Button variant="outline" size="icon" onClick={() => setQuantity(quantity + 1)}><Plus className="h-4 w-4" /></Button>
                    </div>
                  </div>

                  {/* Additional Details: Fabric & Embroidery */}
                  <div className="space-y-4 border-t pt-6 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Scissors className="h-5 w-5 text-primary" />
                      <Label className="text-base font-semibold">Material & Quality</Label>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div
                        onClick={() => setFabricType('standard')}
                        className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${fabricType === 'standard' ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/50'}`}
                      >
                        <p className="text-sm font-semibold">Standard</p>
                        <p className="text-[10px] text-muted-foreground">Poly-Cotton Blend</p>
                      </div>
                      <div
                        onClick={() => setFabricType('premium')}
                        className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${fabricType === 'premium' ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/50'}`}
                      >
                        <p className="text-sm font-semibold">Premium</p>
                        <p className="text-[10px] text-muted-foreground">100% Breathable Cotton (+₹150)</p>
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 mt-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Label className="text-base font-semibold">Student & Contact Details (Optional)</Label>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                          placeholder="Student Name for embroidery (+₹50)"
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          className="w-full text-sm"
                        />
                        <Input
                          placeholder="Mobile Number"
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          className="w-full text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Image Upload Section */}
                  <div className="space-y-4 border-t pt-6 bg-muted/20 p-4 rounded-xl border border-muted-foreground/10">
                    <div className="flex items-center gap-2 mb-4">
                      <Shirt className="h-5 w-5 text-primary" />
                      <Label className="text-base font-semibold">Upload Sample Images (Optional)</Label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Uniform Image */}
                      <div className="flex flex-col gap-2">
                        <Label className="text-sm font-medium">Uniform Design</Label>
                        {uniformImage ? (
                          <div className="relative group w-full aspect-video rounded-xl overflow-hidden border-2 border-primary/20 shadow-lg">
                            <img src={uniformImage} alt="Uniform Preview" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <Button variant="destructive" size="sm" className="rounded-full shadow-xl" onClick={() => setUniformImage('')}>Remove</Button>
                            </div>
                          </div>
                        ) : (
                          <label className={`w-full h-40 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-primary/5 group ${isUploading ? 'opacity-50 pointer-events-none' : 'border-muted-foreground/30 hover:border-primary'}`}>
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                              <Plus className="h-6 w-6 text-primary" />
                            </div>
                            <span className="text-sm font-medium text-foreground">Click to Choose Design Image</span>
                            <input type="file" className="hidden" accept="image/jpeg,image/png,image/jpg" onChange={(e) => handleUpload(e, false)} disabled={isUploading} />
                          </label>
                        )}
                        {isUploading && <span className="text-xs text-primary animate-pulse mt-2 flex items-center gap-2"><div className="w-3 h-3 rounded-full border-2 border-primary border-t-transparent animate-spin"/> Uploading...</span>}
                      </div>

                      {/* Logo Image */}
                      <div className="flex flex-col gap-2">
                        <Label className="text-sm font-medium">School Logo (+₹100)</Label>
                        {logoImage ? (
                          <div className="relative group w-full aspect-video rounded-xl overflow-hidden border-2 border-primary/20 shadow-lg">
                            <img src={logoImage} alt="Logo Preview" className="w-full h-full object-contain bg-white transition-transform duration-500 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <Button variant="destructive" size="sm" className="rounded-full shadow-xl" onClick={() => setLogoImage('')}>Remove</Button>
                            </div>
                          </div>
                        ) : (
                          <label className={`w-full h-40 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-primary/5 group ${isUploadingLogo ? 'opacity-50 pointer-events-none' : 'border-muted-foreground/30 hover:border-primary'}`}>
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                              <Plus className="h-6 w-6 text-primary" />
                            </div>
                            <span className="text-sm font-medium text-foreground">Click to Choose Logo Image</span>
                            <input type="file" className="hidden" accept="image/jpeg,image/png,image/jpg" onChange={(e) => handleUpload(e, true)} disabled={isUploadingLogo} />
                          </label>
                        )}
                        {isUploadingLogo && <span className="text-xs text-primary animate-pulse mt-2 flex items-center gap-2"><div className="w-3 h-3 rounded-full border-2 border-primary border-t-transparent animate-spin"/> Uploading...</span>}
                      </div>
                    </div>
                  </div>

                  {selectedUniformData && (
                    <div className="bg-muted p-4 rounded-lg">
                      <div className="flex justify-between text-sm text-muted-foreground mb-2">
                        <span>
                          {selectedUniformData.name} ({orderType === 'fabric' ? 'Fabric' : 'Stitched'})
                          <br />
                          <span className="text-xs">
                            {orderType === 'fabric'
                              ? (selectedUniformData?.type.includes('set')
                                ? `Shirt: ${shirtMeters}m, Bottom: ${bottomMeters}m @ ₹200/m`
                                : `${selectedUniformData?.type === 'shirt' ? shirtMeters : bottomMeters}m @ ₹200/m`)
                              : `Base Price: ₹${selectedUniformData.basePrice}`}
                          </span>
                        </span>
                        <span>x {quantity}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total</span>
                        <span className="text-primary">₹{totalPrice.toLocaleString()}</span>
                      </div>
                    </div>
                  )}

                  <Button variant="default" className="w-full h-12 bg-primary hover:bg-burgundy-dark font-bold rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-[0.98]" onClick={handleAddToCart} disabled={orderSuccess || isUploading}>
                    {orderSuccess ? (<><CheckCircle className="mr-2 h-4 w-4" />Order Added to Cart!</>) : ((selectedUniformData as any)?.category === 'annual_day' ? 'Add Annual Day Collection' : 'Add Custom Uniform to Cart')}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="mt-20 border-t pt-20">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-serif text-3xl font-bold text-foreground flex items-center gap-3">
                  <Sparkles className="h-8 w-8 text-secondary" />
                  Annual Day Dresses Collection
                </h2>
                <p className="text-muted-foreground mt-2">Unique and vibrant costumes for school performances and annual day events.</p>
              </div>
              <Badge variant="gold" className="px-4 py-1 text-sm font-semibold">Limited Edition</Badge>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {annualDayDresses.map((dress) => (
                <Card key={dress.id} className={`group cursor-pointer overflow-hidden transition-all duration-500 hover:shadow-2xl ${selectedUniform === dress.id ? 'ring-2 ring-primary' : 'hover:-translate-y-2'}`} onClick={() => selectDress(dress.id)}>
                  <div className="aspect-[3/4] overflow-hidden relative">
                    <img 
                      src={dress.image} 
                      alt={dress.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                      <Button variant="default" size="sm" className="w-full bg-yellow-500 hover:bg-yellow-600 text-yellow-950 font-bold">Choose Design</Button>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="h-4 w-4 text-secondary fill-secondary" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">Premium Collection</span>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-foreground mb-2">{dress.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{dress.description}</p>
                    <div className="flex items-center justify-between mt-auto pt-4 border-t">
                      <p className="text-primary font-bold text-lg">₹{dress.basePrice.toLocaleString()}</p>
                      <span className="text-xs font-semibold px-2 py-1 bg-muted rounded">Min. 15 pieces</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Layout >
  );
}
