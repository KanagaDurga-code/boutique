import { Fabric, Design } from '@/types';
import fabricCotton from '@/assets/fabric-cotton.jpg';
import fabricSilk from '@/assets/fabric-silk.jpg';
import fabricLinen from '@/assets/fabric-linen.jpg';
import fabricVelvet from '@/assets/fabric-velvet.jpg';
import fabricGeorgette from '@/assets/fabric-georgette.jpg';
import fabricChanderi from '@/assets/fabric-chanderi.jpg';
import fabricChiffon from '@/assets/fabric-chiffon.jpg';

// Helper for today's date
const todayDate = new Date().toISOString().split('T')[0];

// Design images with variations
import designAnarkali from '@/assets/design-anarkali.jpg';
import designAnarkali2 from '@/assets/design-anarkali-2.jpg';
import designAnarkali3 from '@/assets/design-anarkali-3.jpg';
import designSalwar from '@/assets/design-salwar.jpg';
import designSalwar2 from '@/assets/design-salwar-2.jpg';
import designSalwar3 from '@/assets/design-salwar-3.jpg';
import designLehenga from '@/assets/design-lehenga.jpg';
import designLehenga2 from '@/assets/design-lehenga-2.jpg';
import designLehenga3 from '@/assets/design-lehenga-3.jpg';
import designFrock from '@/assets/design-frock.jpg';
import designFrock2 from '@/assets/design-frock-2.jpg';
import designFrock3 from '@/assets/design-frock-3.jpg';
import designKurti from '@/assets/design-kurti.jpg';
import designKurti2 from '@/assets/design-kurti-2.jpg';
import designKurti3 from '@/assets/design-kurti-3.jpg';
import designChudidar from '@/assets/design-chudidar.jpg';
import designChudidar2 from '@/assets/design-chudidar-2.jpg';
import designChudidar3 from '@/assets/design-chudidar-3.jpg';
import designPalazzo from '@/assets/design-palazzo.jpg';
import designPalazzo2 from '@/assets/design-palazzo-2.jpg';
import designPalazzo3 from '@/assets/design-palazzo-3.jpg';
import designSharara from '@/assets/design-sharara.jpg';
import designSharara2 from '@/assets/design-sharara-2.jpg';
import designSharara3 from '@/assets/design-sharara-3.jpg';
import designGown from '@/assets/design-gown.jpg';
import designGown2 from '@/assets/design-gown-2.jpg';
import designGown3 from '@/assets/design-gown-3.jpg';
import uniformShirt from '@/assets/uniform-shirt.jpg';
import uniformPant from '@/assets/uniform-pant.jpg';
import uniformSkirt from '@/assets/uniform-skirt.jpg';
import uniformSchool from '@/assets/uniform-school.jpg';
import annualDay1 from '@/assets/annual-day-1.png';
import annualDay2 from '@/assets/annual-day-2.png';
import annualDayGroup1 from '@/assets/annual-day-group-1.png';
import annualDayGroup2 from '@/assets/annual-day-group-2.png';

export const fabrics: Fabric[] = [
  {
    id: '1',
    name: 'Premium Cotton',
    type: 'Cotton',
    color: 'Cream White',
    pricePerMeter: 100,
    stockInMeters: 150,
    image: fabricCotton,
    description: 'Soft, breathable cotton fabric perfect for everyday wear. Ideal for salwar suits and kurtas.'
  },
  {
    id: '2',
    name: 'Royal Silk',
    type: 'Silk',
    color: 'Burgundy Red',
    pricePerMeter: 200,
    stockInMeters: 80,
    image: fabricSilk,
    description: 'Luxurious silk fabric with a beautiful sheen. Perfect for special occasions and bridal wear.'
  },
  {
    id: '3',
    name: 'Pure Linen',
    type: 'Linen',
    color: 'Natural Beige',
    pricePerMeter: 150,
    stockInMeters: 100,
    image: fabricLinen,
    description: 'Natural linen fabric with elegant texture. Great for summer wear and formal occasions.'
  },
  {
    id: '4',
    name: 'Soft Georgette',
    type: 'Georgette',
    color: 'Blush Pink',
    pricePerMeter: 120,
    stockInMeters: 120,
    image: fabricGeorgette,
    description: 'Flowing georgette fabric with beautiful drape. Ideal for sarees and dupattas.'
  },
  {
    id: '5',
    name: 'Chanderi Silk',
    type: 'Chanderi',
    color: 'Gold',
    pricePerMeter: 180,
    stockInMeters: 60,
    image: fabricChanderi,
    description: 'Traditional Chanderi silk blend with subtle shimmer. Perfect for festive wear.'
  },
  {
    id: '6',
    name: 'Velvet',
    type: 'Velvet',
    color: 'Deep Maroon',
    pricePerMeter: 220,
    stockInMeters: 45,
    image: fabricVelvet,
    description: 'Rich velvet fabric with luxurious feel. Ideal for winter occasions and bridal lehengas.'
  },
  {
    id: '7',
    name: 'Chiffon',
    type: 'Chiffon',
    color: 'Teal Blue',
    pricePerMeter: 90,
    stockInMeters: 130,
    image: fabricChiffon,
    description: 'Lightweight chiffon fabric with elegant flow. Perfect for dupattas and layered outfits.'
  },
  {
    id: '8',
    name: 'Vibrant Green Cotton',
    type: 'Cotton',
    color: 'Green',
    pricePerMeter: 110,
    stockInMeters: 100,
    image: fabricCotton,
    description: 'Fresh green cotton fabric, perfect for summer wear.'
  },
  {
    id: '9',
    name: 'Bright Red Silk',
    type: 'Silk',
    color: 'Red',
    pricePerMeter: 210,
    stockInMeters: 75,
    image: fabricSilk,
    description: 'Striking red silk for bold statements and festive occasions.'
  },
  {
    id: '10',
    name: 'Sunshine Yellow Linen',
    type: 'Linen',
    color: 'Yellow',
    pricePerMeter: 160,
    stockInMeters: 90,
    image: fabricLinen,
    description: 'Cheerful yellow linen fabric to brighten up your wardrobe.'
  }
];

// Helper function to calculate fabric price based on meters
export const calculateFabricPrice = (pricePerMeter: number, meters: number): number => {
  return pricePerMeter * meters;
};

// Pricing display helper
export const getMeterPriceBreakdown = (pricePerMeter: number) => {
  return {
    halfMeter: pricePerMeter * 0.5,
    oneMeter: pricePerMeter * 1,
    oneHalfMeter: pricePerMeter * 1.5,
    twoMeters: pricePerMeter * 2,
    twoHalfMeters: pricePerMeter * 2.5,
    threeMeters: pricePerMeter * 3
  };
};

export const designs: Design[] = [
  // Anarkali - 3 variations
  {
    id: '1',
    name: 'Royal Anarkali - Gold',
    description: 'Elegant floor-length Anarkali with intricate gold embroidery and flared silhouette.',
    image: designAnarkali,
    category: 'anarkali',
    basePrice: 3500
  },
  {
    id: '1a',
    name: 'Royal Anarkali - Burgundy',
    description: 'Stunning burgundy red Anarkali with rich gold embroidery for special occasions.',
    image: designAnarkali2,
    category: 'anarkali',
    basePrice: 3800
  },
  {
    id: '1b',
    name: 'Royal Anarkali - Emerald',
    description: 'Beautiful emerald green Anarkali with silver embroidery, perfect for weddings.',
    image: designAnarkali3,
    category: 'anarkali',
    basePrice: 4000
  },
  // Salwar - 3 variations
  {
    id: '2',
    name: 'Classic Salwar Suit',
    description: 'Traditional salwar kameez with beautiful silver thread work and comfortable fit.',
    image: designSalwar,
    category: 'salwar',
    basePrice: 2800
  },
  {
    id: '2a',
    name: 'Classic Salwar - Blue',
    description: 'Elegant blue salwar suit with intricate gold embroidery for festive occasions.',
    image: designSalwar2,
    category: 'salwar',
    basePrice: 3000
  },
  {
    id: '2b',
    name: 'Classic Salwar - Yellow',
    description: 'Vibrant yellow salwar suit with traditional red embroidery for celebrations.',
    image: designSalwar3,
    category: 'salwar',
    basePrice: 2900
  },
  // Lehenga - 3 variations
  {
    id: '3',
    name: 'Bridal Lehenga - Red',
    description: 'Stunning bridal lehenga with heavy zari work and matching dupatta.',
    image: designLehenga,
    category: 'lehenga',
    basePrice: 8500
  },
  {
    id: '3a',
    name: 'Bridal Lehenga - Pink',
    description: 'Gorgeous pink bridal lehenga with heavy gold embroidery for the special day.',
    image: designLehenga2,
    category: 'lehenga',
    basePrice: 9000
  },
  {
    id: '3b',
    name: 'Bridal Lehenga - Blue',
    description: 'Royal blue bridal lehenga with silver embroidery, perfect for reception.',
    image: designLehenga3,
    category: 'lehenga',
    basePrice: 8800
  },
  // Frock - 3 variations
  {
    id: '4',
    name: 'Designer Frock - Pink',
    description: 'Beautiful traditional frock with elegant gold embroidery for festive occasions.',
    image: designFrock,
    category: 'frock',
    basePrice: 2500
  },
  {
    id: '4a',
    name: 'Designer Frock - Red',
    description: 'Stunning red frock with gold embroidery for special celebrations.',
    image: designFrock2,
    category: 'frock',
    basePrice: 2700
  },
  {
    id: '4b',
    name: 'Designer Frock - Peach',
    description: 'Elegant peach frock with floral embroidery for casual occasions.',
    image: designFrock3,
    category: 'frock',
    basePrice: 2600
  },
  // Kurti - 3 variations
  {
    id: '5',
    name: 'Kurti Set - Green',
    description: 'Modern designer kurti set with contemporary prints and stylish cuts.',
    image: designKurti,
    category: 'kurti',
    basePrice: 1500
  },
  {
    id: '5a',
    name: 'Kurti Set - Maroon',
    description: 'Elegant maroon kurti with gold embroidery, perfect for festive wear.',
    image: designKurti2,
    category: 'kurti',
    basePrice: 1700
  },
  {
    id: '5b',
    name: 'Kurti Set - Teal',
    description: 'Beautiful teal blue kurti with silver embroidery for special occasions.',
    image: designKurti3,
    category: 'kurti',
    basePrice: 1600
  },
  // Chudidar - 3 variations
  {
    id: '6',
    name: 'Classic Chudidar - Pink',
    description: 'Elegant chudidar suit with intricate work, perfect for special occasions.',
    image: designChudidar,
    category: 'chudidar',
    basePrice: 2200
  },
  {
    id: '6a',
    name: 'Classic Chudidar - Purple',
    description: 'Stunning purple chudidar with gold embroidery for festive celebrations.',
    image: designChudidar2,
    category: 'chudidar',
    basePrice: 2400
  },
  {
    id: '6b',
    name: 'Classic Chudidar - Blue',
    description: 'Royal blue chudidar with silver work, ideal for weddings and parties.',
    image: designChudidar3,
    category: 'chudidar',
    basePrice: 2500
  },
  // Palazzo - 3 variations
  {
    id: '7',
    name: 'Palazzo Suit - Green',
    description: 'Trendy palazzo suit with long kurti and beautiful green embroidery.',
    image: designPalazzo,
    category: 'palazzo',
    basePrice: 2800
  },
  {
    id: '7a',
    name: 'Palazzo Suit - Coral',
    description: 'Elegant coral palazzo suit with gold embroidery for special occasions.',
    image: designPalazzo2,
    category: 'palazzo',
    basePrice: 3000
  },
  {
    id: '7b',
    name: 'Palazzo Suit - Yellow',
    description: 'Vibrant yellow palazzo suit with red embroidery for festive celebrations.',
    image: designPalazzo3,
    category: 'palazzo',
    basePrice: 2900
  },
  // Sharara - 3 variations
  {
    id: '8',
    name: 'Sharara Suit - Purple',
    description: 'Glamorous sharara suit with detailed purple and silver work.',
    image: designSharara,
    category: 'sharara',
    basePrice: 3200
  },
  {
    id: '8a',
    name: 'Sharara Suit - Wine',
    description: 'Elegant wine red sharara with gold zari work for wedding occasions.',
    image: designSharara2,
    category: 'sharara',
    basePrice: 3500
  },
  {
    id: '8b',
    name: 'Sharara Suit - Emerald',
    description: 'Beautiful emerald green sharara with silver embroidery for parties.',
    image: designSharara3,
    category: 'sharara',
    basePrice: 3400
  },
  // Gown - 3 variations
  {
    id: '9',
    name: 'Party Wear Gown - Wine',
    description: 'Stunning party wear gown with wine and gold embellishments.',
    image: designGown,
    category: 'gown',
    basePrice: 4500
  },
  {
    id: '9a',
    name: 'Party Wear Gown - Royal Blue',
    description: 'Elegant royal blue gown with gold embroidery for grand occasions.',
    image: designGown2,
    category: 'gown',
    basePrice: 4800
  },
  {
    id: '9b',
    name: 'Party Wear Gown - Blush Pink',
    description: 'Beautiful blush pink gown with silver lace details for celebrations.',
    image: designGown3,
    category: 'gown',
    basePrice: 4600
  }
];

export const uniformTypes = [
  {
    id: '1',
    name: 'School Shirt',
    type: 'shirt',
    image: uniformShirt,
    basePrice: 450
  },
  {
    id: '2',
    name: 'School Pant',
    type: 'pant',
    image: uniformPant,
    basePrice: 550
  },
  {
    id: '3',
    name: 'School Skirt',
    type: 'skirt',
    image: uniformSkirt,
    basePrice: 500
  },
  {
    id: '4',
    name: 'Boy Set (Shirt + Pant)',
    type: 'boy_set',
    image: uniformSchool,
    basePrice: 950
  },
  {
    id: '5',
    name: 'Girl Set (Shirt + Skirt)',
    type: 'girl_set',
    image: uniformSchool,
    basePrice: 900
  },
  {
    id: '6',
    name: 'Full Uniform Set (All)',
    type: 'full_set',
    image: uniformSchool,
    basePrice: 1400
  }
];

export const materials = [
  { id: 'standard', name: 'Standard Polyester', priceMod: 0 },
  { id: 'premium', name: 'Premium Cotton Blend', priceMod: 200 },
  { id: 'luxury', name: 'Luxury Satin/Silk', priceMod: 500 },
  { id: 'velvet', name: 'Rich Velvet', priceMod: 700 }
];

export const annualDayDresses = [
  {
    id: 'ad1',
    name: 'Vibrant Dance Fusion',
    description: 'A colorful blend of ethnic and modern styles, perfect for high-energy dance performances. Designed for groups of 15-20 members to ensure a unique stage presence.',
    image: annualDay1,
    category: 'annual_day',
    type: 'full_set',
    basePrice: 1800,
    materials: ['standard', 'premium', 'luxury']
  },
  {
    id: 'ad2',
    name: 'Royal Stage Collection',
    description: 'Elegant and grand costumes for theatrical plays and dramatic school performances. Featuring intricate gold borders and premium textures.',
    image: annualDay2,
    category: 'annual_day',
    type: 'full_set',
    basePrice: 2200,
    materials: ['premium', 'luxury', 'velvet']
  },
  {
    id: 'ad3',
    name: 'Kids Joy Fusion',
    description: 'Bright and playful dresses for primary school kids. Light, comfortable materials for easy movement on stage during dance routines.',
    image: annualDay2, // Using same image for demo if needed
    category: 'annual_day',
    type: 'full_set',
    basePrice: 1500,
    materials: ['standard', 'premium']
  },
  {
    id: 'ad4',
    name: 'Festival of Colors Group',
    description: 'A massive collection for groups of 20+ members. Features multi-colored layers and lightweight silk for effortless stage performance.',
    image: annualDayGroup1,
    category: 'annual_day',
    type: 'full_set',
    basePrice: 1950,
    materials: ['standard', 'premium', 'luxury']
  },
  {
    id: 'ad5',
    name: 'Imperial Dynasty Group',
    description: 'A premium group collection for historical plays. Designed for 15 members with coordinated royal patterns and velvet finishes.',
    image: annualDayGroup2,
    category: 'annual_day',
    type: 'full_set',
    basePrice: 2500,
    materials: ['premium', 'luxury', 'velvet']
  }
];

// Uniform measurements
export const shirtMeasurements = {
  chest: ['24"', '26"', '28"', '30"', '32"', '34"', '36"', '38"', '40"'],
  length: ['18"', '20"', '22"', '24"', '26"', '28"', '30"'],
  sleeve: ['16"', '18"', '20"', '22"', '24"', '26"'],
  shoulder: ['10"', '11"', '12"', '13"', '14"', '15"', '16"']
};

export const pantMeasurements = {
  waist: ['22"', '24"', '26"', '28"', '30"', '32"', '34"', '36"'],
  length: ['28"', '30"', '32"', '34"', '36"', '38"', '40"', '42"'],
  hip: ['26"', '28"', '30"', '32"', '34"', '36"', '38"']
};

export const skirtMeasurements = {
  waist: ['22"', '24"', '26"', '28"', '30"', '32"', '34"'],
  length: ['14"', '16"', '18"', '20"', '22"', '24"', '26"'],
  hip: ['26"', '28"', '30"', '32"', '34"', '36"']
};

export const stitchPatterns = [
  { id: 'standard', name: 'Standard Stitch', description: 'Classic uniform stitching' },
  { id: 'double', name: 'Double Reinforced', description: 'Extra durable for active students' },
  { id: 'piping', name: 'Piping Detail', description: 'Elegant colored border on edges' },
  { id: 'decorative', name: 'Decorative Contrast', description: 'Contrast color stitching for style' },
];

export const stitchColors = [
  { id: 'match', name: 'Match Fabric', hex: 'transparent' },
  { id: 'white', name: 'White', hex: '#FFFFFF' },
  { id: 'navy', name: 'Navy Blue', hex: '#000080' },
  { id: 'maroon', name: 'Maroon', hex: '#800000' },
  { id: 'gold', name: 'Gold', hex: '#FFD700' },
  { id: 'sky', name: 'Sky Blue', hex: '#87CEEB' },
  { id: 'forest', name: 'Forest Green', hex: '#228B22' }
];

export const uniformFabricColors = [
  { id: 'white', name: 'White', hex: '#FFFFFF' },
  { id: 'navy', name: 'Navy Blue', hex: '#000080' },
  { id: 'grey', name: 'Charcoal Grey', hex: '#36454F' },
  { id: 'khaki', name: 'Khaki', hex: '#F0E68C' },
  { id: 'maroon', name: 'Maroon', hex: '#800000' },
  { id: 'sky', name: 'Sky Blue', hex: '#87CEEB' },
  { id: 'black', name: 'Black', hex: '#000000' },
  { id: 'forest', name: 'Forest Green', hex: '#228B22' }
];

export const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export const categories = [
  { id: 'frock', name: 'Frock', icon: '🎀' },
  { id: 'anarkali', name: 'Anarkali', icon: '👗' },
  { id: 'lehenga', name: 'Lehenga', icon: '💃' },
  { id: 'kurti', name: 'Kurti', icon: '👚' },
  { id: 'chudidar', name: 'Chudidar', icon: '🌸' },
  { id: 'palazzo', name: 'Palazzo', icon: '✨' },
  { id: 'sharara', name: 'Sharara', icon: '💎' },
  { id: 'gown', name: 'Gown', icon: '👑' },
  { id: 'salwar', name: 'Salwar Suit', icon: '👘' },
  { id: 'uniform', name: 'School Uniform', icon: '🎓' }
];

// Mock orders data for admin dashboard
export const mockOrders = [
  {
    id: 'ORD001',
    customer: 'Priya S.',
    phone: '9876543210',
    type: 'Custom Anarkali',
    status: 'Stitching',
    amount: 4500,
    date: todayDate,
    details: {
      design: 'Royal Anarkali - Gold',
      fabric: 'Royal Silk',
      measurements: { bust: '36"', waist: '32"', hip: '38"', length: '52"' }
    }
  },
  {
    id: 'ORD002',
    customer: 'Lakshmi R.',
    phone: '9876543211',
    type: 'School Uniform x5',
    status: 'Ready',
    amount: 6000,
    date: todayDate,
    details: {
      uniformType: 'Full Uniform Set',
      quantity: 5,
      size: 'M',
      school: 'Chennai Public School'
    }
  },
  {
    id: 'ORD003',
    customer: 'Meena K.',
    phone: '9876543212',
    type: 'Bridal Lehenga',
    status: 'Placed',
    amount: 12500,
    date: '2025-01-26',
    details: {
      design: 'Bridal Lehenga - Red',
      fabric: 'Velvet',
      measurements: { bust: '34"', waist: '28"', hip: '36"', length: '42"' }
    }
  },
  {
    id: 'ORD004',
    customer: 'Anjali P.',
    phone: '9876543213',
    type: 'Salwar Suit',
    status: 'Delivered',
    amount: 3200,
    date: '2025-01-25',
    details: {
      design: 'Classic Salwar Suit',
      fabric: 'Premium Cotton',
      measurements: { bust: '38"', waist: '34"', hip: '40"', length: '46"' }
    }
  },
  {
    id: 'ORD005',
    customer: 'Deepa M.',
    phone: '9876543214',
    type: 'Kurti Set',
    status: 'Stitching',
    amount: 1800,
    date: '2025-01-26',
    details: {
      design: 'Kurti Set - Maroon',
      fabric: 'Soft Georgette',
      measurements: { bust: '36"', waist: '32"', length: '44"' }
    }
  },
  {
    id: 'ORD006',
    customer: 'Kavitha N.',
    phone: '9876543215',
    type: 'Palazzo Suit',
    status: 'Placed',
    amount: 3500,
    date: '2025-01-26',
    details: {
      design: 'Palazzo Suit - Coral',
      fabric: 'Chanderi Silk',
      measurements: { bust: '34"', waist: '30"', hip: '36"', length: '48"' }
    }
  },
  {
    id: 'ORD007',
    customer: 'Radha S.',
    phone: '9876543216',
    type: 'Chudidar',
    status: 'Delivered',
    amount: 2800,
    date: '2025-01-24',
    details: {
      design: 'Classic Chudidar - Purple',
      fabric: 'Royal Silk',
      measurements: { bust: '36"', waist: '32"', hip: '38"', length: '50"' }
    }
  },
  {
    id: 'ORD008',
    customer: 'Geetha P.',
    phone: '9876543217',
    type: 'Sharara Suit',
    status: 'Ready',
    amount: 4200,
    date: '2025-01-25',
    details: {
      design: 'Sharara Suit - Emerald',
      fabric: 'Soft Georgette',
      measurements: { bust: '34"', waist: '28"', hip: '36"', length: '46"' }
    }
  },
];
