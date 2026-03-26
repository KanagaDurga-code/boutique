// Fabric type
export interface Fabric {
  id: string;
  name: string;
  type: string;
  color: string;
  pricePerMeter: number;
  stockInMeters: number;
  image: string;
  description?: string;
}

// Design type
export interface Design {
  id: string;
  name: string;
  description: string;
  image: string;
  category: string;
  basePrice: number;
}

// Order status
export type OrderStatus = 'placed' | 'stitching' | 'ready' | 'delivered';

// Custom order
export interface CustomOrder {
  id: string;
  userId: string;
  fabricId: string;
  designId: string;
  measurements: CustomerMeasurements;
  stitchingCost: number;
  fabricMeters: number;
  totalPrice: number;
  status: OrderStatus;
  referenceImage?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// School uniform order
export interface UniformOrder {
  id: string;
  userId: string;
  schoolName: string;
  uniformType: 'shirt' | 'pant' | 'skirt' | 'full_set';
  size: 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';
  quantity: number;
  pricePerUnit: number;
  totalPrice: number;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

// Customer measurements
export interface CustomerMeasurements {
  bust?: number;
  waist?: number;
  hip?: number;
  shoulder?: number;
  armLength?: number;
  dressLength?: number;
  inseam?: number;
}

// Cart item
export interface CartItem {
  id: string;
  type: 'custom' | 'uniform' | 'fabric';
  fabricId?: string;
  fabricName?: string;
  designId?: string;
  designName?: string;
  measurements?: CustomerMeasurements;
  uniformDetails?: {
    schoolName: string;
    uniformType: string;
    orderType: string;
    gender: string;
    fabricMeters?: number;
    shirtMeters?: number;
    bottomMeters?: number;
    size: string;
    quantity: number;
    measurements?: any;
    stitchPattern?: string;
    stitchColor?: string;
    shirtColor?: string;
    bottomColor?: string;
    fabricType?: string;
    materialQuality?: string;
    studentName?: string;
    mobile?: string;
    hasLogo?: boolean;
    logoImage?: string;
    uniformImage?: string;
  };
  fabricMeters?: number;
  price: number;
}

// User type
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  address?: string;
  role: 'user' | 'admin';
}
