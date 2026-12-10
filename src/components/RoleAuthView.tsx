import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Factory,
  FileCheck2,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Upload,
  UserPlus,
} from 'lucide-react';
import { HERO_SHOWROOM_IMAGE } from '../data/seedData';
import { useDemoStore } from '../store/DemoStoreContext';
import { DemoRole } from '../types';

interface RoleAuthViewProps {
  role: DemoRole;
  surface: 'mobile' | 'desktop';
}

export const RoleAuthView: React.FC<RoleAuthViewProps> = ({ role, surface }) => {
  const {
    customers,
    distributors,
    manufacturerProfile,
    signInCustomer,
    signUpCustomer,
    setActiveCustomerId,
    signInDistributor,
    signUpDistributor,
    setActiveDistributorId,
    signInManufacturer,
    signUpManufacturer,
    showToast,
  } = useDemoStore();

  const [mode, setMode] = useState<'signin' | 'signup'>(
    role === 'distributor' ? 'signup' : 'signin'
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sign In form
  const [identifier, setIdentifier] = useState(
    role === 'customer'
      ? customers[0]?.email ?? ''
      : role === 'distributor'
      ? distributors[0]?.email ?? ''
      : manufacturerProfile.email
  );
  const [password, setPassword] = useState('demo');

  // Customer Sign Up
  const [custSignUp, setCustSignUp] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    city: 'Chennai',
    address: '',
  });

  // Distributor Sign Up
  const [distSignUp, setDistSignUp] = useState({
    companyName: '',
    ownerName: '',
    email: '',
    phone: '',
    password: '',
    gstNumber: '',
    businessType: 'Multi-Brand Furniture Showroom',
    address: '',
    documentName: 'GST_Certificate_2026.pdf',
  });

  // Manufacturer Sign Up
  const [mfgSignUp, setMfgSignUp] = useState({
    companyName: manufacturerProfile.companyName,
    adminName: '',
    email: '',
    password: '',
    phone: '',
    gstNumber: manufacturerProfile.gstNumber,
    factoryAddress: manufacturerProfile.factoryAddress,
  });

  const isMobile = surface === 'mobile';

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    let ok = false;
    if (role === 'customer') ok = signInCustomer(identifier, password);
    if (role === 'distributor') ok = signInDistributor(identifier, password);
    if (role === 'manufacturer') ok = signInManufacturer(identifier, password);

    if (!ok) {
      setErrorMsg('Invalid email/phone or password. You can also use Quick Demo Sign-In below.');
    }
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (role === 'customer') {
      if (!custSignUp.name.trim() || !custSignUp.email.trim()) {
        setErrorMsg('Please enter your name and email address.');
        return;
      }
      signUpCustomer({
        ...custSignUp,
        password: custSignUp.password || 'demo',
      });
    } else if (role === 'distributor') {
      if (!distSignUp.companyName.trim() || !distSignUp.gstNumber.trim() || !distSignUp.email.trim()) {
        setErrorMsg('Company name, email, and GST number are required.');
        return;
      }
      signUpDistributor({
        ...distSignUp,
        password: distSignUp.password || 'demo',
      });
    } else {
      if (!mfgSignUp.adminName.trim() || !mfgSignUp.email.trim()) {
        setErrorMsg('Admin name and email are required.');
        return;
      }
      signUpManufacturer({
        ...mfgSignUp,
        password: mfgSignUp.password || 'demo',
      });
    }
  };

  const roleMeta = {
    customer: {
      badge: 'Retail Storefront Account',
      title: 'Customer Sign In & Registration',
      subtitle: 'Shop factory-direct solid wood furniture, request custom builds, and track white-glove delivery.',
      icon: <ShoppingBag className="w-5 h-5" />,
    },
    distributor: {
      badge: 'B2B Wholesale Partner Portal',
      title: 'Distributor Onboarding & Login',
      subtitle:
        'Register with full GST & showroom details. Once approved by Manufacturer Admin, unlock wholesale pricing & direct business enquiries.',
      icon: <Building2 className="w-5 h-5" />,
    },
    manufacturer: {
      badge: 'Factory Super Admin',
      title: 'Manufacturer Console Access',
      subtitle:
        'Approve distributors, manage products & multi-image catalogs, control inventory, and respond to B2B enquiries.',
      icon: <Factory className="w-5 h-5" />,
    },
  }[role];

  return (
    <div
      className={`h-full w-full overflow-y-auto device-scroll bg-stone-50 ${
        isMobile ? 'p-4' : 'p-6 lg:p-10 flex items-center justify-center'
      }`}
    >
      <div
        className={`w-full ${
          isMobile
            ? 'space-y-4'
            : 'max-w-4xl bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-5'
        }`}
      >
        {/* Left Visual Showcase Column (Desktop) / Compact Header (Mobile) */}
        {isMobile ? (
          <div className="rounded-2xl overflow-hidden bg-stone-900 text-white relative h-32">
            <img
              src={HERO_SHOWROOM_IMAGE}
              alt="TimberCraft Showroom"
              className="w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3.5 flex flex-col justify-end">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-300">
                {roleMeta.badge}
              </div>
              <div className="text-sm font-bold leading-snug">{roleMeta.title}</div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 bg-stone-900 text-white relative flex flex-col justify-between p-7 min-h-[540px]">
            <img
              src={HERO_SHOWROOM_IMAGE}
              alt="TimberCraft Showroom"
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-stone-950/75 via-stone-950/60 to-stone-950/90" />

            <div className="relative z-10 space-y-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md"
                style={{ backgroundColor: 'var(--app-primary)' }}
              >
                {roleMeta.icon}
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-stone-300">
                {roleMeta.badge}
              </div>
              <h2 className="text-2xl font-bold leading-tight">{roleMeta.title}</h2>
              <p className="text-xs text-stone-300 leading-relaxed">{roleMeta.subtitle}</p>
            </div>

            <div className="relative z-10 space-y-2.5 pt-6 border-t border-white/15 text-xs">
              {role === 'distributor' ? (
                <>
                  <div className="flex items-center gap-2 text-stone-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Step 1: Register GST & Business Profile</span>
                  </div>
                  <div className="flex items-center gap-2 text-stone-200">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Step 2: Manufacturer Admin Verification</span>
                  </div>
                  <div className="flex items-center gap-2 text-stone-200">
                    <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Step 3: Unlock Wholesale & Enquiries</span>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2 text-stone-300">
                  <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Always-ready demo · Instant profile switching enabled</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Right Form Panel */}
        <div
          className={`${
            isMobile
              ? 'bg-white rounded-2xl border border-stone-200 p-4 space-y-4'
              : 'lg:col-span-3 p-7 space-y-5 bg-white max-h-[600px] overflow-y-auto device-scroll'
          }`}
        >
          {/* Mode Switch Tabs */}
          <div className="grid grid-cols-2 p-1 bg-stone-100 rounded-xl border border-stone-200">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mode === 'signin'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                mode === 'signup'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              {role === 'distributor' ? 'Register Partner' : 'Sign Up'}
            </button>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              {errorMsg}
            </div>
          )}

          {mode === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  {role === 'distributor'
                    ? 'Business Email / Mobile / GSTIN'
                    : 'Email Address or Mobile'}
                </label>
                <input
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    role === 'customer'
                      ? 'ananya.k@gmail.com'
                      : role === 'distributor'
                      ? 'procurement@srilakshmfurnish.in'
                      : 'admin@timbercraft.in'
                  }
                  className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl focus:outline-none focus:border-stone-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password (demo)"
                  className="w-full px-3.5 py-2.5 border border-stone-300 rounded-xl focus:outline-none focus:border-stone-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-theme-primary bg-theme-primary-hover text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Sign In to {role === 'manufacturer' ? 'Admin Console' : 'Portal'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* 1-Click Demo Login Shortcuts */}
              <div className="pt-3 border-t border-stone-100 space-y-2">
                <div className="text-[11px] font-semibold text-stone-500">
                  Quick Demo Sign-In (1-Click):
                </div>
                {role === 'customer' && (
                  <div className="flex flex-wrap gap-1.5">
                    {customers.slice(0, 3).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setActiveCustomerId(c.id);
                          showToast(`Signed in as ${c.name}`);
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-[11px] font-medium text-stone-800 cursor-pointer"
                      >
                        {c.name} ({c.city})
                      </button>
                    ))}
                  </div>
                )}
                {role === 'distributor' && (
                  <div className="flex flex-wrap gap-1.5">
                    {distributors.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setActiveDistributorId(d.id);
                          showToast(`Signed in as ${d.companyName} (${d.status})`);
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-[11px] font-medium text-stone-800 cursor-pointer"
                      >
                        {d.companyName.split(' ').slice(0, 2).join(' ')} ·{' '}
                        <span
                          className={
                            d.status === 'Approved'
                              ? 'text-emerald-700 font-semibold'
                              : 'text-amber-700 font-semibold'
                          }
                        >
                          {d.status}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                {role === 'manufacturer' && (
                  <button
                    type="button"
                    onClick={() =>
                      signInManufacturer(manufacturerProfile.email, manufacturerProfile.password)
                    }
                    className="px-3 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-[11px] font-semibold text-stone-800 cursor-pointer"
                  >
                    Sign In as {manufacturerProfile.adminName} ({manufacturerProfile.email})
                  </button>
                )}
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-3 text-xs">
              {role === 'customer' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">Full Name</label>
                      <input
                        required
                        value={custSignUp.name}
                        onChange={(e) => setCustSignUp({ ...custSignUp, name: e.target.value })}
                        placeholder="e.g. Priya Sundaram"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">Mobile Number</label>
                      <input
                        required
                        value={custSignUp.phone}
                        onChange={(e) => setCustSignUp({ ...custSignUp, phone: e.target.value })}
                        placeholder="+91 98400 11223"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">Email</label>
                      <input
                        type="email"
                        required
                        value={custSignUp.email}
                        onChange={(e) => setCustSignUp({ ...custSignUp, email: e.target.value })}
                        placeholder="priya@example.com"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">Password</label>
                      <input
                        type="password"
                        required
                        value={custSignUp.password}
                        onChange={(e) => setCustSignUp({ ...custSignUp, password: e.target.value })}
                        placeholder="Create password"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">City</label>
                      <input
                        required
                        value={custSignUp.city}
                        onChange={(e) => setCustSignUp({ ...custSignUp, city: e.target.value })}
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-stone-700 mb-1">
                        Delivery Address
                      </label>
                      <input
                        required
                        value={custSignUp.address}
                        onChange={(e) => setCustSignUp({ ...custSignUp, address: e.target.value })}
                        placeholder="Door No, Street, Pincode"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-theme-primary bg-theme-primary-hover text-xs font-semibold cursor-pointer"
                  >
                    Create Customer Account & Enter Showroom
                  </button>
                </>
              )}

              {role === 'distributor' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        Company / Showroom Name
                      </label>
                      <input
                        required
                        value={distSignUp.companyName}
                        onChange={(e) =>
                          setDistSignUp({ ...distSignUp, companyName: e.target.value })
                        }
                        placeholder="e.g. Kaveri Home Decors"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        Owner / Director Name
                      </label>
                      <input
                        required
                        value={distSignUp.ownerName}
                        onChange={(e) =>
                          setDistSignUp({ ...distSignUp, ownerName: e.target.value })
                        }
                        placeholder="e.g. Senthil Kumar"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        Business Email
                      </label>
                      <input
                        type="email"
                        required
                        value={distSignUp.email}
                        onChange={(e) => setDistSignUp({ ...distSignUp, email: e.target.value })}
                        placeholder="orders@company.in"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">Mobile</label>
                      <input
                        required
                        value={distSignUp.phone}
                        onChange={(e) => setDistSignUp({ ...distSignUp, phone: e.target.value })}
                        placeholder="+91 98422 88110"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        GST Number (GSTIN)
                      </label>
                      <input
                        required
                        value={distSignUp.gstNumber}
                        onChange={(e) =>
                          setDistSignUp({ ...distSignUp, gstNumber: e.target.value.toUpperCase() })
                        }
                        placeholder="33AABCK1234F1Z5"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">Password</label>
                      <input
                        type="password"
                        required
                        value={distSignUp.password}
                        onChange={(e) => setDistSignUp({ ...distSignUp, password: e.target.value })}
                        placeholder="Create login password"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">Business Type</label>
                    <select
                      value={distSignUp.businessType}
                      onChange={(e) =>
                        setDistSignUp({ ...distSignUp, businessType: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
                    >
                      <option>Multi-Brand Furniture Showroom</option>
                      <option>Regional Wholesale Distributor</option>
                      <option>Commercial & Hospitality Interiors</option>
                      <option>Architect / Turnkey Contractor</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Registered Showroom / Warehouse Address
                    </label>
                    <input
                      required
                      value={distSignUp.address}
                      onChange={(e) => setDistSignUp({ ...distSignUp, address: e.target.value })}
                      placeholder="Full address with City & Pincode"
                      className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      GST Certificate / Trade License
                    </label>
                    <label className="flex items-center justify-between gap-2 px-3 py-2 border border-dashed border-stone-300 rounded-xl bg-stone-50 hover:bg-stone-100 cursor-pointer">
                      <span className="inline-flex items-center gap-2 text-stone-700 truncate">
                        <FileCheck2 className="w-4 h-4 text-theme-primary shrink-0" />
                        <span className="font-mono text-[11px] truncate">
                          {distSignUp.documentName}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-stone-200 text-[11px] font-semibold shrink-0">
                        <Upload className="w-3 h-3" />
                        Upload
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setDistSignUp({ ...distSignUp, documentName: file.name });
                          }
                        }}
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-theme-primary bg-theme-primary-hover text-xs font-semibold cursor-pointer"
                  >
                    Submit Full Distributor Details for Approval
                  </button>
                </>
              )}

              {role === 'manufacturer' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        Factory / Brand Name
                      </label>
                      <input
                        required
                        value={mfgSignUp.companyName}
                        onChange={(e) =>
                          setMfgSignUp({ ...mfgSignUp, companyName: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">
                        Super Admin Name
                      </label>
                      <input
                        required
                        value={mfgSignUp.adminName}
                        onChange={(e) => setMfgSignUp({ ...mfgSignUp, adminName: e.target.value })}
                        placeholder="e.g. Karthikeyan M"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">Admin Email</label>
                      <input
                        type="email"
                        required
                        value={mfgSignUp.email}
                        onChange={(e) => setMfgSignUp({ ...mfgSignUp, email: e.target.value })}
                        placeholder="director@factory.in"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">Password</label>
                      <input
                        type="password"
                        required
                        value={mfgSignUp.password}
                        onChange={(e) => setMfgSignUp({ ...mfgSignUp, password: e.target.value })}
                        placeholder="Create Admin password"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">GSTIN</label>
                      <input
                        required
                        value={mfgSignUp.gstNumber}
                        onChange={(e) => setMfgSignUp({ ...mfgSignUp, gstNumber: e.target.value })}
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-stone-700 mb-1">Phone</label>
                      <input
                        required
                        value={mfgSignUp.phone}
                        onChange={(e) => setMfgSignUp({ ...mfgSignUp, phone: e.target.value })}
                        placeholder="+91 98422 10044"
                        className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Manufacturing Unit Address
                    </label>
                    <input
                      required
                      value={mfgSignUp.factoryAddress}
                      onChange={(e) =>
                        setMfgSignUp({ ...mfgSignUp, factoryAddress: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-theme-primary bg-theme-primary-hover text-xs font-semibold cursor-pointer"
                  >
                    Register Manufacturer Super Admin
                  </button>
                </>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
