import React, { useMemo, useState } from 'react';
import { Borrower, LoanTransaction } from '../types/lab';

interface BorrowersViewProps {
  borrowers: Borrower[];
  transactions: LoanTransaction[];
  searchQuery: string;
  onAddBorrower: (borrower: Omit<Borrower, 'id'>) => void;
  onStartLoanForBorrower: (borrowerId: string) => void;
}

export const BorrowersView: React.FC<BorrowersViewProps> = ({
  borrowers,
  transactions,
  searchQuery,
  onAddBorrower,
  onStartLoanForBorrower,
}) => {
  const [roleFilter, setRoleFilter] = useState<'all' | Borrower['role']>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [identifierType, setIdentifierType] = useState<'NIM' | 'NIP'>('NIM');
  const [prodi, setProdi] = useState('S1 T. Elektro');
  const [role, setRole] = useState<Borrower['role']>('Mahasiswa');
  const [phone, setPhone] = useState('62812');
  const [email, setEmail] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return borrowers.filter((b) => {
      if (roleFilter !== 'all' && b.role !== roleFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.identifier.toLowerCase().includes(q) ||
        b.prodi.toLowerCase().includes(q)
      );
    });
  }, [borrowers, roleFilter, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !identifier.trim()) return;
    onAddBorrower({
      name: name.trim(),
      identifier: identifier.trim(),
      identifierType,
      prodi: prodi.trim() || 'Umum',
      role,
      phone: phone.trim() || '6281200000000',
      email: email.trim() || `${identifier.trim()}@campus.ac.id`,
      status: 'Aktif',
    });
    setName('');
    setIdentifier('');
    setEmail('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-container-lowest p-6 rounded-lg border border-outline-variant shadow-sm">
        <div>
          <h1 className="text-2xl font-display font-semibold text-on-surface tracking-tight">
            Data Mahasiswa &amp; Dosen Peminjam
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Direktori civitas akademika terdaftar yang memiliki hak akses peminjaman alat praktikum.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className="h-10 px-4 bg-primary hover:bg-primary-container text-on-primary text-sm font-medium rounded flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-lg">
            {showAdd ? 'close' : 'person_add'}
          </span>
          <span>{showAdd ? 'Tutup Form' : 'Daftarkan Peminjam'}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleSubmit}
          className="bg-surface-container-lowest p-6 rounded-lg border border-primary/30 shadow-sm space-y-4"
        >
          <h2 className="text-base font-display font-semibold text-on-surface">
            Registrasi Mahasiswa / Dosen Baru
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Nama Lengkap *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Peran Civitas
              </label>
              <select
                value={role}
                onChange={(e) => {
                  const next = e.target.value as Borrower['role'];
                  setRole(next);
                  setIdentifierType(next === 'Dosen' ? 'NIP' : 'NIM');
                }}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              >
                <option value="Mahasiswa">Mahasiswa</option>
                <option value="Asisten Lab">Asisten Lab</option>
                <option value="Dosen">Dosen</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Nomor {identifierType} *
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm font-mono text-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Program Studi / Unit
              </label>
              <input
                type="text"
                value={prodi}
                onChange={(e) => setProdi(e.target.value)}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                No. WhatsApp (Format 628...)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm font-mono text-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-on-surface-variant mb-1">
                Email Akademik
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3 rounded border border-outline-variant bg-background text-sm text-on-surface"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 rounded border border-outline-variant text-xs font-medium text-on-surface cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-primary text-on-primary text-xs font-medium hover:bg-primary-container cursor-pointer"
            >
              Simpan Data Peminjam
            </button>
          </div>
        </form>
      )}

      <div className="bg-surface-container-lowest rounded-lg border border-outline-variant shadow-sm overflow-hidden">
        <div className="p-5 border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'Mahasiswa', 'Asisten Lab', 'Dosen'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRoleFilter(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  roleFilter === tab
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                {tab === 'all' ? 'Semua Civitas' : tab}
              </button>
            ))}
          </div>
          <span className="text-xs text-on-surface-variant tabular-nums">
            Total <strong>{filtered.length}</strong> peminjam terdaftar
          </span>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-background h-11 border-b border-outline-variant text-xs text-on-surface-variant">
                <th className="px-4 font-semibold">Nama &amp; Email</th>
                <th className="px-4 font-semibold">NIM / NIP</th>
                <th className="px-4 font-semibold">Program Studi &amp; Peran</th>
                <th className="px-4 font-semibold">Pinjaman Aktif</th>
                <th className="px-4 font-semibold">Status Akun</th>
                <th className="px-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60 text-[13px]">
              {filtered.map((b) => {
                const activeLoans = transactions.filter(
                  (t) => t.borrowerId === b.id && t.status !== 'Selesai'
                ).length;
                return (
                  <tr key={b.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-on-surface">{b.name}</div>
                      <div className="text-xs text-on-surface-variant">{b.email}</div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-primary font-semibold tabular-nums">
                      {b.identifierType}: {b.identifier}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-on-surface">{b.prodi}</div>
                      <div className="text-xs text-on-surface-variant">{b.role}</div>
                    </td>
                    <td className="px-4 py-3.5 tabular-nums font-semibold text-on-surface">
                      {activeLoans} Transaksi
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-medium ${
                          b.status === 'Aktif'
                            ? 'bg-secondary-container/40 text-on-secondary-container'
                            : 'bg-error-container text-error'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onStartLoanForBorrower(b.id)}
                        className="px-3 py-1.5 rounded bg-surface-container hover:bg-surface-variant text-xs font-medium text-on-surface cursor-pointer"
                      >
                        Catat Pinjaman
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
