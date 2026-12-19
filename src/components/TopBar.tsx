import React from 'react';
import { Menu, RefreshCw, Languages, Database, Settings, Home } from 'lucide-react';
import { Language, NavTab, ShopSettings } from '../types';
import { TEXT } from '../data/translations';

interface TopBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  lang: Language;
  onToggleLang: () => void;
  onOpenMobileMenu: () => void;
  isSupabaseConnected: boolean;
  isSyncing: boolean;
  onSyncNow: () => void;
  onOpenSupabaseModal: () => void;
  shopSettings: ShopSettings;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  lang,
  onToggleLang,
  onOpenMobileMenu,
  isSupabaseConnected,
  isSyncing,
  onSyncNow,
  onOpenSupabaseModal,
  shopSettings,
}) => {
  const t = TEXT[lang];

  const tabTitles: Record<NavTab, string> = {
    dashboard: t.home,
    pos: t.sellProduct,
    stock: t.stock,
    reports: t.reports,
    'monthly-sales': t.monthlySales,
    'monthly-expenses': t.monthlyExpenses,
    'stock-invoices': t.stockInvoices,
    'sales-invoices': t.salesInvoices,
    invoices: t.salesInvoices,
    salesmen: t.salesmen,
    customers: t.customers,
    settings: t.settings,
  };

  return (
    <header className="no-print w-full h-14 lg:h-16 bg-[#8C0D18] text-white px-4 lg:px-6 flex items-center justify-between gap-4 shrink-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Seamless Shop Brand directly inside full-width TopBar (zero seam or vertical white line) */}
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="flex items-center gap-2.5 min-w-0 lg:w-[240px] shrink-0 text-left cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-white text-[#8C0D18] font-extrabold text-lg flex items-center justify-center shadow-xs shrink-0 overflow-hidden">
            {shopSettings.logoUrl ? (
              <img
                src={shopSettings.logoUrl}
                alt={shopSettings.shopName}
                className="w-full h-full object-cover"
              />
            ) : (
              shopSettings.logoText || 'H'
            )}
          </div>
          <div className="min-w-0 hidden sm:block">
            <div className="font-bold text-sm lg:text-base leading-tight truncate">
              {shopSettings.shopName || 'Shop'}
            </div>
            <div className="text-[11px] text-white/75 truncate">
              {shopSettings.brandAppName || 'HisabNexa'}
            </div>
          </div>
        </button>

        <h1 className="text-base sm:text-lg font-bold tracking-tight truncate">
          {tabTitles[activeTab]}
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {activeTab !== 'dashboard' && (
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#680710] hover:bg-[#52050B] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Home className="w-3.5 h-3.5" />
            <span>{t.home}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleLang}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#1F1214] hover:bg-[#FAF0F0] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          title="Switch Language / ভাষা পরিবর্তন"
        >
          <Languages className="w-3.5 h-3.5 text-[#8C0D18]" />
          <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
        </button>

        {isSupabaseConnected ? (
          <button
            type="button"
            onClick={onSyncNow}
            disabled={isSyncing}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-70"
            title={lang === 'bn' ? 'সুপারবেজ রিফ্রেশ করুন' : 'Refresh from Supabase'}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{lang === 'bn' ? 'সিঙ্ক' : 'Sync'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenSupabaseModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Database className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.connectSupabase}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onSelectTab('settings')}
          className="w-9 h-9 rounded-full bg-white text-[#8C0D18] hover:bg-[#FAF0F0] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          aria-label="Settings"
          title={t.settings}
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
