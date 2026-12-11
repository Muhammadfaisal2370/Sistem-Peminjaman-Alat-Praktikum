import React, { useEffect, useState } from 'react';
import {
  Borrower,
  EquipmentItem,
  LabRoom,
  LabSettings,
  LoanTransaction,
} from '../types/lab';

/* 1. MODAL CATAT PEMINJAMAN BARU */
interface NewLoanModalProps {
  open: boolean;
  onClose: () => void;
  borrowers: Borrower[];
  equipment: EquipmentItem[];
  labs: LabRoom[];
  initialEquipmentId?: string;
  initialBorrowerId?: string;
  onCreateLoan: (payload: {
    borrowerId: string;
    equipmentId: string;
    quantity: number;
    dueAtLabel: string;
    dueSubtext: string;
    notes: string;
  }) => void;
}

export const NewLoanModal: React.FC<NewLoanModalProps> = ({
  open,
  onClose,
  borrowers,
  equipment,
  labs,
  initialEquipmentId,
  initialBorrowerId,
  onCreateLoan,
}) => {
  const availableItems = equipment.filter((e) => e.availableUnits > 0);
  const [borrowerId, setBorrowerId] = useState(
    initialBorrowerId || borrowers[0]?.id || ''
  );
  const [equipmentId, setEquipmentId] = useState(
    initialEquipmentId || availableItems[0]?.id || ''
  );
  const [quantity, setQuantity] = useState(1);
  const [durationOption, setDurationOption] = useState('Hari ini, 17:00');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (open) {
      setBorrowerId(initialBorrowerId || borrowers[0]?.id || '');
      setEquipmentId(initialEquipmentId || availableItems[0]?.id || '');
      setQuantity(1);
      setNotes('');
    }
  }, [open, initialBorrowerId, initialEquipmentId]);

  if (!open) return null;

  const selectedEquipment = equipment.find((e) => e.id === equipmentId);
  const maxQty = selectedEquipment?.availableUnits ?? 1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!borrowerId || !equipmentId) return;
    const subtextMap: Record<string, string> = {
      'Hari ini, 17:00': 'Sisa 6 Jam',
      'Besok, 12:00': 'Sisa 1 Hari',
      '26 Okt, 16:00': 'Sisa 2 Hari',
    };
    onCreateLoan({
      borrowerId,
      equipmentId,
      quantity: Math.min(Math.max(1, quantity), maxQty),
      dueAtLabel: durationOption,
      dueSubtext: subtextMap[durationOption] || 'Sisa 1 Hari',
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-loan-title"
    >
      <div className="bg-surface-container-lowest w-full max-w-xl rounded-lg border border-outline-variant shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low/50">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary">add_circle</span>
            <h2 id="new-loan-title" className="text-base font-display font-semibold text-on-surface">
              Catat Peminjaman Alat Baru
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-outline hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-on-surface-variant mb-1">
              Peminjam (Mahasiswa / Dosen)
            </label>
            <select
              value={borrowerId}
              onChange={(e) => setBorrowerId(e.target.value)}
              className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
            >
              {borrowers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} — {b.identifier} ({b.prodi})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-on-surface-variant mb-1">
              Alat Praktikum &amp; Barcode
            </label>
            <select
              value={equipmentId}
              onChange={(e) => {
                setEquipmentId(e.target.value);
                setQuantity(1);
              }}
              className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
            >
              {availableItems.map((eq) => {
                const labName = labs.find((l) => l.id === eq.labId)?.code ?? '';
                return (
                  <option key={eq.id} value={eq.id}>
                    [{eq.barcode}] {eq.name} — Tersedia {eq.availableUnits} unit ({labName})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Jumlah Unit (Maks. {maxQty})
              </label>
              <input
                type="number"
                min={1}
                max={maxQty}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Estimasi Pengembalian
              </label>
              <select
                value={durationOption}
                onChange={(e) => setDurationOption(e.target.value)}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              >
                <option value="Hari ini, 17:00">Hari ini, 17:00 WIB</option>
                <option value="Besok, 12:00">Besok, 12:00 WIB</option>
                <option value="26 Okt, 16:00">26 Okt, 16:00 WIB (2 Hari)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-on-surface-variant mb-1">
              Keperluan Praktikum / Riset
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Pengujian modul praktikum kontrol motor"
              className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
            />
          </div>

          <div className="pt-3 border-t border-outline-variant flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-outline-variant text-xs font-medium text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-primary text-on-primary text-xs font-medium hover:bg-primary-container shadow-sm cursor-pointer"
            >
              Simpan &amp; Terbitkan Transaksi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 2. MODAL VERIFIKASI PENGEMBALIAN & PERIKSA FISIK */
interface VerifyReturnModalProps {
  transaction: LoanTransaction | null;
  onClose: () => void;
  onConfirmReturn: (
    txId: string,
    condition: 'Baik & Lengkap' | 'Rusak Ringan' | 'Komponen Kurang',
    notes: string
  ) => void;
}

export const VerifyReturnModal: React.FC<VerifyReturnModalProps> = ({
  transaction,
  onClose,
  onConfirmReturn,
}) => {
  const [condition, setCondition] = useState<
    'Baik & Lengkap' | 'Rusak Ringan' | 'Komponen Kurang'
  >('Baik & Lengkap');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (transaction) {
      setCondition('Baik & Lengkap');
      setNotes('');
    }
  }, [transaction]);

  if (!transaction) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-surface-container-lowest w-full max-w-lg rounded-lg border border-outline-variant shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low/50">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-secondary">fact_check</span>
            <h2 className="text-base font-display font-semibold text-on-surface">
              Verifikasi Pengembalian Alat
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-outline hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-primary">
                {transaction.id}
              </span>
              <span className="px-2 py-0.5 rounded bg-surface-container text-primary font-mono text-[11px]">
                {transaction.barcode}
              </span>
            </div>
            <p className="text-sm font-semibold text-on-surface">
              {transaction.equipmentName} ({transaction.quantity} unit)
            </p>
            <p className="text-xs text-on-surface-variant">
              Peminjam: {transaction.borrowerName} ({transaction.borrowerIdentifier})
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-on-surface-variant mb-2">
              Hasil Pemeriksaan Kondisi Fisik
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                ['Baik & Lengkap', 'Rusak Ringan', 'Komponen Kurang'] as const
              ).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setCondition(opt)}
                  className={`py-2.5 px-3 rounded border text-xs font-medium transition-colors cursor-pointer ${
                    condition === opt
                      ? opt === 'Baik & Lengkap'
                        ? 'bg-secondary text-on-secondary border-secondary'
                        : 'bg-error text-on-error border-error'
                      : 'bg-background border-outline-variant text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-on-surface-variant mb-1">
              Catatan Laboran (Opsional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Kabel probe lengkap, fungsi layar normal."
              className="w-full p-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
            />
          </div>

          <div className="pt-3 border-t border-outline-variant flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-outline-variant text-xs font-medium text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirmReturn(transaction.id, condition, notes.trim());
                onClose();
              }}
              className="px-5 py-2 rounded bg-secondary text-on-secondary text-xs font-medium hover:bg-on-secondary-container shadow-sm cursor-pointer"
            >
              Sahkan Pengembalian
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 3. MODAL SCAN BARCODE ALAT */
interface BarcodeScannerModalProps {
  open: boolean;
  onClose: () => void;
  equipment: EquipmentItem[];
  transactions: LoanTransaction[];
  onBorrowFromScan: (equipmentId: string) => void;
  onVerifyFromScan: (tx: LoanTransaction) => void;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  open,
  onClose,
  equipment,
  transactions,
  onBorrowFromScan,
  onVerifyFromScan,
}) => {
  const [codeInput, setCodeInput] = useState('OSC-TE-014');

  if (!open) return null;

  const matchedItem = equipment.find(
    (e) => e.barcode.toLowerCase() === codeInput.trim().toLowerCase()
  );

  const activeLoanForBarcode = transactions.find(
    (t) =>
      t.barcode.toLowerCase() === codeInput.trim().toLowerCase() &&
      t.status !== 'Selesai'
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-surface-container-lowest w-full max-w-lg rounded-lg border border-outline-variant shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low/50">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary">qr_code_scanner</span>
            <h2 className="text-base font-display font-semibold text-on-surface">
              Pemindai Barcode / QR Aset Lab
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-outline hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col items-center text-center gap-2">
            <span className="material-symbols-outlined text-4xl text-primary">
              barcode_reader
            </span>
            <p className="text-xs text-on-surface-variant">
              Arahkan scanner fisik ke label barcode aset atau ketik kode aset secara langsung di
              bawah ini.
            </p>
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Masukkan kode barcode (mis. OSC-TE-014)..."
              className="w-full h-10 px-3 mt-1 rounded border border-primary/40 bg-surface-container-lowest font-mono text-sm text-center font-semibold text-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-on-surface-variant mr-1">Uji cepat kode:</span>
            {['OSC-TE-014', 'SPA-RIG-002', 'MIC-BIO-003', 'KIT-IOT-028'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setCodeInput(sample)}
                className="px-2 py-1 rounded bg-surface-container hover:bg-surface-variant font-mono text-[11px] text-primary cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>

          {matchedItem ? (
            <div className="p-4 rounded-lg border border-outline-variant bg-background space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-primary">
                    {matchedItem.barcode}
                  </span>
                  <h3 className="text-sm font-semibold text-on-surface">
                    {matchedItem.name}
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    {matchedItem.category} · {matchedItem.locationRack}
                  </p>
                </div>
                <span className="text-xs font-semibold text-secondary tabular-nums">
                  {matchedItem.availableUnits} / {matchedItem.totalUnits} tersedia
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-outline-variant">
                <button
                  type="button"
                  disabled={matchedItem.availableUnits === 0}
                  onClick={() => {
                    onClose();
                    onBorrowFromScan(matchedItem.id);
                  }}
                  className="px-3.5 py-2 rounded bg-primary text-on-primary text-xs font-medium hover:bg-primary-container disabled:opacity-40 cursor-pointer"
                >
                  Pinjamkan Unit Ini
                </button>
                {activeLoanForBarcode && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onVerifyFromScan(activeLoanForBarcode);
                    }}
                    className="px-3.5 py-2 rounded bg-secondary text-on-secondary text-xs font-medium hover:bg-on-secondary-container cursor-pointer"
                  >
                    Verifikasi Pengembalian ({activeLoanForBarcode.id})
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-lg border border-outline-variant text-center text-xs text-on-surface-variant">
              Kode barcode tidak ditemukan dalam katalog aset SIMPEL-LAB.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* 4. MODAL PENGINGAT WHATSAPP */
interface WhatsAppReminderModalProps {
  transaction: LoanTransaction | null;
  onClose: () => void;
  onCopied: () => void;
}

export const WhatsAppReminderModal: React.FC<WhatsAppReminderModalProps> = ({
  transaction,
  onClose,
  onCopied,
}) => {
  if (!transaction) return null;

  const message = `Yth. Sdr/i ${transaction.borrowerName} (${transaction.borrowerIdentifierType}: ${transaction.borrowerIdentifier}),\n\nKami dari UPT Laboratorium Terpadu (SIMPEL-LAB) menginformasikan bahwa peminjaman alat berikut telah melewati batas waktu pengembalian:\n• ID Transaksi: ${transaction.id}\n• Alat: ${transaction.equipmentName} (${transaction.barcode})\n• Batas Kembali: ${transaction.dueAtLabel} (${transaction.dueSubtext})\n\nMohon segera mengembalikan unit ke meja laboran untuk proses pemeriksaan fisik. Terima kasih.`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      // Fallback ignored if clipboard blocked
    }
    onCopied();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-surface-container-lowest w-full max-w-lg rounded-lg border border-outline-variant shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low/50">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-secondary">chat</span>
            <h2 className="text-base font-display font-semibold text-on-surface">
              Pengingat Pengembalian via WhatsApp
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-outline hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="text-xs text-on-surface-variant">
            Tujuan: <strong className="text-on-surface">{transaction.borrowerName}</strong> (
            <span className="font-mono">{transaction.borrowerPhone}</span>)
          </div>

          <pre className="p-4 rounded-lg bg-background border border-outline-variant text-xs text-on-surface whitespace-pre-wrap font-sans leading-relaxed">
            {message}
          </pre>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-outline-variant text-xs font-medium text-on-surface cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="px-5 py-2 rounded bg-secondary text-on-secondary text-xs font-medium hover:bg-on-secondary-container cursor-pointer flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-base">content_copy</span>
              <span>Salin Pesan Pengingat</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 5. MODAL CETAK BERITA ACARA */
interface BeritaAcaraModalProps {
  transaction: LoanTransaction | null;
  settings: LabSettings;
  labs: LabRoom[];
  onClose: () => void;
  onPrint: () => void;
}

export const BeritaAcaraModal: React.FC<BeritaAcaraModalProps> = ({
  transaction,
  settings,
  labs,
  onClose,
  onPrint,
}) => {
  if (!transaction) return null;

  const labName = labs.find((l) => l.id === transaction.labId)?.name ?? 'Laboratorium Terpadu';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-surface-container-lowest w-full max-w-2xl rounded-lg border border-outline-variant shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low/50 no-print">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary">description</span>
            <h2 className="text-base font-display font-semibold text-on-surface">
              Berita Acara Sirkulasi Alat Praktikum
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-outline hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-8 space-y-5 text-sm text-on-surface">
          <div className="border-b-2 border-primary pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-display font-bold text-primary">SIMPEL-LAB</h3>
              <p className="text-xs text-on-surface-variant">
                Unit Pelaksana Teknis Laboratorium Terpadu · {labName}
              </p>
            </div>
            <div className="text-right">
              <div className="font-mono text-xs font-bold text-primary">
                {transaction.id}
              </div>
              <div className="text-xs text-on-surface-variant">
                {transaction.borrowedAtLabel}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <p className="text-on-surface-variant">Identitas Peminjam</p>
              <p className="font-semibold text-on-surface text-sm">
                {transaction.borrowerName}
              </p>
              <p className="font-mono">
                {transaction.borrowerIdentifierType}: {transaction.borrowerIdentifier}
              </p>
              <p>{transaction.borrowerProdi}</p>
            </div>
            <div className="space-y-1">
              <p className="text-on-surface-variant">Detail Inventaris</p>
              <p className="font-semibold text-on-surface text-sm">
                {transaction.equipmentName}
              </p>
              <p className="font-mono">
                Kode: {transaction.barcode} · Jumlah: {transaction.quantity} Unit
              </p>
              <p>Batas Kembali: {transaction.dueAtLabel}</p>
            </div>
          </div>

          {transaction.notes && (
            <div className="p-3 rounded bg-background border border-outline-variant text-xs">
              <strong>Catatan Keperluan:</strong> {transaction.notes}
            </div>
          )}

          <div className="grid grid-cols-2 gap-8 pt-6 text-xs text-center">
            <div>
              <p className="text-on-surface-variant mb-12">Peminjam,</p>
              <p className="font-semibold underline">{transaction.borrowerName}</p>
            </div>
            <div>
              <p className="text-on-surface-variant mb-12">Petugas Laboran,</p>
              <p className="font-semibold underline">{settings.officerName}</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-background border-t border-outline-variant flex justify-end gap-2.5 no-print">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-outline-variant text-xs font-medium text-on-surface cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="px-5 py-2 rounded bg-primary text-on-primary text-xs font-medium hover:bg-primary-container flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">print</span>
            <span>Cetak Dokumen</span>
          </button>
        </div>
      </div>
    </div>
  );
};
