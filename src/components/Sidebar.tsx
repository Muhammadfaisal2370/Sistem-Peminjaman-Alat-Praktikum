import React, { useState } from 'react';
import { ActivePage, LabSettings } from '../types/lab';

interface SidebarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onOpenNewLoan: () => void;
  settings: LabSettings;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  onOpenNewLoan,
  settings,
  mobileOpen,
  onCloseMobile,
}) => {
  const [masterExpanded, setMasterExpanded] = useState(true);

  const isMasterActive =
    activePage === 'master-alat' ||
    activePage === 'master-ruang' ||
    activePage === 'master-peminjam';

  const handleNav = (page: ActivePage) => {
    onNavigate(page);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-on-surface/40 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 w-64 flex flex-col bg-surface-container-lowest border-r border-outline-variant shadow-sm z-50 h-screen justify-between py-4 px-3 transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Identity Area */}
        <div className="space-y-6 overflow-y-auto custom-scrollbar pr-0.5">
          <div className="flex items-center justify-between px-2 pt-1">
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="flex items-center gap-3 text-left group focus:outline-none"
            >
              <div className="w-10 h-10 rounded-lg bg-primary-container text-on-primary flex items-center justify-center font-display font-bold shadow-sm shrink-0">
                <span className="material-symbols-outlined">science</span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[20px] leading-7 font-display font-bold tracking-tight text-primary whitespace-nowrap">
                  SIMPEL-LAB
                </span>
                <span className="text-xs font-medium text-on-surface-variant whitespace-nowrap">
                  Lab Terpadu Riset
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low"
              aria-label="Tutup menu navigasi"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          {/* Quick Action CTA */}
          <button
            type="button"
            onClick={() => {
              onOpenNewLoan();
              onCloseMobile();
            }}
            className="w-full bg-primary hover:bg-primary-container text-on-primary text-sm font-medium py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all duration-150 active:scale-[0.99] whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">add_circle</span>
            <span>Catat Peminjaman Baru</span>
          </button>

          {/* Navigation Links */}
          <nav className="space-y-1.5 pt-1" aria-label="Navigasi Utama">
            {/* Dashboard */}
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 cursor-pointer whitespace-nowrap ${
                activePage === 'dashboard'
                  ? 'bg-surface-container-low text-primary font-semibold border border-primary/20'
                  : 'text-on-surface-variant font-medium hover:bg-surface-container-low hover:text-on-surface'
              }`}
            >
              <span
                className={
                  activePage === 'dashboard'
                    ? 'material-symbols-filled'
                    : 'material-symbols-outlined'
                }
              >
                dashboard
              </span>
              <span>Dashboard</span>
            </button>

            {/* Master Data Accordion */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setMasterExpanded((prev) => !prev)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap ${
                  isMasterActive
                    ? 'bg-surface-container-low/70 text-primary font-semibold'
                    : 'text-on-surface-variant font-medium hover:bg-surface-container-low hover:text-on-surface'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined">inventory_2</span>
                  <span>Master Data</span>
                </div>
                <span
                  className={`material-symbols-outlined text-sm text-outline transition-transform duration-150 ${
                    masterExpanded ? 'rotate-0' : '-rotate-90'
                  }`}
                >
                  expand_more
                </span>
              </button>

              {masterExpanded && (
                <div className="pl-8 pr-1 space-y-1">
                  <button
                    type="button"
                    onClick={() => handleNav('master-alat')}
                    className={`w-full text-left py-1.5 px-2.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap truncate ${
                      activePage === 'master-alat'
                        ? 'bg-primary-fixed/60 text-primary font-semibold'
                        : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
                    }`}
                  >
                    • Daftar Alat &amp; Sensor
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('master-ruang')}
                    className={`w-full text-left py-1.5 px-2.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap truncate ${
                      activePage === 'master-ruang'
                        ? 'bg-primary-fixed/60 text-primary font-semibold'
                        : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
                    }`}
                  >
                    • Ruang &amp; Laboratorium
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('master-peminjam')}
                    className={`w-full text-left py-1.5 px-2.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap truncate ${
                      activePage === 'master-peminjam'
                        ? 'bg-primary-fixed/60 text-primary font-semibold'
                        : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
                    }`}
                  >
                    • Data Mahasiswa &amp; Dosen
                  </button>
                </div>
              )}
            </div>

            {/* Peminjaman & Pengembalian */}
            <button
              type="button"
              onClick={() => handleNav('sirkulasi')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 cursor-pointer whitespace-nowrap ${
                activePage === 'sirkulasi'
                  ? 'bg-surface-container-low text-primary font-semibold border border-primary/20'
                  : 'text-on-surface-variant font-medium hover:bg-surface-container-low hover:text-on-surface'
              }`}
            >
              <span
                className={
                  activePage === 'sirkulasi'
                    ? 'material-symbols-filled'
                    : 'material-symbols-outlined'
                }
              >
                sync_alt
              </span>
              <span className="truncate">Peminjaman &amp; Pengembalian</span>
            </button>

            {/* Laporan */}
            <button
              type="button"
              onClick={() => handleNav('laporan')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 cursor-pointer whitespace-nowrap ${
                activePage === 'laporan'
                  ? 'bg-surface-container-low text-primary font-semibold border border-primary/20'
                  : 'text-on-surface-variant font-medium hover:bg-surface-container-low hover:text-on-surface'
              }`}
            >
              <span
                className={
                  activePage === 'laporan'
                    ? 'material-symbols-filled'
                    : 'material-symbols-outlined'
                }
              >
                analytics
              </span>
              <span>Laporan</span>
            </button>

            {/* Pengaturan & Bantuan */}
            <button
              type="button"
              onClick={() => handleNav('pengaturan')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 cursor-pointer whitespace-nowrap ${
                activePage === 'pengaturan'
                  ? 'bg-surface-container-low text-primary font-semibold border border-primary/20'
                  : 'text-on-surface-variant font-medium hover:bg-surface-container-low hover:text-on-surface'
              }`}
            >
              <span
                className={
                  activePage === 'pengaturan'
                    ? 'material-symbols-filled'
                    : 'material-symbols-outlined'
                }
              >
                settings
              </span>
              <span>Pengaturan &amp; Bantuan</span>
            </button>
          </nav>
        </div>

        {/* Bottom Footer Anchor */}
        <div className="pt-4 border-t border-outline-variant space-y-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('pengaturan')}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-on-surface-variant font-medium hover:bg-surface-container-low hover:text-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-outline">help_center</span>
            <span className="text-xs font-medium">Bantuan &amp; Panduan</span>
          </button>

          <div className="p-3 bg-surface-container-low rounded-lg border border-outline-variant">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-on-surface-variant">Shift Aktif:</span>
              <span className="inline-flex items-center gap-1 text-secondary font-semibold">
                <span className="material-symbols-outlined text-sm">verified_user</span>
                {settings.shiftName}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
