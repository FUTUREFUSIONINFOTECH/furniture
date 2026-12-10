import React, { useState } from 'react';
import {
  Bell,
  Columns2,
  LogIn,
  LogOut,
  Monitor,
  Palette,
  RotateCcw,
  Shield,
  ShoppingBag,
  Smartphone,
  Truck,
  Check,
} from 'lucide-react';
import { useDemoStore } from '../store/DemoStoreContext';
import { APP_THEMES } from '../themes';
import { DemoRole, DeviceViewMode } from '../types';

export const DemoStudioHeader: React.FC = () => {
  const {
    activeRole,
    setActiveRole,
    deviceMode,
    setDeviceMode,
    themeId,
    customHex,
    setThemePreset,
    setCustomHex,
    notifications,
    markAllNotificationsRead,
    resetDemoData,
    customerSignedIn,
    distributorSignedIn,
    manufacturerSignedIn,
    signOutCustomer,
    signOutDistributor,
    signOutManufacturer,
    setActiveCustomerId,
    setActiveDistributorId,
    activeCustomerId,
    activeDistributorId,
    signInManufacturer,
    manufacturerProfile,
  } = useDemoStore();

  const [themeOpen, setThemeOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const activeTheme = APP_THEMES.find((t) => t.id === themeId);
  const roleNotifs = notifications.filter(
    (n) => n.targetRole === activeRole || n.targetRole === 'all'
  );
  const unreadCount = roleNotifs.filter((n) => !n.read).length;

  const isRoleSignedIn =
    activeRole === 'customer'
      ? customerSignedIn
      : activeRole === 'distributor'
      ? distributorSignedIn
      : manufacturerSignedIn;

  const handleToggleAuthScreen = () => {
    if (activeRole === 'customer') {
      if (customerSignedIn) signOutCustomer();
      else setActiveCustomerId(activeCustomerId);
    } else if (activeRole === 'distributor') {
      if (distributorSignedIn) signOutDistributor();
      else setActiveDistributorId(activeDistributorId);
    } else {
      if (manufacturerSignedIn) signOutManufacturer();
      else signInManufacturer(manufacturerProfile.email, manufacturerProfile.password);
    }
  };

  const roles: { id: DemoRole; label: string; icon: React.ReactNode }[] = [
    { id: 'customer', label: 'Customer', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
    { id: 'distributor', label: 'Distributor', icon: <Truck className="w-3.5 h-3.5" /> },
    { id: 'manufacturer', label: 'Manufacturer Admin', icon: <Shield className="w-3.5 h-3.5" /> },
  ];

  const devices: { id: DeviceViewMode; label: string; icon: React.ReactNode }[] = [
    { id: 'both', label: 'Mobile + Web', icon: <Columns2 className="w-3.5 h-3.5" /> },
    { id: 'android', label: 'Android Frame', icon: <Smartphone className="w-3.5 h-3.5" /> },
    { id: 'monitor', label: 'Monitor Frame', icon: <Monitor className="w-3.5 h-3.5" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 px-4 lg:px-6 py-2.5">
      <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-xs"
            style={{ backgroundColor: 'var(--app-primary)' }}
          >
            TC
          </div>
          <div>
            <div className="text-sm font-bold text-stone-900 leading-tight whitespace-nowrap">
              TimberCraft Live Demo
            </div>
            <div className="text-[11px] text-stone-500 whitespace-nowrap">
              Synced Retail · Wholesale · Factory Admin
            </div>
          </div>
        </div>

        {/* Center: Role & Frame Switchers */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Role Switcher */}
          <div className="flex items-center p-1 bg-stone-100 rounded-lg border border-stone-200">
            {roles.map((r) => {
              const active = activeRole === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setActiveRole(r.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-theme-primary shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {r.icon}
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>

          {/* Device Frame Switcher for Customer & Distributor */}
          {activeRole !== 'manufacturer' && (
            <div className="flex items-center p-1 bg-stone-100 rounded-lg border border-stone-200">
              {devices.map((d) => {
                const active = deviceMode === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => setDeviceMode(d.id)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-stone-900 shadow-xs border border-stone-200/80'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {d.icon}
                    <span className="hidden sm:inline">{d.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Common App Theme Picker + Notifications + Auth Switch + Reset */}
        <div className="flex items-center gap-2 shrink-0 relative">
          {/* Common App Theme Selector */}
          <div className="relative">
            <button
              onClick={() => {
                setThemeOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-800 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-2xs"
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: customHex }}
              />
              <Palette className="w-3.5 h-3.5 text-stone-500" />
              <span>App Theme: {activeTheme ? activeTheme.name : customHex}</span>
            </button>

            {themeOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-stone-200 p-4 z-50">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="text-xs font-bold text-stone-900">
                      Common App Theme Colors
                    </h4>
                    <p className="text-[11px] text-stone-500">
                      Instantly skins Mobile Apps, Websites & Admin
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  {APP_THEMES.map((preset) => {
                    const selected = themeId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => setThemePreset(preset.id)}
                        className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-stone-900 bg-stone-50'
                            : 'border-stone-200 hover:border-stone-300'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-md shrink-0 flex items-center justify-center text-white"
                          style={{ backgroundColor: preset.primary }}
                        >
                          {selected && <Check className="w-3 h-3" />}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-stone-900 truncate">
                            {preset.name}
                          </div>
                          <div className="text-[10px] text-stone-500">{preset.category}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-stone-200 flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-stone-700">
                    Custom Brand Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={customHex}
                      onChange={(e) => setCustomHex(e.target.value)}
                      className="w-7 h-7 rounded cursor-pointer border border-stone-300 p-0.5 bg-white"
                      aria-label="Pick custom app theme color"
                    />
                    <span className="text-xs font-mono text-stone-600">{customHex}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Auth Screen Toggle */}
          <button
            onClick={handleToggleAuthScreen}
            title={
              isRoleSignedIn
                ? 'Switch to Sign In / Register screen for this role'
                : 'Return to signed-in demo view'
            }
            className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {isRoleSignedIn ? (
              <>
                <LogOut className="w-3.5 h-3.5 text-stone-500" />
                <span className="hidden lg:inline">Sign In / Up</span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5 text-theme-primary" />
                <span className="hidden lg:inline">Quick Demo</span>
              </>
            )}
          </button>

          {/* Notifications Popover */}
          <div className="relative">
            <button
              onClick={() => {
                setNotifOpen((v) => !v);
                setThemeOpen(false);
                markAllNotificationsRead(activeRole);
              }}
              className="p-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 relative cursor-pointer"
              aria-label="Toggle role notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-stone-200 p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-100">
                  <span className="text-xs font-bold text-stone-900 capitalize">
                    {activeRole} Notifications
                  </span>
                  <button
                    onClick={() => setNotifOpen(false)}
                    className="text-[11px] text-stone-500 hover:text-stone-900 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {roleNotifs.length === 0 ? (
                    <p className="text-xs text-stone-500 py-4 text-center">
                      No recent alerts for this portal.
                    </p>
                  ) : (
                    roleNotifs.map((n) => (
                      <div
                        key={n.id}
                        className="p-2.5 rounded-lg bg-stone-50 border border-stone-100 text-xs"
                      >
                        <div className="font-semibold text-stone-900">{n.title}</div>
                        <div className="text-stone-600 mt-0.5">{n.message}</div>
                        <div className="text-[10px] text-stone-400 mt-1">{n.timestamp}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Reset Demo Button */}
          <button
            onClick={resetDemoData}
            title="Reset demo to initial showroom data"
            className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Reset Demo</span>
          </button>
        </div>
      </div>
    </header>
  );
};
