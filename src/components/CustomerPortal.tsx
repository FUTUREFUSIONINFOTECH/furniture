import React, { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  Heart,
  Home,
  LayoutGrid,
  LogOut,
  MapPin,
  Minus,
  Package,
  Palette,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { ASSET_IMAGES, getProductImageList } from '../data/assetImages';
import { HERO_SHOWROOM_IMAGE } from '../data/seedData';
import { ORDER_STAGES, useDemoStore } from '../store/DemoStoreContext';
import { Order, PaymentMethod, Product } from '../types';
import { InvoiceModal } from './InvoiceModal';
import { ProductVisual } from './ProductVisual';
import { RoleAuthView } from './RoleAuthView';

type CustomerTab = 'home' | 'catalog' | 'custom' | 'orders' | 'cart';

interface CustomerPortalProps {
  surface: 'mobile' | 'desktop';
}

export const CustomerPortal: React.FC<CustomerPortalProps> = ({ surface }) => {
  const {
    products,
    customers,
    activeCustomerId,
    setActiveCustomerId,
    customerSignedIn,
    signOutCustomer,
    customerWishlist,
    customerCart,
    orders,
    customRequests,
    codEnabled,
    toggleWishlist,
    addToCustomerCart,
    updateCustomerCartQty,
    removeFromCustomerCart,
    placeCustomerOrder,
    submitCustomDesign,
    approveCustomQuotation,
    requestCustomRevision,
  } = useDemoStore();

  const [tab, setTab] = useState<CustomerTab>('home');
  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedFinish, setSelectedFinish] = useState('');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  // Checkout state
  const customer = customers.find((c) => c.id === activeCustomerId) ?? customers[0];
  const [selectedAddress, setSelectedAddress] = useState(customer.addresses[0] ?? '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Online (UPI / Card)');

  // Custom furniture form state
  const [customForm, setCustomForm] = useState({
    furnitureType: 'Custom Solid Teak Bookshelf',
    dimensions: '180 × 38 × 210 cm',
    material: 'Solid Hardwood & Brass',
    woodType: 'Seasoned Burma Teak',
    color: 'Honey Teak',
    finish: 'Matte Oil',
    quantity: 1,
    budgetPreference: 38000,
    instructions: 'Include integrated LED warm channel under top cornice.',
    referenceLabel: 'living_wall_reference.jpg',
  });
  const [revisionText, setRevisionText] = useState<Record<string, string>>({});

  if (!customerSignedIn) {
    return <RoleAuthView role="customer" surface={surface} />;
  }

  const activeProducts = products.filter((p) => p.active);
  const categories = ['All', ...Array.from(new Set(activeProducts.map((p) => p.category)))];

  const filteredProducts = activeProducts.filter((p) => {
    const matchesCat = category === 'All' || p.category === category;
    const matchesQuery =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.woodType.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const cartItemsDetailed = customerCart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      if (!product) return null;
      return { ...entry, product };
    })
    .filter(Boolean) as {
    productId: string;
    quantity: number;
    color: string;
    finish: string;
    product: Product;
  }[];

  const cartCount = cartItemsDetailed.reduce((s, i) => s + i.quantity, 0);
  const cartSubtotal = cartItemsDetailed.reduce(
    (s, i) => s + i.product.customerPrice * i.quantity,
    0
  );
  const memberDiscount = Math.round((cartSubtotal * customer.discountPercent) / 100);
  const taxable = cartSubtotal - memberDiscount;
  const gst = Math.round(taxable * 0.18);
  const deliveryFee = taxable === 0 || taxable >= 25000 ? 0 : 750;
  const grandTotal = taxable + gst + deliveryFee;

  const customerOrders = orders.filter(
    (o) => o.orderType === 'customer' && o.accountId === customer.id
  );
  const customerCustomRequests = customRequests.filter(
    (r) => r.requesterType === 'customer' && r.requesterId === customer.id
  );

  const openProductDetail = (p: Product) => {
    setSelectedProduct(p);
    setActivePhotoIndex(0);
    setSelectedColor(p.colors[0] ?? 'Natural');
    setSelectedFinish(p.finishes[0] ?? 'Matte Oil');
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveMethod =
      !codEnabled && paymentMethod === 'Cash on Delivery (COD)'
        ? 'Online (UPI / Card)'
        : paymentMethod;
    const placed = placeCustomerOrder(
      selectedAddress || customer.addresses[0] || `${customer.city}, India`,
      effectiveMethod
    );
    if (placed) {
      setTab('orders');
    }
  };

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    submitCustomDesign({
      requesterType: 'customer',
      requesterId: customer.id,
      requesterName: customer.name,
      furnitureType: customForm.furnitureType,
      dimensions: customForm.dimensions,
      material: customForm.material,
      woodType: customForm.woodType,
      color: customForm.color,
      finish: customForm.finish,
      quantity: Math.max(1, Number(customForm.quantity) || 1),
      budgetPreference: Number(customForm.budgetPreference) || 25000,
      instructions: customForm.instructions,
      referenceLabel: customForm.referenceLabel,
      referenceImageUrl: ASSET_IMAGES.woodenBed,
    });
  };

  const isMobile = surface === 'mobile';

  const renderProductCard = (p: Product) => {
    const wishlisted = customerWishlist.includes(p.id);
    return (
      <div
        key={p.id}
        className="bg-white border border-stone-200/90 rounded-2xl overflow-hidden flex flex-col hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
      >
        <div
          onClick={() => openProductDetail(p)}
          className="relative aspect-4/3 bg-stone-100 overflow-hidden cursor-pointer group"
        >
          <ProductVisual
            product={p}
            showCountBadge
            className="group-hover:scale-[1.04] transition-transform duration-300"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(p.id);
            }}
            aria-label="Toggle wishlist"
            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 backdrop-blur-xs flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 transition-transform"
          >
            <Heart
              className={`w-4 h-4 ${
                wishlisted ? 'fill-rose-500 text-rose-500' : 'text-stone-600'
              }`}
            />
          </button>
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="text-[11px] font-medium text-stone-500 truncate">
              {p.category} · {p.woodType}
            </div>
            <h4
              onClick={() => openProductDetail(p)}
              className="text-sm font-bold text-stone-900 mt-0.5 line-clamp-1 cursor-pointer hover:text-theme-primary transition-colors"
            >
              {p.name}
            </h4>
            <div className="text-[11px] text-stone-500 mt-0.5">{p.dimensions}</div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-stone-100">
            <div>
              <div className="text-base font-bold font-mono tabular-nums text-stone-900">
                ₹{p.customerPrice.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] font-medium text-emerald-700">
                {p.stockAvailable > 0 ? `${p.stockAvailable} ready in stock` : 'Made to order'}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                addToCustomerCart({
                  productId: p.id,
                  quantity: 1,
                  color: p.colors[0] ?? 'Natural',
                  finish: p.finishes[0] ?? 'Matte Oil',
                })
              }
              className="px-3.5 py-2 rounded-xl bg-theme-primary bg-theme-primary-hover text-xs font-semibold cursor-pointer whitespace-nowrap shadow-xs"
            >
              + Add
            </button>
          </div>
        </div>
      </div>
    );
  };

  const selectedModalPhotos = selectedProduct ? getProductImageList(selectedProduct) : [];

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
              className="w-7 h-7 rounded-xl flex items-center justify-center text-white text-[11px] font-bold shrink-0 shadow-xs"
              style={{ backgroundColor: 'var(--app-primary)' }}
            >
              TC
            </span>
            <div className="min-w-0">
              <div className="font-bold text-xs text-stone-900 truncate leading-tight">
                TimberCraft
              </div>
              <div className="text-[10px] text-stone-500 truncate">
                Hi, {customer.name.split(' ')[0]}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <select
              value={customer.id}
              onChange={(e) => setActiveCustomerId(e.target.value)}
              className="text-[10px] bg-stone-100 border border-stone-200 rounded-lg px-1.5 py-1 max-w-[92px] truncate"
              aria-label="Switch demo customer"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name.split(' ')[0]}
                </option>
              ))}
            </select>
            <button
              onClick={signOutCustomer}
              title="Sign In / Sign Up"
              className="p-1.5 rounded-lg bg-stone-100 text-stone-700 hover:bg-stone-200 cursor-pointer"
              aria-label="Customer Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setTab('cart')}
              className="relative p-1.5 rounded-lg bg-theme-soft text-theme-dark cursor-pointer"
              aria-label="Open cart"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-theme-primary text-[9px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </header>
      ) : (
        <header className="min-h-14 px-4 lg:px-6 py-2 bg-white border-b border-stone-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <button
            onClick={() => setTab('home')}
            className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold shadow-xs"
              style={{ backgroundColor: 'var(--app-primary)' }}
            >
              TC
            </span>
            <span className="text-sm lg:text-base font-bold tracking-tight text-stone-900">
              TimberCraft Studio
            </span>
          </button>

          <nav className="flex flex-wrap items-center gap-4 text-xs lg:text-sm font-medium text-stone-600">
            {[
              { id: 'home', label: 'Showroom' },
              { id: 'catalog', label: 'Collection' },
              { id: 'custom', label: 'Custom Design' },
              { id: 'orders', label: `My Orders (${customerOrders.length})` },
            ].map((n) => (
              <button
                key={n.id}
                onClick={() => setTab(n.id as CustomerTab)}
                className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors pb-1 ${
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
              value={customer.id}
              onChange={(e) => setActiveCustomerId(e.target.value)}
              className="text-xs bg-stone-50 border border-stone-200 rounded-xl px-2 py-1.5 text-stone-700 max-w-[155px]"
              aria-label="Active demo customer"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
            <button
              onClick={signOutCustomer}
              title="Open Sign In / Sign Up screen"
              className="px-2.5 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-xs font-medium text-stone-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Account</span>
            </button>
            <button
              onClick={() => setTab('cart')}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-theme-primary bg-theme-primary-hover inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Bag ({cartCount})</span>
            </button>
          </div>
        </header>
      )}

      {/* Scrollable Body */}
      <div
        className={`flex-1 overflow-y-auto device-scroll ${
          isMobile ? 'p-3.5 space-y-4' : 'p-8 space-y-8'
        }`}
      >
        {/* HOME / SHOWROOM */}
        {tab === 'home' && (
          <>
            {/* Modern Hero Showroom Card */}
            <div
              className={`relative rounded-2xl overflow-hidden bg-stone-900 text-white shadow-md ${
                isMobile ? 'h-48' : 'h-72 grid grid-cols-1 md:grid-cols-2'
              }`}
            >
              {isMobile ? (
                <>
                  <img
                    src={HERO_SHOWROOM_IMAGE}
                    alt="Handcrafted Solid Timber Showroom"
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-4 flex flex-col justify-end">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-300">
                      Factory-Direct Showroom
                    </div>
                    <h2 className="text-lg font-bold leading-snug text-balance">
                      Architectural Solid Wood Furniture
                    </h2>
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => setTab('catalog')}
                        className="px-3.5 py-1.5 rounded-xl bg-theme-primary text-xs font-semibold cursor-pointer"
                      >
                        Explore Catalog
                      </button>
                      <button
                        onClick={() => setTab('custom')}
                        className="px-3.5 py-1.5 rounded-xl bg-white/15 backdrop-blur-xs text-white text-xs font-semibold cursor-pointer"
                      >
                        Custom Build
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-8 flex flex-col justify-center space-y-3.5 bg-stone-900">
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-300">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Factory-Direct Retail · Kiln-Dried Teak & Walnut</span>
                    </div>
                    <h1 className="text-2xl lg:text-3xl font-bold leading-tight text-balance">
                      Heirloom Furniture Crafted Directly for Your Home
                    </h1>
                    <p className="text-xs text-stone-300 max-w-md leading-relaxed">
                      Browse curated showroom photography, customize exact room dimensions, and
                      track workshop manufacturing to white-glove installation.
                    </p>
                    <div className="flex items-center gap-3 pt-1">
                      <button
                        onClick={() => setTab('catalog')}
                        className="px-4 py-2.5 rounded-xl bg-theme-primary bg-theme-primary-hover text-xs font-semibold cursor-pointer"
                      >
                        Explore All {activeProducts.length} Pieces
                      </button>
                      <button
                        onClick={() => setTab('custom')}
                        className="px-4 py-2.5 rounded-xl border border-stone-600 text-stone-200 hover:bg-stone-800 text-xs font-semibold cursor-pointer"
                      >
                        Request Custom Design
                      </button>
                    </div>
                  </div>
                  <div className="h-full overflow-hidden">
                    <img
                      src={HERO_SHOWROOM_IMAGE}
                      alt="TimberCraft Showroom"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Quick Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setCategory(cat);
                    setTab('catalog');
                  }}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-white border border-stone-200 text-stone-700 hover:border-stone-400 whitespace-nowrap cursor-pointer shadow-2xs"
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Featured Grid */}
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <div>
                  <h3 className="text-base font-bold text-stone-900">Featured Collection</h3>
                  <p className="text-[11px] text-stone-500">
                    Handcrafted hardwood & curated partner pieces with live warehouse stock
                  </p>
                </div>
                <button
                  onClick={() => setTab('catalog')}
                  className="text-xs font-semibold text-theme-primary hover:underline cursor-pointer shrink-0"
                >
                  View all {activeProducts.length} →
                </button>
              </div>
              <div
                className={`grid gap-4 ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {activeProducts.slice(0, isMobile ? 4 : 6).map(renderProductCard)}
              </div>
            </div>
          </>
        )}

        {/* FULL CATALOG */}
        {tab === 'catalog' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search beds, sofas, teak, walnut, travertine..."
                  className="w-full pl-10 pr-3 py-2.5 bg-white border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-stone-400 shadow-2xs"
                />
              </div>
              <div className="text-xs text-stone-500 font-medium">
                Showing {filteredProducts.length} products
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    category === cat
                      ? 'bg-theme-primary shadow-xs'
                      : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center text-xs text-stone-500">
                No matching furniture found. Try clearing your search filter.
              </div>
            ) : (
              <div
                className={`grid gap-4 ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {filteredProducts.map(renderProductCard)}
              </div>
            )}
          </div>
        )}

        {/* CUSTOM FURNITURE DESIGN */}
        {tab === 'custom' && (
          <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
            <form
              onSubmit={handleSubmitCustom}
              className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3.5"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-theme-primary" />
                <h3 className="text-sm font-bold text-stone-900">
                  Request Custom Furniture Design
                </h3>
              </div>
              <p className="text-xs text-stone-500">
                Need exact room dimensions or custom wood finishes? Submit your specs and receive
                a direct factory quotation.
              </p>

              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Furniture Type / Concept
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
                      Dimensions (L×W×H)
                    </label>
                    <input
                      required
                      value={customForm.dimensions}
                      onChange={(e) =>
                        setCustomForm({ ...customForm, dimensions: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">Wood Type</label>
                    <select
                      value={customForm.woodType}
                      onChange={(e) =>
                        setCustomForm({ ...customForm, woodType: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
                    >
                      <option>Seasoned Burma Teak</option>
                      <option>American Black Walnut</option>
                      <option>Indian Rosewood (Sheesham)</option>
                      <option>Kiln-Dried White Oak</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Colour & Finish
                    </label>
                    <input
                      value={customForm.color}
                      onChange={(e) => setCustomForm({ ...customForm, color: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Target Budget (₹)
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
                    Reference Drawing / Image Attachment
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
                    Special Instructions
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
                Submit Custom Request to Manufacturer
              </button>
            </form>

            {/* Existing Custom Requests & Quotations */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-stone-900">
                Your Custom Requests & Quotations ({customerCustomRequests.length})
              </h3>
              {customerCustomRequests.length === 0 ? (
                <div className="bg-white border border-stone-200 rounded-2xl p-6 text-xs text-stone-500">
                  No custom design requests submitted yet.
                </div>
              ) : (
                customerCustomRequests.map((req) => (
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
                    <div className="font-semibold text-stone-900 text-sm">{req.furnitureType}</div>
                    <div className="text-stone-600">
                      {req.dimensions} · {req.woodType} · {req.color}
                    </div>

                    {req.quotation && (
                      <div className="bg-theme-soft border border-theme-soft rounded-xl p-3 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-semibold text-theme-dark">
                            Manufacturer Quotation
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
                                approveCustomQuotation(req.id, 'Online (UPI / Card)')
                              }
                              className="w-full py-2 rounded-xl bg-theme-primary text-xs font-semibold cursor-pointer"
                            >
                              Approve Quote & Start Manufacturing
                            </button>
                            <div className="flex gap-1.5">
                              <input
                                value={revisionText[req.id] ?? ''}
                                onChange={(e) =>
                                  setRevisionText({ ...revisionText, [req.id]: e.target.value })
                                }
                                placeholder="Request change or price revision..."
                                className="flex-1 px-2.5 py-1.5 bg-white border border-stone-300 rounded-xl text-[11px]"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  requestCustomRevision(
                                    req.id,
                                    revisionText[req.id] || 'Please review wood finish pricing'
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
                ))
              )}
            </div>
          </div>
        )}

        {/* CART & CHECKOUT */}
        {tab === 'cart' && (
          <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'}`}>
            <div className={isMobile ? 'space-y-3' : 'lg:col-span-2 space-y-3'}>
              <h3 className="text-sm font-bold text-stone-900">
                Shopping Bag ({cartCount} items)
              </h3>
              {cartItemsDetailed.length === 0 ? (
                <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center space-y-3">
                  <p className="text-xs text-stone-500">Your retail shopping bag is empty.</p>
                  <button
                    onClick={() => setTab('catalog')}
                    className="px-4 py-2 rounded-xl bg-theme-primary text-xs font-semibold cursor-pointer"
                  >
                    Browse Furniture Catalog
                  </button>
                </div>
              ) : (
                cartItemsDetailed.map(({ product, quantity, color, finish }) => (
                  <div
                    key={product.id}
                    className="bg-white border border-stone-200 rounded-2xl p-3.5 flex gap-3.5 items-center"
                  >
                    <div className="w-20 h-16 rounded-xl overflow-hidden border border-stone-200 shrink-0">
                      <ProductVisual product={product} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-stone-900 truncate">
                        {product.name}
                      </div>
                      <div className="text-[11px] text-stone-500">
                        {color} · {finish}
                      </div>
                      <div className="text-xs font-bold font-mono text-stone-900 mt-1">
                        ₹{(product.customerPrice * quantity).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateCustomerCartQty(product.id, quantity - 1)}
                        className="w-7 h-7 rounded-lg border border-stone-200 flex items-center justify-center hover:bg-stone-100 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center font-mono text-xs font-semibold">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateCustomerCartQty(product.id, quantity + 1)}
                        className="w-7 h-7 rounded-lg border border-stone-200 flex items-center justify-center hover:bg-stone-100 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => removeFromCustomerCart(product.id)}
                        className="p-1.5 text-stone-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cartItemsDetailed.length > 0 && (
              <form
                onSubmit={handleCheckout}
                className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 h-fit"
              >
                <h3 className="text-sm font-bold text-stone-900">Checkout Summary</h3>

                <div className="space-y-2 text-xs">
                  <label className="block font-semibold text-stone-700">
                    Delivery Address
                  </label>
                  <select
                    value={selectedAddress}
                    onChange={(e) => setSelectedAddress(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white text-xs"
                  >
                    {customer.addresses.map((addr) => (
                      <option key={addr} value={addr}>
                        {addr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 text-xs">
                  <label className="block font-semibold text-stone-700">Payment Method</label>
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-2 p-2.5 rounded-xl border border-stone-200 cursor-pointer">
                      <input
                        type="radio"
                        name="custPay"
                        checked={paymentMethod === 'Online (UPI / Card)'}
                        onChange={() => setPaymentMethod('Online (UPI / Card)')}
                      />
                      <span>Online Payment (UPI / Card / NetBanking)</span>
                    </label>
                    <label
                      className={`flex items-center gap-2 p-2.5 rounded-xl border border-stone-200 ${
                        codEnabled ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <input
                        type="radio"
                        name="custPay"
                        disabled={!codEnabled}
                        checked={paymentMethod === 'Cash on Delivery (COD)'}
                        onChange={() => setPaymentMethod('Cash on Delivery (COD)')}
                      />
                      <span>
                        Cash on Delivery (COD){!codEnabled && ' — Disabled by Admin'}
                      </span>
                    </label>
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-200 space-y-1.5 text-xs">
                  <div className="flex justify-between text-stone-600">
                    <span>Subtotal</span>
                    <span className="font-mono">₹{cartSubtotal.toLocaleString('en-IN')}</span>
                  </div>
                  {memberDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Member Discount ({customer.discountPercent}%)</span>
                      <span className="font-mono">-₹{memberDiscount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-stone-600">
                    <span>GST (18%)</span>
                    <span className="font-mono">₹{gst.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>White-Glove Delivery</span>
                    <span className="font-mono">
                      {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-stone-900 pt-2 border-t border-stone-200">
                    <span>Payable Total</span>
                    <span className="font-mono">₹{grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-theme-primary bg-theme-primary-hover text-xs font-semibold cursor-pointer"
                >
                  Place Retail Order
                </button>
              </form>
            )}
          </div>
        )}

        {/* ORDERS & LIVE TRACKING */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-stone-900">
              My Orders & Workshop Tracking ({customerOrders.length})
            </h3>
            {customerOrders.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center text-xs text-stone-500">
                No orders yet. Add furniture to your bag to test live tracking!
              </div>
            ) : (
              customerOrders.map((order) => {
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
                          Placed {order.createdAt}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-stone-900">
                          ₹{order.totalAmount.toLocaleString('en-IN')}
                        </span>
                        <button
                          onClick={() => setInvoiceOrder(order)}
                          className="px-2.5 py-1 rounded-lg border border-stone-200 text-xs font-medium hover:bg-stone-100 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <FileText className="w-3 h-3" />
                          Invoice
                        </button>
                      </div>
                    </div>

                    <div className="text-xs text-stone-700 space-y-0.5">
                      {order.items.map((item, i) => (
                        <div key={i}>
                          {item.quantity}× <strong>{item.productName}</strong> ({item.color})
                        </div>
                      ))}
                    </div>

                    <div className="bg-stone-50 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-theme-primary inline-flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5" />
                          {order.stage}
                        </span>
                        <span className="text-[11px] text-stone-500">
                          Est. {order.estimatedDelivery}
                        </span>
                      </div>
                      <div className="grid grid-cols-9 gap-1">
                        {ORDER_STAGES.map((st, i) => (
                          <div
                            key={st}
                            title={st}
                            className={`h-1.5 rounded-full ${
                              i <= idx ? 'bg-theme-primary' : 'bg-stone-200'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="flex justify-between text-[10px] text-stone-500">
                        <span>Placed</span>
                        <span>Manufacturing</span>
                        <span>QC</span>
                        <span>Delivered</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {order.deliveryAddress}
                      </span>
                      <span>
                        {order.paymentMethod} · {order.paymentStatus}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Mobile Bottom Thumb Tab Bar */}
      {isMobile && (
        <nav className="h-14 bg-white border-t border-stone-200 grid grid-cols-4 shrink-0">
          {[
            { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
            { id: 'catalog', label: 'Catalog', icon: <LayoutGrid className="w-4 h-4" /> },
            { id: 'custom', label: 'Custom', icon: <Palette className="w-4 h-4" /> },
            { id: 'orders', label: 'Orders', icon: <Package className="w-4 h-4" /> },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as CustomerTab)}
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

      {/* Product Detail Modal with Multi-Image Gallery */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-stone-200">
            <div className="relative aspect-16/10 bg-stone-100">
              <ProductVisual product={selectedProduct} imageIndex={activePhotoIndex} />
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 flex items-center justify-center text-stone-700 shadow-sm cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedModalPhotos.length > 1 && (
              <div className="px-5 pt-3 flex items-center gap-2 overflow-x-auto">
                {selectedModalPhotos.map((imgSrc, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`w-16 h-12 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                      activePhotoIndex === idx ? 'border-theme-primary' : 'border-stone-200'
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={`${selectedProduct.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="p-5 space-y-4 text-xs">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-stone-500">
                    {selectedProduct.category} · {selectedProduct.woodType}
                  </div>
                  <h3 className="text-lg font-bold text-stone-900 mt-0.5">
                    {selectedProduct.name}
                  </h3>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-lg font-bold font-mono text-stone-900">
                    ₹{selectedProduct.customerPrice.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-emerald-700">Incl. free installation</div>
                </div>
              </div>

              <p className="text-stone-600 leading-relaxed">{selectedProduct.description}</p>

              <div className="grid grid-cols-2 gap-2.5 bg-stone-50 p-3 rounded-xl border border-stone-200">
                <div>
                  <span className="text-stone-500 block">Dimensions</span>
                  <span className="font-semibold text-stone-900">{selectedProduct.dimensions}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">Material & Weight</span>
                  <span className="font-semibold text-stone-900">
                    {selectedProduct.material} ({selectedProduct.weightKg} kg)
                  </span>
                </div>
                <div>
                  <span className="text-stone-500 block">Warranty</span>
                  <span className="font-semibold text-stone-900">{selectedProduct.warranty}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">Assembly</span>
                  <span className="font-semibold text-stone-900">
                    {selectedProduct.assemblyInfo}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Colour</label>
                  <select
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
                  >
                    {selectedProduct.colors.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Wood Finish</label>
                  <select
                    value={selectedFinish}
                    onChange={(e) => setSelectedFinish(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
                  >
                    {selectedProduct.finishes.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => {
                    addToCustomerCart({
                      productId: selectedProduct.id,
                      quantity: 1,
                      color: selectedColor,
                      finish: selectedFinish,
                    });
                    setSelectedProduct(null);
                    setTab('cart');
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-theme-primary bg-theme-primary-hover text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Add to Bag & Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
};
