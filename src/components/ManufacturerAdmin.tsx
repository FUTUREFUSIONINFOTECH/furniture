import React, { useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Download,
  Edit3,
  Factory,
  FileCheck2,
  FileText,
  ImagePlus,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  MapPin,
  MessageSquareText,
  PackagePlus,
  Palette,
  Phone,
  Plus,
  Receipt,
  Search,
  ShoppingBag,
  Star,
  Store,
  Trash2,
  Truck,
  Upload,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { STUDIO_IMAGE_OPTIONS } from '../data/assetImages';
import { ORDER_STAGES, useDemoStore } from '../store/DemoStoreContext';
import {
  CustomDesignRequest,
  DistributorEnquiry,
  DistributorEnquiryStatus,
  FurnitureCategory,
  Order,
  Product,
  ProductSourceType,
} from '../types';
import { InvoiceModal } from './InvoiceModal';
import { ProductVisual } from './ProductVisual';
import { RoleAuthView } from './RoleAuthView';

type AdminTab =
  | 'overview'
  | 'products'
  | 'external'
  | 'inventory'
  | 'orders'
  | 'enquiries'
  | 'custom'
  | 'accounts'
  | 'reports';

const CATEGORIES: FurnitureCategory[] = [
  'Beds',
  'Sofa Sets',
  'Dining Tables',
  'Wardrobes',
  'Office Furniture',
  'TV Units',
  'Study Tables',
  'Kitchen Cabinets',
];

export const ManufacturerAdmin: React.FC = () => {
  const {
    products,
    rawMaterials,
    vendors,
    externalPurchases,
    manufacturerProfile,
    manufacturerSignedIn,
    signOutManufacturer,
    customers,
    distributors,
    enquiries,
    orders,
    customRequests,
    codEnabled,
    setCodEnabled,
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
    showToast,
  } = useDemoStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [productSourceFilter, setProductSourceFilter] = useState<'all' | ProductSourceType>('all');
  const [orderFilter, setOrderFilter] = useState<'all' | 'customer' | 'distributor'>('all');
  const [inventorySubtab, setInventorySubtab] = useState<'finished' | 'raw'>('finished');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [replyingEnquiry, setReplyingEnquiry] = useState<DistributorEnquiry | null>(null);
  const [enquiryReplyForm, setEnquiryReplyForm] = useState<{
    status: DistributorEnquiryStatus;
    reply: string;
    quotedAmount: string;
  }>({
    status: 'Quoted',
    reply: '',
    quotedAmount: '',
  });

  // Add/Edit Product Modal
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    sku: '',
    category: 'Sofa Sets' as FurnitureCategory,
    subcategory: 'Living Room',
    description: '',
    dimensions: '200 × 90 × 85 cm',
    material: 'Solid Hardwood',
    woodType: 'Seasoned Burma Teak',
    colors: 'Honey Teak, Walnut',
    finishes: 'Matte Oil, Satin Lacquer',
    weightKg: 48,
    warranty: '7 Years Warranty',
    assemblyInfo: 'Modular knockdown hardware',
    customerPrice: 28000,
    distributorPrice: 19500,
    moq: 5,
    stockAvailable: 20,
    lowStockThreshold: 8,
    images: [] as string[],
    svgVariant: '' as '' | 'tv-unit' | 'study-table' | 'kitchen-cabinet' | 'coffee-table' | 'accent-chair',
    sourceType: 'in_house' as ProductSourceType,
    vendorId: 'vend-01',
    customVendorName: '',
    supplierSku: '',
    purchaseCost: 11000,
    purchaseInvoiceNo: '',
    leadTimeDays: 5,
    initialPurchasePayment: 'Paid' as 'Paid' | 'Vendor Credit',
  });

  // External Purchase Restock Modal
  const [restockModalOpen, setRestockModalOpen] = useState(false);
  const [restockForm, setRestockForm] = useState({
    productId: '',
    vendorId: 'vend-01',
    quantity: 10,
    unitPurchaseCost: 12000,
    invoiceNumber: '',
    paymentStatus: 'Paid' as 'Paid' | 'Vendor Credit',
  });

  // New Vendor Modal
  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [vendorForm, setVendorForm] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    gstNumber: '',
    city: '',
    specialty: '',
    paymentTerms: '15 Days Net Credit',
  });

  // Quotation Modal
  const [quotingRequest, setQuotingRequest] = useState<CustomDesignRequest | null>(null);
  const [quoteForm, setQuoteForm] = useState({
    materialCost: 22000,
    labourCost: 8500,
    finishingCost: 4500,
    packagingAndDelivery: 2500,
    profitMargin: 7500,
    estimatedDays: 14,
    manufacturerNotes: 'Seasoned timber kiln-treated; includes 5-year structural warranty.',
  });

  // Dispatch Modal
  const [dispatchOrder, setDispatchOrder] = useState<Order | null>(null);
  const [dispatchForm, setDispatchForm] = useState({
    trackingNumber: '',
    deliveryPartner: '',
    splitShipmentNote: '',
  });

  const openNewProductModal = (defaultSource: ProductSourceType = 'in_house') => {
    setEditingProduct(null);
    const firstVendor = vendors[0];
    setFormState({
      name: '',
      sku:
        defaultSource === 'outsourced'
          ? `TC-EXT-${Math.floor(910 + Math.random() * 80)}`
          : `TC-NEW-${Math.floor(100 + Math.random() * 899)}`,
      category: defaultSource === 'outsourced' ? 'Office Furniture' : 'Sofa Sets',
      subcategory: defaultSource === 'outsourced' ? 'External Partner Line' : 'Signature Series',
      description:
        defaultSource === 'outsourced'
          ? 'Curated externally procured furniture piece inspected and stocked at our warehouse.'
          : 'Handcrafted solid hardwood furniture engineered in our Coimbatore facility.',
      dimensions: '210 × 95 × 82 cm',
      material: defaultSource === 'outsourced' ? 'Imported Stone / Steel' : 'Solid Timber & Brass',
      woodType: defaultSource === 'outsourced' ? 'Partner Composite / Steel' : 'Seasoned Burma Teak',
      colors: 'Honey Teak, Rich Walnut',
      finishes: 'Matte Oil, Satin Lacquer',
      weightKg: 42,
      warranty: '5 Years Structural Warranty',
      assemblyInfo: 'Modular hardware · Easy setup',
      customerPrice: 24000,
      distributorPrice: 17500,
      moq: 5,
      stockAvailable: 15,
      lowStockThreshold: 6,
      images: [],
      svgVariant: '',
      sourceType: defaultSource,
      vendorId: firstVendor?.id ?? 'new',
      customVendorName: '',
      supplierSku: `SUP-${Math.floor(1000 + Math.random() * 8999)}`,
      purchaseCost: 10500,
      purchaseInvoiceNo: `BILL-${Math.floor(2000 + Math.random() * 7999)}`,
      leadTimeDays: 5,
      initialPurchasePayment: 'Paid',
    });
    setCustomUrlInput('');
    setProductModalOpen(true);
  };

  const openEditProductModal = (prod: Product) => {
    setEditingProduct(prod);
    const existingImages =
      prod.images && prod.images.length > 0
        ? prod.images
        : prod.imageUrl
        ? [prod.imageUrl]
        : [];
    setFormState({
      name: prod.name,
      sku: prod.sku,
      category: prod.category,
      subcategory: prod.subcategory,
      description: prod.description,
      dimensions: prod.dimensions,
      material: prod.material,
      woodType: prod.woodType,
      colors: prod.colors.join(', '),
      finishes: prod.finishes.join(', '),
      weightKg: prod.weightKg,
      warranty: prod.warranty,
      assemblyInfo: prod.assemblyInfo,
      customerPrice: prod.customerPrice,
      distributorPrice: prod.distributorPrice,
      moq: prod.moq,
      stockAvailable: prod.stockAvailable,
      lowStockThreshold: prod.lowStockThreshold,
      images: existingImages,
      svgVariant: prod.svgVariant ?? '',
      sourceType: prod.sourceType ?? 'in_house',
      vendorId: prod.vendorId ?? (vendors[0]?.id || 'new'),
      customVendorName: prod.supplierName ?? '',
      supplierSku: prod.supplierSku ?? '',
      purchaseCost: prod.purchaseCost ?? 0,
      purchaseInvoiceNo: prod.purchaseInvoiceNo ?? '',
      leadTimeDays: prod.leadTimeDays ?? 5,
      initialPurchasePayment: 'Paid',
    });
    setCustomUrlInput('');
    setProductModalOpen(true);
  };

  const handleImageFilesUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (!result) return;
        setFormState((prev) => ({
          ...prev,
          images: prev.images.includes(result) ? prev.images : [...prev.images, result],
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddImageUrl = () => {
    const clean = customUrlInput.trim();
    if (!clean) return;
    setFormState((prev) => ({
      ...prev,
      images: prev.images.includes(clean) ? prev.images : [...prev.images, clean],
    }));
    setCustomUrlInput('');
  };

  const handleMakePrimaryImage = (idx: number) => {
    setFormState((prev) => {
      if (idx <= 0 || idx >= prev.images.length) return prev;
      const target = prev.images[idx];
      const next = [target, ...prev.images.filter((_, i) => i !== idx)];
      return { ...prev, images: next };
    });
  };

  const handleRemoveImage = (idx: number) => {
    setFormState((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const openRestockModal = (prod?: Product) => {
    const target =
      prod ?? products.find((p) => p.sourceType === 'outsourced') ?? products[0];
    setRestockForm({
      productId: target?.id ?? '',
      vendorId: target?.vendorId || vendors[0]?.id || 'vend-01',
      quantity: 12,
      unitPurchaseCost: target?.purchaseCost ?? 10000,
      invoiceNumber: `INV-${Math.floor(1000 + Math.random() * 8999)}`,
      paymentStatus: 'Paid',
    });
    setRestockModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) return;

    let resolvedVendorId = formState.vendorId;
    let resolvedSupplierName = formState.customVendorName.trim();

    if (formState.sourceType === 'outsourced') {
      if (formState.vendorId === 'new') {
        if (resolvedSupplierName) {
          const createdVendor = addVendor({
            name: resolvedSupplierName,
            contactPerson: 'Procurement Desk',
            phone: '+91 98000 00000',
            gstNumber: '29NEWVN1234A1Z9',
            city: 'Bengaluru',
            specialty: formState.category,
            paymentTerms: '15 Days Net Credit',
          });
          resolvedVendorId = createdVendor.id;
        }
      } else {
        const found = vendors.find((v) => v.id === formState.vendorId);
        resolvedSupplierName = found?.name ?? resolvedSupplierName;
      }
    }

    const payload: Omit<Product, 'id'> = {
      sku: formState.sku.trim() || 'TC-CUSTOM-01',
      name: formState.name.trim(),
      category: formState.category,
      subcategory: formState.subcategory,
      description: formState.description,
      imageUrl: formState.images[0] || undefined,
      images: formState.images,
      svgVariant: formState.svgVariant || editingProduct?.svgVariant,
      dimensions: formState.dimensions,
      material: formState.material,
      woodType: formState.woodType,
      colors: formState.colors
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      finishes: formState.finishes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      weightKg: Number(formState.weightKg) || 35,
      warranty: formState.warranty,
      assemblyInfo: formState.assemblyInfo,
      customerPrice: Number(formState.customerPrice) || 10000,
      distributorPrice: Number(formState.distributorPrice) || 7500,
      moq: Math.max(1, Number(formState.moq) || 1),
      bulkTiers: editingProduct?.bulkTiers ?? [
        { minQty: Math.max(1, Number(formState.moq) || 5), discountPercent: 0 },
        { minQty: (Number(formState.moq) || 5) * 3, discountPercent: 7 },
      ],
      stockAvailable: Math.max(0, Number(formState.stockAvailable) || 0),
      stockReserved: editingProduct?.stockReserved ?? 0,
      lowStockThreshold: Math.max(1, Number(formState.lowStockThreshold) || 5),
      active: editingProduct?.active ?? true,
      featured: true,
      sourceType: formState.sourceType,
      vendorId: formState.sourceType === 'outsourced' ? resolvedVendorId : undefined,
      supplierName: formState.sourceType === 'outsourced' ? resolvedSupplierName : undefined,
      supplierSku: formState.sourceType === 'outsourced' ? formState.supplierSku : undefined,
      purchaseCost:
        formState.sourceType === 'outsourced' ? Number(formState.purchaseCost) || 0 : undefined,
      purchaseInvoiceNo:
        formState.sourceType === 'outsourced' ? formState.purchaseInvoiceNo : undefined,
      lastPurchasedDate:
        formState.sourceType === 'outsourced'
          ? editingProduct?.lastPurchasedDate ?? new Date().toISOString().slice(0, 10)
          : undefined,
      leadTimeDays:
        formState.sourceType === 'outsourced' ? Number(formState.leadTimeDays) || 5 : undefined,
    };

    if (editingProduct) {
      updateProduct({ ...payload, id: editingProduct.id });
    } else {
      addProduct(payload, formState.initialPurchasePayment);
    }
    setProductModalOpen(false);
  };

  const openQuotationModal = (req: CustomDesignRequest) => {
    setQuotingRequest(req);
    const baseEst = Math.max(12000, req.budgetPreference || 25000);
    setQuoteForm({
      materialCost: Math.round(baseEst * 0.52),
      labourCost: Math.round(baseEst * 0.18),
      finishingCost: Math.round(baseEst * 0.1),
      packagingAndDelivery: Math.round(baseEst * 0.05),
      profitMargin: Math.round(baseEst * 0.12),
      estimatedDays: req.quantity > 10 ? 18 : 12,
      manufacturerNotes: `Prepared for ${req.quantity}x ${req.furnitureType} in ${req.woodType}.`,
    });
  };

  const handleSendQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotingRequest) return;
    sendCustomQuotation(quotingRequest.id, quoteForm);
    setQuotingRequest(null);
  };

  const exportCsvReport = () => {
    const headers = [
      'Order Number',
      'Type',
      'Account',
      'Date',
      'Stage',
      'Payment Method',
      'Payment Status',
      'Total INR',
      'Paid INR',
    ];
    const rows = orders.map((o) => [
      o.orderNumber,
      o.orderType,
      `"${o.accountName}"`,
      o.createdAt,
      o.stage,
      `"${o.paymentMethod}"`,
      o.paymentStatus,
      o.totalAmount,
      o.paidAmount,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timbercraft-orders-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Orders & Revenue CSV Report');
  };

  // Computed metrics
  const totalRevenue = orders.reduce((s, o) => s + o.totalAmount, 0);
  const retailRevenue = orders
    .filter((o) => o.orderType === 'customer')
    .reduce((s, o) => s + o.totalAmount, 0);
  const wholesaleRevenue = orders
    .filter((o) => o.orderType === 'distributor')
    .reduce((s, o) => s + o.totalAmount, 0);
  const pendingReceivables = orders.reduce(
    (s, o) => s + Math.max(0, o.totalAmount - o.paidAmount),
    0
  );
  const lowStockProducts = products.filter((p) => p.stockAvailable <= p.lowStockThreshold);
  const lowStockMaterials = rawMaterials.filter((m) => m.stockQty <= m.reorderLevel);
  const pendingDistributors = distributors.filter((d) => d.status === 'Pending');
  const openCustomRequests = customRequests.filter(
    (r) => r.status === 'Request Submitted' || r.status === 'Revision Requested'
  );

  const outsourcedProducts = products.filter((p) => p.sourceType === 'outsourced');
  const unpaidVendorBills = externalPurchases.filter((p) => p.paymentStatus === 'Vendor Credit');
  const pendingEnquiries = enquiries.filter((e) => e.status === 'Submitted');

  if (!manufacturerSignedIn) {
    return <RoleAuthView role="manufacturer" surface="desktop" />;
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'products', label: 'Products & Pricing', icon: <PackagePlus className="w-4 h-4" /> },
    {
      id: 'external',
      label: 'External Purchases',
      icon: <Store className="w-4 h-4" />,
      count: outsourcedProducts.length,
    },
    {
      id: 'inventory',
      label: 'Inventory & Mill',
      icon: <Boxes className="w-4 h-4" />,
      count: lowStockProducts.length + lowStockMaterials.length,
    },
    {
      id: 'orders',
      label: 'Orders & Production',
      icon: <Factory className="w-4 h-4" />,
      count: orders.filter((o) => o.stage !== 'Delivered').length,
    },
    {
      id: 'enquiries',
      label: 'B2B Enquiries',
      icon: <MessageSquareText className="w-4 h-4" />,
      count: pendingEnquiries.length,
    },
    {
      id: 'custom',
      label: 'Custom Quotations',
      icon: <Palette className="w-4 h-4" />,
      count: openCustomRequests.length,
    },
    {
      id: 'accounts',
      label: 'Distributors & KYC',
      icon: <Users className="w-4 h-4" />,
      count: pendingDistributors.length,
    },
    { id: 'reports', label: 'Invoices & Reports', icon: <Receipt className="w-4 h-4" /> },
  ];

  const filteredProducts = products.filter((p) => {
    const matchesSource =
      productSourceFilter === 'all' ? true : p.sourceType === productSourceFilter;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.supplierName ?? '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSource && matchesSearch;
  });

  const filteredOrders = orders.filter((o) =>
    orderFilter === 'all' ? true : o.orderType === orderFilter
  );

  return (
    <div className="min-h-full flex bg-stone-50 text-stone-900">
      {/* Admin Sidebar */}
      <aside className="w-60 shrink-0 bg-white border-r border-stone-200 flex flex-col">
        <div className="p-4 border-b border-stone-200">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0"
              style={{ backgroundColor: 'var(--app-primary)' }}
            >
              MFG
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-stone-900 truncate">
                {manufacturerProfile.companyName}
              </div>
              <div className="text-[10px] text-stone-500 font-mono truncate">
                GST {manufacturerProfile.gstNumber}
              </div>
            </div>
          </div>
        </div>
        <nav className="p-2.5 space-y-1 flex-1">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-theme-primary shadow-xs'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.count !== undefined && item.count > 0 && (
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded-md font-semibold ${
                      active ? 'bg-white/20 text-white' : 'bg-stone-200/80 text-stone-700'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-stone-200 space-y-2">
          <div className="text-[11px] text-stone-600">
            <div className="font-semibold text-stone-900 truncate">
              {manufacturerProfile.adminName}
            </div>
            <div className="text-[10px] text-stone-500 truncate">
              {manufacturerProfile.email}
            </div>
          </div>
          <button
            onClick={signOutManufacturer}
            className="w-full py-1.5 px-2.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-[11px] font-semibold text-stone-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out / Switch Admin
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract */}
        <div className="h-14 bg-white border-b border-stone-200 px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span>Manufacturer Console</span>
            <span>/</span>
            <span className="font-semibold text-stone-900">
              {navItems.find((i) => i.id === activeTab)?.label}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SKU or item..."
                className="pl-8 pr-3 py-1.5 text-xs bg-stone-50 border border-stone-200 rounded-xl w-48 focus:outline-none focus:border-stone-400"
              />
            </div>
            <button
              onClick={() => openNewProductModal('outsourced')}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add External Product
            </button>
            <button
              onClick={() => openNewProductModal('in_house')}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-theme-primary bg-theme-primary-hover inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Product
            </button>
          </div>
        </div>

        {/* Viewport Body */}
        <div className="p-6 space-y-6">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-stone-200 rounded-xl p-4">
                  <div className="text-xs text-stone-500">Total Sales Revenue</div>
                  <div className="text-xl font-bold text-stone-900 font-mono tabular-nums mt-1">
                    ₹{totalRevenue.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-stone-500 mt-1">
                    {orders.length} active & fulfilled orders
                  </div>
                </div>
                <div className="bg-white border border-stone-200 rounded-xl p-4">
                  <div className="text-xs text-stone-500">Distributor Wholesale</div>
                  <div className="text-xl font-bold text-stone-900 font-mono tabular-nums mt-1">
                    ₹{wholesaleRevenue.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-stone-500 mt-1">
                    {distributors.filter((d) => d.status === 'Approved').length} approved B2B partners
                  </div>
                </div>
                <div className="bg-white border border-stone-200 rounded-xl p-4">
                  <div className="text-xs text-stone-500">Customer Retail Sales</div>
                  <div className="text-xl font-bold text-stone-900 font-mono tabular-nums mt-1">
                    ₹{retailRevenue.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-stone-500 mt-1">
                    {customers.length} registered retail buyers
                  </div>
                </div>
                <div className="bg-white border border-stone-200 rounded-xl p-4">
                  <div className="text-xs text-stone-500">Pending Receivables</div>
                  <div className="text-xl font-bold text-amber-700 font-mono tabular-nums mt-1">
                    ₹{pendingReceivables.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-stone-500 mt-1">
                    COD + B2B credit balances
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Action Queue */}
                <div className="lg:col-span-2 bg-white border border-stone-200 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-stone-900">
                      Action Queue & Live Factory Pipeline
                    </h3>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-semibold text-theme-primary hover:underline cursor-pointer"
                    >
                      Manage All Orders
                    </button>
                  </div>
                  <div className="divide-y divide-stone-100">
                    {pendingDistributors.map((d) => (
                      <div key={d.id} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-semibold text-stone-900">
                            Distributor KYC Pending: {d.companyName}
                          </div>
                          <div className="text-[11px] text-stone-500 font-mono">
                            Owner: {d.ownerName} · GSTIN {d.gstNumber} · {d.documentName}
                          </div>
                        </div>
                        <button
                          onClick={() => updateDistributorStatus(d.id, 'Approved')}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-theme-primary cursor-pointer whitespace-nowrap"
                        >
                          Approve B2B Access
                        </button>
                      </div>
                    ))}
                    {pendingEnquiries.map((enq) => (
                      <div key={enq.id} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-semibold text-stone-900">
                            B2B Enquiry: {enq.subject}
                          </div>
                          <div className="text-[11px] text-stone-500">
                            <span className="font-mono">{enq.enquiryNumber}</span> · {enq.distributorName} ({enq.category})
                          </div>
                        </div>
                        <button
                          onClick={() => setActiveTab('enquiries')}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-stone-300 text-stone-800 hover:bg-stone-100 cursor-pointer whitespace-nowrap"
                        >
                          Review Enquiry
                        </button>
                      </div>
                    ))}
                    {openCustomRequests.map((r) => (
                      <div key={r.id} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-semibold text-stone-900">
                            Custom Quote Needed: {r.furnitureType} ({r.quantity} units)
                          </div>
                          <div className="text-[11px] text-stone-500">
                            {r.requestNumber} · Requested by {r.requesterName} ({r.requesterType})
                          </div>
                        </div>
                        <button
                          onClick={() => openQuotationModal(r)}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-stone-300 text-stone-800 hover:bg-stone-100 cursor-pointer whitespace-nowrap"
                        >
                          Prepare Quote
                        </button>
                      </div>
                    ))}
                    {orders
                      .filter((o) => o.stage !== 'Delivered')
                      .slice(0, 4)
                      .map((o) => (
                        <div key={o.id} className="py-3 flex items-center justify-between gap-3">
                          <div>
                            <div className="text-xs font-semibold text-stone-900">
                              <span className="font-mono">{o.orderNumber}</span> · {o.accountName}
                            </div>
                            <div className="text-[11px] text-stone-500">
                              Stage: <span className="font-medium text-stone-800">{o.stage}</span> · ₹
                              {o.totalAmount.toLocaleString('en-IN')}
                            </div>
                          </div>
                          <button
                            onClick={() => advanceOrderStage(o.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-900 text-white hover:bg-stone-800 cursor-pointer whitespace-nowrap"
                          >
                            Advance Stage →
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Stock & Revenue Split */}
                <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-5">
                  <div>
                    <h3 className="text-sm font-bold text-stone-900 mb-3">
                      Channel Revenue Mix
                    </h3>
                    <div className="space-y-3 text-xs">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-stone-600">Wholesale B2B</span>
                          <span className="font-mono font-semibold">
                            {totalRevenue > 0
                              ? Math.round((wholesaleRevenue / totalRevenue) * 100)
                              : 0}
                            %
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                          <div
                            className="h-full bg-theme-primary rounded-full"
                            style={{
                              width: `${
                                totalRevenue > 0
                                  ? Math.round((wholesaleRevenue / totalRevenue) * 100)
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-stone-600">Customer Retail</span>
                          <span className="font-mono font-semibold">
                            {totalRevenue > 0
                              ? Math.round((retailRevenue / totalRevenue) * 100)
                              : 0}
                            %
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                          <div
                            className="h-full bg-stone-700 rounded-full"
                            style={{
                              width: `${
                                totalRevenue > 0
                                  ? Math.round((retailRevenue / totalRevenue) * 100)
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-stone-200">
                    <h3 className="text-sm font-bold text-stone-900 mb-2">Low Stock Alerts</h3>
                    {lowStockProducts.length + lowStockMaterials.length === 0 ? (
                      <p className="text-xs text-stone-500">All SKUs & raw materials healthy.</p>
                    ) : (
                      <div className="space-y-2 text-xs">
                        {lowStockProducts.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between text-amber-800 bg-amber-50 px-2.5 py-1.5 rounded-lg"
                          >
                            <span className="truncate pr-2">{p.name}</span>
                            <span className="font-mono font-semibold shrink-0">
                              {p.stockAvailable} left
                            </span>
                          </div>
                        ))}
                        {lowStockMaterials.map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between text-rose-800 bg-rose-50 px-2.5 py-1.5 rounded-lg"
                          >
                            <span className="truncate pr-2">{m.name}</span>
                            <span className="font-mono font-semibold shrink-0">
                              {m.stockQty} {m.unit}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* PRODUCTS & SEPARATE PRICING */}
          {activeTab === 'products' && (
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-stone-900">
                    Product Catalog & Dual Pricing Control
                  </h3>
                  <p className="text-xs text-stone-500">
                    Manage both In-House Manufactured furniture and Externally Purchased products with separate Retail & Wholesale pricing.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center p-1 bg-stone-100 rounded-lg border border-stone-200">
                    {(
                      [
                        { id: 'all', label: `All (${products.length})` },
                        {
                          id: 'in_house',
                          label: `In-House (${products.filter((p) => p.sourceType === 'in_house').length})`,
                        },
                        {
                          id: 'outsourced',
                          label: `External (${outsourcedProducts.length})`,
                        },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setProductSourceFilter(f.id)}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                          productSourceFilter === f.id
                            ? 'bg-white text-stone-900 shadow-2xs'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => openNewProductModal('outsourced')}
                    className="px-3 py-2 rounded-lg text-xs font-semibold border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Add Outsourced
                  </button>
                  <button
                    onClick={() => openNewProductModal('in_house')}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-theme-primary cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add In-House
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50 text-stone-500">
                      <th className="py-3 px-4 font-medium">Product / Sourcing</th>
                      <th className="py-3 px-3 font-medium">Dimensions & Spec</th>
                      <th className="py-3 px-3 font-medium text-right">Purchase Cost</th>
                      <th className="py-3 px-3 font-medium text-right">Customer Price</th>
                      <th className="py-3 px-3 font-medium text-right">Distributor Price</th>
                      <th className="py-3 px-3 font-medium text-right">Stock</th>
                      <th className="py-3 px-3 font-medium">Status</th>
                      <th className="py-3 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredProducts.map((p) => {
                      const isExt = p.sourceType === 'outsourced';
                      const retailMargin =
                        isExt && p.purchaseCost
                          ? Math.round(((p.customerPrice - p.purchaseCost) / p.customerPrice) * 100)
                          : null;
                      return (
                        <tr key={p.id} className="hover:bg-stone-50/70">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-9 rounded-md overflow-hidden border border-stone-200 shrink-0">
                                <ProductVisual product={p} />
                              </div>
                              <div>
                                <div className="font-semibold text-stone-900">{p.name}</div>
                                <div className="text-[11px] text-stone-500">
                                  <span className="font-mono">{p.sku}</span> ·{' '}
                                  {isExt ? (
                                    <span className="font-semibold text-theme-primary">
                                      External · {p.supplierName}
                                    </span>
                                  ) : (
                                    <span>In-House Mill</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-stone-600">
                            <div>{p.dimensions}</div>
                            <div className="text-[11px] text-stone-500">{p.woodType}</div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums">
                            {isExt && p.purchaseCost ? (
                              <div>
                                <div className="font-semibold text-stone-800">
                                  ₹{p.purchaseCost.toLocaleString('en-IN')}
                                </div>
                                {retailMargin !== null && (
                                  <div className="text-[10px] text-emerald-700">
                                    +{retailMargin}% retail margin
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-stone-400">Factory BOM</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-stone-900">
                            ₹{p.customerPrice.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-theme-primary">
                            <div>₹{p.distributorPrice.toLocaleString('en-IN')}</div>
                            <div className="text-[10px] text-stone-400 font-normal">
                              MOQ {p.moq}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums">
                            <span
                              className={
                                p.stockAvailable <= p.lowStockThreshold
                                  ? 'text-rose-600 font-bold'
                                  : 'text-stone-900 font-medium'
                              }
                            >
                              {p.stockAvailable}
                            </span>
                            <span className="text-stone-400"> / {p.stockReserved} res</span>
                          </td>
                          <td className="py-3 px-3">
                            <button
                              onClick={() => toggleProductActive(p.id)}
                              className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                p.active
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-stone-100 text-stone-500 border border-stone-200'
                              }`}
                            >
                              {p.active ? 'Active' : 'Hidden'}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              {isExt && (
                                <button
                                  onClick={() => openRestockModal(p)}
                                  className="px-2 py-1 rounded bg-theme-soft text-theme-dark font-semibold text-[11px] hover:opacity-85 cursor-pointer mr-1"
                                  title="Record supplier purchase restock"
                                >
                                  + Buy
                                </button>
                              )}
                              <button
                                onClick={() => openEditProductModal(p)}
                                className="p-1.5 rounded hover:bg-stone-200 text-stone-600 cursor-pointer"
                                title="Edit product & pricing"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => deleteProduct(p.id)}
                                className="p-1.5 rounded hover:bg-rose-50 text-rose-600 cursor-pointer"
                                title="Delete product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* EXTERNAL PURCHASES & SUPPLIERS */}
          {activeTab === 'external' && (
            <div className="space-y-6">
              {/* Summary KPIs */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-stone-200 rounded-xl p-4">
                  <div className="text-xs text-stone-500">Externally Purchased SKUs</div>
                  <div className="text-xl font-bold font-mono text-stone-900 mt-1">
                    {outsourcedProducts.length}
                  </div>
                  <div className="text-[11px] text-stone-500 mt-1">
                    Active traded/partner items
                  </div>
                </div>
                <div className="bg-white border border-stone-200 rounded-xl p-4">
                  <div className="text-xs text-stone-500">Total Procurement Spend</div>
                  <div className="text-xl font-bold font-mono text-stone-900 mt-1">
                    ₹
                    {externalPurchases
                      .reduce((s, p) => s + p.totalCost, 0)
                      .toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-stone-500 mt-1">
                    {externalPurchases.length} supplier purchase bills
                  </div>
                </div>
                <div className="bg-white border border-stone-200 rounded-xl p-4">
                  <div className="text-xs text-stone-500">Vendor Credit Payable</div>
                  <div className="text-xl font-bold font-mono text-amber-700 mt-1">
                    ₹
                    {unpaidVendorBills
                      .reduce((s, p) => s + p.totalCost, 0)
                      .toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-stone-500 mt-1">
                    {unpaidVendorBills.length} unpaid supplier bills
                  </div>
                </div>
                <div className="bg-white border border-stone-200 rounded-xl p-4">
                  <div className="text-xs text-stone-500">Approved Suppliers</div>
                  <div className="text-xl font-bold font-mono text-stone-900 mt-1">
                    {vendors.length}
                  </div>
                  <div className="text-[11px] text-stone-500 mt-1">
                    Verified GST trade partners
                  </div>
                </div>
              </div>

              {/* Outsourced Products & Margin Table */}
              <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-stone-900">
                      Outsourced Products & Profit Margin Ledger
                    </h3>
                    <p className="text-xs text-stone-500">
                      Products bought from external manufacturers/importers — purchase costs stay private to Admin.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openRestockModal()}
                      className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold cursor-pointer"
                    >
                      + Record Purchase Bill
                    </button>
                    <button
                      onClick={() => openNewProductModal('outsourced')}
                      className="px-3.5 py-1.5 rounded-lg bg-theme-primary text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add External Product
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-stone-200 bg-stone-50 text-stone-500">
                        <th className="py-3 px-4 font-medium">Product & Vendor SKU</th>
                        <th className="py-3 px-3 font-medium">Supplier / Last Bill</th>
                        <th className="py-3 px-3 font-medium text-right">Buy Cost</th>
                        <th className="py-3 px-3 font-medium text-right">Retail (Margin)</th>
                        <th className="py-3 px-3 font-medium text-right">Wholesale (Margin)</th>
                        <th className="py-3 px-3 font-medium text-right">Stock</th>
                        <th className="py-3 px-4 font-medium text-right">Procurement</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {outsourcedProducts.map((p) => {
                        const cost = p.purchaseCost ?? 0;
                        const retailProfit = p.customerPrice - cost;
                        const wholesaleProfit = p.distributorPrice - cost;
                        return (
                          <tr key={p.id}>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-stone-900">{p.name}</div>
                              <div className="text-[11px] font-mono text-stone-500">
                                {p.sku} · Vendor SKU: {p.supplierSku ?? '—'}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-medium text-stone-800">{p.supplierName}</div>
                              <div className="text-[11px] text-stone-500 font-mono">
                                {p.purchaseInvoiceNo ?? '—'} · Lead {p.leadTimeDays ?? 5}d
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-bold text-stone-900">
                              ₹{cost.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-3 text-right font-mono">
                              <div>₹{p.customerPrice.toLocaleString('en-IN')}</div>
                              <div className="text-[10px] text-emerald-700">
                                +₹{retailProfit.toLocaleString('en-IN')}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right font-mono">
                              <div>₹{p.distributorPrice.toLocaleString('en-IN')}</div>
                              <div className="text-[10px] text-emerald-700">
                                +₹{wholesaleProfit.toLocaleString('en-IN')}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-bold">
                              <span
                                className={
                                  p.stockAvailable <= p.lowStockThreshold
                                    ? 'text-rose-600'
                                    : 'text-stone-900'
                                }
                              >
                                {p.stockAvailable}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => openRestockModal(p)}
                                className="px-3 py-1.5 rounded-lg bg-theme-primary text-xs font-semibold cursor-pointer"
                              >
                                Restock Purchase
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Purchase Bills History & Vendors */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2 bg-white border border-stone-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-stone-200">
                    <h3 className="text-sm font-bold text-stone-900">
                      External Purchase Bills & Inbound Stock Log
                    </h3>
                  </div>
                  <div className="divide-y divide-stone-100 text-xs">
                    {externalPurchases.map((bill) => (
                      <div
                        key={bill.id}
                        className="p-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-semibold text-stone-900">
                            <span className="font-mono">{bill.purchaseNo}</span> · {bill.productName}
                          </div>
                          <div className="text-[11px] text-stone-500">
                            {bill.vendorName} · Invoice{' '}
                            <span className="font-mono">{bill.invoiceNumber}</span> · {bill.purchaseDate}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right font-mono">
                            <div className="font-bold text-stone-900">
                              ₹{bill.totalCost.toLocaleString('en-IN')}
                            </div>
                            <div className="text-[11px] text-stone-500">
                              {bill.quantity} pcs × ₹{bill.unitPurchaseCost.toLocaleString('en-IN')}
                            </div>
                          </div>
                          {bill.paymentStatus === 'Paid' ? (
                            <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                              Paid
                            </span>
                          ) : (
                            <button
                              onClick={() => markExternalPurchasePaid(bill.id)}
                              className="px-2.5 py-1 rounded bg-amber-50 text-amber-800 border border-amber-300 font-semibold hover:bg-amber-100 cursor-pointer"
                            >
                              Mark Bill Paid
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* External Vendors Directory */}
                <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
                  <div className="px-4 py-3.5 border-b border-stone-200 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-stone-900">Supplier Directory</h3>
                    <button
                      onClick={() => setVendorModalOpen(true)}
                      className="text-xs font-semibold text-theme-primary hover:underline cursor-pointer"
                    >
                      + Add Vendor
                    </button>
                  </div>
                  <div className="divide-y divide-stone-100 text-xs">
                    {vendors.map((v) => (
                      <div key={v.id} className="p-3.5 space-y-0.5">
                        <div className="font-bold text-stone-900">{v.name}</div>
                        <div className="text-stone-600">
                          {v.contactPerson} · {v.city}
                        </div>
                        <div className="text-[11px] text-stone-500 font-mono">
                          GST: {v.gstNumber} · {v.paymentTerms}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* INVENTORY & RAW MATERIALS */}
          {activeTab === 'inventory' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setInventorySubtab('finished')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    inventorySubtab === 'finished'
                      ? 'bg-theme-primary'
                      : 'bg-white border border-stone-200 text-stone-700'
                  }`}
                >
                  Finished Furniture Warehouse ({products.length})
                </button>
                <button
                  onClick={() => setInventorySubtab('raw')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    inventorySubtab === 'raw'
                      ? 'bg-theme-primary'
                      : 'bg-white border border-stone-200 text-stone-700'
                  }`}
                >
                  Raw Materials & Timber Mill ({rawMaterials.length})
                </button>
              </div>

              {inventorySubtab === 'finished' ? (
                <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-stone-200 bg-stone-50 text-stone-500">
                        <th className="py-3 px-4 font-medium">SKU & Furniture</th>
                        <th className="py-3 px-3 font-medium text-right">Available</th>
                        <th className="py-3 px-3 font-medium text-right">Reserved</th>
                        <th className="py-3 px-3 font-medium text-right">Reorder At</th>
                        <th className="py-3 px-3 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium text-right">Stock Adjustment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {products.map((p) => {
                        const low = p.stockAvailable <= p.lowStockThreshold;
                        return (
                          <tr key={p.id}>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-stone-900">{p.name}</div>
                              <div className="text-[11px] font-mono text-stone-500">{p.sku}</div>
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-bold">
                              {p.stockAvailable}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-stone-600">
                              {p.stockReserved}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-stone-500">
                              {p.lowStockThreshold}
                            </td>
                            <td className="py-3 px-3">
                              {low ? (
                                <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
                                  <AlertTriangle className="w-3.5 h-3.5" /> Low Stock
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Healthy
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right space-x-1.5">
                              <button
                                onClick={() => adjustProductStock(p.id, -1)}
                                className="px-2 py-1 rounded border border-stone-200 hover:bg-stone-100 font-mono cursor-pointer"
                              >
                                -1
                              </button>
                              {p.sourceType === 'outsourced' ? (
                                <button
                                  onClick={() => openRestockModal(p)}
                                  className="px-2.5 py-1 rounded bg-theme-primary font-semibold cursor-pointer"
                                >
                                  Buy from Vendor
                                </button>
                              ) : (
                                <button
                                  onClick={() => adjustProductStock(p.id, 5)}
                                  className="px-2.5 py-1 rounded bg-theme-primary font-mono font-semibold cursor-pointer"
                                >
                                  +5 Batch
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-stone-200 bg-stone-50 text-stone-500">
                        <th className="py-3 px-4 font-medium">Material Name</th>
                        <th className="py-3 px-3 font-medium">Warehouse</th>
                        <th className="py-3 px-3 font-medium text-right">In Stock</th>
                        <th className="py-3 px-3 font-medium text-right">Reorder Level</th>
                        <th className="py-3 px-3 font-medium">Health</th>
                        <th className="py-3 px-4 font-medium text-right">Mill Update</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {rawMaterials.map((m) => {
                        const low = m.stockQty <= m.reorderLevel;
                        return (
                          <tr key={m.id}>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-stone-900">{m.name}</div>
                              <div className="text-[11px] text-stone-500">
                                {m.category} · ₹{m.unitCost.toLocaleString('en-IN')} / {m.unit}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-stone-600">{m.warehouse}</td>
                            <td className="py-3 px-3 text-right font-mono font-bold">
                              {m.stockQty} {m.unit}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-stone-500">
                              {m.reorderLevel} {m.unit}
                            </td>
                            <td className="py-3 px-3">
                              {low ? (
                                <span className="text-rose-700 font-semibold">Reorder Needed</span>
                              ) : (
                                <span className="text-emerald-700 font-medium">Sufficient</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right space-x-1.5">
                              <button
                                onClick={() => adjustRawMaterialStock(m.id, -10)}
                                className="px-2 py-1 rounded border border-stone-200 hover:bg-stone-100 font-mono cursor-pointer"
                              >
                                -10 Consume
                              </button>
                              <button
                                onClick={() => adjustRawMaterialStock(m.id, 50)}
                                className="px-2.5 py-1 rounded bg-theme-primary font-mono font-semibold cursor-pointer"
                              >
                                +50 Procure
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ORDERS, PRODUCTION & LOGISTICS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-stone-200">
                  {(['all', 'customer', 'distributor'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setOrderFilter(f)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                        orderFilter === f
                          ? 'bg-theme-primary'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {f === 'all'
                        ? 'All Orders'
                        : f === 'customer'
                        ? 'Customer Retail'
                        : 'Distributor Bulk'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const stageIdx = ORDER_STAGES.indexOf(order.stage);
                  return (
                    <div
                      key={order.id}
                      className="bg-white border border-stone-200 rounded-xl p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-sm font-bold text-stone-900">
                              {order.orderNumber}
                            </span>
                            <span className="text-xs text-stone-500">
                              {order.orderType === 'distributor'
                                ? 'Wholesale Bulk Order'
                                : 'Retail Order'}
                            </span>
                            {order.isCustomOrder && (
                              <span className="text-xs font-semibold text-theme-primary">
                                · Custom Build
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-stone-700 mt-1">
                            <span className="font-semibold">{order.accountName}</span> ·{' '}
                            {order.deliveryAddress}
                          </div>
                          {order.splitShipmentNote && (
                            <div className="text-[11px] text-amber-800 bg-amber-50 px-2.5 py-1 rounded mt-1.5 inline-block">
                              Split Logistics: {order.splitShipmentNote}
                            </div>
                          )}
                        </div>

                        <div className="text-right">
                          <div className="text-base font-bold font-mono text-stone-900">
                            ₹{order.totalAmount.toLocaleString('en-IN')}
                          </div>
                          <div className="text-[11px] text-stone-500">
                            {order.paymentMethod} ·{' '}
                            <span className="font-semibold text-stone-800">
                              {order.paymentStatus}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Items line */}
                      <div className="bg-stone-50 rounded-lg p-3 text-xs space-y-1">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between gap-2">
                            <span className="text-stone-800">
                              <span className="font-mono font-semibold">{item.quantity}×</span>{' '}
                              {item.productName} ({item.color}, {item.finish})
                            </span>
                            <span className="font-mono text-stone-700">
                              ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Stage Progress */}
                      <div>
                        <div className="flex items-center justify-between text-[11px] text-stone-500 mb-1.5">
                          <span>
                            Current Stage:{' '}
                            <strong className="text-stone-900">{order.stage}</strong>
                          </span>
                          <span className="font-mono">
                            {stageIdx + 1} / {ORDER_STAGES.length}
                          </span>
                        </div>
                        <div className="grid grid-cols-9 gap-1">
                          {ORDER_STAGES.map((st, idx) => (
                            <button
                              key={st}
                              title={`Set stage: ${st}`}
                              onClick={() => advanceOrderStage(order.id, st)}
                              className={`h-2 rounded-full transition-colors cursor-pointer ${
                                idx <= stageIdx ? 'bg-theme-primary' : 'bg-stone-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100">
                        <div className="text-[11px] text-stone-500 font-mono">
                          {order.trackingNumber
                            ? `Tracking: ${order.trackingNumber} (${order.deliveryPartner})`
                            : 'No fleet assigned yet'}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => setInvoiceOrder(order)}
                            className="px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-100 inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Invoice
                          </button>
                          {order.paymentStatus !== 'Paid' && (
                            <button
                              onClick={() => verifyOrderPayment(order.id)}
                              className="px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                            >
                              Mark Paid
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setDispatchOrder(order);
                              setDispatchForm({
                                trackingNumber:
                                  order.trackingNumber ||
                                  `TC-TRK-${Math.floor(40000 + Math.random() * 50000)}`,
                                deliveryPartner:
                                  order.deliveryPartner || 'TimberCraft Dedicated Fleet',
                                splitShipmentNote: order.splitShipmentNote || '',
                              });
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-100 inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            Assign Dispatch
                          </button>
                          {order.stage !== 'Delivered' && (
                            <button
                              onClick={() => advanceOrderStage(order.id)}
                              className="px-3 py-1.5 rounded-lg bg-theme-primary text-xs font-semibold cursor-pointer"
                            >
                              Next Stage →
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CUSTOM DESIGN QUOTATIONS */}
          {activeTab === 'custom' && (
            <div className="space-y-4">
              {customRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col lg:flex-row gap-5 justify-between"
                >
                  <div className="flex gap-4">
                    {req.referenceImageUrl && (
                      <img
                        src={req.referenceImageUrl}
                        alt={req.furnitureType}
                        className="w-24 h-24 rounded-lg object-cover border border-stone-200 shrink-0"
                      />
                    )}
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-stone-900">
                          {req.requestNumber}
                        </span>
                        <span className="text-stone-500">·</span>
                        <span className="font-semibold text-theme-primary capitalize">
                          {req.requesterType} Request
                        </span>
                        <span className="text-stone-500">·</span>
                        <span className="font-semibold text-stone-800">{req.status}</span>
                      </div>
                      <h4 className="text-sm font-bold text-stone-900">{req.furnitureType}</h4>
                      <div className="text-stone-600">
                        Requested by <strong>{req.requesterName}</strong> · Qty:{' '}
                        <strong className="font-mono">{req.quantity}</strong> · Target Budget:{' '}
                        <span className="font-mono">
                          ₹{req.budgetPreference.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="text-stone-600">
                        Specs: {req.dimensions} · {req.woodType} · {req.color} · {req.finish}
                      </div>
                      <div className="text-stone-500 italic">"{req.instructions}"</div>
                      {req.revisionNote && (
                        <div className="text-amber-800 bg-amber-50 px-2.5 py-1 rounded mt-1">
                          Revision Note: {req.revisionNote}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col items-end justify-between gap-3">
                    {req.quotation ? (
                      <div className="text-right text-xs bg-stone-50 border border-stone-200 rounded-lg p-3 min-w-[230px]">
                        <div className="text-stone-500">Sent Quotation</div>
                        <div className="text-lg font-bold font-mono text-stone-900">
                          ₹{req.quotation.totalQuotation.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          Lead Time: {req.quotation.estimatedDays} days
                        </div>
                        {(req.status === 'Quotation Sent' || req.status === 'Revision Requested') && (
                          <button
                            onClick={() => openQuotationModal(req)}
                            className="mt-2 w-full px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold hover:bg-white cursor-pointer"
                          >
                            Revise Quotation
                          </button>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => openQuotationModal(req)}
                        className="px-4 py-2 rounded-lg bg-theme-primary text-xs font-semibold cursor-pointer"
                      >
                        Build Costing & Send Quote
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* DISTRIBUTOR B2B ENQUIRIES */}
          {activeTab === 'enquiries' && (
            <div className="space-y-4">
              <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-stone-900">
                    Approved Distributor Business Enquiries ({enquiries.length})
                  </h3>
                  <p className="text-xs text-stone-500">
                    Enquiries submitted by verified distributors appear here immediately. Reply with wholesale pricing or confirm order terms.
                  </p>
                </div>
                <div className="text-xs font-mono text-stone-600">
                  {pendingEnquiries.length} awaiting response
                </div>
              </div>

              {enquiries.length === 0 ? (
                <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center text-xs text-stone-500">
                  No B2B distributor enquiries received yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {enquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col lg:flex-row justify-between gap-4 text-xs"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-stone-900">
                            {enq.enquiryNumber}
                          </span>
                          <span className="text-stone-400">·</span>
                          <span className="font-semibold text-theme-primary">{enq.category}</span>
                          <span className="text-stone-400">·</span>
                          <span
                            className={`font-semibold ${
                              enq.status === 'Submitted'
                                ? 'text-amber-700'
                                : enq.status === 'Quoted' || enq.status === 'Approved'
                                ? 'text-emerald-700'
                                : 'text-stone-700'
                            }`}
                          >
                            {enq.status}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-stone-900">{enq.subject}</h4>
                        <div className="text-stone-600">
                          From <strong>{enq.distributorName}</strong> (GSTIN{' '}
                          <span className="font-mono">{enq.gstNumber}</span>) · {enq.createdAt}
                        </div>
                        {(enq.productName || enq.quantity) && (
                          <div className="text-stone-700 font-medium">
                            Item: {enq.productName ?? 'General Bulk'}{' '}
                            {enq.quantity ? `· Qty: ${enq.quantity} units` : ''}
                          </div>
                        )}
                        <p className="text-stone-600 bg-stone-50 border border-stone-200/80 rounded-xl p-3">
                          "{enq.message}"
                        </p>

                        {enq.manufacturerReply && (
                          <div className="bg-theme-soft border border-theme-soft rounded-xl p-3 space-y-1">
                            <div className="flex items-center justify-between font-semibold text-theme-dark">
                              <span>Your Manufacturer Response ({enq.repliedAt})</span>
                              {enq.quotedAmount ? (
                                <span className="font-mono">
                                  Quote: ₹{enq.quotedAmount.toLocaleString('en-IN')}
                                </span>
                              ) : null}
                            </div>
                            <p className="text-stone-700">{enq.manufacturerReply}</p>
                          </div>
                        )}
                      </div>

                      <div className="shrink-0 flex flex-col justify-between items-end gap-2">
                        <button
                          onClick={() => {
                            setReplyingEnquiry(enq);
                            setEnquiryReplyForm({
                              status: enq.status === 'Submitted' ? 'Quoted' : enq.status,
                              reply:
                                enq.manufacturerReply ||
                                'Confirmed stock & wholesale pricing. Proceed to Bulk PO.',
                              quotedAmount: enq.quotedAmount ? String(enq.quotedAmount) : '',
                            });
                          }}
                          className="px-4 py-2 rounded-xl bg-theme-primary bg-theme-primary-hover text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          {enq.manufacturerReply ? 'Update Reply / Quote' : 'Reply & Send Quote'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* DISTRIBUTORS & CUSTOMERS */}
          {activeTab === 'accounts' && (
            <div className="space-y-6">
              {/* Payment Policy Toggle */}
              <div className="bg-white border border-stone-200 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-stone-900">
                    Cash on Delivery (COD) Checkout Policy
                  </div>
                  <div className="text-[11px] text-stone-500">
                    Enable or disable COD eligibility across Customer retail checkout.
                  </div>
                </div>
                <button
                  onClick={() => setCodEnabled(!codEnabled)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    codEnabled
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-200 text-stone-700'
                  }`}
                >
                  {codEnabled ? 'COD Enabled' : 'COD Disabled'}
                </button>
              </div>

              {/* Distributors Full KYC & Verification */}
              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
                <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-stone-900">
                      Wholesale Distributors — Full Registration & Approval Control
                    </h3>
                    <p className="text-xs text-stone-500">
                      Verify submitted GST details, address, and trade documents before approving B2B enquiries & wholesale purchasing.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-stone-600">
                    {pendingDistributors.length} pending verification
                  </span>
                </div>
                <div className="divide-y divide-stone-100">
                  {distributors.map((d) => (
                    <div
                      key={d.id}
                      className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-stone-900 text-sm">{d.companyName}</span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                              d.status === 'Approved'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : d.status === 'Pending'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {d.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1 text-stone-600 pt-1">
                          <div>
                            Owner: <strong className="text-stone-800">{d.ownerName}</strong>
                          </div>
                          <div>
                            Type: <strong className="text-stone-800">{d.businessType}</strong>
                          </div>
                          <div>
                            GSTIN: <span className="font-mono font-semibold text-stone-900">{d.gstNumber}</span>
                          </div>
                          <div className="inline-flex items-center gap-1">
                            <Mail className="w-3 h-3 text-stone-400" />
                            <span>{d.email}</span>
                          </div>
                          <div className="inline-flex items-center gap-1">
                            <Phone className="w-3 h-3 text-stone-400" />
                            <span>{d.phone}</span>
                          </div>
                          <div className="inline-flex items-center gap-1">
                            <FileCheck2 className="w-3 h-3 text-theme-primary" />
                            <span className="font-mono text-[11px]">{d.documentName}</span>
                          </div>
                        </div>

                        <div className="inline-flex items-center gap-1.5 text-stone-500">
                          <MapPin className="w-3 h-3 text-stone-400 shrink-0" />
                          <span>{d.address}</span>
                          <span>· Joined {d.joinedDate}</span>
                        </div>

                        <div className="text-stone-500">
                          Credit Used:{' '}
                          <span className="font-mono font-semibold text-stone-800">
                            ₹{d.creditUsed.toLocaleString('en-IN')}
                          </span>{' '}
                          / ₹{d.creditLimit.toLocaleString('en-IN')} · Partner Extra Discount:{' '}
                          <span className="font-mono font-semibold text-stone-800">
                            {d.specialDiscountPercent}%
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {d.status !== 'Approved' && (
                          <button
                            onClick={() => updateDistributorStatus(d.id, 'Approved')}
                            className="px-3.5 py-2 rounded-xl bg-theme-primary bg-theme-primary-hover font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve Distributor
                          </button>
                        )}
                        {d.status === 'Pending' && (
                          <button
                            onClick={() =>
                              updateDistributorStatus(
                                d.id,
                                'Rejected',
                                'GST or trade license document needs re-verification.'
                              )
                            }
                            className="px-3 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        )}
                        {d.status === 'Approved' && (
                          <>
                            <button
                              onClick={() =>
                                updateDistributorTerms(
                                  d.id,
                                  d.specialDiscountPercent + 2,
                                  d.creditLimit + 100000
                                )
                              }
                              className="px-3 py-1.5 rounded-xl border border-stone-200 hover:bg-stone-100 font-medium cursor-pointer"
                            >
                              +2% Disc / +₹1L Credit
                            </button>
                            <button
                              onClick={() => updateDistributorStatus(d.id, 'Suspended')}
                              className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 font-medium cursor-pointer"
                            >
                              Suspend
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Customers */}
              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-stone-200">
                  <h3 className="text-sm font-bold text-stone-900">Registered Retail Customers</h3>
                </div>
                <div className="divide-y divide-stone-100">
                  {customers.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 flex items-center justify-between gap-4 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-stone-900">{c.name}</div>
                        <div className="text-stone-500">
                          {c.email} · {c.phone} · {c.city}
                        </div>
                      </div>
                      <button
                        onClick={() => toggleCustomerActive(c.id)}
                        className={`px-3 py-1 rounded-xl font-semibold cursor-pointer ${
                          c.active
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {c.active ? 'Active Account' : 'Blocked'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* REPORTS & INVOICES */}
          {activeTab === 'reports' && (
            <div className="space-y-4">
              <div className="bg-white border border-stone-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-stone-900">
                    GST Tax Invoices & Financial Exports
                  </h3>
                  <p className="text-xs text-stone-500">
                    Total GST Billed: ₹
                    {orders
                      .reduce((s, o) => s + o.gstAmount, 0)
                      .toLocaleString('en-IN')}{' '}
                    · Paid Collection: ₹
                    {orders
                      .reduce((s, o) => s + o.paidAmount, 0)
                      .toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  onClick={exportCsvReport}
                  className="px-4 py-2 rounded-lg bg-theme-primary text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Excel / CSV Report
                </button>
              </div>

              <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50 text-stone-500">
                      <th className="py-3 px-4 font-medium">Invoice / Order</th>
                      <th className="py-3 px-3 font-medium">Account</th>
                      <th className="py-3 px-3 font-medium">Channel</th>
                      <th className="py-3 px-3 font-medium text-right">GST (18%)</th>
                      <th className="py-3 px-3 font-medium text-right">Invoice Total</th>
                      <th className="py-3 px-3 font-medium">Payment</th>
                      <th className="py-3 px-4 font-medium text-right">View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 px-4 font-mono font-semibold text-stone-900">
                          {o.orderNumber}
                        </td>
                        <td className="py-3 px-3 text-stone-800">{o.accountName}</td>
                        <td className="py-3 px-3 capitalize text-stone-600">{o.orderType}</td>
                        <td className="py-3 px-3 text-right font-mono">
                          ₹{o.gstAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-semibold">
                          ₹{o.totalAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-3 text-stone-700">{o.paymentStatus}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setInvoiceOrder(o)}
                            className="px-2.5 py-1 rounded border border-stone-200 hover:bg-stone-100 font-medium cursor-pointer"
                          >
                            Open Invoice
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-stone-200"
          >
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900">
                {editingProduct ? `Edit ${editingProduct.name}` : 'Add New Furniture Product'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {/* Sourcing Mode Toggle */}
              <div className="sm:col-span-2 bg-stone-50 border border-stone-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-stone-900">Product Sourcing Type</div>
                  <div className="text-[11px] text-stone-500">
                    Choose whether manufactured in-house or purchased from an outside supplier
                  </div>
                </div>
                <div className="flex items-center p-1 bg-white rounded-lg border border-stone-200">
                  <button
                    type="button"
                    onClick={() => setFormState({ ...formState, sourceType: 'in_house' })}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                      formState.sourceType === 'in_house'
                        ? 'bg-theme-primary'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    In-House Manufactured
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormState({ ...formState, sourceType: 'outsourced' })}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                      formState.sourceType === 'outsourced'
                        ? 'bg-theme-primary'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Externally Purchased (Vendor)
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Product Name</label>
                <input
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="e.g., Imported Marble Side Table"
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Internal SKU Code</label>
                <input
                  required
                  value={formState.sku}
                  onChange={(e) => setFormState({ ...formState, sku: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
                />
              </div>

              {/* External Supplier Fields */}
              {formState.sourceType === 'outsourced' && (
                <div className="sm:col-span-2 bg-theme-soft border border-theme-soft rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2 flex items-center justify-between">
                    <span className="font-bold text-theme-dark">
                      External Supplier & Purchase Cost Details
                    </span>
                    <span className="text-[11px] font-mono text-stone-600">
                      Hidden from Customer & Distributor
                    </span>
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Select External Supplier
                    </label>
                    <select
                      value={formState.vendorId}
                      onChange={(e) =>
                        setFormState({ ...formState, vendorId: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                    >
                      {vendors.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.city})
                        </option>
                      ))}
                      <option value="new">+ Add New External Supplier...</option>
                    </select>
                  </div>
                  {formState.vendorId === 'new' ? (
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        New Supplier Company Name
                      </label>
                      <input
                        required
                        value={formState.customVendorName}
                        onChange={(e) =>
                          setFormState({ ...formState, customVendorName: e.target.value })
                        }
                        placeholder="e.g., Horizon Imported Furniture"
                        className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        Supplier Model / Vendor SKU
                      </label>
                      <input
                        value={formState.supplierSku}
                        onChange={(e) =>
                          setFormState({ ...formState, supplierSku: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white font-mono"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Outside Purchase Cost / Unit (₹)
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={formState.purchaseCost}
                      onChange={(e) =>
                        setFormState({ ...formState, purchaseCost: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Supplier Invoice / Bill No.
                    </label>
                    <input
                      value={formState.purchaseInvoiceNo}
                      onChange={(e) =>
                        setFormState({ ...formState, purchaseInvoiceNo: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Supplier Lead Time (Days)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={formState.leadTimeDays}
                      onChange={(e) =>
                        setFormState({ ...formState, leadTimeDays: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white font-mono"
                    />
                  </div>
                  {!editingProduct && (
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        Purchase Bill Status
                      </label>
                      <select
                        value={formState.initialPurchasePayment}
                        onChange={(e) =>
                          setFormState({
                            ...formState,
                            initialPurchasePayment: e.target.value as 'Paid' | 'Vendor Credit',
                          })
                        }
                        className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                      >
                        <option value="Paid">Paid to Supplier</option>
                        <option value="Vendor Credit">Vendor Credit (Pay Later)</option>
                      </select>
                    </div>
                  )}
                  <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-theme-soft text-[11px]">
                    <span className="text-stone-700">
                      Retail Margin:{' '}
                      <strong className="font-mono text-emerald-700">
                        ₹{(formState.customerPrice - formState.purchaseCost).toLocaleString('en-IN')}
                      </strong>
                    </span>
                    <span className="text-stone-700">
                      Wholesale Margin:{' '}
                      <strong className="font-mono text-emerald-700">
                        ₹{(formState.distributorPrice - formState.purchaseCost).toLocaleString('en-IN')}
                      </strong>
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Category</label>
                <select
                  value={formState.category}
                  onChange={(e) =>
                    setFormState({ ...formState, category: e.target.value as FurnitureCategory })
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  Dimensions (L × W × H)
                </label>
                <input
                  value={formState.dimensions}
                  onChange={(e) => setFormState({ ...formState, dimensions: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
                <label className="block font-bold text-stone-900 mb-1">
                  Customer Retail Price (₹)
                </label>
                <input
                  type="number"
                  required
                  value={formState.customerPrice}
                  onChange={(e) =>
                    setFormState({ ...formState, customerPrice: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono bg-white"
                />
              </div>
              <div className="p-3 rounded-lg bg-theme-soft border border-theme-soft">
                <label className="block font-bold text-theme-dark mb-1">
                  Distributor Wholesale Price (₹)
                </label>
                <input
                  type="number"
                  required
                  value={formState.distributorPrice}
                  onChange={(e) =>
                    setFormState({ ...formState, distributorPrice: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  Distributor MOQ (Min Bulk Qty)
                </label>
                <input
                  type="number"
                  min={1}
                  value={formState.moq}
                  onChange={(e) => setFormState({ ...formState, moq: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  {formState.sourceType === 'outsourced'
                    ? 'Purchased Qty Added to Stock'
                    : 'Opening Available Stock'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={formState.stockAvailable}
                  onChange={(e) =>
                    setFormState({ ...formState, stockAvailable: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Wood & Material</label>
                <input
                  value={formState.woodType}
                  onChange={(e) => setFormState({ ...formState, woodType: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Low Stock Alert At</label>
                <input
                  type="number"
                  min={1}
                  value={formState.lowStockThreshold}
                  onChange={(e) =>
                    setFormState({ ...formState, lowStockThreshold: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
                />
              </div>

              {/* Multi-Image Product Gallery Uploader (No forced default image) */}
              <div className="sm:col-span-2 bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-stone-900 inline-flex items-center gap-1.5">
                      <ImagePlus className="w-4 h-4 text-theme-primary" />
                      Product Photos Gallery (Upload Multiple Images · No Default Image)
                    </div>
                    <div className="text-[11px] text-stone-500">
                      Upload photos from your computer/device or paste image URLs. Click any photo to set it as Primary.
                    </div>
                  </div>
                  <label className="px-3 py-1.5 rounded-lg bg-theme-primary bg-theme-primary-hover text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Images
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        handleImageFilesUpload(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                {/* Add by URL */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Link2 className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={customUrlInput}
                      onChange={(e) => setCustomUrlInput(e.target.value)}
                      placeholder="Paste additional image URL (https://...)"
                      className="w-full pl-8 pr-3 py-2 border border-stone-300 rounded-lg bg-white text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-3 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    + Add URL
                  </button>
                </div>

                {/* Uploaded Image Previews */}
                {formState.images.length === 0 ? (
                  <div className="border border-dashed border-stone-300 rounded-xl p-4 text-center text-[11px] text-stone-500 bg-white">
                    No images added yet. Use <strong>Upload Images</strong> above to add one or multiple photos for this product.
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                    {formState.images.map((imgUrl, idx) => (
                      <div
                        key={`${idx}-${imgUrl.slice(0, 24)}`}
                        className={`relative aspect-4/3 rounded-xl overflow-hidden border-2 bg-white group ${
                          idx === 0 ? 'border-theme-primary' : 'border-stone-200'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`Product photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {idx === 0 ? (
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-theme-primary text-[9px] font-bold">
                            Primary
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMakePrimaryImage(idx)}
                            title="Set as primary thumbnail"
                            className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-stone-900/75 text-white text-[9px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            <Star className="w-2.5 h-2.5" />
                            Main
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          title="Remove photo"
                          className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-stone-900/80 text-white flex items-center justify-center hover:bg-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Optional quick add from Studio Photo Library */}
                <div className="pt-2 border-t border-stone-200/80 flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] text-stone-500">Quick attach studio sample:</span>
                  <select
                    value=""
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) return;
                      setFormState((prev) => ({
                        ...prev,
                        images: prev.images.includes(val) ? prev.images : [...prev.images, val],
                      }));
                    }}
                    className="text-[11px] px-2.5 py-1 border border-stone-300 rounded-lg bg-white text-stone-700"
                  >
                    <option value="">+ Choose optional showroom photo...</option>
                    {STUDIO_IMAGE_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.url}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-stone-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-stone-200 flex justify-end gap-2 bg-stone-50">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-theme-primary text-xs font-semibold cursor-pointer"
              >
                {editingProduct
                  ? 'Save Changes'
                  : formState.sourceType === 'outsourced'
                  ? 'Add External Product & Log Stock'
                  : 'Publish to Customer & Distributor'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Restock External Product Purchase Modal */}
      {restockModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              recordExternalPurchase(restockForm);
              setRestockModalOpen(false);
            }}
            className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-stone-200 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900">
                Record External Supplier Purchase
              </h3>
              <button
                type="button"
                onClick={() => setRestockModalOpen(false)}
                className="p-1 text-stone-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Select Product</label>
                <select
                  value={restockForm.productId}
                  onChange={(e) => {
                    const p = products.find((item) => item.id === e.target.value);
                    setRestockForm({
                      ...restockForm,
                      productId: e.target.value,
                      vendorId: p?.vendorId || restockForm.vendorId,
                      unitPurchaseCost: p?.purchaseCost ?? restockForm.unitPurchaseCost,
                    });
                  }}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sourceType === 'outsourced' ? 'External' : 'In-House'})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Supplier Vendor</label>
                <select
                  value={restockForm.vendorId}
                  onChange={(e) => setRestockForm({ ...restockForm, vendorId: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                >
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.city})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Purchased Qty
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={restockForm.quantity}
                    onChange={(e) =>
                      setRestockForm({ ...restockForm, quantity: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Unit Cost (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={restockForm.unitPurchaseCost}
                    onChange={(e) =>
                      setRestockForm({
                        ...restockForm,
                        unitPurchaseCost: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Vendor Invoice No.
                  </label>
                  <input
                    required
                    value={restockForm.invoiceNumber}
                    onChange={(e) =>
                      setRestockForm({ ...restockForm, invoiceNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Payment Status
                  </label>
                  <select
                    value={restockForm.paymentStatus}
                    onChange={(e) =>
                      setRestockForm({
                        ...restockForm,
                        paymentStatus: e.target.value as 'Paid' | 'Vendor Credit',
                      })
                    }
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Vendor Credit">Vendor Credit</option>
                  </select>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 flex justify-between font-semibold">
                <span>Total Purchase Bill</span>
                <span className="font-mono">
                  ₹{(restockForm.quantity * restockForm.unitPurchaseCost).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-stone-200 flex justify-end gap-2 bg-stone-50">
              <button
                type="button"
                onClick={() => setRestockModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-theme-primary text-xs font-semibold cursor-pointer"
              >
                Add Stock & Log Purchase
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add External Vendor Modal */}
      {vendorModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!vendorForm.name.trim()) return;
              addVendor(vendorForm);
              setVendorModalOpen(false);
              setVendorForm({
                name: '',
                contactPerson: '',
                phone: '',
                gstNumber: '',
                city: '',
                specialty: '',
                paymentTerms: '15 Days Net Credit',
              });
            }}
            className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-stone-200 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900">Add External Supplier Vendor</h3>
              <button
                type="button"
                onClick={() => setVendorModalOpen(false)}
                className="p-1 text-stone-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Company Name</label>
                <input
                  required
                  value={vendorForm.name}
                  onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Contact Person
                  </label>
                  <input
                    required
                    value={vendorForm.contactPerson}
                    onChange={(e) =>
                      setVendorForm({ ...vendorForm, contactPerson: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Phone</label>
                  <input
                    required
                    value={vendorForm.phone}
                    onChange={(e) => setVendorForm({ ...vendorForm, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">GSTIN</label>
                  <input
                    required
                    value={vendorForm.gstNumber}
                    onChange={(e) =>
                      setVendorForm({ ...vendorForm, gstNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">City</label>
                  <input
                    required
                    value={vendorForm.city}
                    onChange={(e) => setVendorForm({ ...vendorForm, city: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  Product Specialty
                </label>
                <input
                  value={vendorForm.specialty}
                  onChange={(e) => setVendorForm({ ...vendorForm, specialty: e.target.value })}
                  placeholder="e.g., Imported Coffee Tables, Office Chairs"
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-stone-200 flex justify-end gap-2 bg-stone-50">
              <button
                type="button"
                onClick={() => setVendorModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-theme-primary text-xs font-semibold cursor-pointer"
              >
                Save Vendor
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Custom Quotation Builder Modal */}
      {quotingRequest && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSendQuote}
            className="bg-white rounded-xl max-w-lg w-full shadow-2xl border border-stone-200 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  Costing & Quotation: {quotingRequest.requestNumber}
                </h3>
                <p className="text-xs text-stone-500">
                  {quotingRequest.quantity}× {quotingRequest.furnitureType}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuotingRequest(null)}
                className="p-1 text-stone-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-stone-600 mb-1">Material Cost (₹)</label>
                  <input
                    type="number"
                    value={quoteForm.materialCost}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, materialCost: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-stone-600 mb-1">Labour Cost (₹)</label>
                  <input
                    type="number"
                    value={quoteForm.labourCost}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, labourCost: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-stone-600 mb-1">Finishing Cost (₹)</label>
                  <input
                    type="number"
                    value={quoteForm.finishingCost}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, finishingCost: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-stone-600 mb-1">
                    Packaging & Delivery (₹)
                  </label>
                  <input
                    type="number"
                    value={quoteForm.packagingAndDelivery}
                    onChange={(e) =>
                      setQuoteForm({
                        ...quoteForm,
                        packagingAndDelivery: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-1.5 border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-stone-600 mb-1">Profit Margin (₹)</label>
                  <input
                    type="number"
                    value={quoteForm.profitMargin}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, profitMargin: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 border border-stone-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-stone-600 mb-1">
                    Production Lead (Days)
                  </label>
                  <input
                    type="number"
                    value={quoteForm.estimatedDays}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, estimatedDays: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 border border-stone-300 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium text-stone-600 mb-1">
                  Manufacturer Specification Notes
                </label>
                <textarea
                  rows={2}
                  value={quoteForm.manufacturerNotes}
                  onChange={(e) =>
                    setQuoteForm({ ...quoteForm, manufacturerNotes: e.target.value })
                  }
                  className="w-full px-3 py-1.5 border border-stone-300 rounded-lg"
                />
              </div>
              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 flex items-center justify-between">
                <span className="font-semibold text-stone-700">Total Quotation Amount</span>
                <span className="text-base font-bold font-mono text-stone-900">
                  ₹
                  {(
                    quoteForm.materialCost +
                    quoteForm.labourCost +
                    quoteForm.finishingCost +
                    quoteForm.packagingAndDelivery +
                    quoteForm.profitMargin
                  ).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-stone-200 flex justify-end gap-2 bg-stone-50">
              <button
                type="button"
                onClick={() => setQuotingRequest(null)}
                className="px-3.5 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-theme-primary text-xs font-semibold cursor-pointer"
              >
                Send Quotation to {quotingRequest.requesterType}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Dispatch Modal */}
      {dispatchOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateOrderDispatch(
                dispatchOrder.id,
                dispatchForm.trackingNumber,
                dispatchForm.deliveryPartner,
                dispatchForm.splitShipmentNote
              );
              setDispatchOrder(null);
            }}
            className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-stone-200 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900">
                Assign Dispatch: {dispatchOrder.orderNumber}
              </h3>
              <button
                type="button"
                onClick={() => setDispatchOrder(null)}
                className="p-1 text-stone-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-medium text-stone-700 mb-1">Tracking Number</label>
                <input
                  required
                  value={dispatchForm.trackingNumber}
                  onChange={(e) =>
                    setDispatchForm({ ...dispatchForm, trackingNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-stone-700 mb-1">
                  Transporter / Delivery Fleet
                </label>
                <input
                  required
                  value={dispatchForm.deliveryPartner}
                  onChange={(e) =>
                    setDispatchForm({ ...dispatchForm, deliveryPartner: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-stone-700 mb-1">
                  Split Shipment / Delivery Note (Optional)
                </label>
                <input
                  value={dispatchForm.splitShipmentNote}
                  onChange={(e) =>
                    setDispatchForm({ ...dispatchForm, splitShipmentNote: e.target.value })
                  }
                  placeholder="e.g., Batch 1 dispatched today, Batch 2 Friday"
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg"
                />
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-stone-200 flex justify-end gap-2 bg-stone-50">
              <button
                type="button"
                onClick={() => setDispatchOrder(null)}
                className="px-3.5 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-theme-primary text-xs font-semibold cursor-pointer"
              >
                Save Dispatch Info
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reply to Distributor Enquiry Modal */}
      {replyingEnquiry && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              replyDistributorEnquiry(
                replyingEnquiry.id,
                enquiryReplyForm.status,
                enquiryReplyForm.reply,
                enquiryReplyForm.quotedAmount
                  ? Number(enquiryReplyForm.quotedAmount)
                  : undefined
              );
              setReplyingEnquiry(null);
            }}
            className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-stone-200 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  Respond to {replyingEnquiry.enquiryNumber}
                </h3>
                <p className="text-xs text-stone-500">
                  {replyingEnquiry.distributorName} · {replyingEnquiry.subject}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReplyingEnquiry(null)}
                className="p-1 text-stone-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Status</label>
                  <select
                    value={enquiryReplyForm.status}
                    onChange={(e) =>
                      setEnquiryReplyForm({
                        ...enquiryReplyForm,
                        status: e.target.value as DistributorEnquiryStatus,
                      })
                    }
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
                  >
                    <option value="Reviewed">Reviewed</option>
                    <option value="Quoted">Quoted</option>
                    <option value="Approved">Approved</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Quoted Wholesale Total (₹, Optional)
                  </label>
                  <input
                    type="number"
                    value={enquiryReplyForm.quotedAmount}
                    onChange={(e) =>
                      setEnquiryReplyForm({ ...enquiryReplyForm, quotedAmount: e.target.value })
                    }
                    placeholder="e.g. 385000"
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  Response & Dispatch / Pricing Notes
                </label>
                <textarea
                  required
                  rows={3}
                  value={enquiryReplyForm.reply}
                  onChange={(e) =>
                    setEnquiryReplyForm({ ...enquiryReplyForm, reply: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                />
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-stone-200 flex justify-end gap-2 bg-stone-50">
              <button
                type="button"
                onClick={() => setReplyingEnquiry(null)}
                className="px-3.5 py-1.5 rounded-xl border border-stone-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-theme-primary text-xs font-semibold cursor-pointer"
              >
                Send Response to Distributor
              </button>
            </div>
          </form>
        </div>
      )}

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
};
