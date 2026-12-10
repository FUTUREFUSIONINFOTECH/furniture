export type DemoRole = 'customer' | 'distributor' | 'manufacturer';
export type DeviceViewMode = 'android' | 'monitor' | 'both';

export type FurnitureCategory =
  | 'Beds'
  | 'Sofa Sets'
  | 'Dining Tables'
  | 'Wardrobes'
  | 'Office Furniture'
  | 'TV Units'
  | 'Study Tables'
  | 'Kitchen Cabinets';

export interface BulkTier {
  minQty: number;
  discountPercent: number;
}

export type ProductSourceType = 'in_house' | 'outsourced';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: FurnitureCategory;
  subcategory: string;
  description: string;
  imageUrl?: string;
  images?: string[];
  svgVariant?: 'tv-unit' | 'study-table' | 'kitchen-cabinet' | 'coffee-table' | 'accent-chair';
  dimensions: string;
  material: string;
  woodType: string;
  colors: string[];
  finishes: string[];
  weightKg: number;
  warranty: string;
  assemblyInfo: string;
  customerPrice: number;
  distributorPrice: number;
  moq: number;
  bulkTiers: BulkTier[];
  stockAvailable: number;
  stockReserved: number;
  lowStockThreshold: number;
  active: boolean;
  featured?: boolean;
  // External / Outsourced procurement fields
  sourceType: ProductSourceType;
  vendorId?: string;
  supplierName?: string;
  supplierSku?: string;
  purchaseCost?: number;
  purchaseInvoiceNo?: string;
  lastPurchasedDate?: string;
  leadTimeDays?: number;
}

export interface ExternalVendor {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  gstNumber: string;
  city: string;
  specialty: string;
  paymentTerms: string;
}

export interface ExternalPurchaseRecord {
  id: string;
  purchaseNo: string;
  vendorId: string;
  vendorName: string;
  productId: string;
  productName: string;
  supplierSku: string;
  quantity: number;
  unitPurchaseCost: number;
  totalCost: number;
  invoiceNumber: string;
  purchaseDate: string;
  paymentStatus: 'Paid' | 'Vendor Credit';
}

export interface RawMaterial {
  id: string;
  name: string;
  category: 'Timber' | 'Upholstery' | 'Hardware' | 'Finishing';
  stockQty: number;
  unit: string;
  reorderLevel: number;
  warehouse: string;
  unitCost: number;
}

export interface CustomerAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  city: string;
  addresses: string[];
  discountPercent: number;
  active: boolean;
  joinedDate: string;
}

export interface DistributorAccount {
  id: string;
  companyName: string;
  ownerName: string;
  email: string;
  phone: string;
  password?: string;
  gstNumber: string;
  businessType: string;
  address: string;
  documentName: string;
  status: 'Approved' | 'Pending' | 'Rejected' | 'Suspended';
  rejectionReason?: string;
  specialDiscountPercent: number;
  creditLimit: number;
  creditUsed: number;
  joinedDate: string;
}

export interface ManufacturerAccount {
  id: string;
  companyName: string;
  adminName: string;
  email: string;
  password: string;
  phone: string;
  gstNumber: string;
  factoryAddress: string;
}

export type DistributorEnquiryCategory =
  | 'Bulk Order Quote'
  | 'Custom Project'
  | 'Dealership / Credit'
  | 'Product Stock';

export type DistributorEnquiryStatus =
  | 'Submitted'
  | 'Reviewed'
  | 'Quoted'
  | 'Approved';

export interface DistributorEnquiry {
  id: string;
  enquiryNumber: string;
  distributorId: string;
  distributorName: string;
  gstNumber: string;
  category: DistributorEnquiryCategory;
  subject: string;
  productId?: string;
  productName?: string;
  quantity?: number;
  message: string;
  createdAt: string;
  status: DistributorEnquiryStatus;
  manufacturerReply?: string;
  quotedAmount?: number;
  repliedAt?: string;
}

export type OrderStage =
  | 'Order Placed'
  | 'Order Confirmed'
  | 'Material Allocation'
  | 'In Production'
  | 'Quality Check'
  | 'Ready for Dispatch'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered';

export type PaymentMethod =
  | 'Online (UPI / Card)'
  | 'Cash on Delivery (COD)'
  | 'Advance + Balance'
  | 'Approved Credit';

export type PaymentStatus = 'Paid' | 'COD Pending' | 'Advance Paid' | 'Credit Billed' | 'Pending Verification';

export interface OrderItem {
  productId: string;
  sku: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  color: string;
  finish: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  orderType: 'customer' | 'distributor';
  accountId: string;
  accountName: string;
  gstNumber?: string;
  createdAt: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  gstAmount: number;
  deliveryCharge: number;
  totalAmount: number;
  paidAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  stage: OrderStage;
  deliveryAddress: string;
  trackingNumber?: string;
  deliveryPartner?: string;
  estimatedDelivery: string;
  isCustomOrder?: boolean;
  splitShipmentNote?: string;
}

export type CustomRequestStatus =
  | 'Request Submitted'
  | 'Under Review'
  | 'Quotation Sent'
  | 'Revision Requested'
  | 'Approved'
  | 'Production Started'
  | 'Completed';

export interface QuotationBreakdown {
  materialCost: number;
  labourCost: number;
  finishingCost: number;
  packagingAndDelivery: number;
  profitMargin: number;
  totalQuotation: number;
  estimatedDays: number;
  manufacturerNotes: string;
  sentAt: string;
}

export interface CustomDesignRequest {
  id: string;
  requestNumber: string;
  requesterType: 'customer' | 'distributor';
  requesterId: string;
  requesterName: string;
  furnitureType: string;
  dimensions: string;
  material: string;
  woodType: string;
  color: string;
  finish: string;
  quantity: number;
  budgetPreference: number;
  instructions: string;
  referenceLabel: string;
  referenceImageUrl?: string;
  status: CustomRequestStatus;
  createdAt: string;
  quotation?: QuotationBreakdown;
  revisionNote?: string;
  linkedOrderId?: string;
}

export interface AppNotification {
  id: string;
  targetRole: DemoRole | 'all';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface ThemePreset {
  id: string;
  name: string;
  primary: string;
  category: string;
}
