import React, { useMemo, useState } from 'react';
import { Search, Plus, Users, X } from 'lucide-react';
import { Customer, Language } from '../types';
import { formatCount, formatMoney, TEXT } from '../data/translations';
import { generateUuid } from '../services/supabaseService';

interface CustomersViewProps {
  lang: Language;
  customers: Customer[];
  onSaveCustomer: (customer: Customer) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  lang,
  customers,
  onSaveCustomer,
}) => {
  const t = TEXT[lang];
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (!q) return true;
      return `${c.name} ${c.phone} ${c.address || ''}`.toLowerCase().includes(q);
    });
  }, [customers, search]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onSaveCustomer({
      id: generateUuid(),
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      totalPurchases: 0,
      totalDue: 0,
      createdAt: new Date().toISOString(),
    });
    setName('');
    setPhone('');
    setAddress('');
    setModalOpen(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1F1214]">{t.customers}</h2>
          <p className="text-xs sm:text-sm text-[#7D6669]">
            {formatCount(filtered.length, lang)} {lang === 'bn' ? 'জন কাস্টমার' : 'customers'}
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#8C0D18] hover:bg-[#700912] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'bn' ? 'নতুন কাস্টমার' : 'Add Customer'}</span>
        </button>
      </div>

      <div className="bg-white border border-[#EFE3E4] rounded-2xl p-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8C7577] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'bn' ? 'কাস্টমারের নাম বা মোবাইল...' : 'Search customer name or phone...'}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FCF9F9] border border-[#EFE3E4] text-sm focus:outline-none focus:border-[#8C0D18]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="bg-white border border-[#EFE3E4] rounded-2xl p-4 flex items-start gap-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-[#FDF0F1] text-[#8C0D18] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="font-bold text-[#1F1214] truncate">{c.name}</div>
              <div className="text-xs text-[#7D6669] font-mono-num">{c.phone}</div>
              {c.address && <div className="text-xs text-[#7D6669] truncate">{c.address}</div>}
              <div className="pt-2 border-t border-[#F3E9EA] flex items-center justify-between text-xs">
                <span className="text-[#4B393B]">
                  {lang === 'bn' ? 'মোট ক্রয়:' : 'Total:'}{' '}
                  <strong className="tabular-nums">{formatMoney(c.totalPurchases, lang)}</strong>
                </span>
                <span className={c.totalDue > 0 ? 'text-red-600 font-bold' : 'text-emerald-700 font-semibold'}>
                  {t.due}: <span className="tabular-nums">{formatMoney(c.totalDue, lang)}</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 space-y-4 border border-[#EFE3E4] shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#8C0D18]">
                {lang === 'bn' ? 'নতুন কাস্টমার যোগ করুন' : 'Add Customer'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-full hover:bg-[#FAF0F1]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'bn' ? 'কাস্টমারের নাম *' : 'Customer Name *'}
                className="w-full px-4 py-3 rounded-xl border border-[#E7D7D8] text-sm"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={lang === 'bn' ? 'মোবাইল নম্বর *' : 'Phone Number *'}
                className="w-full px-4 py-3 rounded-xl border border-[#E7D7D8] text-sm font-mono-num"
              />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={lang === 'bn' ? 'ঠিকানা (ঐচ্ছিক)' : 'Address (Optional)'}
                className="w-full px-4 py-3 rounded-xl border border-[#E7D7D8] text-sm"
              />
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-[#E7D7D8] text-sm font-bold text-[#8C0D18] cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#8C0D18] text-white text-sm font-bold cursor-pointer"
                >
                  {lang === 'bn' ? 'সেভ করুন' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
