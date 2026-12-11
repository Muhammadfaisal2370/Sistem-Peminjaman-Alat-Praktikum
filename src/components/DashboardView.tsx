import React, { useMemo, useState } from 'react';
import {
  ActivePage,
  EquipmentItem,
  LabId,
  LabRoom,
  LabSettings,
  LoanStatus,
  LoanTransaction,
  PracticumSchedule,
} from '../types/lab';

interface DashboardViewProps {
  equipment: EquipmentItem[];
  transactions: LoanTransaction[];
  schedules: PracticumSchedule[];
  labs: LabRoom[];
  selectedLab: LabId;
  searchQuery: string;
  settings: LabSettings;
  onOpenScanner: () => void;
  onExportPdf: () => void;
  onOpenVerifyModal: (tx: LoanTransaction) => void;
  onOpenWhatsAppModal: (tx: LoanTransaction) => void;
  onOpenBeritaAcara: (tx: LoanTransaction) => void;
  onNavigate: (page: ActivePage) => void;
  onRefresh: () => void;
  onResetSearchAndFilters: () => void;
}

type FilterTab = 'semua' | 'Berjalan' | 'Terlambat' | 'Periksa Fisik';

export const DashboardView: React.FC<DashboardViewProps> = ({
  equipment,
  transactions,
  schedules,
  labs,
  selectedLab,
  searchQuery,
  settings,
  onOpenScanner,
  onExportPdf,
  onOpenVerifyModal,
  onOpenWhatsAppModal,
  onOpenBeritaAcara,
  onNavigate,
  onRefresh,
  onResetSearchAndFilters,
}) => {
  const [statusFilter, setStatusFilter] = useState<FilterTab>('semua');
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const [prodiFilter, setProdiFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'priority' | 'newest'>('priority');
  const [currentPage, setCurrentPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const pageSize = 5;

  // Scope by selectedLab
  const scopedEquipment = useMemo(
    () =>
      selectedLab === 'all'
        ? equipment
        : equipment.filter((item) => item.labId === selectedLab),
    [equipment, selectedLab]
  );

  const activeTransactions = useMemo(
    () =>
      transactions.filter(
        (tx) =>
          tx.status !== 'Selesai' &&
          (selectedLab === 'all' || tx.labId === selectedLab)
      ),
    [transactions, selectedLab]
  );

  // KPI Metrics
  const kpi = useMemo(() => {
    const totalUnits = scopedEquipment.reduce((acc, i) => acc + i.totalUnits, 0);
    const minorDamageUnits = scopedEquipment.reduce(
      (acc, i) => acc + i.minorDamageUnits,
      0
    );
    const readyPct =
      totalUnits > 0
        ? Math.round(((totalUnits - minorDamageUnits) / totalUnits) * 100)
        : 100;

    const borrowedUnits = activeTransactions.reduce((acc, t) => acc + t.quantity, 0);
    const runningCount = activeTransactions.filter((t) => t.status === 'Berjalan').length;
    const overdueList = activeTransactions.filter((t) => t.status === 'Terlambat');
    const overdueUnits = overdueList.reduce((acc, t) => acc + t.quantity, 0);
    const pendingList = activeTransactions.filter((t) => t.status === 'Periksa Fisik');

    return {
      totalUnits,
      minorDamageUnits,
      readyPct,
      borrowedUnits,
      activeCount: activeTransactions.length,
      runningCount,
      overdueCount: overdueList.length,
      overdueUnits,
      pendingCount: pendingList.length,
    };
  }, [scopedEquipment, activeTransactions]);

  const uniqueProdi = useMemo(() => {
    const set = new Set<string>();
    activeTransactions.forEach((t) => set.add(t.borrowerProdi));
    return Array.from(set);
  }, [activeTransactions]);

  // Filtered table rows
  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeTransactions.filter((tx) => {
      if (statusFilter !== 'semua' && tx.status !== statusFilter) return false;
      if (prodiFilter !== 'all' && tx.borrowerProdi !== prodiFilter) return false;
      if (!q) return true;
      return (
        tx.id.toLowerCase().includes(q) ||
        tx.borrowerName.toLowerCase().includes(q) ||
        tx.borrowerIdentifier.toLowerCase().includes(q) ||
        tx.borrowerProdi.toLowerCase().includes(q) ||
        tx.equipmentName.toLowerCase().includes(q) ||
        tx.barcode.toLowerCase().includes(q)
      );
    });

    if (sortOrder === 'newest') {
      return [...list].sort((a, b) => b.borrowedAtIso.localeCompare(a.borrowedAtIso));
    }
    return list;
  }, [activeTransactions, statusFilter, prodiFilter, searchQuery, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = filteredTransactions.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  // Top 4 most borrowed equipment
  const topBorrowed = useMemo(() => {
    return [...scopedEquipment]
      .sort((a, b) => b.borrowCountMonth - a.borrowCountMonth)
      .slice(0, 4);
  }, [scopedEquipment]);

  // Schedules
  const scopedSchedules = useMemo(() => {
    const list =
      selectedLab === 'all'
        ? schedules
        : schedules.filter((s) => s.labId === selectedLab);
    return list.slice(0, 3);
  }, [schedules, selectedLab]);

  const activeLabName =
    selectedLab === 'all'
      ? 'Semua Laboratorium Terpadu'
      : labs.find((l) => l.id === selectedLab)?.name ?? 'Laboratorium';

  const handleRefreshClick = () => {
    setIsRefreshing(true);
    onRefresh();
    window.setTimeout(() => setIsRefreshing(false), 350);
  };

  const renderStatusPill = (status: LoanStatus) => {
    if (status === 'Terlambat') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs bg-error-container text-error font-semibold whitespace-nowrap">
          <span className="material-symbols-outlined text-[14px]">error</span>
          Terlambat
        </span>
      );
    }
    if (status === 'Periksa Fisik') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs bg-tertiary-fixed text-tertiary font-medium whitespace-nowrap">
          <span className="material-symbols-outlined text-[14px]">fact_check</span>
          Periksa Fisik
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs bg-primary-fixed text-primary font-medium whitespace-nowrap">
        <span className="material-symbols-outlined text-[14px]">schedule</span>
        Berjalan
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* HEADER KONTEN & QUICK ACTIONS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-container-lowest p-6 rounded-lg border border-outline-variant shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[26px] sm:text-[28px] leading-9 font-display font-semibold text-on-surface tracking-tight">
              Selamat Datang di SIMPEL-LAB
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-medium bg-secondary-container/40 text-on-secondary-container">
              <span className="material-symbols-outlined text-xs">check_circle</span>
              Aktif
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-[13px] text-on-surface-variant">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base text-outline">
                calendar_today
              </span>
              Kamis, 24 Oktober 2024
            </span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base text-secondary">
                schedule
              </span>
              Jam Operasional:{' '}
              <strong className="text-on-surface">{settings.operationalHours}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Shift: <strong className="text-on-surface">{settings.shiftName}</strong>
            </span>
            {selectedLab !== 'all' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-primary">{activeLabName}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0 no-print">
          <button
            type="button"
            onClick={onExportPdf}
            className="h-10 px-4 bg-surface-container-lowest border border-outline-variant text-on-surface text-sm font-medium rounded hover:bg-surface-container-low flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg text-outline">
              picture_as_pdf
            </span>
            <span>Export Ringkasan PDF</span>
          </button>
          <button
            type="button"
            onClick={onOpenScanner}
            className="h-10 px-4 bg-primary text-on-primary text-sm font-medium rounded hover:bg-primary-container flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">qr_code_scanner</span>
            <span>Scan Barcode Alat</span>
          </button>
        </div>
      </div>

      {/* KPI METRIC CARDS (4-Columns Desktop Grid) */}
      <section
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
        aria-label="Ringkasan Metrik Laboratorium"
      >
        {/* Metric 1: Total Alat */}
        <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-on-surface-variant font-semibold tracking-wide">
              Total Alat Inventaris
            </span>
            <div className="w-9 h-9 rounded bg-surface-container-low flex items-center justify-center text-primary shrink-0">
              <span className="material-symbols-outlined text-xl">category</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-[36px] leading-[44px] font-display font-bold text-on-surface tabular-nums">
              {kpi.totalUnits}{' '}
              <span className="text-base font-semibold text-on-surface-variant">Unit</span>
            </div>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-outline-variant flex items-center justify-between text-[13px]">
            <span className="text-secondary font-medium flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">check_circle</span>
              {kpi.readyPct}% Kondisi Siap Pakai
            </span>
            <span className="text-on-surface-variant tabular-nums">
              {kpi.minorDamageUnits} Rusak Ringan
            </span>
          </div>
        </div>

        {/* Metric 2: Sedang Dipinjam */}
        <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-on-surface-variant font-semibold tracking-wide">
              Sedang Dipinjam Hari Ini
            </span>
            <div className="w-9 h-9 rounded bg-primary-fixed flex items-center justify-center text-primary shrink-0">
              <span className="material-symbols-outlined text-xl">outbox</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-[36px] leading-[44px] font-display font-bold text-primary tabular-nums">
              {kpi.borrowedUnits}{' '}
              <span className="text-base font-semibold text-on-surface-variant">Unit</span>
            </div>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-outline-variant flex items-center justify-between text-[13px]">
            <span className="text-primary-container font-medium flex items-center gap-1 tabular-nums">
              <span className="material-symbols-outlined text-sm">assignment</span>
              {kpi.activeCount} Transaksi Berjalan
            </span>
            <span className="text-on-surface-variant">+4 dari kemarin</span>
          </div>
        </div>

        {/* Metric 3: Menunggu Verifikasi */}
        <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-on-surface-variant font-semibold tracking-wide">
              Menunggu Verifikasi
            </span>
            <div className="w-9 h-9 rounded bg-secondary-fixed/50 flex items-center justify-center text-secondary shrink-0">
              <span className="material-symbols-outlined text-xl">pending_actions</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-[36px] leading-[44px] font-display font-bold text-on-surface tabular-nums">
              {kpi.pendingCount}{' '}
              <span className="text-base font-semibold text-on-surface-variant">
                Pengajuan
              </span>
            </div>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-outline-variant flex items-center justify-between text-[13px]">
            <span className="text-tertiary-container font-medium flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">inbox</span>
              Periksa Fisik Meja
            </span>
            <span className="text-on-surface-variant tabular-nums">
              {kpi.runningCount} Peminjaman Aktif
            </span>
          </div>
        </div>

        {/* Metric 4: Terlambat / Jatuh Tempo */}
        <div className="bg-surface-container-lowest rounded-lg border border-error-container p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-error font-semibold tracking-wide">
              Alat Jatuh Tempo / Lewat
            </span>
            <div className="w-9 h-9 rounded bg-error-container text-error flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">warning</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-[36px] leading-[44px] font-display font-bold text-error tabular-nums">
              {kpi.overdueUnits}{' '}
              <span className="text-base font-semibold text-on-surface-variant">Unit</span>
            </div>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-outline-variant flex items-center justify-between text-[13px]">
            <span className="text-error font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">
                notification_important
              </span>
              Perlu Tindak Lanjut
            </span>
            <span className="text-on-surface-variant tabular-nums">
              {kpi.overdueCount} Peminjam
            </span>
          </div>
        </div>
      </section>

      {/* SPLIT MAIN WORKSPACE GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* KOLOM KIRI: TABEL UTAMA PEMINJAMAN AKTIF (Spans 8 cols) */}
        <section className="xl:col-span-8 bg-surface-container-lowest rounded-lg border border-outline-variant shadow-sm overflow-hidden flex flex-col">
          {/* Table Header Controls & Filter Strip */}
          <div className="p-5 border-b border-outline-variant space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-display font-semibold text-on-surface">
                  Peminjaman Aktif &amp; Menunggu Pengembalian Hari Ini
                </h2>
                <p className="text-[13px] text-on-surface-variant">
                  Daftar sirkulasi pemakaian modul alat lab aktif oleh mahasiswa &amp; staf
                  pengajar.
                </p>
              </div>
              <div className="flex items-center gap-2 no-print shrink-0">
                <button
                  type="button"
                  onClick={handleRefreshClick}
                  className="p-2 border border-outline-variant rounded text-on-surface-variant hover:bg-surface-container-low transition-colors cursor-pointer"
                  title="Muat Ulang Data"
                  aria-label="Muat Ulang Data"
                >
                  <span
                    className={`material-symbols-outlined text-lg transition-transform duration-300 ${
                      isRefreshing ? 'rotate-180' : ''
                    }`}
                  >
                    refresh
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdvancedFilter((prev) => !prev)}
                  className={`h-9 px-3 border rounded text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    showAdvancedFilter
                      ? 'border-primary bg-primary-fixed/40 text-primary'
                      : 'border-outline-variant text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <span className="material-symbols-outlined text-base text-outline">
                    filter_list
                  </span>
                  <span>Filter Lanjutan</span>
                </button>
              </div>
            </div>

            {showAdvancedFilter && (
              <div className="p-3 bg-surface-container-low rounded-lg border border-outline-variant flex flex-wrap items-center gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <label htmlFor="prodi-filter" className="font-medium text-on-surface-variant">
                    Program Studi:
                  </label>
                  <select
                    id="prodi-filter"
                    value={prodiFilter}
                    onChange={(e) => {
                      setProdiFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="h-8 px-2.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-xs"
                  >
                    <option value="all">Semua Prodi</option>
                    {uniqueProdi.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="sort-filter" className="font-medium text-on-surface-variant">
                    Urutkan:
                  </label>
                  <select
                    id="sort-filter"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as 'priority' | 'newest')}
                    className="h-8 px-2.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface text-xs"
                  >
                    <option value="priority">Prioritas Tindakan</option>
                    <option value="newest">Pinjaman Terbaru</option>
                  </select>
                </div>

                {prodiFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setProdiFilter('all')}
                    className="text-primary font-medium hover:underline ml-auto cursor-pointer"
                  >
                    Atur Ulang Filter
                  </button>
                )}
              </div>
            )}

            {/* Segmented Status Filter */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('semua');
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  statusFilter === 'semua'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                Semua ({kpi.activeCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('Berjalan');
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  statusFilter === 'Berjalan'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                Aktif Berjalan ({kpi.runningCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('Terlambat');
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer tabular-nums ${
                  statusFilter === 'Terlambat'
                    ? 'bg-error text-on-error'
                    : 'bg-error-container/60 text-error hover:bg-error-container'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]">warning</span>
                Terlambat ({kpi.overdueCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('Periksa Fisik');
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  statusFilter === 'Periksa Fisik'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                Menunggu Validasi ({kpi.pendingCount})
              </button>
            </div>
          </div>

          {/* Data Table */}
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-background h-11 border-b border-outline-variant text-xs text-on-surface-variant">
                  <th className="px-4 font-semibold whitespace-nowrap">ID &amp; Tgl Pinjam</th>
                  <th className="px-4 font-semibold whitespace-nowrap">Peminjam (NIM/Prodi)</th>
                  <th className="px-4 font-semibold whitespace-nowrap">Alat &amp; Kode Barcode</th>
                  <th className="px-4 font-semibold whitespace-nowrap">Estimasi Kembali</th>
                  <th className="px-4 font-semibold whitespace-nowrap">Status</th>
                  <th className="px-4 font-semibold text-right whitespace-nowrap no-print">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60 text-[13px]">
                {paginatedRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center gap-2 max-w-sm mx-auto">
                        <span className="material-symbols-outlined text-3xl text-outline">
                          inventory
                        </span>
                        <p className="text-sm font-medium text-on-surface">
                          Tidak ada data peminjaman yang cocok
                        </p>
                        <p className="text-xs text-on-surface-variant">
                          Coba ubah kata kunci pencarian atau pilih filter status lainnya.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setStatusFilter('semua');
                            setProdiFilter('all');
                            onResetSearchAndFilters();
                          }}
                          className="mt-2 px-3.5 py-1.5 rounded bg-primary text-on-primary text-xs font-medium hover:bg-primary-container cursor-pointer"
                        >
                          Reset Semua Filter
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((tx) => {
                    const isOverdue = tx.status === 'Terlambat';
                    const isPhysicalCheck = tx.status === 'Periksa Fisik';

                    return (
                      <tr
                        key={tx.id}
                        className={`transition-colors ${
                          isOverdue
                            ? 'bg-error-container/5 hover:bg-error-container/10'
                            : 'hover:bg-surface-container-low'
                        }`}
                      >
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div
                            className={`font-mono text-xs font-bold tabular-nums ${
                              isOverdue
                                ? 'text-error'
                                : isPhysicalCheck
                                ? 'text-tertiary'
                                : 'text-primary'
                            }`}
                          >
                            {tx.id}
                          </div>
                          <div className="text-xs text-on-surface-variant tabular-nums">
                            {tx.borrowedAtLabel}
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="font-medium text-on-surface">{tx.borrowerName}</div>
                          <div className="text-xs text-on-surface-variant tabular-nums">
                            {tx.borrowerIdentifierType}: {tx.borrowerIdentifier} ({tx.borrowerProdi})
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="font-medium text-on-surface">
                            {tx.equipmentName}
                            {tx.quantity > 1 && (
                              <span className="ml-1.5 text-xs font-semibold text-primary tabular-nums">
                                ×{tx.quantity}
                              </span>
                            )}
                          </div>
                          <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-surface-container text-primary font-mono text-[11px]">
                            {tx.barcode}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div
                            className={`font-medium flex items-center gap-1 tabular-nums ${
                              isOverdue ? 'text-error' : 'text-on-surface'
                            }`}
                          >
                            {isOverdue && (
                              <span className="material-symbols-outlined text-sm">alarm</span>
                            )}
                            {tx.dueAtLabel}
                          </div>
                          <div
                            className={`text-xs font-medium tabular-nums ${
                              isOverdue
                                ? 'text-error font-semibold'
                                : isPhysicalCheck
                                ? 'text-tertiary font-semibold'
                                : 'text-secondary'
                            }`}
                          >
                            {tx.dueSubtext}
                          </div>
                        </td>

                        <td className="px-4 py-3.5">{renderStatusPill(tx.status)}</td>

                        <td className="px-4 py-3.5 text-right no-print">
                          <div className="flex items-center justify-end gap-1.5">
                            {isOverdue ? (
                              <button
                                type="button"
                                onClick={() => onOpenWhatsAppModal(tx)}
                                className="p-1.5 bg-surface-container-low hover:bg-secondary-fixed text-secondary font-medium rounded transition-colors cursor-pointer"
                                title="Hubungi via WhatsApp"
                                aria-label={`Hubungi ${tx.borrowerName} via WhatsApp`}
                              >
                                <span className="material-symbols-outlined text-lg">chat</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onOpenBeritaAcara(tx)}
                                className="p-1.5 text-outline hover:text-on-surface rounded hover:bg-surface-container transition-colors cursor-pointer"
                                title="Cetak Berita Acara"
                                aria-label={`Cetak Berita Acara ${tx.id}`}
                              >
                                <span className="material-symbols-outlined text-lg">print</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => onOpenVerifyModal(tx)}
                              className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                                isOverdue
                                  ? 'bg-primary text-on-primary hover:bg-primary-container shadow-sm'
                                  : isPhysicalCheck
                                  ? 'bg-secondary text-on-secondary hover:bg-on-secondary-container shadow-sm'
                                  : 'bg-surface-container hover:bg-surface-variant text-on-surface'
                              }`}
                            >
                              {isPhysicalCheck ? 'Terima Alat' : 'Verifikasi'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer Pagination */}
          <div className="p-4 bg-background border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-on-surface-variant">
            <span className="tabular-nums">
              Menampilkan{' '}
              <strong>
                {filteredTransactions.length === 0 ? 0 : (safePage - 1) * pageSize + 1} -{' '}
                {Math.min(safePage * pageSize, filteredTransactions.length)}
              </strong>{' '}
              dari <strong>{filteredTransactions.length}</strong> transaksi aktif
            </span>

            <div className="flex items-center gap-1 no-print">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              >
                Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 rounded font-semibold flex items-center justify-center tabular-nums cursor-pointer ${
                    page === safePage
                      ? 'bg-primary text-on-primary'
                      : 'border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </section>

        {/* KOLOM KANAN: SIDE WIDGETS (Spans 4 cols) */}
        <div className="xl:col-span-4 space-y-6">
          {/* WIDGET 1: ALAT PALING SERING DIPINJAM */}
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <div>
                <h3 className="text-base font-display font-semibold text-on-surface">
                  Alat Paling Sering Dipinjam
                </h3>
                <p className="text-[13px] text-on-surface-variant">
                  Statistik pemakaian bulan berjalan
                </p>
              </div>
              <span className="material-symbols-outlined text-outline">leaderboard</span>
            </div>

            <div className="mt-4 space-y-4">
              {topBorrowed.map((item, idx) => {
                const barColors = [
                  'bg-primary',
                  'bg-primary-container',
                  'bg-secondary',
                  'bg-secondary-fixed-dim',
                ];
                return (
                  <div key={item.id}>
                    <div className="flex justify-between items-center gap-2 text-[13px]">
                      <span className="font-medium text-on-surface flex items-center gap-2 min-w-0">
                        <span
                          className={`w-5 h-5 rounded text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                            idx === 0
                              ? 'bg-primary-fixed text-primary'
                              : 'bg-surface-container text-on-surface-variant'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="text-xs font-semibold text-primary whitespace-nowrap shrink-0 tabular-nums">
                        {item.borrowCountMonth}x pinjam
                      </span>
                    </div>
                    <div className="w-full bg-surface-container h-2 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className={`${barColors[idx % barColors.length]} h-full rounded-full transition-all duration-300`}
                        style={{ width: `${item.utilizationRate}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-on-surface-variant mt-1 tabular-nums">
                      <span>
                        Tersedia: {item.availableUnits} dari {item.totalUnits} unit
                      </span>
                      <span>Tingkat Utilisasi: {item.utilizationRate}%</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('laporan')}
              className="w-full mt-5 py-2 border border-outline-variant rounded text-xs font-medium text-primary hover:bg-surface-container-low transition-colors text-center cursor-pointer"
            >
              Lihat Analisis Inventaris Lengkap
            </button>
          </div>

          {/* WIDGET 2: JADWAL PRAKTIKUM & ALOKASI ALAT MENDATANG */}
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <div>
                <h3 className="text-base font-display font-semibold text-on-surface">
                  Jadwal &amp; Reservasi Alat
                </h3>
                <p className="text-[13px] text-on-surface-variant">
                  Alokasi praktikum terjadwal pekan ini
                </p>
              </div>
              <span className="material-symbols-outlined text-outline">event_note</span>
            </div>

            <div className="mt-4 space-y-3.5">
              {scopedSchedules.map((sch) => {
                const titleColor =
                  sch.accentType === 'primary'
                    ? 'text-primary'
                    : sch.accentType === 'secondary'
                    ? 'text-secondary'
                    : 'text-on-surface';

                const badgeBg =
                  sch.accentType === 'secondary'
                    ? 'bg-secondary-fixed/50 text-on-secondary-fixed-variant'
                    : sch.accentType === 'primary'
                    ? 'bg-surface-container-highest text-primary'
                    : 'bg-surface-container-highest text-on-surface-variant';

                return (
                  <div
                    key={sch.id}
                    className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-bold ${titleColor}`}>{sch.title}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 tabular-nums ${badgeBg}`}
                      >
                        {sch.timeLabel}
                      </span>
                    </div>
                    <p className="text-[13px] text-on-surface">{sch.classAndLecturer}</p>
                    <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                      <span className={`material-symbols-outlined text-sm ${titleColor}`}>
                        devices
                      </span>
                      <span>{sch.equipmentSummary}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('master-ruang')}
              className="w-full mt-4 py-2 bg-surface-container hover:bg-surface-variant text-on-surface rounded text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">calendar_month</span>
              <span>Kelola Kalender Ruang &amp; Alat</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
