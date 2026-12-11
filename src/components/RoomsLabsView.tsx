import React, { useState } from 'react';
import { LabId, LabRoom, PracticumSchedule } from '../types/lab';

interface RoomsLabsViewProps {
  labs: LabRoom[];
  schedules: PracticumSchedule[];
  onToggleLabStatus: (labId: LabRoom['id'], status: LabRoom['status']) => void;
  onAddSchedule: (schedule: Omit<PracticumSchedule, 'id'>) => void;
  onDeleteSchedule: (id: string) => void;
}

export const RoomsLabsView: React.FC<RoomsLabsViewProps> = ({
  labs,
  schedules,
  onToggleLabStatus,
  onAddSchedule,
  onDeleteSchedule,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [timeLabel, setTimeLabel] = useState('');
  const [classAndLecturer, setClassAndLecturer] = useState('');
  const [equipmentSummary, setEquipmentSummary] = useState('');
  const [labId, setLabId] = useState<Exclude<LabId, 'all'>>('lab-elektronika');
  const [participantCount, setParticipantCount] = useState(30);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !timeLabel.trim()) return;
    onAddSchedule({
      title: title.trim(),
      timeLabel: timeLabel.trim(),
      classAndLecturer: classAndLecturer.trim() || 'Kelas Praktikum Reguler',
      equipmentSummary: equipmentSummary.trim() || 'Reservasi: Paket Modul Standar',
      labId,
      accentType: labId === 'lab-biomedis' ? 'secondary' : 'primary',
      participantCount: Math.max(1, participantCount),
    });
    setTitle('');
    setTimeLabel('');
    setClassAndLecturer('');
    setEquipmentSummary('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-container-lowest p-6 rounded-lg border border-outline-variant shadow-sm">
        <div>
          <h1 className="text-2xl font-display font-semibold text-on-surface tracking-tight">
            Ruang &amp; Laboratorium Terpadu
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Pemantauan kapasitas ruang praktikum, penanggung jawab lab, dan kalender reservasi alat.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="h-10 px-4 bg-primary hover:bg-primary-container text-on-primary text-sm font-medium rounded flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-lg">
            {showForm ? 'close' : 'event_available'}
          </span>
          <span>{showForm ? 'Tutup Form' : 'Tambah Jadwal Praktikum'}</span>
        </button>
      </div>

      {/* Lab Rooms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {labs.map((lab) => (
          <div
            key={lab.id}
            className="bg-surface-container-lowest rounded-lg border border-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-surface-container text-primary font-mono text-xs font-bold">
                    {lab.code}
                  </span>
                  <span className="text-xs text-on-surface-variant">{lab.building}</span>
                </div>
                <h2 className="text-lg font-display font-semibold text-on-surface mt-2">
                  {lab.name}
                </h2>
                <p className="text-xs text-on-surface-variant mt-1">PIC: {lab.picName}</p>
              </div>
              <select
                value={lab.status}
                onChange={(e) =>
                  onToggleLabStatus(lab.id, e.target.value as LabRoom['status'])
                }
                aria-label={`Status ${lab.name}`}
                className={`h-8 px-2.5 rounded text-xs font-medium border cursor-pointer ${
                  lab.status === 'Operasional'
                    ? 'bg-secondary-container/40 border-secondary/30 text-on-secondary-container'
                    : lab.status === 'Sedang Praktikum'
                    ? 'bg-primary-fixed border-primary/30 text-primary'
                    : 'bg-tertiary-fixed border-tertiary/30 text-tertiary'
                }`}
              >
                <option value="Operasional">Operasional</option>
                <option value="Sedang Praktikum">Sedang Praktikum</option>
                <option value="Pemeliharaan">Pemeliharaan</option>
              </select>
            </div>

            <div className="pt-3 border-t border-outline-variant flex items-center justify-between text-xs text-on-surface-variant tabular-nums">
              <span>
                Workstation Terisi: <strong className="text-on-surface">{lab.activeWorkstations}</strong> /{' '}
                {lab.capacity} meja
              </span>
              <span>Okupansi {Math.round((lab.activeWorkstations / lab.capacity) * 100)}%</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Schedule Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-surface-container-lowest p-6 rounded-lg border border-primary/30 shadow-sm space-y-4"
        >
          <h3 className="text-base font-display font-semibold text-on-surface">
            Buat Reservasi Jadwal Praktikum &amp; Alat
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Nama Praktikum / Kegiatan *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Praktikum Kendali PID"
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Waktu / Sesi *
              </label>
              <input
                type="text"
                required
                value={timeLabel}
                onChange={(e) => setTimeLabel(e.target.value)}
                placeholder="Contoh: Kamis, 15:00 - 17:00"
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Ruang Laboratorium
              </label>
              <select
                value={labId}
                onChange={(e) => setLabId(e.target.value as Exclude<LabId, 'all'>)}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              >
                {labs.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Kelas &amp; Dosen Pengampu
              </label>
              <input
                type="text"
                value={classAndLecturer}
                onChange={(e) => setClassAndLecturer(e.target.value)}
                placeholder="Contoh: Kelas MK-3B · Dr. Satria Wibowo"
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Alat yang Direservasi
              </label>
              <input
                type="text"
                value={equipmentSummary}
                onChange={(e) => setEquipmentSummary(e.target.value)}
                placeholder="Contoh: Reservasi: 10 Unit PLC Trainer"
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Jumlah Peserta
              </label>
              <input
                type="number"
                min={1}
                value={participantCount}
                onChange={(e) => setParticipantCount(Number(e.target.value))}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded border border-outline-variant text-xs font-medium text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary text-xs font-medium hover:bg-primary-container cursor-pointer"
            >
              Simpan Jadwal
            </button>
          </div>
        </form>
      )}

      {/* Schedules Table */}
      <div className="bg-surface-container-lowest rounded-lg border border-outline-variant shadow-sm overflow-hidden">
        <div className="p-5 border-b border-outline-variant">
          <h2 className="text-base font-display font-semibold text-on-surface">
            Kalender Reservasi Praktikum &amp; Riset Terjadwal
          </h2>
        </div>
        <div className="divide-y divide-outline-variant/60">
          {schedules.map((sch) => (
            <div
              key={sch.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-container-low transition-colors"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-sm font-semibold text-primary">{sch.title}</span>
                  <span className="px-2 py-0.5 rounded bg-surface-container-highest text-xs font-medium text-on-surface tabular-nums">
                    {sch.timeLabel}
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    {labs.find((l) => l.id === sch.labId)?.name}
                  </span>
                </div>
                <p className="text-xs text-on-surface">{sch.classAndLecturer}</p>
                <p className="text-xs text-on-surface-variant">
                  {sch.equipmentSummary} · {sch.participantCount} Peserta
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteSchedule(sch.id)}
                className="px-3 py-1.5 rounded border border-outline-variant text-xs font-medium text-error hover:bg-error-container/30 self-start sm:self-center cursor-pointer"
              >
                Batalkan Sesi
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
