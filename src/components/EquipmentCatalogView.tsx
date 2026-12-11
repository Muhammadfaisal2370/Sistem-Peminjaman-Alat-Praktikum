import React, { useMemo, useState } from 'react';
import {
  EquipmentCondition,
  EquipmentItem,
  LabId,
  LabRoom,
} from '../types/lab';

interface EquipmentCatalogViewProps {
  equipment: EquipmentItem[];
  labs: LabRoom[];
  selectedLab: LabId;
  searchQuery: string;
  onAddEquipment: (item: Omit<EquipmentItem, 'id' | 'borrowCountMonth' | 'utilizationRate'>) => void;
  onUpdateCondition: (id: string, condition: EquipmentCondition) => void;
  onQuickBorrow: (equipmentId: string) => void;
}

export const EquipmentCatalogView: React.FC<EquipmentCatalogViewProps> = ({
  equipment,
  labs,
  selectedLab,
  searchQuery,
  onAddEquipment,
  onUpdateCondition,
  onQuickBorrow,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [conditionFilter, setConditionFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newBarcode, setNewBarcode] = useState('');
  const [newCategory, setNewCategory] = useState('Instrumentasi Ukur');
  const [newLabId, setNewLabId] = useState<Exclude<LabId, 'all'>>('lab-elektronika');
  const [newTotalUnits, setNewTotalUnits] = useState(5);
  const [newRack, setNewRack] = useState('Rak A-02');

  const categories = useMemo(() => {
    const set = new Set<string>();
    equipment.forEach((e) => set.add(e.category));
    return Array.from(set);
  }, [equipment]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return equipment.filter((item) => {
      if (selectedLab !== 'all' && item.labId !== selectedLab) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (conditionFilter !== 'all' && item.condition !== conditionFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.barcode.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.locationRack.toLowerCase().includes(q)
      );
    });
  }, [equipment, selectedLab, categoryFilter, conditionFilter, searchQuery]);

  const getLabName = (labId: string) =>
    labs.find((l) => l.id === labId)?.name ?? labId;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newBarcode.trim()) return;
    onAddEquipment({
      name: newName.trim(),
      barcode: newBarcode.trim().toUpperCase(),
      category: newCategory,
      labId: newLabId,
      totalUnits: Math.max(1, Number(newTotalUnits) || 1),
      availableUnits: Math.max(1, Number(newTotalUnits) || 1),
      minorDamageUnits: 0,
      condition: 'Siap Pakai',
      locationRack: newRack.trim() || 'Rak Utama',
    });
    setNewName('');
    setNewBarcode('');
    setNewTotalUnits(5);
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-container-lowest p-6 rounded-lg border border-outline-variant shadow-sm">
        <div>
          <h1 className="text-2xl font-display font-semibold text-on-surface tracking-tight">
            Daftar Alat &amp; Sensor Laboratorium
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Master inventaris unit praktikum, kode barcode aset, lokasi rak, dan status
            kelaikan pakai.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="h-10 px-4 bg-primary hover:bg-primary-container text-on-primary text-sm font-medium rounded flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-lg">
            {showAddForm ? 'close' : 'add'}
          </span>
          <span>{showAddForm ? 'Tutup Form' : 'Tambah Alat Baru'}</span>
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-surface-container-lowest p-6 rounded-lg border border-primary/30 shadow-sm space-y-4"
        >
          <h2 className="text-base font-display font-semibold text-on-surface">
            Registrasi Unit Alat Baru
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Nama Alat / Modul *
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Contoh: Function Generator Tektronix AFG1022"
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Kode Barcode Aset *
              </label>
              <input
                type="text"
                required
                value={newBarcode}
                onChange={(e) => setNewBarcode(e.target.value)}
                placeholder="Contoh: FGN-TEK-018"
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm font-mono text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Laboratorium
              </label>
              <select
                value={newLabId}
                onChange={(e) => setNewLabId(e.target.value as Exclude<LabId, 'all'>)}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              >
                {labs.map((lab) => (
                  <option key={lab.id} value={lab.id}>
                    {lab.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Kategori
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              >
                <option value="Instrumentasi Ukur">Instrumentasi Ukur</option>
                <option value="Mikrokontroler & IoT">Mikrokontroler &amp; IoT</option>
                <option value="Optik & Biomedis">Optik &amp; Biomedis</option>
                <option value="Perangkat Jaringan">Perangkat Jaringan</option>
                <option value="Mekatronika & Aktuator">Mekatronika &amp; Aktuator</option>
                <option value="Frekuensi & RF">Frekuensi &amp; RF</option>
                <option value="Peralatan Perakitan">Peralatan Perakitan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Jumlah Unit
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={newTotalUnits}
                onChange={(e) => setNewTotalUnits(Number(e.target.value))}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Lokasi Rak / Lemari
              </label>
              <input
                type="text"
                value={newRack}
                onChange={(e) => setNewRack(e.target.value)}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded border border-outline-variant text-xs font-medium text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary text-xs font-medium hover:bg-primary-container cursor-pointer"
            >
              Simpan Alat ke Inventaris
            </button>
          </div>
        </form>
      )}

      {/* Filter & Table Card */}
      <div className="bg-surface-container-lowest rounded-lg border border-outline-variant shadow-sm overflow-hidden">
        <div className="p-5 border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter Kategori Alat"
              className="h-9 px-3 rounded border border-outline-variant bg-background text-xs font-medium text-on-surface"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value)}
              aria-label="Filter Kondisi Alat"
              className="h-9 px-3 rounded border border-outline-variant bg-background text-xs font-medium text-on-surface"
            >
              <option value="all">Semua Kondisi</option>
              <option value="Siap Pakai">Siap Pakai</option>
              <option value="Rusak Ringan">Rusak Ringan</option>
              <option value="Perlu Kalibrasi">Perlu Kalibrasi</option>
            </select>
          </div>
          <span className="text-xs text-on-surface-variant tabular-nums">
            Menampilkan <strong>{filtered.length}</strong> jenis alat
          </span>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-background h-11 border-b border-outline-variant text-xs text-on-surface-variant">
                <th className="px-4 font-semibold">Barcode &amp; Rak</th>
                <th className="px-4 font-semibold">Nama Alat &amp; Kategori</th>
                <th className="px-4 font-semibold">Laboratorium</th>
                <th className="px-4 font-semibold">Ketersediaan</th>
                <th className="px-4 font-semibold">Status Kondisi</th>
                <th className="px-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60 text-[13px]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-block px-2 py-0.5 rounded bg-surface-container text-primary font-mono text-xs font-semibold">
                      {item.barcode}
                    </span>
                    <div className="text-xs text-on-surface-variant mt-1">{item.locationRack}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-on-surface">{item.name}</div>
                    <div className="text-xs text-on-surface-variant">{item.category}</div>
                  </td>
                  <td className="px-4 py-3.5 text-on-surface-variant">
                    {getLabName(item.labId)}
                  </td>
                  <td className="px-4 py-3.5 tabular-nums">
                    <div className="font-semibold text-on-surface">
                      {item.availableUnits} / {item.totalUnits} Unit
                    </div>
                    <div className="w-28 bg-surface-container h-1.5 rounded-full mt-1 overflow-hidden">
                      <div
                        className="bg-primary h-full rounded-full"
                        style={{
                          width: `${Math.round(
                            (item.availableUnits / Math.max(1, item.totalUnits)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={item.condition}
                      onChange={(e) =>
                        onUpdateCondition(item.id, e.target.value as EquipmentCondition)
                      }
                      aria-label={`Ubah kondisi ${item.name}`}
                      className={`h-8 px-2.5 rounded text-xs font-medium border cursor-pointer ${
                        item.condition === 'Siap Pakai'
                          ? 'bg-secondary-container/40 border-secondary/30 text-on-secondary-container'
                          : item.condition === 'Rusak Ringan'
                          ? 'bg-tertiary-fixed border-tertiary/30 text-tertiary'
                          : 'bg-error-container/60 border-error/30 text-error'
                      }`}
                    >
                      <option value="Siap Pakai">Siap Pakai</option>
                      <option value="Rusak Ringan">Rusak Ringan</option>
                      <option value="Perlu Kalibrasi">Perlu Kalibrasi</option>
                    </select>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      disabled={item.availableUnits === 0}
                      onClick={() => onQuickBorrow(item.id)}
                      className="px-3 py-1.5 rounded bg-primary text-on-primary text-xs font-medium hover:bg-primary-container disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                    >
                      Pinjamkan
                    </button>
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
