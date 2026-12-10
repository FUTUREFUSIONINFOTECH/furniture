import React, { useState } from 'react';
import {
  AlertCircle,
  Boxes,
  Building2,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  FileText,
  Layers,
  LogOut,
  MapPin,
  MessageSquarePlus,
  MessageSquareText,
  Minus,
  PackageCheck,
  Palette,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
  XCircle,
} from 'lucide-react';
import { ASSET_IMAGES } from '../data/assetImages';
import { ORDER_STAGES, useDemoStore } from '../store/DemoStoreContext';
import { DistributorEnquiryCategory, Order, PaymentMethod, Product } from '../types';
import { InvoiceModal } from './InvoiceModal';
import { ProductVisual } from './ProductVisual';
import { RoleAuthView } from './RoleAuthView';

type DistTab = 'overview' | 'catalog' | 'enquiries' | 'custom' | 'orders' | 'cart';

interface DistributorPortalProps {
  surface: 'mobile' | 'desktop';
}

export const DistributorPortal: React.FC<DistributorPortalProps> = ({ surface }) => {
  const {
    products,
    distributors,
    activeDistributorId,
    setActiveDistributorId,
    distributorSignedIn,
    signOutDistributor,
    distributorCart,
    orders,
    enquiries,
    customRequests,
    addToDistributorCart,
    updateDistributorCartQty,
    removeFromDistributorCart,
    reorderToDistributorCart,
    placeDistributorOrder,
    submitDistributorEnquiry,
    submitCustomDesign,
    approveCustomQuotation,
    requestCustomRevision,
  } = useDemoStore();

  const [tab, setTab] = useState<DistTab>('catalog');
  const [search, setSearch] = useState('');
  const [qtyDrafts, setQtyDrafts] = useState<Record<string, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Approved Credit');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [revisionText, setRevisionText] = useState<Record<string, string>>({});

  // Business Enquiry form
  const [enquiryForm, setEnquiryForm] = useState<{
    category: DistributorEnquiryCategory;
    productId: string;
    quantity: number;
    subject: string;
    message: string;
  }>({
    category: 'Bulk Order Quote',
    productId: products[0]?.id ?? '',
    quantity: 20,
    subject: '',
    message: '',
  });

  const [customForm, setCustomForm] = useState({
    furnitureType: 'Custom Hospitality Lounge Chairs',
    dimensions: '72 × 68 × 80 cm',
    material: 'Solid Teak & Performance Velvet',
    woodType: 'Seasoned Burma Teak',
    color: 'Deep Moss Green',
    finish: 'Brushed Brass Tips + Matte Oil',
    quantity: 40,
    budgetPreference: 520000,
    instructions: 'Custom client branding plate under seat frame for resort project.',
    referenceLabel: 'Resort_Lounge_CAD_v2.pdf',
  });

  if (!distributorSignedIn) {
    return <RoleAuthView role="distributor" surface={surface} />;
  }

  const distributor =
    distributors.find((d) => d.id === activeDistributorId) ?? distributors[0];
  const isApproved = distributor.status === 'Approved';
  const availableCredit = Math.max(0, distributor.creditLimit - distributor.creditUsed);

  const activeProducts = products.filter((p) => p.active);
  const filteredProducts = activeProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const getEffectiveUnitPrice = (p: Product, qty: number): { unitPrice: number; tierPct: number } => {
    const tier = [...p.bulkTiers]
      .sort((a, b) => b.minQty - a.minQty)
      .find((t) => qty >= t.minQty);
    const tierPct = tier ? tier.discountPercent : 0;
    return {
      unitPrice: Math.round(p.distributorPrice * (1 - tierPct / 100)),
      tierPct,
    };
  };

  const cartDetailed = distributorCart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      if (!product) return null;
      const pricing = getEffectiveUnitPrice(product, entry.quantity);
      return { ...entry, product, ...pricing };
    })
    .filter(Boolean) as {
    productId: string;
    quantity: number;
    color: string;
    finish: string;
    product: Product;
    unitPrice: number;
    tierPct: number;
  }[];

  const totalBulkUnits = cartDetailed.reduce((s, i) => s + i.quantity, 0);
  const bulkSubtotal = cartDetailed.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const partnerDiscount = Math.round(
    (bulkSubtotal * distributor.specialDiscountPercent) / 100
  );
  const taxable = bulkSubtotal - partnerDiscount;
  const gst = Math.round(taxable * 0.18);
  const freight = cartDetailed.length > 0 ? 3500 : 0;
  const grandTotal = taxable + gst + freight;

  const distOrders = orders.filter(
    (o) => o.orderType === 'distributor' && o.accountId === distributor.id
  );
  const distEnquiries = enquiries.filter((e) => e.distributorId === distributor.id);
  const distCustomRequests = customRequests.filter(
    (r) => r.requesterType === 'distributor' && r.requesterId === distributor.id
  );

  const handleBulkCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const placed = placeDistributorOrder(distributor.address, paymentMethod);
    if (placed) {
      setTab('orders');
    }
  };

  const handleSubmitEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryForm.subject.trim() || !enquiryForm.message.trim()) return;
    const prod = products.find((p) => p.id === enquiryForm.productId);
    const sent = submitDistributorEnquiry({
      category: enquiryForm.category,
      subject: enquiryForm.subject.trim(),
      productId: prod?.id,
      productName: prod?.name,
      quantity: enquiryForm.quantity > 0 ? enquiryForm.quantity : undefined,
      message: enquiryForm.message.trim(),
    });
    if (sent) {
      setEnquiryForm((prev) => ({ ...prev, subject: '', message: '' }));
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitCustomDesign({
      requesterType: 'distributor',
      requesterId: distributor.id,
      requesterName: distributor.companyName,
      furnitureType: customForm.furnitureType,
      dimensions: customForm.dimensions,
      material: customForm.material,
      woodType: customForm.woodType,
      color: customForm.color,
      finish: customForm.finish,
      quantity: Math.max(5, Number(customForm.quantity) || 10),
      budgetPreference: Number(customForm.budgetPreference) || 250000,
      instructions: customForm.instructions,
      referenceLabel: customForm.referenceLabel,
      referenceImageUrl: ASSET_IMAGES.officeChair,
    });
  };

  const isMobile = surface === 'mobile';

  return (
    <div
      className={`h-full flex flex-col bg-stone-50 text-stone-900 ${
        isMobile ? 'text-xs' : 'text-sm'
      }`}
    >
      {/* Top Bar */}
      {isMobile ? (
        <header className="h-14 px-3.5 bg-white border-b border-stone-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-7 h-7 rounded-xl flex items-center justify-center text-white text-[10px] font-bold shrink-0 shadow-xs"
              style={{ backgroundColor: 'var(--app-primary)' }}
            >
              B2B
            </span>
            <div className="min-w-0">
              <div className="font-bold text-xs text-stone-900 truncate leading-tight">
                {distributor.companyName}
              </div>
              <div
                className={`text-[10px] font-semibold ${
                  isApproved ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {distributor.status} Partner
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <select
              value={distributor.id}
              onChange={(e) => setActiveDistributorId(e.target.value)}
              className="text-[10px] bg-stone-100 border border-stone-200 rounded-lg px-1.5 py-1 max-w-[90px] truncate"
              aria-label="Switch distributor"
            >
              {distributors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.companyName.split(' ')[0]} ({d.status})
                </option>
              ))}
            </select>
            <button
              onClick={signOutDistributor}
              title="Distributor Sign In / Register"
              className="p-1.5 rounded-lg bg-stone-100 text-stone-700 hover:bg-stone-200 cursor-pointer"
              aria-label="Distributor Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setTab('cart')}
              className="relative p-1.5 rounded-lg bg-theme-soft text-theme-dark cursor-pointer"
              aria-label="Open bulk cart"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartDetailed.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-theme-primary text-[9px] font-bold flex items-center justify-center">
                  {cartDetailed.length}
                </span>
              )}
            </button>
          </div>
        </header>
      ) : (
        <header className="min-h-14 px-4 lg:px-6 py-2 bg-white border-b border-stone-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2 shrink-0">
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold shadow-xs"
              style={{ backgroundColor: 'var(--app-primary)' }}
            >
              B2B
            </span>
            <span className="text-sm lg:text-base font-bold tracking-tight text-stone-900 whitespace-nowrap">
              TimberCraft Wholesale
            </span>
          </div>

          <nav className="flex flex-wrap items-center gap-3.5 text-xs lg:text-sm font-medium text-stone-600">
            {[
              { id: 'overview', label: 'Dashboard' },
              { id: 'catalog', label: 'Wholesale Catalog' },
              { id: 'enquiries', label: `Enquiries (${distEnquiries.length})` },
              { id: 'custom', label: 'Bulk Custom' },
              { id: 'orders', label: `Orders (${distOrders.length})` },
            ].map((n) => (
              <button
                key={n.id}
                onClick={() => setTab(n.id as DistTab)}
                className={`whitespace-nowrap shrink-0 cursor-pointer pb-1 transition-colors ${
                  tab === n.id
                    ? 'text-theme-primary font-semibold border-b-2 border-theme-primary'
                    : 'hover:text-stone-900'
                }`}
              >
                {n.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={distributor.id}
              onChange={(e) => setActiveDistributorId(e.target.value)}
              className="text-xs bg-stone-50 border border-stone-200 rounded-xl px-2 py-1.5 text-stone-700 max-w-[145px]"
              aria-label="Switch demo distributor"
            >
              {distributors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.companyName} ({d.status})
                </option>
              ))}
            </select>
            <button
              onClick={signOutDistributor}
              title="Sign In / Register New Distributor"
              className="px-2.5 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-xs font-medium text-stone-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Account</span>
            </button>
            <button
              onClick={() => setTab('cart')}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-theme-primary bg-theme-primary-hover inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Cart ({totalBulkUnits})</span>
            </button>
          </div>
        </header>
      )}

      {/* Body */}
      <div
        className={`flex-1 overflow-y-auto device-scroll ${
          isMobile ? 'p-3.5 space-y-4' : 'p-8 space-y-6'
        }`}
      >
        {/* Partner Status Strip */}
        <div className="bg-white border border-stone-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-theme-soft flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4 text-theme-primary" />
            </div>
            <div>
              <div className="font-bold text-stone-900 flex flex-wrap items-center gap-2">
                <span>{distributor.companyName}</span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                    isApproved
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : distributor.status === 'Pending'
                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  {distributor.status}
                </span>
              </div>
              <div className="text-[11px] text-stone-500 font-mono mt-0.5">
                GSTIN: {distributor.gstNumber} · Extra Partner Rebate:{' '}
                {distributor.specialDiscountPercent}% off
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-stone-500">Available Credit Facility</div>
            <div className="font-mono font-bold text-stone-900">
              ₹{availableCredit.toLocaleString('en-IN')}{' '}
              <span className="text-stone-400 font-normal">
                / ₹{distributor.creditLimit.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Pending / Rejected Verification Onboarding Gate */}
        {!isApproved ? (
          <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5 text-xs shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold text-base text-stone-900">
                  {distributor.status === 'Rejected' ? (
                    <XCircle className="w-5 h-5 text-rose-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-amber-600" />
                  )}
                  <span>
                    {distributor.status === 'Rejected'
                      ? 'Distributor Verification Declined'
                      : 'Distributor Account Pending Manufacturer Admin Approval'}
                  </span>
                </div>
                <p className="text-stone-600 leading-relaxed max-w-2xl">
                  {distributor.status === 'Rejected'
                    ? distributor.rejectionReason ||
                      'Your trade verification requires updated GST details. Register again or contact Manufacturer Admin.'
                    : 'Your business registration details are queued for review in Manufacturer Admin → Distributors & KYC. Once approved, Wholesale Catalog pricing, Bulk Orders, and Direct Business Enquiries unlock immediately.'}
                </p>
              </div>
              <button
                onClick={signOutDistributor}
                className="px-3.5 py-2 rounded-xl border border-stone-300 bg-stone-50 hover:bg-stone-100 font-semibold text-stone-800 cursor-pointer shrink-0"
              >
                Register / Switch Account
              </button>
            </div>

            {/* 3-Step Verification Progress */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  1. Registered
                </div>
                <div className="text-[11px] opacity-80 mt-0.5">Full details & GST submitted</div>
              </div>
              <div
                className={`p-3 rounded-xl border ${
                  distributor.status === 'Pending'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  2. Admin Check
                </div>
                <div className="text-[11px] opacity-80 mt-0.5">
                  {distributor.status === 'Pending' ? 'In Manufacturer Queue' : 'Declined'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-stone-100 border border-stone-200 text-stone-500">
                <div className="font-bold">3. Trade Unlocked</div>
                <div className="text-[11px] mt-0.5">Bulk POs & Enquiries</div>
              </div>
            </div>

            {/* Full Submitted Details Summary */}
            <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] text-stone-500">Owner / Contact</div>
                <div className="font-semibold text-stone-900">{distributor.ownerName}</div>
                <div className="text-stone-600 inline-flex items-center gap-1 mt-0.5">
                  <Phone className="w-3 h-3" /> {distributor.phone} · {distributor.email}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-stone-500">Business Type & GST Document</div>
                <div className="font-semibold text-stone-900">{distributor.businessType}</div>
                <div className="text-stone-600 inline-flex items-center gap-1 font-mono text-[11px] mt-0.5">
                  <FileCheck2 className="w-3 h-3 text-theme-primary" /> {distributor.documentName}
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-[11px] text-stone-500">Registered Showroom Address</div>
                <div className="font-medium text-stone-800 inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-stone-400" /> {distributor.address}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* OVERVIEW DASHBOARD */}
            {tab === 'overview' && (
              <div className="space-y-5">
                <div className={`grid gap-3 ${isMobile ? 'grid-cols-2' : 'grid-cols-4'}`}>
                  <div className="bg-white border border-stone-200 rounded-2xl p-4">
                    <div className="text-[11px] text-stone-500">Bulk Orders Placed</div>
                    <div className="text-xl font-bold font-mono text-stone-900 mt-1">
                      {distOrders.length}
                    </div>
                  </div>
                  <div className="bg-white border border-stone-200 rounded-2xl p-4">
                    <div className="text-[11px] text-stone-500">Active Enquiries</div>
                    <div className="text-xl font-bold font-mono text-theme-primary mt-1">
                      {distEnquiries.length}
                    </div>
                  </div>
                  <div className="bg-white border border-stone-200 rounded-2xl p-4">
                    <div className="text-[11px] text-stone-500">Total B2B Purchase</div>
                    <div className="text-xl font-bold font-mono text-stone-900 mt-1">
                      ₹
                      {distOrders
                        .reduce((s, o) => s + o.totalAmount, 0)
                        .toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="bg-white border border-stone-200 rounded-2xl p-4">
                    <div className="text-[11px] text-stone-500">Credit Outstanding</div>
                    <div className="text-xl font-bold font-mono text-amber-700 mt-1">
                      ₹{distributor.creditUsed.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-bold text-stone-900">
                        Restock Your Showrooms
                      </h3>
                      <p className="text-xs text-stone-500 mt-1">
                        Tiered wholesale discounts up to 14% + your{' '}
                        {distributor.specialDiscountPercent}% partner rebate.
                      </p>
                    </div>
                    <button
                      onClick={() => setTab('catalog')}
                      className="w-fit px-4 py-2 rounded-xl bg-theme-primary text-xs font-semibold cursor-pointer"
                    >
                      Open Wholesale Catalog
                    </button>
                  </div>

                  <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-bold text-stone-900">
                        Direct Manufacturer Business Enquiries
                      </h3>
                      <p className="text-xs text-stone-500 mt-1">
                        Send stock checks, dealership credit requests, or bulk quote enquiries directly to factory admin.
                      </p>
                    </div>
                    <button
                      onClick={() => setTab('enquiries')}
                      className="w-fit px-4 py-2 rounded-xl border border-stone-300 bg-stone-50 hover:bg-stone-100 text-stone-900 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5 text-theme-primary" />
                      Send Enquiry to Manufacturer
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* WHOLESALE BULK CATALOG */}
            {tab === 'catalog' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[200px] max-w-md">
                    <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search wholesale SKUs or categories..."
                      className="w-full pl-9 pr-3 py-2.5 bg-white border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-stone-400"
                    />
                  </div>
                  <div className="text-[11px] font-medium text-stone-500">
                    Wholesale B2B pricing · MOQ enforced per SKU
                  </div>
                </div>

                <div
                  className={`grid gap-4 ${
                    isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
                  }`}
                >
                  {filteredProducts.map((p) => {
                    const qty = qtyDrafts[p.id] ?? p.moq;
                    const { unitPrice, tierPct } = getEffectiveUnitPrice(p, qty);
                    const lineTotal = unitPrice * qty;
                    const savingsVsRetail = Math.max(
                      0,
                      (p.customerPrice - unitPrice) * qty
                    );

                    return (
                      <div
                        key={p.id}
                        className="bg-white border border-stone-200/90 rounded-2xl p-4 flex flex-col justify-between gap-3 hover:shadow-md transition-shadow"
                      >
                        <div className="flex gap-3.5">
                          <div className="w-24 h-20 rounded-xl overflow-hidden border border-stone-200 shrink-0">
                            <ProductVisual product={p} showCountBadge />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-mono text-stone-500">
                              {p.sku} · MOQ {p.moq} pcs · Stock {p.stockAvailable}
                            </div>
                            <h4 className="text-sm font-bold text-stone-900 truncate mt-0.5">
                              {p.name}
                            </h4>
                            <div className="text-[11px] text-stone-500 mt-0.5">
                              {p.dimensions} · {p.woodType}
                            </div>
                            <div className="flex items-baseline gap-2 mt-1.5">
                              <span className="text-base font-bold font-mono text-theme-primary">
                                ₹{unitPrice.toLocaleString('en-IN')}
                              </span>
                              <span className="text-[11px] text-stone-500">/ unit</span>
                              {tierPct > 0 && (
                                <span className="text-[11px] font-semibold text-emerald-700">
                                  ({tierPct}% volume tier)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Bulk Tier Strip */}
                        <div className="flex flex-wrap gap-1.5 text-[10px]">
                          {p.bulkTiers.map((t) => (
                            <button
                              key={t.minQty}
                              type="button"
                              onClick={() => setQtyDrafts({ ...qtyDrafts, [p.id]: t.minQty })}
                              className={`px-2.5 py-1 rounded-lg border cursor-pointer font-mono transition-colors ${
                                qty >= t.minQty
                                  ? 'bg-theme-soft border-theme-soft text-theme-dark font-semibold'
                                  : 'bg-stone-50 border-stone-200 text-stone-600'
                              }`}
                            >
                              {t.minQty}+ pcs: {t.discountPercent}% off
                            </button>
                          ))}
                        </div>

                        {/* Quantity + Add to Bulk Cart */}
                        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-stone-100">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setQtyDrafts({
                                  ...qtyDrafts,
                                  [p.id]: Math.max(p.moq, qty - 1),
                                })
                              }
                              className="w-7 h-7 rounded-lg border border-stone-200 flex items-center justify-center hover:bg-stone-100 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <input
                              type="number"
                              min={p.moq}
                              value={qty}
                              onChange={(e) =>
                                setQtyDrafts({
                                  ...qtyDrafts,
                                  [p.id]: Math.max(p.moq, Number(e.target.value) || p.moq),
                                })
                              }
                              className="w-14 text-center py-1 border border-stone-200 rounded-lg font-mono text-xs font-semibold"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setQtyDrafts({ ...qtyDrafts, [p.id]: qty + 1 })
                              }
                              className="w-7 h-7 rounded-lg border border-stone-200 flex items-center justify-center hover:bg-stone-100 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-right">
                            <div className="text-xs font-bold font-mono text-stone-900">
                              ₹{lineTotal.toLocaleString('en-IN')}
                            </div>
                            <div className="text-[10px] text-emerald-700 font-mono">
                              Margin ₹{savingsVsRetail.toLocaleString('en-IN')}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              addToDistributorCart({
                                productId: p.id,
                                quantity: qty,
                                color: p.colors[0] ?? 'Natural',
                                finish: p.finishes[0] ?? 'Matte Oil',
                              })
                            }
                            className="px-3.5 py-2 rounded-xl bg-theme-primary bg-theme-primary-hover text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            + Bulk Cart
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* DISTRIBUTOR BUSINESS ENQUIRIES (Unlocked after Approval) */}
            {tab === 'enquiries' && (
              <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
                <form
                  onSubmit={handleSubmitEnquiry}
                  className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3.5 h-fit"
                >
                  <div className="flex items-center gap-2">
                    <MessageSquarePlus className="w-4 h-4 text-theme-primary" />
                    <h3 className="text-sm font-bold text-stone-900">
                      Send Business Enquiry to Manufacturer
                    </h3>
                  </div>
                  <p className="text-xs text-stone-500">
                    Your account is approved! Send bulk rate enquiries, stock checks, or credit expansion requests directly to Manufacturer Admin.
                  </p>

                  <div className="space-y-2.5 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          Enquiry Category
                        </label>
                        <select
                          value={enquiryForm.category}
                          onChange={(e) =>
                            setEnquiryForm({
                              ...enquiryForm,
                              category: e.target.value as DistributorEnquiryCategory,
                            })
                          }
                          className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
                        >
                          <option value="Bulk Order Quote">Bulk Order Quote</option>
                          <option value="Product Stock">Product Stock Check</option>
                          <option value="Custom Project">Custom Commercial Project</option>
                          <option value="Dealership / Credit">Dealership / Credit Terms</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          Estimated Quantity (Units)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={enquiryForm.quantity}
                          onChange={(e) =>
                            setEnquiryForm({
                              ...enquiryForm,
                              quantity: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 border border-stone-300 rounded-xl font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        Related Product (Optional)
                      </label>
                      <select
                        value={enquiryForm.productId}
                        onChange={(e) =>
                          setEnquiryForm({ ...enquiryForm, productId: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
                      >
                        <option value="">General Multi-SKU / Dealership Enquiry</option>
                        {activeProducts.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.sku})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        Enquiry Subject
                      </label>
                      <input
                        required
                        value={enquiryForm.subject}
                        onChange={(e) =>
                          setEnquiryForm({ ...enquiryForm, subject: e.target.value })
                        }
                        placeholder="e.g., 30 Units Teak Dining Sets for Festive Showroom Display"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        Message & Delivery Timeline
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={enquiryForm.message}
                        onChange={(e) =>
                          setEnquiryForm({ ...enquiryForm, message: e.target.value })
                        }
                        placeholder="Share preferred finish, dispatch schedule, or target wholesale rate..."
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-theme-primary bg-theme-primary-hover text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Submit Enquiry to Manufacturer
                  </button>
                </form>

                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-stone-900">
                    Your Enquiries & Factory Replies ({distEnquiries.length})
                  </h3>
                  {distEnquiries.length === 0 ? (
                    <div className="bg-white border border-stone-200 rounded-2xl p-6 text-xs text-stone-500">
                      No enquiries submitted yet. Send your first enquiry on the left.
                    </div>
                  ) : (
                    distEnquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="bg-white border border-stone-200 rounded-2xl p-4 space-y-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-bold text-stone-900">
                            {enq.enquiryNumber}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                              enq.status === 'Quoted' || enq.status === 'Approved'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : enq.status === 'Reviewed'
                                ? 'bg-theme-soft text-theme-dark'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {enq.status}
                          </span>
                        </div>
                        <div className="font-bold text-stone-900 text-sm">{enq.subject}</div>
                        <div className="text-[11px] text-stone-500">
                          {enq.category}
                          {enq.productName ? ` · ${enq.productName}` : ''}
                          {enq.quantity ? ` · ${enq.quantity} units` : ''} · {enq.createdAt}
                        </div>
                        <p className="text-stone-600 bg-stone-50 border border-stone-200/70 rounded-xl p-2.5">
                          {enq.message}
                        </p>

                        {enq.manufacturerReply && (
                          <div className="bg-theme-soft border border-theme-soft rounded-xl p-3 space-y-1">
                            <div className="flex items-center justify-between font-semibold text-theme-dark">
                              <span>Manufacturer Reply ({enq.repliedAt})</span>
                              {enq.quotedAmount ? (
                                <span className="font-mono text-sm text-stone-900">
                                  ₹{enq.quotedAmount.toLocaleString('en-IN')}
                                </span>
                              ) : null}
                            </div>
                            <p className="text-stone-700">{enq.manufacturerReply}</p>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* BULK CART & CHECKOUT */}
            {tab === 'cart' && (
              <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'}`}>
                <div className={isMobile ? 'space-y-3' : 'lg:col-span-2 space-y-3'}>
                  <h3 className="text-sm font-bold text-stone-900">
                    Bulk Purchase Order Cart ({totalBulkUnits} units)
                  </h3>
                  {cartDetailed.length === 0 ? (
                    <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center space-y-3">
                      <p className="text-xs text-stone-500">Your bulk cart is empty.</p>
                      <button
                        onClick={() => setTab('catalog')}
                        className="px-4 py-2 rounded-xl bg-theme-primary text-xs font-semibold cursor-pointer"
                      >
                        Browse Wholesale Catalog
                      </button>
                    </div>
                  ) : (
                    cartDetailed.map(({ product, quantity, unitPrice, tierPct }) => (
                      <div
                        key={product.id}
                        className="bg-white border border-stone-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-16 h-12 rounded-xl overflow-hidden border border-stone-200 shrink-0">
                            <ProductVisual product={product} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-stone-900 truncate">
                              {product.name}
                            </div>
                            <div className="text-[11px] font-mono text-stone-500">
                              ₹{unitPrice.toLocaleString('en-IN')} / pc{' '}
                              {tierPct > 0 && `(${tierPct}% tier applied)`} · MOQ {product.moq}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              updateDistributorCartQty(
                                product.id,
                                Math.max(product.moq, quantity - 1)
                              )
                            }
                            className="w-7 h-7 rounded-lg border border-stone-200 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs font-bold">
                            {quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateDistributorCartQty(product.id, quantity + 1)
                            }
                            className="w-7 h-7 rounded-lg border border-stone-200 flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <span className="w-24 text-right font-mono font-bold text-xs text-stone-900">
                            ₹{(unitPrice * quantity).toLocaleString('en-IN')}
                          </span>
                          <button
                            onClick={() => removeFromDistributorCart(product.id)}
                            className="p-1.5 text-stone-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {cartDetailed.length > 0 && (
                  <form
                    onSubmit={handleBulkCheckout}
                    className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 h-fit"
                  >
                    <h3 className="text-sm font-bold text-stone-900">Wholesale Settlement</h3>

                    <div className="text-xs space-y-1">
                      <div className="font-semibold text-stone-700">Dispatch Warehouse</div>
                      <div className="p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-600">
                        {distributor.address}
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="font-semibold text-stone-700">B2B Payment Terms</div>
                      {(
                        [
                          'Approved Credit',
                          'Advance + Balance',
                          'Online (UPI / Card)',
                        ] as PaymentMethod[]
                      ).map((pm) => (
                        <label
                          key={pm}
                          className="flex items-center gap-2 p-2.5 rounded-xl border border-stone-200 cursor-pointer"
                        >
                          <input
                            type="radio"
                            name="distPay"
                            checked={paymentMethod === pm}
                            onChange={() => setPaymentMethod(pm)}
                          />
                          <span>
                            {pm === 'Approved Credit'
                              ? `Approved Credit (Avail: ₹${availableCredit.toLocaleString('en-IN')})`
                              : pm === 'Advance + Balance'
                              ? '40% Advance + 60% On Dispatch'
                              : 'Online Instant Settlement (NEFT / UPI)'}
                          </span>
                        </label>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-stone-200 space-y-1.5 text-xs">
                      <div className="flex justify-between text-stone-600">
                        <span>Wholesale Subtotal</span>
                        <span className="font-mono">₹{bulkSubtotal.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-emerald-700">
                        <span>Partner Rebate ({distributor.specialDiscountPercent}%)</span>
                        <span className="font-mono">
                          -₹{partnerDiscount.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex justify-between text-stone-600">
                        <span>GST (18% Input Credit)</span>
                        <span className="font-mono">₹{gst.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-stone-600">
                        <span>Heavy Bulk Freight</span>
                        <span className="font-mono">₹{freight.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-stone-900 pt-2 border-t border-stone-200">
                        <span>Total PO Value</span>
                        <span className="font-mono">₹{grandTotal.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-theme-primary bg-theme-primary-hover text-xs font-semibold cursor-pointer"
                    >
                      Submit Bulk Purchase Order
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* BULK CUSTOM PROJECT DESIGN */}
            {tab === 'custom' && (
              <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
                <form
                  onSubmit={handleCustomSubmit}
                  className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3.5"
                >
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-theme-primary" />
                    <h3 className="text-sm font-bold text-stone-900">
                      Bulk Custom Project Quotation Request
                    </h3>
                  </div>
                  <p className="text-xs text-stone-500">
                    Submit CAD drawings, custom commercial quantities, and branding specs for a
                    wholesale manufacturing quote.
                  </p>

                  <div className="space-y-2.5 text-xs">
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        Commercial Furniture Item
                      </label>
                      <input
                        required
                        value={customForm.furnitureType}
                        onChange={(e) =>
                          setCustomForm({ ...customForm, furnitureType: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          Bulk Quantity (Units)
                        </label>
                        <input
                          type="number"
                          min={5}
                          value={customForm.quantity}
                          onChange={(e) =>
                            setCustomForm({
                              ...customForm,
                              quantity: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 border border-stone-300 rounded-xl font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          Dimensions
                        </label>
                        <input
                          value={customForm.dimensions}
                          onChange={(e) =>
                            setCustomForm({ ...customForm, dimensions: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          Timber & Finish
                        </label>
                        <input
                          value={customForm.woodType}
                          onChange={(e) =>
                            setCustomForm({ ...customForm, woodType: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-stone-700 mb-1">
                          Target Project Budget (₹)
                        </label>
                        <input
                          type="number"
                          value={customForm.budgetPreference}
                          onChange={(e) =>
                            setCustomForm({
                              ...customForm,
                              budgetPreference: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 border border-stone-300 rounded-xl font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        CAD / Drawing File Reference
                      </label>
                      <input
                        value={customForm.referenceLabel}
                        onChange={(e) =>
                          setCustomForm({ ...customForm, referenceLabel: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        Branding & Manufacturing Specs
                      </label>
                      <textarea
                        rows={2}
                        value={customForm.instructions}
                        onChange={(e) =>
                          setCustomForm({ ...customForm, instructions: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-theme-primary bg-theme-primary-hover text-xs font-semibold cursor-pointer"
                  >
                    Request Wholesale Bulk Quotation
                  </button>
                </form>

                {/* Wholesale Quotations */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-stone-900">
                    Wholesale Custom Quotations ({distCustomRequests.length})
                  </h3>
                  {distCustomRequests.map((req) => (
                    <div
                      key={req.id}
                      className="bg-white border border-stone-200 rounded-2xl p-4 space-y-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-stone-900">
                          {req.requestNumber}
                        </span>
                        <span className="font-semibold text-theme-primary">{req.status}</span>
                      </div>
                      <div className="font-bold text-stone-900 text-sm">
                        {req.quantity}× {req.furnitureType}
                      </div>
                      <div className="text-stone-600">
                        {req.dimensions} · {req.woodType} · {req.referenceLabel}
                      </div>

                      {req.quotation && (
                        <div className="bg-theme-soft border border-theme-soft rounded-xl p-3 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-theme-dark">
                              Wholesale Lot Quotation
                            </span>
                            <span className="text-base font-bold font-mono text-stone-900">
                              ₹{req.quotation.totalQuotation.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="text-[11px] text-stone-600">
                            Lead time: {req.quotation.estimatedDays} days ·{' '}
                            {req.quotation.manufacturerNotes}
                          </div>
                          {req.status === 'Quotation Sent' && (
                            <div className="space-y-2 pt-1">
                              <button
                                onClick={() =>
                                  approveCustomQuotation(req.id, 'Advance + Balance')
                                }
                                className="w-full py-2 rounded-xl bg-theme-primary text-xs font-semibold cursor-pointer"
                              >
                                Approve Quote & Lock Bulk Production
                              </button>
                              <div className="flex gap-1.5">
                                <input
                                  value={revisionText[req.id] ?? ''}
                                  onChange={(e) =>
                                    setRevisionText({ ...revisionText, [req.id]: e.target.value })
                                  }
                                  placeholder="Request spec or rate revision..."
                                  className="flex-1 px-2.5 py-1.5 bg-white border border-stone-300 rounded-xl text-[11px]"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    requestCustomRevision(
                                      req.id,
                                      revisionText[req.id] || 'Need revised delivery schedule'
                                    )
                                  }
                                  className="px-2.5 py-1.5 rounded-xl border border-stone-300 bg-white text-[11px] font-semibold cursor-pointer"
                                >
                                  Revise
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BULK ORDERS & TRACKING */}
            {tab === 'orders' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-stone-900">
                  Bulk Purchase Orders & Freight Tracking ({distOrders.length})
                </h3>
                {distOrders.length === 0 ? (
                  <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center text-xs text-stone-500">
                    No bulk purchase orders placed yet. Add products from the Wholesale Catalog to place your first PO.
                  </div>
                ) : (
                  distOrders.map((order) => {
                    const idx = ORDER_STAGES.indexOf(order.stage);
                    return (
                      <div
                        key={order.id}
                        className="bg-white border border-stone-200 rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono font-bold text-stone-900">
                              {order.orderNumber}
                            </span>
                            <span className="text-xs text-stone-500 ml-2">
                              PO Date: {order.createdAt}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-stone-900">
                              ₹{order.totalAmount.toLocaleString('en-IN')}
                            </span>
                            <button
                              onClick={() => {
                                reorderToDistributorCart(order);
                                setTab('cart');
                              }}
                              className="px-2.5 py-1 rounded-lg border border-stone-200 text-xs font-medium hover:bg-stone-100 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RefreshCw className="w-3 h-3" />
                              Reorder
                            </button>
                            <button
                              onClick={() => setInvoiceOrder(order)}
                              className="px-2.5 py-1 rounded-lg border border-stone-200 text-xs font-medium hover:bg-stone-100 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <FileText className="w-3 h-3" />
                              GST Invoice
                            </button>
                          </div>
                        </div>

                        <div className="bg-stone-50 rounded-xl p-3 text-xs space-y-1">
                          {order.items.map((item, i) => (
                            <div key={i} className="flex justify-between">
                              <span>
                                <strong className="font-mono">{item.quantity}×</strong>{' '}
                                {item.productName}
                              </span>
                              <span className="font-mono">
                                ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                              </span>
                            </div>
                          ))}
                        </div>

                        {order.splitShipmentNote && (
                          <div className="text-[11px] text-amber-800 bg-amber-50 px-2.5 py-1.5 rounded-xl">
                            Shipment Schedule: {order.splitShipmentNote}
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-theme-primary inline-flex items-center gap-1.5">
                              <Truck className="w-3.5 h-3.5" />
                              {order.stage}
                            </span>
                            <span className="font-mono text-[11px] text-stone-500">
                              {order.trackingNumber ?? order.estimatedDelivery}
                            </span>
                          </div>
                          <div className="grid grid-cols-9 gap-1">
                            {ORDER_STAGES.map((st, i) => (
                              <div
                                key={st}
                                className={`h-1.5 rounded-full ${
                                  i <= idx ? 'bg-theme-primary' : 'bg-stone-200'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      {isMobile && isApproved && (
        <nav className="h-14 bg-white border-t border-stone-200 grid grid-cols-5 shrink-0">
          {[
            { id: 'overview', label: 'KPIs', icon: <CreditCard className="w-4 h-4" /> },
            { id: 'catalog', label: 'Wholesale', icon: <Boxes className="w-4 h-4" /> },
            { id: 'enquiries', label: 'Enquiry', icon: <MessageSquareText className="w-4 h-4" /> },
            { id: 'custom', label: 'Custom', icon: <Palette className="w-4 h-4" /> },
            { id: 'orders', label: 'Orders', icon: <PackageCheck className="w-4 h-4" /> },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as DistTab)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                  active ? 'text-theme-primary' : 'text-stone-500'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
};
