import React, { useMemo } from 'react';
import { EquipmentItem, LabId, LabRoom, LoanTransaction } from '../types/lab';

interface ReportsViewProps {
  equipment: EquipmentItem[];
  transactions: LoanTransaction[];
  labs: LabRoom[];
  selectedLab: LabId;
  onExportPdf: () => void;
  onNotify: (title: string, detail?: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  equipment,
  transactions,
  labs,
  selectedLab,
  onExportPdf,
  onNotify,
}) => {
  const scopedEquipment = useMemo(
    () =>
      selectedLab === 'all'
        ? equipment
        : equipment.filter((e) => e.labId === selectedLab),
    [equipment, selectedLab]
  );

  const labStats = useMemo(() => {
    return labs.map((lab) => {
      const items = equipment.filter((e) => e.labId === lab.id);
      const totalUnits = items.reduce((a, b) => a + b.totalUnits, 0);
      const availableUnits = items.reduce((a, b) => a + b.availableUnits, 0);
      const borrowedUnits = totalUnits - availableUnits;
      const borrowsMonth = items.reduce((a, b) => a + b.borrowCountMonth, 0);
      const avgUtil =
        items.length > 0
          ? Math.round(items.reduce((a, b) => a + b.utilizationRate, 0) / items.length)
          : 0;
      return {
        ...lab,
        totalUnits,
        availableUnits,
        borrowedUnits,
        borrowsMonth,
        avgUtil,
      };
    });
  }, [equipment, labs]);

  const topItems = useMemo(
    () =>
      [...scopedEquipment]
        .sort((a, b) => b.borrowCountMonth - a.borrowCountMonth)
        .slice(0, 8),
    [scopedEquipment]
  );

  const overdueTransactions = useMemo(
    () =>
      transactions.filter(
        (t) =>
          t.status === 'Terlambat' &&
          (selectedLab === 'all' || t.labId === selectedLab)
      ),
    [transactions, selectedLab]
  );

  const handleExportCsv = () => {
    const headers = [
      'Barcode',
      'Nama Alat',
      'Kategori',
      'Total Unit',
      'Tersedia',
      'Rusak Ringan',
      'Frekuensi Pinjam Bulan Ini',
      'Utilisasi (%)',
      'Kondisi',
    ];
    const rows = scopedEquipment.map((item) => [
      item.barcode,
      `"${item.name.replace(/"/g, '""')}"`,
      `"${item.category}"`,
      item.totalUnits,
      item.availableUnits,
      item.minorDamageUnits,
      item.borrowCountMonth,
      item.utilizationRate,
      item.condition,
    ]);
    const csvContent =
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'laporan-inventaris-simpel-lab.csv';
    link.click();
    URL.revokeObjectURL(url);
    onNotify('Ekspor CSV Berhasil', 'File laporan-inventaris-simpel-lab.csv telah diunduh.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-container-lowest p-6 rounded-lg border border-outline-variant shadow-sm">
        <div>
          <h1 className="text-2xl font-display font-semibold text-on-surface tracking-tight">
            Laporan &amp; Analisis Utilisasi Inventaris
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Ringkasan pemakaian peralatan praktikum per laboratorium, tingkat kesiapan aset, dan
            audit keterlambatan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0 no-print">
          <button
            type="button"
            onClick={handleExportCsv}
            className="h-10 px-4 bg-surface-container-lowest border border-outline-variant text-on-surface text-sm font-medium rounded hover:bg-surface-container-low flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg text-secondary">download</span>
            <span>Unduh CSV Inventaris</span>
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            className="h-10 px-4 bg-primary text-on-primary text-sm font-medium rounded hover:bg-primary-container flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">picture_as_pdf</span>
            <span>Cetak Laporan PDF</span>
          </button>
        </div>
      </div>

      {/* Lab Utilization Comparison */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {labStats.map((lab) => (
          <div
            key={lab.id}
            className="bg-surface-container-lowest rounded-lg border border-outline-variant p-5 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-surface-container text-primary font-mono text-xs font-bold">
                {lab.code}
              </span>
              <span className="text-xs font-semibold text-secondary tabular-nums">
                Utilisasi {lab.avgUtil}%
              </span>
            </div>
            <h2 className="text-sm font-display font-semibold text-on-surface">
              {lab.name}
            </h2>
            <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
              <div
                className="bg-primary h-full rounded-full"
                style={{ width: `${lab.avgUtil}%` }}
              />
            </div>
            <div className="pt-2 border-t border-outline-variant flex items-center justify-between text-xs text-on-surface-variant tabular-nums">
              <span>{lab.totalUnits} Total Unit</span>
              <span>{lab.borrowsMonth}x Peminjaman/bln</span>
            </div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Top Utilization Table */}
        <div className="xl:col-span-8 bg-surface-container-lowest rounded-lg border border-outline-variant shadow-sm overflow-hidden">
          <div className="p-5 border-b border-outline-variant">
            <h2 className="text-base font-display font-semibold text-on-surface">
              Peringkat Utilisasi Alat Praktikum Tertinggi
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-background h-10 border-b border-outline-variant text-xs text-on-surface-variant">
                  <th className="px-4 font-semibold">Kode</th>
                  <th className="px-4 font-semibold">Nama Alat</th>
                  <th className="px-4 font-semibold text-right">Dipinjam / Bln</th>
                  <th className="px-4 font-semibold text-right">Unit Siap</th>
                  <th className="px-4 font-semibold text-right">Utilisasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60 text-[13px] tabular-nums">
                {topItems.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-container-low">
                    <td className="px-4 py-3 font-mono text-xs text-primary font-semibold">
                      {item.barcode}
                    </td>
                    <td className="px-4 py-3 font-medium text-on-surface">{item.name}</td>
                    <td className="px-4 py-3 text-right font-semibold text-primary">
                      {item.borrowCountMonth}x
                    </td>
                    <td className="px-4 py-3 text-right text-on-surface-variant">
                      {item.availableUnits} / {item.totalUnits}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-on-surface">
                      {item.utilizationRate}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Overdue Audit */}
        <div className="xl:col-span-4 bg-surface-container-lowest rounded-lg border border-outline-variant shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
            <div>
              <h3 className="text-base font-display font-semibold text-on-surface">
                Audit Keterlambatan Aktif
              </h3>
              <p className="text-xs text-on-surface-variant">
                Rekap peminjaman melewati batas waktu
              </p>
            </div>
            <span className="px-2 py-0.5 rounded bg-error-container text-error text-xs font-bold tabular-nums">
              {overdueTransactions.length} Kasus
            </span>
          </div>

          {overdueTransactions.length === 0 ? (
            <div className="py-8 text-center text-xs text-on-surface-variant">
              Tidak ada alat yang terlambat dikembalikan pada cakupan ini.
            </div>
          ) : (
            <div className="space-y-3">
              {overdueTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="p-3.5 rounded-lg bg-error-container/15 border border-error-container space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-error">{tx.id}</span>
                    <span className="text-xs font-semibold text-error">{tx.dueSubtext}</span>
                  </div>
                  <p className="text-xs font-semibold text-on-surface">{tx.borrowerName}</p>
                  <p className="text-xs text-on-surface-variant">
                    {tx.equipmentName} ({tx.barcode})
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
