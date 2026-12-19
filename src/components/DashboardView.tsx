import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Package,
  Calculator,
  ShoppingBag,
  Store,
  Plus,
  ChevronDown,
  FileText,
  AlertTriangle,
  Users,
  UserCheck,
  Wallet,
  TrendingUp,
  ArrowUpRight,
  Receipt,
} from 'lucide-react';
import {
  ActiveSession,
  Customer,
  Expense,
  Language,
  NavTab,
  Product,
  SaleInvoice,
} from '../types';
import {
  formatCount,
  formatDisplayDate,
  formatMoney,
  formatMonthLabel,
  getPrevMonthISO,
  shiftISODate,
  TEXT,
} from '../data/translations';

interface DashboardViewProps {
  lang: Language;
  selectedDate: string;
  onChangeDate: (date: string) => void;
  products: Product[];
  invoices: SaleInvoice[];
  customers: Customer[];
  expenses: Expense[];
  session: ActiveSession;
  onNavigate: (tab: NavTab) => void;
  onOpenAddProduct: () => void;
  onOpenAddExpense: () => void;
  onOpenInvoice: (invoice: SaleInvoice) => void;
  isLoadingData?: boolean;
}

type PeriodMode = 'daily' | 'weekly' | 'monthly' | 'all';

export const DashboardView: React.FC<DashboardViewProps> = ({
  lang,
  selectedDate,
  onChangeDate,
  products,
  invoices,
  customers,
  expenses,
  session,
  onNavigate,
  onOpenAddProduct,
  onOpenAddExpense,
  onOpenInvoice,
  isLoadingData = false,
}) => {
  const t = TEXT[lang];
  const [period, setPeriod] = useState<PeriodMode>('daily');
  const isOwner = session.role === 'owner';

  const stats = useMemo(() => {
    const selectedMonth = selectedDate.slice(0, 7);
    const prevMonth = getPrevMonthISO(selectedMonth);

    const isInPeriod = (dateStr: string) => {
      if (period === 'daily') return dateStr === selectedDate;
      if (period === 'monthly') return dateStr.startsWith(selectedMonth);
      if (period === 'weekly') {
        const minDate = shiftISODate(selectedDate, -6);
        return dateStr >= minDate && dateStr <= selectedDate;
      }
      return true;
    };

    const periodInvoices = invoices.filter((inv) => isInPeriod(inv.saleDate));
    const dailyInvoices = invoices.filter((inv) => inv.saleDate === selectedDate);
    const monthlyInvoices = invoices.filter((inv) => inv.saleDate.startsWith(selectedMonth));
    const prevMonthInvoices = invoices.filter((inv) => inv.saleDate.startsWith(prevMonth));

    const periodSales = periodInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
    const periodCash = periodInvoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
    const periodProfit = periodInvoices.reduce((sum, inv) => sum + inv.profit, 0);

    const todaySales = dailyInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
    const monthSales = monthlyInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
    const prevMonthSales = prevMonthInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);

    const todayExpenses = expenses
      .filter((e) => e.expenseDate === selectedDate)
      .reduce((sum, e) => sum + e.amount, 0);
    const monthlyExpenseRows = expenses.filter((e) => e.expenseDate.startsWith(selectedMonth));
    const monthExpenses = monthlyExpenseRows.reduce((sum, e) => sum + e.amount, 0);
    const prevMonthExpenses = expenses
      .filter((e) => e.expenseDate.startsWith(prevMonth))
      .reduce((sum, e) => sum + e.amount, 0);

    const totalStockQty = products.reduce((sum, p) => sum + p.stockQty, 0);
    const totalStockCost = products.reduce((sum, p) => sum + p.purchasePrice * p.stockQty, 0);
    const totalStockSell = products.reduce((sum, p) => sum + p.sellingPrice * p.stockQty, 0);

    const lowStockCount = products.filter(
      (p) => p.stockQty > 0 && p.stockQty <= p.lowStockThreshold
    ).length;
    const outOfStockCount = products.filter((p) => p.stockQty <= 0).length;

    const totalCustomers = customers.length;
    const monthlyCustomerKeys = new Set<string>();
    monthlyInvoices.forEach((inv) => {
      const key = inv.customerId || inv.customerPhone || inv.customerName;
      if (key) monthlyCustomerKeys.add(String(key).toLowerCase());
    });
    const monthlyCustomersCount = monthlyCustomerKeys.size;

    const customerDueFromCustomers = customers.reduce((s, c) => s + (c.totalDue || 0), 0);
    const customerDueFromInvoices = invoices.reduce((s, inv) => s + (inv.dueAmount || 0), 0);
    const totalCustomerDue =
      customerDueFromCustomers > 0 ? customerDueFromCustomers : customerDueFromInvoices;

    return {
      selectedMonth,
      periodSales,
      periodCash,
      periodProfit,
      todaySales,
      monthSales,
      prevMonthSales,
      monthlyInvoiceCount: monthlyInvoices.length,
      todayExpenses,
      monthExpenses,
      prevMonthExpenses,
      monthlyExpenseCount: monthlyExpenseRows.length,
      totalStockQty,
      totalProductCount: products.length,
      totalStockCost,
      totalStockSell,
      lowStockCount,
      outOfStockCount,
      totalCustomers,
      monthlyCustomersCount,
      totalCustomerDue,
      dailyInvoices,
    };
  }, [invoices, products, customers, expenses, period, selectedDate]);

  const periodLabels: Record<PeriodMode, string> = {
    daily: t.daily,
    weekly: t.weekly,
    monthly: t.monthly,
    all: t.allTime,
  };

  const lowStockItems = useMemo(
    () => products.filter((p) => p.stockQty <= p.lowStockThreshold).slice(0, 6),
    [products]
  );

  const salesDiffPct = useMemo(() => {
    if (stats.prevMonthSales <= 0) return null;
    return Math.round(((stats.monthSales - stats.prevMonthSales) / stats.prevMonthSales) * 100);
  }, [stats.monthSales, stats.prevMonthSales]);

  const expenseDiffPct = useMemo(() => {
    if (stats.prevMonthExpenses <= 0) return null;
    return Math.round(
      ((stats.monthExpenses - stats.prevMonthExpenses) / stats.prevMonthExpenses) * 100
    );
  }, [stats.monthExpenses, stats.prevMonthExpenses]);

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      {/* Date Navigator Bar */}
      <div className="bg-white border border-[#EFE3E4] rounded-2xl px-4 py-2 flex items-center justify-between shadow-2xs">
        <button
          onClick={() => onChangeDate(shiftISODate(selectedDate, -1))}
          className="p-1.5 rounded-xl hover:bg-[#FAF0F1] text-[#3D2C2E] transition-colors cursor-pointer"
          aria-label="Previous day"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <label className="relative flex items-center gap-2.5 text-sm sm:text-base font-bold text-[#1F1214] cursor-pointer px-3 py-1 rounded-xl hover:bg-[#FAF5F5] transition-colors">
          <Calendar className="w-4 h-4 text-[#8C0D18]" />
          <span>{formatDisplayDate(selectedDate, lang)}</span>
          <ChevronDown className="w-4 h-4 text-[#7D6669]" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && onChangeDate(e.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
        </label>

        <button
          onClick={() => onChangeDate(shiftISODate(selectedDate, 1))}
          className="p-1.5 rounded-xl hover:bg-[#FAF0F1] text-[#3D2C2E] transition-colors cursor-pointer"
          aria-label="Next day"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Hero Maroon Gradient Account Statement Card */}
      <section className="rounded-3xl bg-gradient-to-br from-[#52050B] via-[#7A0A14] to-[#99101C] text-white p-4 sm:p-5 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="text-sm sm:text-base font-medium text-white/90">
            {formatDisplayDate(selectedDate, lang)} • {t.accountStatement}
          </div>

          <div className="relative">
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as PeriodMode)}
              className="appearance-none bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold rounded-full pl-4 pr-8 py-1.5 cursor-pointer focus:outline-none"
            >
              {(['daily', 'weekly', 'monthly', 'all'] as PeriodMode[]).map((p) => (
                <option key={p} value={p} className="text-[#1F1214] bg-white">
                  {periodLabels[p]}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-white/80 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className={`grid gap-4 text-center mb-4 ${isOwner ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <div>
            <div className="text-xs sm:text-sm text-white/75 mb-0.5">{t.sales}</div>
            <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold tabular-nums tracking-tight text-white">
              {isLoadingData ? '...' : formatMoney(stats.periodSales, lang)}
            </div>
          </div>

          <div>
            <div className="text-xs sm:text-sm text-white/75 mb-0.5">{t.cashCollected}</div>
            <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold tabular-nums tracking-tight text-[#FCA5A5]">
              {isLoadingData ? '...' : formatMoney(stats.periodCash, lang)}
            </div>
          </div>

          {isOwner && (
            <div>
              <div className="text-xs sm:text-sm text-white/75 mb-0.5">{t.netProfit}</div>
              <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold tabular-nums tracking-tight text-[#4ADE80]">
                {isLoadingData ? '...' : formatMoney(stats.periodProfit, lang)}
              </div>
            </div>
          )}
        </div>

        {/* Inner Total Stock Value Sub-card */}
        <button
          onClick={() => onNavigate('stock')}
          className="w-full text-left rounded-2xl bg-black/20 hover:bg-black/25 border border-white/15 px-4 py-3 flex items-center justify-between gap-4 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#9F1522] border border-white/15 flex items-center justify-center shrink-0">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-bold text-white truncate">
                {isOwner ? t.totalStockValue : t.productsInStock}
              </div>
              <div className="text-xs text-white/75 tabular-nums">
                {formatCount(stats.totalStockQty, lang)} {t.pcs} •{' '}
                {formatCount(stats.totalProductCount, lang)} {t.items}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            {isOwner ? (
              <>
                <div className="text-lg font-extrabold text-white tabular-nums">
                  {formatMoney(stats.totalStockCost, lang)}
                </div>
                <div className="text-xs font-semibold text-[#4ADE80] tabular-nums">
                  {t.sellingValue} {formatMoney(stats.totalStockSell, lang)}
                </div>
              </>
            ) : (
              <div className="text-lg font-extrabold text-[#4ADE80] tabular-nums">
                {formatMoney(stats.totalStockSell, lang)}
              </div>
            )}
          </div>
        </button>
      </section>

      {/* Primary Summary Cards: Today Sales, Today Expenses, Total Customers, Monthly Customers, Customer Due, Stock */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Today's Total Sales */}
        <button
          onClick={() => onNavigate('reports')}
          className="bg-white border border-[#EFE3E4] hover:border-[#8C0D18] rounded-2xl p-3.5 flex flex-col items-center text-center transition-colors cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-[#FDF0F1] text-[#8C0D18] flex items-center justify-center mb-1.5">
            <Calculator className="w-4.5 h-4.5" />
          </div>
          <div className="text-xs font-semibold text-[#4B393B] mb-0.5">{t.todayTotalSales}</div>
          <div className="text-lg font-extrabold text-[#1F1214] tabular-nums">
            {formatMoney(stats.todaySales, lang)}
          </div>
          <div className="text-[11px] text-[#7D6669] tabular-nums mt-0.5">
            {formatCount(stats.dailyInvoices.length, lang)} {lang === 'bn' ? 'টি বিল' : 'bills'}
          </div>
        </button>

        {/* Today's Total Expenses */}
        <button
          onClick={() => onNavigate('monthly-expenses')}
          className="bg-white border border-[#EFE3E4] hover:border-[#8C0D18] rounded-2xl p-3.5 flex flex-col items-center text-center transition-colors cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-[#FDF0F1] text-[#8C0D18] flex items-center justify-center mb-1.5">
            <ShoppingBag className="w-4.5 h-4.5" />
          </div>
          <div className="text-xs font-semibold text-[#4B393B] mb-0.5">
            {lang === 'bn' ? 'আজকের মোট খরচ' : "Today's Expenses"}
          </div>
          <div className="text-lg font-extrabold text-[#1F1214] tabular-nums">
            {formatMoney(stats.todayExpenses, lang)}
          </div>
          <div className="text-[11px] text-[#7D6669] tabular-nums mt-0.5">
            {t.month}: {formatMoney(stats.monthExpenses, lang)}
          </div>
        </button>

        {/* Total Customers */}
        <button
          onClick={() => onNavigate('customers')}
          className="bg-white border border-[#EFE3E4] hover:border-[#8C0D18] rounded-2xl p-3.5 flex flex-col items-center text-center transition-colors cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-[#FDF0F1] text-[#8C0D18] flex items-center justify-center mb-1.5">
            <Users className="w-4.5 h-4.5" />
          </div>
          <div className="text-xs font-semibold text-[#4B393B] mb-0.5">{t.totalCustomers}</div>
          <div className="text-lg font-extrabold text-[#1F1214] tabular-nums">
            {formatCount(stats.totalCustomers, lang)}
          </div>
          <div className="text-[11px] text-[#7D6669] mt-0.5">
            {lang === 'bn' ? 'নিবন্ধিত কাস্টমার' : 'Registered'}
          </div>
        </button>

        {/* Monthly Customers */}
        <button
          onClick={() => onNavigate('monthly-sales')}
          className="bg-white border border-[#EFE3E4] hover:border-[#8C0D18] rounded-2xl p-3.5 flex flex-col items-center text-center transition-colors cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-[#FDF0F1] text-[#8C0D18] flex items-center justify-center mb-1.5">
            <UserCheck className="w-4.5 h-4.5" />
          </div>
          <div className="text-xs font-semibold text-[#4B393B] mb-0.5">{t.monthlyCustomers}</div>
          <div className="text-lg font-extrabold text-[#1F1214] tabular-nums">
            {formatCount(stats.monthlyCustomersCount, lang)}
          </div>
          <div className="text-[11px] text-[#7D6669] mt-0.5 truncate max-w-full">
            {formatMonthLabel(stats.selectedMonth, lang)}
          </div>
        </button>

        {/* Customer Due */}
        <button
          onClick={() => onNavigate('sales-invoices')}
          className="bg-white border border-[#EFE3E4] hover:border-[#8C0D18] rounded-2xl p-3.5 flex flex-col items-center text-center transition-colors cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-[#FDF0F1] text-[#8C0D18] flex items-center justify-center mb-1.5">
            <Receipt className="w-4.5 h-4.5" />
          </div>
          <div className="text-xs font-semibold text-[#4B393B] mb-0.5">{t.customerDue}</div>
          <div
            className={`text-lg font-extrabold tabular-nums ${
              stats.totalCustomerDue > 0 ? 'text-red-600' : 'text-emerald-700'
            }`}
          >
            {formatMoney(stats.totalCustomerDue, lang)}
          </div>
          <div className="text-[11px] text-[#7D6669] mt-0.5">
            {lang === 'bn' ? 'মোট বকেয়া' : 'Receivable'}
          </div>
        </button>

        {/* Stock */}
        <button
          onClick={() => onNavigate('stock')}
          className="bg-white border border-[#EFE3E4] hover:border-[#8C0D18] rounded-2xl p-3.5 flex flex-col items-center text-center transition-colors cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-[#FDF0F1] text-[#8C0D18] flex items-center justify-center mb-1.5">
            <Store className="w-4.5 h-4.5" />
          </div>
          <div className="text-xs font-semibold text-[#4B393B] mb-0.5">{t.stock}</div>
          <div className="text-lg font-extrabold text-[#1F1214] tabular-nums">
            {formatCount(stats.totalProductCount, lang)}
          </div>
          <div className="text-[11px] text-[#7D6669] tabular-nums mt-0.5">
            {formatCount(stats.lowStockCount, lang)} {t.low} • {formatCount(stats.outOfStockCount, lang)}{' '}
            {t.out}
          </div>
        </button>
      </section>

      {/* Two Additional Compact Clickable Monthly Summary Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* A. This Month's Total Sales */}
        <div
          onClick={() => onNavigate('monthly-sales')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('monthly-sales')}
          className="bg-white border border-[#EFE3E4] hover:border-[#8C0D18] rounded-2xl p-4 flex items-center justify-between gap-4 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#FDF0F1] text-[#8C0D18] flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#7D6669] truncate">
                {t.thisMonthTotalSales} ({formatMonthLabel(stats.selectedMonth, lang)})
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-[#1F1214] tabular-nums mt-0.5">
                {formatMoney(stats.monthSales, lang)}
              </div>
              <div className="text-xs text-[#7D6669] tabular-nums mt-0.5">
                {formatCount(stats.monthlyInvoiceCount, lang)}{' '}
                {lang === 'bn' ? 'টি ইনভয়েস' : 'invoices'}
                {salesDiffPct !== null && (
                  <span
                    className={`ml-2 font-semibold ${
                      salesDiffPct >= 0 ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    ({salesDiffPct >= 0 ? '+' : ''}
                    {salesDiffPct}% {lang === 'bn' ? 'গত মাসের তুলনায়' : 'vs last month'})
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 text-xs font-bold text-[#8C0D18] shrink-0">
            <span>{lang === 'bn' ? 'বিস্তারিত' : 'Details'}</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        {/* B. This Month's Total Expenses */}
        <div
          onClick={() => onNavigate('monthly-expenses')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('monthly-expenses')}
          className="bg-white border border-[#EFE3E4] hover:border-[#8C0D18] rounded-2xl p-4 flex items-center justify-between gap-4 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#FDF0F1] text-[#8C0D18] flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#7D6669] truncate">
                {t.thisMonthTotalExpenses} ({formatMonthLabel(stats.selectedMonth, lang)})
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-[#1F1214] tabular-nums mt-0.5">
                {formatMoney(stats.monthExpenses, lang)}
              </div>
              <div className="text-xs text-[#7D6669] tabular-nums mt-0.5">
                {formatCount(stats.monthlyExpenseCount, lang)}{' '}
                {lang === 'bn' ? 'টি খরচের হিসাব' : 'entries'}
                {expenseDiffPct !== null && (
                  <span
                    className={`ml-2 font-semibold ${
                      expenseDiffPct <= 0 ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    ({expenseDiffPct >= 0 ? '+' : ''}
                    {expenseDiffPct}% {lang === 'bn' ? 'গত মাসের তুলনায়' : 'vs last month'})
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenAddExpense();
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#FDF0F1] hover:bg-[#FBE4E6] text-[#8C0D18] text-xs font-bold cursor-pointer"
            >
              + {lang === 'bn' ? 'খরচ' : 'Add'}
            </button>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#8C0D18]">
              <span>{lang === 'bn' ? 'বিস্তারিত' : 'Details'}</span>
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </section>

      {/* Quick Actions & Today's Activity Split */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Invoices for Selected Date */}
        <div className="bg-white border border-[#EFE3E4] rounded-2xl p-4">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="text-sm sm:text-base font-bold text-[#1F1214]">
              {lang === 'bn' ? 'আজকের বিক্রির ইনভয়েসসমূহ' : "Selected Date's Invoices"} (
              {formatCount(stats.dailyInvoices.length, lang)})
            </h2>
            <button
              onClick={() => onNavigate('pos')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#8C0D18] hover:bg-[#730912] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'নতুন বিক্রি' : 'New Sale'}</span>
            </button>
          </div>

          {stats.dailyInvoices.length === 0 ? (
            <div className="py-6 text-center text-sm text-[#7D6669]">
              {lang === 'bn'
                ? 'এই তারিখে কোনো বিক্রি রেকর্ড করা হয়নি।'
                : 'No sales recorded on this date.'}
            </div>
          ) : (
            <div className="divide-y divide-[#F3E9EA] max-h-[190px] overflow-y-auto pr-1">
              {stats.dailyInvoices.map((inv) => (
                <button
                  key={inv.id}
                  onClick={() => onOpenInvoice(inv)}
                  className="w-full py-2.5 flex items-center justify-between gap-3 hover:bg-[#FCF7F7] px-2 rounded-lg transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#FDF0F1] text-[#8C0D18] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#1F1214] truncate">
                        {inv.invoiceNo}
                      </div>
                      <div className="text-xs text-[#7D6669] truncate">
                        {inv.customerName} · {inv.items.length} {t.items}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-extrabold text-[#1F1214] tabular-nums">
                      {formatMoney(inv.grandTotal, lang)}
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-700">
                      {inv.paymentMethod}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alert & Quick Product Entry */}
        <div className="bg-white border border-[#EFE3E4] rounded-2xl p-4">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="text-sm sm:text-base font-bold text-[#1F1214] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>{lang === 'bn' ? 'কম স্টক সতর্কতা' : 'Low Stock Alerts'}</span>
            </h2>
            <button
              onClick={onOpenAddProduct}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#8C0D18] text-[#8C0D18] hover:bg-[#FDF0F1] text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'পণ্য যোগ করুন' : 'Add Product'}</span>
            </button>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="py-6 text-center text-sm text-[#7D6669]">
              {lang === 'bn' ? 'সব পণ্যের পর্যাপ্ত স্টক রয়েছে।' : 'All products are well stocked.'}
            </div>
          ) : (
            <div className="divide-y divide-[#F3E9EA] max-h-[190px] overflow-y-auto pr-1">
              {lowStockItems.map((prod) => (
                <div
                  key={prod.id}
                  className="py-2.5 px-2 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#1F1214] truncate">{prod.name}</div>
                    <div className="text-xs text-[#7D6669] truncate">
                      {prod.brand} · {formatMoney(prod.sellingPrice, lang)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`text-xs font-bold tabular-nums ${
                        prod.stockQty <= 0 ? 'text-red-600' : 'text-amber-700'
                      }`}
                    >
                      {prod.stockQty <= 0
                        ? lang === 'bn'
                          ? 'স্টক শেষ'
                          : 'Out of stock'
                        : `${formatCount(prod.stockQty, lang)} ${t.pcs}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
