import React, { useState, useRef, useEffect } from 'react';
import { OFFICER_AVATAR_URL } from '../data/seedData';
import { ActivePage, LabId, LabRoom, LabSettings, LoanTransaction } from '../types/lab';

interface TopbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedLab: LabId;
  onLabChange: (labId: LabId) => void;
  labs: LabRoom[];
  urgentTransactions: LoanTransaction[];
  onSelectTransaction: (tx: LoanTransaction) => void;
  settings: LabSettings;
  onToggleShift: () => void;
  onNavigate: (page: ActivePage) => void;
  onResetDemoData: () => void;
  onOpenMobileMenu: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  searchQuery,
  onSearchChange,
  selectedLab,
  onLabChange,
  labs,
  urgentTransactions,
  onSelectTransaction,
  settings,
  onToggleShift,
  onNavigate,
  onResetDemoData,
  onOpenMobileMenu,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 w-full z-30 bg-surface-container-lowest border-b border-outline-variant shadow-sm h-16 flex items-center justify-between gap-4 px-4 sm:px-8">
      {/* Left: Mobile Drawer Button + Search Bar & Integrated Lab Dropdown */}
      <div className="flex items-center gap-3 sm:gap-4 flex-1 max-w-2xl">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low"
          aria-label="Buka menu navigasi"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>

        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-lg pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari alat, nomor seri, barcode, atau NIM mahasiswa..."
            className="w-full h-10 pl-10 pr-8 bg-background border border-outline-variant rounded text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface p-0.5"
              title="Bersihkan pencarian"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          )}
        </div>

        {/* Lab Selector Filter */}
        <div className="relative min-w-[210px] hidden md:block">
          <select
            value={selectedLab}
            onChange={(e) => onLabChange(e.target.value as LabId)}
            aria-label="Filter Laboratorium"
            className="w-full h-10 pl-3 pr-8 bg-surface-container-lowest border border-outline-variant rounded text-xs font-medium text-on-surface focus:outline-none focus:border-primary cursor-pointer"
          >
            <option value="all">Semua Laboratorium</option>
            {labs.map((lab) => (
              <option key={lab.id} value={lab.id}>
                {lab.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Trailing Action Icons & Laboran Profile */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        {/* Notification Dropdown with alert badge */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative p-2 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
            title="Pemberitahuan jatuh tempo & verifikasi"
            aria-label="Buka pemberitahuan"
          >
            <span className="material-symbols-outlined">notifications</span>
            {urgentTransactions.length > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-error text-[10px] font-bold text-on-error tabular-nums">
                {urgentTransactions.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface-container-lowest rounded-lg border border-outline-variant shadow-lg z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-outline-variant flex items-center justify-between bg-surface-container-low/50">
                <div>
                  <h3 className="text-sm font-display font-semibold text-on-surface">
                    Pemberitahuan Sirkulasi
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    {urgentTransactions.length} item perlu tindakan segera
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('sirkulasi');
                    setNotifOpen(false);
                  }}
                  className="text-xs font-medium text-primary hover:underline cursor-pointer"
                >
                  Lihat Semua
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-outline-variant/60">
                {urgentTransactions.length === 0 ? (
                  <div className="p-6 text-center text-xs text-on-surface-variant">
                    Semua sirkulasi alat berjalan normal dan tepat waktu.
                  </div>
                ) : (
                  urgentTransactions.map((tx) => (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => {
                        onSelectTransaction(tx);
                        setNotifOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-surface-container-low transition-colors flex items-start gap-3 cursor-pointer"
                    >
                      <div
                        className={`w-8 h-8 rounded flex items-center justify-center shrink-0 mt-0.5 ${
                          tx.status === 'Terlambat'
                            ? 'bg-error-container text-error'
                            : 'bg-tertiary-fixed text-tertiary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-base">
                          {tx.status === 'Terlambat' ? 'warning' : 'fact_check'}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono font-bold text-primary">
                            {tx.id}
                          </span>
                          <span
                            className={`text-[11px] font-semibold ${
                              tx.status === 'Terlambat' ? 'text-error' : 'text-tertiary'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-on-surface truncate mt-0.5">
                          {tx.equipmentName}
                        </p>
                        <p className="text-[11px] text-on-surface-variant truncate">
                          {tx.borrowerName} · {tx.dueSubtext}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-outline-variant hidden sm:block" />

        {/* Laboran Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-3 pl-1 cursor-pointer group text-left"
          >
            <div className="w-9 h-9 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-bold overflow-hidden border border-outline-variant shrink-0">
              {!avatarError ? (
                <img
                  src={OFFICER_AVATAR_URL}
                  alt="Avatar Laboran Petugas Jaga"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs font-display font-bold">BS</span>
              )}
            </div>
            <div className="hidden xl:flex flex-col">
              <span className="text-sm font-medium font-semibold text-on-surface group-hover:text-primary transition-colors whitespace-nowrap">
                {settings.officerName}
              </span>
              <span className="text-xs text-on-surface-variant whitespace-nowrap">
                {settings.officerRole}
              </span>
            </div>
            <span className="material-symbols-outlined text-outline text-lg hidden sm:inline-block">
              keyboard_arrow_down
            </span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-surface-container-lowest rounded-lg border border-outline-variant shadow-lg z-50 py-1.5">
              <div className="px-4 py-2.5 border-b border-outline-variant">
                <p className="text-sm font-semibold text-on-surface">{settings.officerName}</p>
                <p className="text-xs text-on-surface-variant">
                  {settings.officerRole} · {settings.shiftName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onToggleShift();
                  setProfileOpen(false);
                }}
                className="w-full text-left px-4 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base text-primary">schedule</span>
                <span>
                  Ganti ke {settings.shiftName === 'Petugas Pagi' ? 'Petugas Siang' : 'Petugas Pagi'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('pengaturan');
                  setProfileOpen(false);
                }}
                className="w-full text-left px-4 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base text-outline">settings</span>
                <span>Pengaturan &amp; SOP Lab</span>
              </button>
              <div className="my-1 border-t border-outline-variant" />
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setProfileOpen(false);
                }}
                className="w-full text-left px-4 py-2 text-xs font-medium text-error hover:bg-error-container/30 flex items-center gap-2.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">restart_alt</span>
                <span>Reset Data Simulasi Awal</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
