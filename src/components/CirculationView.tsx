import React, { useMemo, useState } from 'react';
import { LabId, LoanStatus, LoanTransaction } from '../types/lab';

interface CirculationViewProps {
  transactions: LoanTransaction[];
  selectedLab: LabId;
  searchQuery: string;
  onOpenNewLoan: () => void;
  onOpenVerifyModal: (tx: LoanTransaction) => void;
  onMarkReadyForCheck: (txId: string) => void;
  onOpenWhatsAppModal: (tx: LoanTransaction) => void;
  onOpenBeritaAcara: (tx: LoanTransaction) => void;
}

export const CirculationView: React.FC<CirculationViewProps> = ({
  transactions,
  selectedLab,
  searchQuery,
  onOpenNewLoan,
  onOpenVerifyModal,
  onMarkReadyForCheck,
  onOpenWhatsAppModal,
  onOpenBeritaAcara,
}) => {
  const [tab, setTab] = useState<'all' | LoanStatus>('all');

  const scoped = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (selectedLab !== 'all' && tx.labId !== selectedLab) return false;
      if (tab !== 'all' && tx.status !== tab) return false;
      if (!q) return true;
      return (
        tx.id.toLowerCase().includes(q) ||
        tx.borrowerName.toLowerCase().includes(q) ||
        tx.borrowerIdentifier.toLowerCase().includes(q) ||
        tx.equipmentName.toLowerCase().includes(q) ||
        tx.barcode.toLowerCase().includes(q)
      );
    });
  }, [transactions, selectedLab, tab, searchQuery]);

  const counts = useMemo(() => {
    const base =
      selectedLab === 'all'
        ? transactions
        : transactions.filter((t) => t.labId === selectedLab);
    return {
      all: base.length,
      Terlambat: base.filter((t) => t.status === 'Terlambat').length,
      Berjalan: base.filter((t) => t.status === 'Berjalan').length,
      'Periksa Fisik': base.filter((t) => t.status === 'Periksa Fisik').length,
      Selesai: base.filter((t) => t.status === 'Selesai').length,
    };
  }, [transactions, selectedLab]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-container-lowest p-6 rounded-lg border border-outline-variant shadow-sm">
        <div>
          <h1 className="text-2xl font-display font-semibold text-on-surface tracking-tight">
            Sirkulasi Peminjaman &amp; Pengembalian
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Log lengkap transaksi keluar-masuk alat praktikum beserta status pemeriksaan fisik
            dan riwayat pengembalian.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewLoan}
          className="h-10 px-4 bg-primary hover:bg-primary-container text-on-primary text-sm font-medium rounded flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-lg">add_circle</span>
          <span>Catat Peminjaman Baru</span>
        </button>
      </div>

      <div className="bg-surface-container-lowest rounded-lg border border-outline-variant shadow-sm overflow-hidden">
        <div className="p-5 border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `Semua (${counts.all})` },
                { id: 'Terlambat', label: `Terlambat (${counts.Terlambat})` },
                { id: 'Berjalan', label: `Berjalan (${counts.Berjalan})` },
                { id: 'Periksa Fisik', label: `Periksa Fisik (${counts['Periksa Fisik']})` },
                { id: 'Selesai', label: `Selesai (${counts.Selesai})` },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                  tab === item.id
                    ? item.id === 'Terlambat'
                      ? 'bg-error text-on-error'
                      : 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-background h-11 border-b border-outline-variant text-xs text-on-surface-variant">
                <th className="px-4 font-semibold">ID &amp; Waktu Pinjam</th>
                <th className="px-4 font-semibold">Peminjam</th>
                <th className="px-4 font-semibold">Alat &amp; Qty</th>
                <th className="px-4 font-semibold">Batas Kembali</th>
                <th className="px-4 font-semibold">Status</th>
                <th className="px-4 font-semibold text-right">Aksi Petugas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60 text-[13px]">
              {scoped.map((tx) => (
                <tr key={tx.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="font-mono text-xs font-bold text-primary tabular-nums">
                      {tx.id}
                    </div>
                    <div className="text-xs text-on-surface-variant tabular-nums">
                      {tx.borrowedAtLabel}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-on-surface">{tx.borrowerName}</div>
                    <div className="text-xs text-on-surface-variant tabular-nums">
                      {tx.borrowerIdentifierType}: {tx.borrowerIdentifier} · {tx.borrowerProdi}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-on-surface">
                      {tx.equipmentName}{' '}
                      <span className="text-primary font-semibold tabular-nums">
                        ({tx.quantity} unit)
                      </span>
                    </div>
                    <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-surface-container text-primary font-mono text-[11px]">
                      {tx.barcode}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="font-medium text-on-surface tabular-nums">
                      {tx.dueAtLabel}
                    </div>
                    <div className="text-xs text-on-surface-variant">{tx.dueSubtext}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-semibold ${
                        tx.status === 'Terlambat'
                          ? 'bg-error-container text-error'
                          : tx.status === 'Periksa Fisik'
                          ? 'bg-tertiary-fixed text-tertiary'
                          : tx.status === 'Selesai'
                          ? 'bg-secondary-container/40 text-on-secondary-container'
                          : 'bg-primary-fixed text-primary'
                      }`}
                    >
                      {tx.status}
                    </span>
                    {tx.returnCondition && (
                      <div className="text-[11px] text-on-surface-variant mt-1">
                        Kondisi: {tx.returnCondition}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenBeritaAcara(tx)}
                        className="p-1.5 text-outline hover:text-on-surface rounded hover:bg-surface-container cursor-pointer"
                        title="Cetak Berita Acara"
                      >
                        <span className="material-symbols-outlined text-lg">print</span>
                      </button>

                      {tx.status === 'Terlambat' && (
                        <button
                          type="button"
                          onClick={() => onOpenWhatsAppModal(tx)}
                          className="p-1.5 bg-surface-container-low hover:bg-secondary-fixed text-secondary rounded cursor-pointer"
                          title="Kirim Pengingat WhatsApp"
                        >
                          <span className="material-symbols-outlined text-lg">chat</span>
                        </button>
                      )}

                      {tx.status === 'Berjalan' && (
                        <button
                          type="button"
                          onClick={() => onMarkReadyForCheck(tx.id)}
                          className="px-2.5 py-1.5 rounded border border-outline-variant text-xs font-medium text-on-surface hover:bg-surface-container cursor-pointer whitespace-nowrap"
                        >
                          Ajukan Kembali
                        </button>
                      )}

                      {tx.status !== 'Selesai' && (
                        <button
                          type="button"
                          onClick={() => onOpenVerifyModal(tx)}
                          className="px-2.5 py-1.5 rounded bg-primary text-on-primary text-xs font-medium hover:bg-primary-container cursor-pointer whitespace-nowrap"
                        >
                          {tx.status === 'Periksa Fisik' ? 'Terima Alat' : 'Verifikasi'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
