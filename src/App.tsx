/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CustomerPortal } from './components/CustomerPortal';
import { DemoStudioHeader } from './components/DemoStudioHeader';
import { AndroidPhoneFrame, MonitorDesktopFrame } from './components/DeviceFrames';
import { DistributorPortal } from './components/DistributorPortal';
import { ManufacturerAdmin } from './components/ManufacturerAdmin';
import { DemoStoreProvider, useDemoStore } from './store/DemoStoreContext';

const DemoWorkspace: React.FC = () => {
  const { activeRole, deviceMode, toastMessage } = useDemoStore();

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col overflow-x-hidden">
      <DemoStudioHeader />

      <main className="flex-1 w-full max-w-[1620px] mx-auto px-3 sm:px-4 lg:px-6 py-6 flex flex-col items-center justify-start min-w-0">
        {activeRole === 'customer' && (
          <div className="w-full min-w-0 flex flex-col xl:flex-row items-center xl:items-start justify-center gap-8">
            {(deviceMode === 'android' || deviceMode === 'both') && (
              <AndroidPhoneFrame title="Customer Retail">
                <CustomerPortal surface="mobile" />
              </AndroidPhoneFrame>
            )}
            {(deviceMode === 'monitor' || deviceMode === 'both') && (
              <MonitorDesktopFrame
                url="https://shop.timbercraft.in"
                label="Customer Retail Storefront"
                wide={deviceMode === 'monitor'}
              >
                <CustomerPortal surface="desktop" />
              </MonitorDesktopFrame>
            )}
          </div>
        )}

        {activeRole === 'distributor' && (
          <div className="w-full min-w-0 flex flex-col xl:flex-row items-center xl:items-start justify-center gap-8">
            {(deviceMode === 'android' || deviceMode === 'both') && (
              <AndroidPhoneFrame title="Distributor Wholesale">
                <DistributorPortal surface="mobile" />
              </AndroidPhoneFrame>
            )}
            {(deviceMode === 'monitor' || deviceMode === 'both') && (
              <MonitorDesktopFrame
                url="https://wholesale.timbercraft.in"
                label="Distributor B2B Portal"
                wide={deviceMode === 'monitor'}
              >
                <DistributorPortal surface="desktop" />
              </MonitorDesktopFrame>
            )}
          </div>
        )}

        {activeRole === 'manufacturer' && (
          <div className="w-full flex justify-center">
            <MonitorDesktopFrame
              url="https://admin.timbercraft.in"
              label="Manufacturer Super Admin"
              wide
            >
              <ManufacturerAdmin />
            </MonitorDesktopFrame>
          </div>
        )}
      </main>

      {/* Live Sync Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-stone-900 text-white px-4 py-2.5 rounded-xl shadow-xl border border-stone-700 text-xs font-medium inline-flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <DemoStoreProvider>
      <DemoWorkspace />
    </DemoStoreProvider>
  );
}
