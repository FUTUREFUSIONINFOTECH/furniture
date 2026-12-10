import React, { createContext, useContext, useEffect, useState } from 'react';
import { normalizeAssetUrl } from '../data/assetImages';
import {
  INITIAL_CUSTOM_REQUESTS,
  INITIAL_CUSTOMERS,
  INITIAL_DISTRIBUTOR_ENQUIRIES,
  INITIAL_DISTRIBUTORS,
  INITIAL_EXTERNAL_PURCHASES,
  INITIAL_MANUFACTURER,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_RAW_MATERIALS,
  INITIAL_VENDORS,
} from '../data/seedData';
import { APP_THEMES, applyAppThemeColor } from '../themes';
import {
  AppNotification,
  CustomerAccount,
  CustomDesignRequest,
  DemoRole,
  DeviceViewMode,
  DistributorAccount,
  DistributorEnquiry,
  DistributorEnquiryStatus,
  ExternalPurchaseRecord,
  ExternalVendor,
  ManufacturerAccount,
  Order,
  OrderItem,
  OrderStage,
  PaymentMethod,
  Product,
  QuotationBreakdown,
  RawMaterial,
} from '../types';

const STORAGE_KEY = 'timbercraft_live_demo_state_v2';

export interface CartEntry {
  productId: string;
  quantity: number;
  color: string;
  finish: string;
}

interface PersistedState {
  themeId: string;
  customHex: string;
  products: Product[];
  rawMaterials: RawMaterial[];
  vendors: ExternalVendor[];
  externalPurchases: ExternalPurchaseRecord[];
  manufacturerProfile: ManufacturerAccount;
  customers: CustomerAccount[];
  distributors: DistributorAccount[];
  enquiries: DistributorEnquiry[];
  orders: Order[];
  customRequests: CustomDesignRequest[];
  notifications: AppNotification[];
  customerWishlist: string[];
  customerCart: CartEntry[];
  distributorCart: CartEntry[];
  activeCustomerId: string;
  activeDistributorId: string;
  customerSignedIn: boolean;
  distributorSignedIn: boolean;
  manufacturerSignedIn: boolean;
  codEnabled: boolean;
}

const DEFAULT_PERSISTED: PersistedState = {
  themeId: APP_THEMES[0].id,
  customHex: APP_THEMES[0].primary,
  products: INITIAL_PRODUCTS,
  rawMaterials: INITIAL_RAW_MATERIALS,
  vendors: INITIAL_VENDORS,
  externalPurchases: INITIAL_EXTERNAL_PURCHASES,
  manufacturerProfile: INITIAL_MANUFACTURER,
  customers: INITIAL_CUSTOMERS,
  distributors: INITIAL_DISTRIBUTORS,
  enquiries: INITIAL_DISTRIBUTOR_ENQUIRIES,
  orders: INITIAL_ORDERS,
  customRequests: INITIAL_CUSTOM_REQUESTS,
  notifications: INITIAL_NOTIFICATIONS,
  customerWishlist: ['prod-sofa-02', 'prod-war-04'],
  customerCart: [
    {
      productId: 'prod-sofa-02',
      quantity: 1,
      color: 'Oatmeal Linen',
      finish: 'Natural Matte',
    },
  ],
  distributorCart: [
    {
      productId: 'prod-bed-01',
      quantity: 10,
      color: 'Honey Teak',
      finish: 'Matte Oil',
    },
    {
      productId: 'prod-off-05',
      quantity: 25,
      color: 'Cognac Tan',
      finish: 'Brushed Steel',
    },
  ],
  activeCustomerId: 'cust-01',
  activeDistributorId: 'dist-01',
  customerSignedIn: true,
  distributorSignedIn: true,
  manufacturerSignedIn: true,
  codEnabled: true,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const merged: PersistedState = { ...DEFAULT_PERSISTED, ...parsed };
    merged.products = merged.products.map((p) => {
      const normalizedSingle = normalizeAssetUrl(p.imageUrl);
      const normalizedList = (p.images ?? [])
        .map((u) => normalizeAssetUrl(u))
        .filter((u): u is string => Boolean(u));
      const finalImages =
        normalizedList.length > 0
          ? normalizedList
          : normalizedSingle
          ? [normalizedSingle]
          : [];
      return {
        ...p,
        imageUrl: normalizedSingle ?? finalImages[0],
        images: finalImages,
      };
    });
    return merged;
  } catch {
    return DEFAULT_PERSISTED;
  }
}

export const ORDER_STAGES: OrderStage[] = [
  'Order Placed',
  'Order Confirmed',
  'Material Allocation',
  'In Production',
  'Quality Check',
  'Ready for Dispatch',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

interface DemoStoreContextValue extends PersistedState {
  activeRole: DemoRole;
  deviceMode: DeviceViewMode;
  toastMessage: string | null;
  setActiveRole: (role: DemoRole) => void;
  setDeviceMode: (mode: DeviceViewMode) => void;
  setThemePreset: (themeId: string) => void;
  setCustomHex: (hex: string) => void;
  setActiveCustomerId: (id: string) => void;
  setActiveDistributorId: (id: string) => void;
  setCodEnabled: (enabled: boolean) => void;
  showToast: (msg: string) => void;
  resetDemoData: () => void;

  // Auth actions (Customer, Distributor, Manufacturer)
  signInCustomer: (identifier: string, password: string) => boolean;
  signUpCustomer: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    city: string;
    address: string;
  }) => CustomerAccount;
  signOutCustomer: () => void;

  signInDistributor: (identifier: string, password: string) => boolean;
  signUpDistributor: (payload: {
    companyName: string;
    ownerName: string;
    email: string;
    phone: string;
    password: string;
    gstNumber: string;
    businessType: string;
    address: string;
    documentName: string;
  }) => DistributorAccount;
  signOutDistributor: () => void;

  signInManufacturer: (email: string, password: string) => boolean;
  signUpManufacturer: (payload: {
    companyName: string;
    adminName: string;
    email: string;
    password: string;
    phone: string;
    gstNumber: string;
    factoryAddress: string;
  }) => void;
  signOutManufacturer: () => void;

  // Manufacturer actions
  addProduct: (product: Omit<Product, 'id'>, initialPurchasePaid?: 'Paid' | 'Vendor Credit') => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  toggleProductActive: (id: string) => void;
  adjustProductStock: (id: string, delta: number) => void;
  adjustRawMaterialStock: (id: string, delta: number) => void;
  addVendor: (vendor: Omit<ExternalVendor, 'id'>) => ExternalVendor;
  recordExternalPurchase: (payload: {
    productId: string;
    vendorId: string;
    quantity: number;
    unitPurchaseCost: number;
    invoiceNumber: string;
    paymentStatus: 'Paid' | 'Vendor Credit';
  }) => void;
  markExternalPurchasePaid: (purchaseId: string) => void;
  updateDistributorStatus: (
    id: string,
    status: DistributorAccount['status'],
    rejectionReason?: string
  ) => void;
  updateDistributorTerms: (id: string, discountPercent: number, creditLimit: number) => void;
  toggleCustomerActive: (id: string) => void;
  advanceOrderStage: (orderId: string, stage?: OrderStage) => void;
  updateOrderDispatch: (orderId: string, trackingNumber: string, deliveryPartner: string, splitNote?: string) => void;
  verifyOrderPayment: (orderId: string) => void;
  sendCustomQuotation: (requestId: string, breakdown: Omit<QuotationBreakdown, 'totalQuotation' | 'sentAt'>) => void;
  replyDistributorEnquiry: (
    enquiryId: string,
    status: DistributorEnquiryStatus,
    reply: string,
    quotedAmount?: number
  ) => void;

  // Customer actions
  toggleWishlist: (productId: string) => void;
  addToCustomerCart: (entry: CartEntry) => void;
  updateCustomerCartQty: (productId: string, qty: number) => void;
  removeFromCustomerCart: (productId: string) => void;
  placeCustomerOrder: (address: string, paymentMethod: PaymentMethod) => Order | null;

  // Distributor actions
  addToDistributorCart: (entry: CartEntry) => void;
  updateDistributorCartQty: (productId: string, qty: number) => void;
  removeFromDistributorCart: (productId: string) => void;
  reorderToDistributorCart: (order: Order) => void;
  placeDistributorOrder: (address: string, paymentMethod: PaymentMethod) => Order | null;
  submitDistributorEnquiry: (
    payload: Omit<
      DistributorEnquiry,
      'id' | 'enquiryNumber' | 'distributorId' | 'distributorName' | 'gstNumber' | 'createdAt' | 'status'
    >
  ) => DistributorEnquiry | null;

  // Custom design actions (Customer & Distributor)
  submitCustomDesign: (
    payload: Omit<CustomDesignRequest, 'id' | 'requestNumber' | 'status' | 'createdAt'>
  ) => CustomDesignRequest;
  approveCustomQuotation: (requestId: string, paymentMethod: PaymentMethod) => void;
  requestCustomRevision: (requestId: string, note: string) => void;

  // Notifications
  markAllNotificationsRead: (role: DemoRole) => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

export const DemoStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeRole, setActiveRoleState] = useState<DemoRole>('customer');
  const [deviceMode, setDeviceMode] = useState<DeviceViewMode>('both');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    applyAppThemeColor(state.customHex);
  }, [state.customHex]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const setActiveRole = (role: DemoRole) => {
    setActiveRoleState(role);
    if (role === 'manufacturer') {
      setDeviceMode('monitor');
    }
  };

  const pushNotification = (
    draft: PersistedState,
    targetRole: DemoRole | 'all',
    title: string,
    message: string
  ): AppNotification[] => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      targetRole,
      title,
      message,
      timestamp: 'Just now',
      read: false,
    };
    return [newNotif, ...draft.notifications].slice(0, 30);
  };

  const setThemePreset = (themeId: string) => {
    const preset = APP_THEMES.find((t) => t.id === themeId);
    if (!preset) return;
    setState((prev) => ({ ...prev, themeId: preset.id, customHex: preset.primary }));
    showToast(`App Theme changed to ${preset.name}`);
  };

  const setCustomHex = (hex: string) => {
    if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) return;
    setState((prev) => ({ ...prev, themeId: 'custom', customHex: hex.toUpperCase() }));
  };

  const setActiveCustomerId = (id: string) => {
    setState((prev) => ({ ...prev, activeCustomerId: id, customerSignedIn: true }));
  };

  const setActiveDistributorId = (id: string) => {
    setState((prev) => ({ ...prev, activeDistributorId: id, distributorSignedIn: true }));
  };

  const signInCustomer = (identifier: string, password: string): boolean => {
    const clean = identifier.trim().toLowerCase();
    const match = state.customers.find(
      (c) =>
        (c.email.toLowerCase() === clean || c.phone.toLowerCase() === clean) &&
        (!c.password || c.password === password || password === 'demo')
    );
    if (!match) return false;
    setState((prev) => ({ ...prev, activeCustomerId: match.id, customerSignedIn: true }));
    showToast(`Signed in as ${match.name}`);
    return true;
  };

  const signUpCustomer = (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    city: string;
    address: string;
  }): CustomerAccount => {
    const created: CustomerAccount = {
      id: `cust-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      password: payload.password,
      city: payload.city.trim() || 'Chennai',
      addresses: [payload.address.trim() || `${payload.city.trim()}, India`],
      discountPercent: 0,
      active: true,
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      customers: [created, ...prev.customers],
      activeCustomerId: created.id,
      customerSignedIn: true,
      notifications: pushNotification(
        prev,
        'manufacturer',
        'New Retail Customer Registered',
        `${created.name} (${created.city}) created a customer account.`
      ),
    }));
    showToast(`Welcome ${created.name}! Customer account registered.`);
    return created;
  };

  const signOutCustomer = () => {
    setState((prev) => ({ ...prev, customerSignedIn: false }));
  };

  const signInDistributor = (identifier: string, password: string): boolean => {
    const clean = identifier.trim().toLowerCase();
    const match = state.distributors.find(
      (d) =>
        (d.email.toLowerCase() === clean ||
          d.phone.toLowerCase() === clean ||
          d.gstNumber.toLowerCase() === clean) &&
        (!d.password || d.password === password || password === 'demo')
    );
    if (!match) return false;
    setState((prev) => ({ ...prev, activeDistributorId: match.id, distributorSignedIn: true }));
    showToast(`Signed in as ${match.companyName}`);
    return true;
  };

  const signUpDistributor = (payload: {
    companyName: string;
    ownerName: string;
    email: string;
    phone: string;
    password: string;
    gstNumber: string;
    businessType: string;
    address: string;
    documentName: string;
  }): DistributorAccount => {
    const created: DistributorAccount = {
      id: `dist-${Date.now()}`,
      companyName: payload.companyName.trim(),
      ownerName: payload.ownerName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      password: payload.password,
      gstNumber: payload.gstNumber.trim().toUpperCase(),
      businessType: payload.businessType.trim() || 'Retail Furniture Showroom',
      address: payload.address.trim(),
      documentName: payload.documentName.trim() || 'Distributor_GST_Certificate.pdf',
      status: 'Pending',
      specialDiscountPercent: 2,
      creditLimit: 500000,
      creditUsed: 0,
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      distributors: [created, ...prev.distributors],
      activeDistributorId: created.id,
      distributorSignedIn: true,
      notifications: pushNotification(
        prev,
        'manufacturer',
        'New Distributor Registration Pending Approval',
        `${created.companyName} (GST ${created.gstNumber}) submitted details for verification.`
      ),
    }));
    showToast(`Registered "${created.companyName}". Awaiting Manufacturer Admin approval.`);
    return created;
  };

  const signOutDistributor = () => {
    setState((prev) => ({ ...prev, distributorSignedIn: false }));
  };

  const signInManufacturer = (email: string, password: string): boolean => {
    const clean = email.trim().toLowerCase();
    const matchesEmail = state.manufacturerProfile.email.toLowerCase() === clean;
    const matchesPassword =
      state.manufacturerProfile.password === password || password === 'demo';
    if (!matchesEmail || !matchesPassword) return false;
    setState((prev) => ({ ...prev, manufacturerSignedIn: true }));
    showToast(`Signed in as ${state.manufacturerProfile.adminName} (Super Admin)`);
    return true;
  };

  const signUpManufacturer = (payload: {
    companyName: string;
    adminName: string;
    email: string;
    password: string;
    phone: string;
    gstNumber: string;
    factoryAddress: string;
  }) => {
    const updated: ManufacturerAccount = {
      id: state.manufacturerProfile.id,
      companyName: payload.companyName.trim(),
      adminName: payload.adminName.trim(),
      email: payload.email.trim(),
      password: payload.password,
      phone: payload.phone.trim(),
      gstNumber: payload.gstNumber.trim().toUpperCase(),
      factoryAddress: payload.factoryAddress.trim(),
    };
    setState((prev) => ({
      ...prev,
      manufacturerProfile: updated,
      manufacturerSignedIn: true,
    }));
    showToast(`Manufacturer Admin account registered for ${updated.companyName}`);
  };

  const signOutManufacturer = () => {
    setState((prev) => ({ ...prev, manufacturerSignedIn: false }));
  };

  const setCodEnabled = (enabled: boolean) => {
    setState((prev) => ({ ...prev, codEnabled: enabled }));
    showToast(enabled ? 'Cash on Delivery enabled for retail' : 'Cash on Delivery disabled');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_PERSISTED);
    applyAppThemeColor(DEFAULT_PERSISTED.customHex);
    showToast('Demo data reset to factory showroom state');
  };

  // Manufacturer actions
  const addProduct = (
    product: Omit<Product, 'id'>,
    initialPurchasePaid: 'Paid' | 'Vendor Credit' = 'Paid'
  ) => {
    const created: Product = { ...product, id: `prod-${Date.now()}` };
    setState((prev) => {
      let nextPurchases = prev.externalPurchases;
      if (
        created.sourceType === 'outsourced' &&
        created.stockAvailable > 0 &&
        created.purchaseCost !== undefined
      ) {
        const purRecord: ExternalPurchaseRecord = {
          id: `pur-${Date.now()}`,
          purchaseNo: `PO-EXT-${Math.floor(410 + Math.random() * 580)}`,
          vendorId: created.vendorId || 'vend-custom',
          vendorName: created.supplierName || 'External Supplier',
          productId: created.id,
          productName: created.name,
          supplierSku: created.supplierSku || created.sku,
          quantity: created.stockAvailable,
          unitPurchaseCost: created.purchaseCost,
          totalCost: created.purchaseCost * created.stockAvailable,
          invoiceNumber: created.purchaseInvoiceNo || `BILL-${Math.floor(1000 + Math.random() * 8999)}`,
          purchaseDate: created.lastPurchasedDate || new Date().toISOString().slice(0, 10),
          paymentStatus: initialPurchasePaid,
        };
        nextPurchases = [purRecord, ...prev.externalPurchases];
      }

      return {
        ...prev,
        products: [created, ...prev.products],
        externalPurchases: nextPurchases,
        notifications: pushNotification(
          prev,
          'all',
          created.sourceType === 'outsourced'
            ? 'New Outsourced Product Added'
            : 'New Furniture Launched',
          `${created.name} is now live across Customer & Wholesale portals.`
        ),
      };
    });
    showToast(
      created.sourceType === 'outsourced'
        ? `Added outsourced product "${created.name}" & logged supplier purchase`
        : `Added "${created.name}" to catalog`
    );
  };

  const addVendor = (vendor: Omit<ExternalVendor, 'id'>): ExternalVendor => {
    const created: ExternalVendor = { ...vendor, id: `vend-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      vendors: [created, ...prev.vendors],
    }));
    showToast(`Added external vendor "${created.name}"`);
    return created;
  };

  const recordExternalPurchase = (payload: {
    productId: string;
    vendorId: string;
    quantity: number;
    unitPurchaseCost: number;
    invoiceNumber: string;
    paymentStatus: 'Paid' | 'Vendor Credit';
  }) => {
    const prod = state.products.find((p) => p.id === payload.productId);
    const vend = state.vendors.find((v) => v.id === payload.vendorId);
    if (!prod || payload.quantity <= 0) return;

    const today = new Date().toISOString().slice(0, 10);
    const record: ExternalPurchaseRecord = {
      id: `pur-${Date.now()}`,
      purchaseNo: `PO-EXT-${Math.floor(410 + Math.random() * 580)}`,
      vendorId: payload.vendorId,
      vendorName: vend?.name ?? prod.supplierName ?? 'External Supplier',
      productId: prod.id,
      productName: prod.name,
      supplierSku: prod.supplierSku || prod.sku,
      quantity: payload.quantity,
      unitPurchaseCost: payload.unitPurchaseCost,
      totalCost: payload.quantity * payload.unitPurchaseCost,
      invoiceNumber: payload.invoiceNumber || `INV-${Math.floor(1000 + Math.random() * 8999)}`,
      purchaseDate: today,
      paymentStatus: payload.paymentStatus,
    };

    setState((prev) => ({
      ...prev,
      externalPurchases: [record, ...prev.externalPurchases],
      products: prev.products.map((p) =>
        p.id === prod.id
          ? {
              ...p,
              sourceType: 'outsourced',
              vendorId: payload.vendorId,
              supplierName: record.vendorName,
              purchaseCost: payload.unitPurchaseCost,
              purchaseInvoiceNo: record.invoiceNumber,
              lastPurchasedDate: today,
              stockAvailable: p.stockAvailable + payload.quantity,
            }
          : p
      ),
      notifications: pushNotification(
        prev,
        'manufacturer',
        `External Stock Received: ${record.purchaseNo}`,
        `Added +${payload.quantity} units of ${prod.name} from ${record.vendorName}.`
      ),
    }));
    showToast(`Recorded +${payload.quantity} purchased units of "${prod.name}"`);
  };

  const markExternalPurchasePaid = (purchaseId: string) => {
    setState((prev) => ({
      ...prev,
      externalPurchases: prev.externalPurchases.map((p) =>
        p.id === purchaseId ? { ...p, paymentStatus: 'Paid' } : p
      ),
    }));
    showToast('Vendor invoice marked Paid');
  };

  const updateProduct = (product: Product) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === product.id ? product : p)),
    }));
    showToast(`Updated "${product.name}" pricing & specs`);
  };

  const deleteProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
      customerCart: prev.customerCart.filter((c) => c.productId !== id),
      distributorCart: prev.distributorCart.filter((c) => c.productId !== id),
    }));
    showToast('Product removed from catalog');
  };

  const toggleProductActive = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, active: !p.active } : p)),
    }));
  };

  const adjustProductStock = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, stockAvailable: Math.max(0, p.stockAvailable + delta) } : p
      ),
    }));
  };

  const adjustRawMaterialStock = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      rawMaterials: prev.rawMaterials.map((m) =>
        m.id === id ? { ...m, stockQty: Math.max(0, m.stockQty + delta) } : m
      ),
    }));
  };

  const updateDistributorStatus = (
    id: string,
    status: DistributorAccount['status'],
    rejectionReason?: string
  ) => {
    setState((prev) => {
      const dist = prev.distributors.find((d) => d.id === id);
      return {
        ...prev,
        distributors: prev.distributors.map((d) =>
          d.id === id
            ? {
                ...d,
                status,
                rejectionReason: status === 'Rejected' ? rejectionReason : undefined,
              }
            : d
        ),
        notifications: pushNotification(
          prev,
          'distributor',
          `Distributor Account ${status}`,
          status === 'Approved'
            ? `${dist?.companyName ?? 'Distributor'} verified! Wholesale pricing & Enquiries unlocked.`
            : `${dist?.companyName ?? 'Distributor'} status changed to ${status}.`
        ),
      };
    });
    showToast(`Distributor status updated to ${status}`);
  };

  const updateDistributorTerms = (id: string, discountPercent: number, creditLimit: number) => {
    setState((prev) => ({
      ...prev,
      distributors: prev.distributors.map((d) =>
        d.id === id
          ? { ...d, specialDiscountPercent: discountPercent, creditLimit }
          : d
      ),
    }));
    showToast('Distributor credit limit & wholesale discount updated');
  };

  const toggleCustomerActive = (id: string) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === id ? { ...c, active: !c.active } : c)),
    }));
  };

  const advanceOrderStage = (orderId: string, explicitStage?: OrderStage) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      const currentIdx = ORDER_STAGES.indexOf(target.stage);
      const nextStage =
        explicitStage ??
        ORDER_STAGES[Math.min(ORDER_STAGES.length - 1, currentIdx + 1)];

      const updatedOrders = prev.orders.map((o) =>
        o.id === orderId ? { ...o, stage: nextStage } : o
      );

      // Update inventory when moving from Ready for Dispatch -> Shipped
      let updatedProducts = prev.products;
      if (target.stage !== 'Shipped' && nextStage === 'Shipped') {
        updatedProducts = prev.products.map((p) => {
          const item = target.items.find((i) => i.productId === p.id);
          if (!item) return p;
          return {
            ...p,
            stockReserved: Math.max(0, p.stockReserved - item.quantity),
          };
        });
      }

      return {
        ...prev,
        products: updatedProducts,
        orders: updatedOrders,
        notifications: pushNotification(
          prev,
          target.orderType,
          `Order ${target.orderNumber} → ${nextStage}`,
          `Production & logistics updated to "${nextStage}".`
        ),
      };
    });
    showToast('Order stage updated & synced across customer/distributor view');
  };

  const updateOrderDispatch = (
    orderId: string,
    trackingNumber: string,
    deliveryPartner: string,
    splitNote?: string
  ) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              trackingNumber,
              deliveryPartner,
              splitShipmentNote: splitNote ?? o.splitShipmentNote,
            }
          : o
      ),
    }));
    showToast('Dispatch tracking & logistics assigned');
  };

  const verifyOrderPayment = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, paymentStatus: 'Paid', paidAmount: o.totalAmount }
          : o
      ),
    }));
    showToast('Payment verified & marked Paid');
  };

  const sendCustomQuotation = (
    requestId: string,
    breakdown: Omit<QuotationBreakdown, 'totalQuotation' | 'sentAt'>
  ) => {
    const totalQuotation =
      breakdown.materialCost +
      breakdown.labourCost +
      breakdown.finishingCost +
      breakdown.packagingAndDelivery +
      breakdown.profitMargin;

    setState((prev) => {
      const req = prev.customRequests.find((r) => r.id === requestId);
      return {
        ...prev,
        customRequests: prev.customRequests.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: 'Quotation Sent',
                quotation: {
                  ...breakdown,
                  totalQuotation,
                  sentAt: new Date().toISOString().slice(0, 10),
                },
              }
            : r
        ),
        notifications: pushNotification(
          prev,
          req?.requesterType ?? 'customer',
          `Custom Quotation Received (${req?.requestNumber ?? ''})`,
          `Manufacturer sent quotation of ₹${totalQuotation.toLocaleString('en-IN')} for ${req?.furnitureType}.`
        ),
      };
    });
    showToast(`Quotation of ₹${totalQuotation.toLocaleString('en-IN')} sent`);
  };

  // Customer actions
  const toggleWishlist = (productId: string) => {
    setState((prev) => {
      const exists = prev.customerWishlist.includes(productId);
      return {
        ...prev,
        customerWishlist: exists
          ? prev.customerWishlist.filter((id) => id !== productId)
          : [...prev.customerWishlist, productId],
      };
    });
  };

  const addToCustomerCart = (entry: CartEntry) => {
    setState((prev) => {
      const existing = prev.customerCart.find(
        (c) =>
          c.productId === entry.productId &&
          c.color === entry.color &&
          c.finish === entry.finish
      );
      if (existing) {
        return {
          ...prev,
          customerCart: prev.customerCart.map((c) =>
            c.productId === entry.productId &&
            c.color === entry.color &&
            c.finish === entry.finish
              ? { ...c, quantity: c.quantity + entry.quantity }
              : c
          ),
        };
      }
      return { ...prev, customerCart: [...prev.customerCart, entry] };
    });
    showToast('Added to Retail Cart');
  };

  const updateCustomerCartQty = (productId: string, qty: number) => {
    setState((prev) => ({
      ...prev,
      customerCart:
        qty <= 0
          ? prev.customerCart.filter((c) => c.productId !== productId)
          : prev.customerCart.map((c) =>
              c.productId === productId ? { ...c, quantity: qty } : c
            ),
    }));
  };

  const removeFromCustomerCart = (productId: string) => {
    setState((prev) => ({
      ...prev,
      customerCart: prev.customerCart.filter((c) => c.productId !== productId),
    }));
  };

  const placeCustomerOrder = (address: string, paymentMethod: PaymentMethod): Order | null => {
    if (state.customerCart.length === 0) return null;
    const customer =
      state.customers.find((c) => c.id === state.activeCustomerId) ?? state.customers[0];

    const items: OrderItem[] = state.customerCart
      .map((entry) => {
        const prod = state.products.find((p) => p.id === entry.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          sku: prod.sku,
          productName: prod.name,
          quantity: entry.quantity,
          unitPrice: prod.customerPrice,
          color: entry.color,
          finish: entry.finish,
        };
      })
      .filter(Boolean) as OrderItem[];

    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    const discountAmount = Math.round((subtotal * customer.discountPercent) / 100);
    const taxable = subtotal - discountAmount;
    const gstAmount = Math.round(taxable * 0.18);
    const deliveryCharge = taxable >= 25000 ? 0 : 750;
    const totalAmount = taxable + gstAmount + deliveryCharge;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `TC-RET-${Math.floor(2100 + Math.random() * 7800)}`,
      orderType: 'customer',
      accountId: customer.id,
      accountName: customer.name,
      createdAt: new Date().toISOString().slice(0, 10),
      items,
      subtotal,
      discountAmount,
      gstAmount,
      deliveryCharge,
      totalAmount,
      paidAmount: paymentMethod === 'Online (UPI / Card)' ? totalAmount : 0,
      paymentMethod,
      paymentStatus: paymentMethod === 'Online (UPI / Card)' ? 'Paid' : 'COD Pending',
      stage: 'Order Placed',
      deliveryAddress: address,
      estimatedDelivery: '7-10 Business Days',
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      customerCart: [],
      products: prev.products.map((p) => {
        const ordered = items.find((i) => i.productId === p.id);
        if (!ordered) return p;
        return {
          ...p,
          stockAvailable: Math.max(0, p.stockAvailable - ordered.quantity),
          stockReserved: p.stockReserved + ordered.quantity,
        };
      }),
      notifications: pushNotification(
        prev,
        'manufacturer',
        `New Customer Order ${newOrder.orderNumber}`,
        `${customer.name} placed a retail order of ₹${totalAmount.toLocaleString('en-IN')} (${paymentMethod}).`
      ),
    }));

    showToast(`Order ${newOrder.orderNumber} placed!`);
    return newOrder;
  };

  // Distributor actions
  const addToDistributorCart = (entry: CartEntry) => {
    const product = state.products.find((p) => p.id === entry.productId);
    const minQty = product ? product.moq : 1;
    const safeQty = Math.max(entry.quantity, minQty);

    setState((prev) => {
      const existing = prev.distributorCart.find((c) => c.productId === entry.productId);
      if (existing) {
        return {
          ...prev,
          distributorCart: prev.distributorCart.map((c) =>
            c.productId === entry.productId
              ? { ...c, quantity: c.quantity + entry.quantity }
              : c
          ),
        };
      }
      return {
        ...prev,
        distributorCart: [...prev.distributorCart, { ...entry, quantity: safeQty }],
      };
    });
    showToast(`Added ${safeQty} units to Bulk Purchase Cart`);
  };

  const updateDistributorCartQty = (productId: string, qty: number) => {
    setState((prev) => ({
      ...prev,
      distributorCart:
        qty <= 0
          ? prev.distributorCart.filter((c) => c.productId !== productId)
          : prev.distributorCart.map((c) =>
              c.productId === productId ? { ...c, quantity: qty } : c
            ),
    }));
  };

  const removeFromDistributorCart = (productId: string) => {
    setState((prev) => ({
      ...prev,
      distributorCart: prev.distributorCart.filter((c) => c.productId !== productId),
    }));
  };

  const reorderToDistributorCart = (order: Order) => {
    const entries: CartEntry[] = order.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      color: item.color,
      finish: item.finish,
    }));
    setState((prev) => ({
      ...prev,
      distributorCart: entries,
    }));
    showToast(`Loaded ${order.items.length} bulk lines from ${order.orderNumber} into Bulk Cart`);
  };

  const placeDistributorOrder = (
    address: string,
    paymentMethod: PaymentMethod
  ): Order | null => {
    const distributor =
      state.distributors.find((d) => d.id === state.activeDistributorId) ??
      state.distributors[0];

    if (distributor.status !== 'Approved') {
      showToast('Only manufacturer-approved distributors can place wholesale orders');
      return null;
    }
    if (state.distributorCart.length === 0) return null;

    const items: OrderItem[] = state.distributorCart
      .map((entry) => {
        const prod = state.products.find((p) => p.id === entry.productId);
        if (!prod) return null;
        // Tier discount calculation
        const applicableTier = [...prod.bulkTiers]
          .sort((a, b) => b.minQty - a.minQty)
          .find((t) => entry.quantity >= t.minQty);
        const tierDiscount = applicableTier ? applicableTier.discountPercent : 0;
        const effectiveUnitPrice = Math.round(
          prod.distributorPrice * (1 - tierDiscount / 100)
        );
        return {
          productId: prod.id,
          sku: prod.sku,
          productName: prod.name,
          quantity: entry.quantity,
          unitPrice: effectiveUnitPrice,
          color: entry.color,
          finish: entry.finish,
        };
      })
      .filter(Boolean) as OrderItem[];

    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    const discountAmount = Math.round(
      (subtotal * distributor.specialDiscountPercent) / 100
    );
    const taxable = subtotal - discountAmount;
    const gstAmount = Math.round(taxable * 0.18);
    const deliveryCharge = 3500;
    const totalAmount = taxable + gstAmount + deliveryCharge;

    let paidAmount = totalAmount;
    let paymentStatus: Order['paymentStatus'] = 'Paid';
    if (paymentMethod === 'Advance + Balance') {
      paidAmount = Math.round(totalAmount * 0.4);
      paymentStatus = 'Advance Paid';
    } else if (paymentMethod === 'Approved Credit') {
      paidAmount = 0;
      paymentStatus = 'Credit Billed';
    } else if (paymentMethod === 'Cash on Delivery (COD)') {
      paidAmount = 0;
      paymentStatus = 'COD Pending';
    }

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `TC-BLK-${Math.floor(5100 + Math.random() * 4800)}`,
      orderType: 'distributor',
      accountId: distributor.id,
      accountName: distributor.companyName,
      gstNumber: distributor.gstNumber,
      createdAt: new Date().toISOString().slice(0, 10),
      items,
      subtotal,
      discountAmount,
      gstAmount,
      deliveryCharge,
      totalAmount,
      paidAmount,
      paymentMethod,
      paymentStatus,
      stage: 'Order Placed',
      deliveryAddress: address,
      estimatedDelivery: '12-16 Business Days (Bulk Freight)',
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      distributorCart: [],
      products: prev.products.map((p) => {
        const ordered = items.find((i) => i.productId === p.id);
        if (!ordered) return p;
        return {
          ...p,
          stockAvailable: Math.max(0, p.stockAvailable - ordered.quantity),
          stockReserved: p.stockReserved + ordered.quantity,
        };
      }),
      distributors: prev.distributors.map((d) =>
        d.id === distributor.id && paymentMethod === 'Approved Credit'
          ? { ...d, creditUsed: d.creditUsed + totalAmount }
          : d
      ),
      notifications: pushNotification(
        prev,
        'manufacturer',
        `New Wholesale Bulk Order ${newOrder.orderNumber}`,
        `${distributor.companyName} ordered ₹${totalAmount.toLocaleString('en-IN')} (${items.reduce((a, b) => a + b.quantity, 0)} units).`
      ),
    }));

    showToast(`Bulk Order ${newOrder.orderNumber} submitted!`);
    return newOrder;
  };

  // Custom design actions
  const submitCustomDesign = (
    payload: Omit<CustomDesignRequest, 'id' | 'requestNumber' | 'status' | 'createdAt'>
  ): CustomDesignRequest => {
    const prefix = payload.requesterType === 'distributor' ? 'CR-BLK' : 'CR-RET';
    const created: CustomDesignRequest = {
      ...payload,
      id: `cust-req-${Date.now()}`,
      requestNumber: `${prefix}-${Math.floor(500 + Math.random() * 450)}`,
      status: 'Request Submitted',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      customRequests: [created, ...prev.customRequests],
      notifications: pushNotification(
        prev,
        'manufacturer',
        `New Custom Furniture Request ${created.requestNumber}`,
        `${created.requesterName} requested ${created.quantity}x ${created.furnitureType}.`
      ),
    }));
    showToast(`Custom Design Request ${created.requestNumber} sent to Manufacturer`);
    return created;
  };

  const approveCustomQuotation = (requestId: string, paymentMethod: PaymentMethod) => {
    setState((prev) => {
      const req = prev.customRequests.find((r) => r.id === requestId);
      if (!req || !req.quotation) return prev;

      const totalQuoted = req.quotation.totalQuotation;
      const gstAmount = Math.round(totalQuoted * 0.18);
      const grandTotal = totalQuoted + gstAmount;
      const orderId = `ord-cust-${Date.now()}`;

      const cust =
        req.requesterType === 'customer'
          ? prev.customers.find((c) => c.id === req.requesterId)
          : undefined;
      const dist =
        req.requesterType === 'distributor'
          ? prev.distributors.find((d) => d.id === req.requesterId)
          : undefined;

      const newOrder: Order = {
        id: orderId,
        orderNumber:
          req.requesterType === 'distributor'
            ? `TC-CBK-${Math.floor(6100 + Math.random() * 3800)}`
            : `TC-CRT-${Math.floor(3100 + Math.random() * 3800)}`,
        orderType: req.requesterType,
        accountId: req.requesterId,
        accountName: req.requesterName,
        gstNumber: dist?.gstNumber,
        createdAt: new Date().toISOString().slice(0, 10),
        items: [
          {
            productId: req.id,
            sku: req.requestNumber,
            productName: `Custom: ${req.furnitureType} (${req.dimensions})`,
            quantity: req.quantity,
            unitPrice: Math.round(totalQuoted / Math.max(1, req.quantity)),
            color: req.color,
            finish: req.finish,
          },
        ],
        subtotal: totalQuoted,
        discountAmount: 0,
        gstAmount,
        deliveryCharge: 0,
        totalAmount: grandTotal,
        paidAmount:
          paymentMethod === 'Advance + Balance'
            ? Math.round(grandTotal * 0.4)
            : paymentMethod === 'Online (UPI / Card)'
            ? grandTotal
            : 0,
        paymentMethod,
        paymentStatus:
          paymentMethod === 'Advance + Balance'
            ? 'Advance Paid'
            : paymentMethod === 'Online (UPI / Card)'
            ? 'Paid'
            : 'Credit Billed',
        stage: 'Order Confirmed',
        deliveryAddress:
          cust?.addresses[0] ?? dist?.address ?? 'Factory Direct Delivery Address',
        estimatedDelivery: `${req.quotation.estimatedDays} Days (Bespoke Build)`,
        isCustomOrder: true,
      };

      return {
        ...prev,
        orders: [newOrder, ...prev.orders],
        customRequests: prev.customRequests.map((r) =>
          r.id === requestId
            ? { ...r, status: 'Production Started', linkedOrderId: orderId }
            : r
        ),
        notifications: pushNotification(
          prev,
          'manufacturer',
          `Quotation Approved: ${req.requestNumber}`,
          `${req.requesterName} approved ₹${totalQuoted.toLocaleString('en-IN')}. Production Order ${newOrder.orderNumber} created.`
        ),
      };
    });
    showToast('Quotation approved! Confirmed Production Order generated.');
  };

  const requestCustomRevision = (requestId: string, note: string) => {
    setState((prev) => {
      const req = prev.customRequests.find((r) => r.id === requestId);
      return {
        ...prev,
        customRequests: prev.customRequests.map((r) =>
          r.id === requestId ? { ...r, status: 'Revision Requested', revisionNote: note } : r
        ),
        notifications: pushNotification(
          prev,
          'manufacturer',
          `Revision Requested (${req?.requestNumber ?? ''})`,
          note
        ),
      };
    });
    showToast('Revision note sent to Manufacturer');
  };

  const submitDistributorEnquiry = (
    payload: Omit<
      DistributorEnquiry,
      'id' | 'enquiryNumber' | 'distributorId' | 'distributorName' | 'gstNumber' | 'createdAt' | 'status'
    >
  ): DistributorEnquiry | null => {
    const distributor =
      state.distributors.find((d) => d.id === state.activeDistributorId) ??
      state.distributors[0];

    if (distributor.status !== 'Approved') {
      showToast('Distributor approval required before sending enquiries to Manufacturer');
      return null;
    }

    const created: DistributorEnquiry = {
      ...payload,
      id: `enq-${Date.now()}`,
      enquiryNumber: `ENQ-B2B-${Math.floor(200 + Math.random() * 750)}`,
      distributorId: distributor.id,
      distributorName: distributor.companyName,
      gstNumber: distributor.gstNumber,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'Submitted',
    };

    setState((prev) => ({
      ...prev,
      enquiries: [created, ...prev.enquiries],
      notifications: pushNotification(
        prev,
        'manufacturer',
        `New B2B Enquiry ${created.enquiryNumber}`,
        `${distributor.companyName}: ${created.subject}`
      ),
    }));
    showToast(`Enquiry ${created.enquiryNumber} sent to Manufacturer`);
    return created;
  };

  const replyDistributorEnquiry = (
    enquiryId: string,
    status: DistributorEnquiryStatus,
    reply: string,
    quotedAmount?: number
  ) => {
    setState((prev) => {
      const enq = prev.enquiries.find((e) => e.id === enquiryId);
      return {
        ...prev,
        enquiries: prev.enquiries.map((e) =>
          e.id === enquiryId
            ? {
                ...e,
                status,
                manufacturerReply: reply,
                quotedAmount: quotedAmount ?? e.quotedAmount,
                repliedAt: new Date().toISOString().slice(0, 10),
              }
            : e
        ),
        notifications: pushNotification(
          prev,
          'distributor',
          `Manufacturer Replied (${enq?.enquiryNumber ?? ''})`,
          `${status}: ${reply.slice(0, 90)}`
        ),
      };
    });
    showToast('Enquiry response sent to Distributor');
  };

  const markAllNotificationsRead = (role: DemoRole) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.targetRole === role || n.targetRole === 'all' ? { ...n, read: true } : n
      ),
    }));
  };

  return (
    <DemoStoreContext.Provider
      value={{
        ...state,
        activeRole,
        deviceMode,
        toastMessage,
        setActiveRole,
        setDeviceMode,
        setThemePreset,
        setCustomHex,
        setActiveCustomerId,
        setActiveDistributorId,
        signInCustomer,
        signUpCustomer,
        signOutCustomer,
        signInDistributor,
        signUpDistributor,
        signOutDistributor,
        signInManufacturer,
        signUpManufacturer,
        signOutManufacturer,
        setCodEnabled,
        showToast,
        resetDemoData,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductActive,
        adjustProductStock,
        adjustRawMaterialStock,
        addVendor,
        recordExternalPurchase,
        markExternalPurchasePaid,
        updateDistributorStatus,
        updateDistributorTerms,
        toggleCustomerActive,
        advanceOrderStage,
        updateOrderDispatch,
        verifyOrderPayment,
        sendCustomQuotation,
        replyDistributorEnquiry,
        toggleWishlist,
        addToCustomerCart,
        updateCustomerCartQty,
        removeFromCustomerCart,
        placeCustomerOrder,
        addToDistributorCart,
        updateDistributorCartQty,
        removeFromDistributorCart,
        reorderToDistributorCart,
        placeDistributorOrder,
        submitDistributorEnquiry,
        submitCustomDesign,
        approveCustomQuotation,
        requestCustomRevision,
        markAllNotificationsRead,
      }}
    >
      {children}
    </DemoStoreContext.Provider>
  );
};

export function useDemoStore(): DemoStoreContextValue {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) {
    throw new Error('useDemoStore must be used inside DemoStoreProvider');
  }
  return ctx;
}
