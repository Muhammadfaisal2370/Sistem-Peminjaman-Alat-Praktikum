import React, { useState } from 'react';
import { LabSettings } from '../types/lab';

interface SettingsHelpViewProps {
  settings: LabSettings;
  onSaveSettings: (updated: LabSettings) => void;
  onResetDemoData: () => void;
}

export const SettingsHelpView: React.FC<SettingsHelpViewProps> = ({
  settings,
  onSaveSettings,
  onResetDemoData,
}) => {
  const [form, setForm] = useState<LabSettings>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface-container-lowest p-6 rounded-lg border border-outline-variant shadow-sm">
        <h1 className="text-2xl font-display font-semibold text-on-surface tracking-tight">
          Pengaturan Operasional &amp; Panduan Petugas
        </h1>
        <p className="text-sm text-on-surface-variant mt-1">
          Konfigurasi jam operasional laboratorium, kebijakan durasi peminjaman, serta Standar
          Operasional Prosedur (SOP) petugas jaga.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Settings Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-7 bg-surface-container-lowest rounded-lg border border-outline-variant p-6 shadow-sm space-y-5"
        >
          <h2 className="text-base font-display font-semibold text-on-surface pb-3 border-b border-outline-variant">
            Kebijakan Sirkulasi &amp; Petugas Jaga
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Nama Petugas Laboran Aktif
              </label>
              <input
                type="text"
                value={form.officerName}
                onChange={(e) => setForm({ ...form, officerName: e.target.value })}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Jabatan / Peran
              </label>
              <input
                type="text"
                value={form.officerRole}
                onChange={(e) => setForm({ ...form, officerRole: e.target.value })}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Shift Berjalan
              </label>
              <select
                value={form.shiftName}
                onChange={(e) =>
                  setForm({
                    ...form,
                    shiftName: e.target.value as LabSettings['shiftName'],
                  })
                }
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              >
                <option value="Petugas Pagi">Petugas Pagi (07.30 - 13.00 WIB)</option>
                <option value="Petugas Siang">Petugas Siang (13.00 - 17.00 WIB)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Jam Operasional Lab
              </label>
              <input
                type="text"
                value={form.operationalHours}
                onChange={(e) => setForm({ ...form, operationalHours: e.target.value })}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Batas Pinjam Mahasiswa (Hari)
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={form.maxLoanDaysStudent}
                onChange={(e) =>
                  setForm({ ...form, maxLoanDaysStudent: Number(e.target.value) })
                }
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Batas Pinjam Dosen / Riset (Hari)
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={form.maxLoanDaysLecturer}
                onChange={(e) =>
                  setForm({ ...form, maxLoanDaysLecturer: Number(e.target.value) })
                }
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface tabular-nums"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onResetDemoData}
              className="px-4 py-2 rounded border border-error/40 text-xs font-medium text-error hover:bg-error-container/30 cursor-pointer"
            >
              Reset Data Simulasi Awal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded bg-primary text-on-primary text-xs font-medium hover:bg-primary-container shadow-sm cursor-pointer"
            >
              Simpan Pengaturan
            </button>
          </div>
        </form>

        {/* SOP & Panduan Petugas */}
        <div className="xl:col-span-5 bg-surface-container-lowest rounded-lg border border-outline-variant p-6 shadow-sm space-y-4">
          <h2 className="text-base font-display font-semibold text-on-surface pb-3 border-b border-outline-variant">
            SOP Peminjaman &amp; Buku Panduan Petugas
          </h2>

          <div className="space-y-3 text-[13px] text-on-surface-variant leading-relaxed">
            <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant/80">
              <h3 className="font-semibold text-on-surface mb-1">
                01. Verifikasi Identitas &amp; Barcode Alat
              </h3>
              <p>
                Pastikan peminjam menunjukkan KTM/kartu pegawai aktif dan petugas memindai kode
                barcode aset sebelum menyerahkan unit praktikum.
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant/80">
              <h3 className="font-semibold text-on-surface mb-1">
                02. Pemeriksaan Fisik Pengembalian
              </h3>
              <p>
                Setiap alat berstatus &ldquo;Periksa Fisik&rdquo; wajib dicek kelengkapan probe,
                adaptor daya, dan fungsi dasar sebelum menekan tombol &ldquo;Terima Alat&rdquo;.
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant/80">
              <h3 className="font-semibold text-on-surface mb-1">
                03. Tindak Lanjut Keterlambatan
              </h3>
              <p>
                Peminjaman melewati batas waktu ditandai merah secara otomatis. Kirimkan pengingat
                WhatsApp resmi melalui tombol aksi pada baris transaksi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
