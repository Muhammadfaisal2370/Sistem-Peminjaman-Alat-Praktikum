import { useEffect, useMemo, useState } from 'react';
import { BorrowersView } from './components/BorrowersView';
import { CirculationView } from './components/CirculationView';
import { DashboardView } from './components/DashboardView';
import { EquipmentCatalogView } from './components/EquipmentCatalogView';
import {
  BarcodeScannerModal,
  BeritaAcaraModal,
  NewLoanModal,
  VerifyReturnModal,
  WhatsAppReminderModal,
} from './components/Modals';
import { ReportsView } from './components/ReportsView';
import { RoomsLabsView } from './components/RoomsLabsView';
import { SettingsHelpView } from './components/SettingsHelpView';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import {
  INITIAL_BORROWERS,
  INITIAL_EQUIPMENT,
  INITIAL_LAB_ROOMS,
  INITIAL_SCHEDULES,
  INITIAL_SETTINGS,
  INITIAL_TRANSACTIONS,
} from './data/seedData';
import {
  ActivePage,
  Borrower,
  EquipmentCondition,
  EquipmentItem,
  LabId,
  LabRoom,
  LabSettings,
  LoanTransaction,
  PracticumSchedule,
  ToastMessage,
} from './types/lab';

const STORAGE_KEY = 'simpel_lab_state_v1';

interface PersistedState {
  equipment: EquipmentItem[];
  transactions: LoanTransaction[];
  borrowers: Borrower[];
  labs: LabRoom[];
  schedules: PracticumSchedule[];
  settings: LabSettings;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.equipment) &&
        Array.isArray(parsed.transactions) &&
        Array.isArray(parsed.borrowers) &&
        Array.isArray(parsed.labs) &&
        Array.isArray(parsed.schedules) &&
        parsed.settings
      ) {
        return parsed as PersistedState;
      }
    }
  } catch {
    // Fall back to seed data
  }

  return {
    equipment: INITIAL_EQUIPMENT,
    transactions: INITIAL_TRANSACTIONS,
    borrowers: INITIAL_BORROWERS,
    labs: INITIAL_LAB_ROOMS,
    schedules: INITIAL_SCHEDULES,
    settings: INITIAL_SETTINGS,
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());

  const [equipment, setEquipment] = useState<EquipmentItem[]>(initial.equipment);
  const [transactions, setTransactions] = useState<LoanTransaction[]>(
    initial.transactions
  );
  const [borrowers, setBorrowers] = useState<Borrower[]>(initial.borrowers);
  const [labs, setLabs] = useState<LabRoom[]>(initial.labs);
  const [schedules, setSchedules] = useState<PracticumSchedule[]>(initial.schedules);
  const [settings, setSettings] = useState<LabSettings>(initial.settings);

  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [selectedLab, setSelectedLab] = useState<LabId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals State
  const [newLoanModalOpen, setNewLoanModalOpen] = useState(false);
  const [newLoanEquipmentId, setNewLoanEquipmentId] = useState<string | undefined>();
  const [newLoanBorrowerId, setNewLoanBorrowerId] = useState<string | undefined>();
  const [verifyTx, setVerifyTx] = useState<LoanTransaction | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [whatsAppTx, setWhatsAppTx] = useState<LoanTransaction | null>(null);
  const [beritaAcaraTx, setBeritaAcaraTx] = useState<LoanTransaction | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        equipment,
        transactions,
        borrowers,
        labs,
        schedules,
        settings,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [equipment, transactions, borrowers, labs, schedules, settings]);

  const pushToast = (
    type: ToastMessage['type'],
    title: string,
    detail?: string
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, title, detail }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const urgentTransactions = useMemo(
    () =>
      transactions.filter(
        (tx) => tx.status === 'Terlambat' || tx.status === 'Periksa Fisik'
      ),
    [transactions]
  );

  // Handlers
  const handleCreateLoan = (payload: {
    borrowerId: string;
    equipmentId: string;
    quantity: number;
    dueAtLabel: string;
    dueSubtext: string;
    notes: string;
  }) => {
    const borrower = borrowers.find((b) => b.id === payload.borrowerId);
    const eq = equipment.find((e) => e.id === payload.equipmentId);
    if (!borrower || !eq) return;

    const nextNumber = 1003 + transactions.length;
    const newTx: LoanTransaction = {
      id: `TX-2024-${nextNumber}`,
      borrowedAtLabel: 'Baru saja',
      borrowedAtIso: new Date().toISOString(),
      borrowerId: borrower.id,
      borrowerName: borrower.name,
      borrowerIdentifier: borrower.identifier,
      borrowerIdentifierType: borrower.identifierType,
      borrowerProdi: borrower.prodi,
      borrowerPhone: borrower.phone,
      equipmentId: eq.id,
      equipmentName: eq.name,
      barcode: eq.barcode,
      labId: eq.labId,
      quantity: payload.quantity,
      dueAtLabel: payload.dueAtLabel,
      dueSubtext: payload.dueSubtext,
      status: 'Berjalan',
      notes: payload.notes,
    };

    setTransactions((prev) => [newTx, ...prev]);
    setEquipment((prev) =>
      prev.map((item) =>
        item.id === eq.id
          ? {
              ...item,
              availableUnits: Math.max(0, item.availableUnits - payload.quantity),
              borrowCountMonth: item.borrowCountMonth + 1,
              utilizationRate: Math.min(99, item.utilizationRate + 2),
            }
          : item
      )
    );
    pushToast(
      'success',
      `Transaksi ${newTx.id} Tercatat`,
      `${eq.name} (${payload.quantity} unit) dipinjam oleh ${borrower.name}.`
    );
  };

  const handleConfirmReturn = (
    txId: string,
    condition: 'Baik & Lengkap' | 'Rusak Ringan' | 'Komponen Kurang',
    notes: string
  ) => {
    const target = transactions.find((t) => t.id === txId);
    if (!target) return;

    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === txId
          ? {
              ...tx,
              status: 'Selesai',
              dueSubtext: 'Sudah Diverifikasi',
              returnCondition: condition,
              verifiedBy: settings.officerName,
              notes: notes || tx.notes,
            }
          : tx
      )
    );

    setEquipment((prev) =>
      prev.map((item) =>
        item.id === target.equipmentId
          ? {
              ...item,
              availableUnits: Math.min(
                item.totalUnits,
                item.availableUnits + target.quantity
              ),
              minorDamageUnits:
                condition === 'Rusak Ringan'
                  ? item.minorDamageUnits + 1
                  : item.minorDamageUnits,
            }
          : item
      )
    );

    pushToast(
      'success',
      `Pengembalian ${txId} Disahkan`,
      `Kondisi fisik: ${condition}. Unit dikembalikan ke stok tersedia.`
    );
  };

  const handleMarkReadyForCheck = (txId: string) => {
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === txId
          ? {
              ...tx,
              status: 'Periksa Fisik',
              dueSubtext: 'Di Meja Laboran',
            }
          : tx
      )
    );
    pushToast(
      'info',
      `Status ${txId} Diperbarui`,
      'Alat berada di meja laboran dan menunggu pemeriksaan fisik.'
    );
  };

  const handleAddEquipment = (
    item: Omit<EquipmentItem, 'id' | 'borrowCountMonth' | 'utilizationRate'>
  ) => {
    const newItem: EquipmentItem = {
      ...item,
      id: `eq-${Date.now()}`,
      borrowCountMonth: 0,
      utilizationRate: 0,
    };
    setEquipment((prev) => [newItem, ...prev]);
    pushToast(
      'success',
      'Alat Baru Ditambahkan',
      `${newItem.name} (${newItem.barcode}) masuk ke inventaris.`
    );
  };

  const handleUpdateCondition = (id: string, condition: EquipmentCondition) => {
    setEquipment((prev) =>
      prev.map((item) => (item.id === id ? { ...item, condition } : item))
    );
    pushToast('info', 'Kondisi Alat Diperbarui', `Status diubah menjadi ${condition}.`);
  };

  const handleToggleLabStatus = (
    labId: LabRoom['id'],
    status: LabRoom['status']
  ) => {
    setLabs((prev) =>
      prev.map((lab) => (lab.id === labId ? { ...lab, status } : lab))
    );
    pushToast('info', 'Status Ruang Diperbarui', `Status laboratorium kini ${status}.`);
  };

  const handleAddSchedule = (schedule: Omit<PracticumSchedule, 'id'>) => {
    const created: PracticumSchedule = {
      ...schedule,
      id: `sch-${Date.now()}`,
    };
    setSchedules((prev) => [created, ...prev]);
    pushToast('success', 'Jadwal Praktikum Ditambahkan', created.title);
  };

  const handleDeleteSchedule = (id: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== id));
    pushToast('info', 'Sesi Jadwal Dibatalkan');
  };

  const handleAddBorrower = (borrower: Omit<Borrower, 'id'>) => {
    const created: Borrower = {
      ...borrower,
      id: `br-${Date.now()}`,
    };
    setBorrowers((prev) => [created, ...prev]);
    pushToast('success', 'Peminjam Baru Terdaftar', created.name);
  };

  const handleExportPdf = () => {
    pushToast(
      'info',
      'Menyiapkan Ringkasan Cetak',
      'Dialog cetak browser dibuka untuk menyimpan PDF.'
    );
    window.setTimeout(() => {
      window.print();
    }, 200);
  };

  const handleResetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setEquipment(INITIAL_EQUIPMENT);
    setTransactions(INITIAL_TRANSACTIONS);
    setBorrowers(INITIAL_BORROWERS);
    setLabs(INITIAL_LAB_ROOMS);
    setSchedules(INITIAL_SCHEDULES);
    setSettings(INITIAL_SETTINGS);
    setSelectedLab('all');
    setSearchQuery('');
    pushToast('info', 'Data Simulasi Direset', 'Seluruh data kembali ke kondisi awal.');
  };

  return (
    <div className="bg-background text-on-surface min-h-screen flex">
      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        onOpenNewLoan={() => {
          setNewLoanEquipmentId(undefined);
          setNewLoanBorrowerId(undefined);
          setNewLoanModalOpen(true);
        }}
        settings={settings}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Operational Canvas */}
      <div className="lg:ml-64 flex-1 flex flex-col min-w-0">
        <Topbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedLab={selectedLab}
          onLabChange={setSelectedLab}
          labs={labs}
          urgentTransactions={urgentTransactions}
          onSelectTransaction={(tx) => setVerifyTx(tx)}
          settings={settings}
          onToggleShift={() => {
            const nextShift =
              settings.shiftName === 'Petugas Pagi'
                ? 'Petugas Siang'
                : 'Petugas Pagi';
            setSettings((prev) => ({ ...prev, shiftName: nextShift }));
            pushToast('info', 'Shift Petugas Diganti', `Aktif: ${nextShift}`);
          }}
          onNavigate={setActivePage}
          onResetDemoData={handleResetDemoData}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-8 max-w-[1600px] w-full mx-auto">
          {activePage === 'dashboard' && (
            <DashboardView
              equipment={equipment}
              transactions={transactions}
              schedules={schedules}
              labs={labs}
              selectedLab={selectedLab}
              searchQuery={searchQuery}
              settings={settings}
              onOpenScanner={() => setScannerOpen(true)}
              onExportPdf={handleExportPdf}
              onOpenVerifyModal={(tx) => setVerifyTx(tx)}
              onOpenWhatsAppModal={(tx) => setWhatsAppTx(tx)}
              onOpenBeritaAcara={(tx) => setBeritaAcaraTx(tx)}
              onNavigate={setActivePage}
              onRefresh={() =>
                pushToast('info', 'Data Tersinkron', 'Menampilkan data sirkulasi terkini.')
              }
              onResetSearchAndFilters={() => {
                setSearchQuery('');
                setSelectedLab('all');
              }}
            />
          )}

          {activePage === 'master-alat' && (
            <EquipmentCatalogView
              equipment={equipment}
              labs={labs}
              selectedLab={selectedLab}
              searchQuery={searchQuery}
              onAddEquipment={handleAddEquipment}
              onUpdateCondition={handleUpdateCondition}
              onQuickBorrow={(eqId) => {
                setNewLoanEquipmentId(eqId);
                setNewLoanBorrowerId(undefined);
                setNewLoanModalOpen(true);
              }}
            />
          )}

          {activePage === 'master-ruang' && (
            <RoomsLabsView
              labs={labs}
              schedules={schedules}
              onToggleLabStatus={handleToggleLabStatus}
              onAddSchedule={handleAddSchedule}
              onDeleteSchedule={handleDeleteSchedule}
            />
          )}

          {activePage === 'master-peminjam' && (
            <BorrowersView
              borrowers={borrowers}
              transactions={transactions}
              searchQuery={searchQuery}
              onAddBorrower={handleAddBorrower}
              onStartLoanForBorrower={(bId) => {
                setNewLoanBorrowerId(bId);
                setNewLoanEquipmentId(undefined);
                setNewLoanModalOpen(true);
              }}
            />
          )}

          {activePage === 'sirkulasi' && (
            <CirculationView
              transactions={transactions}
              selectedLab={selectedLab}
              searchQuery={searchQuery}
              onOpenNewLoan={() => {
                setNewLoanEquipmentId(undefined);
                setNewLoanBorrowerId(undefined);
                setNewLoanModalOpen(true);
              }}
              onOpenVerifyModal={(tx) => setVerifyTx(tx)}
              onMarkReadyForCheck={handleMarkReadyForCheck}
              onOpenWhatsAppModal={(tx) => setWhatsAppTx(tx)}
              onOpenBeritaAcara={(tx) => setBeritaAcaraTx(tx)}
            />
          )}

          {activePage === 'laporan' && (
            <ReportsView
              equipment={equipment}
              transactions={transactions}
              labs={labs}
              selectedLab={selectedLab}
              onExportPdf={handleExportPdf}
              onNotify={(title, detail) => pushToast('success', title, detail)}
            />
          )}

          {activePage === 'pengaturan' && (
            <SettingsHelpView
              settings={settings}
              onSaveSettings={(updated) => {
                setSettings(updated);
                pushToast('success', 'Pengaturan Disimpan');
              }}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="mt-auto py-4 px-4 sm:px-8 border-t border-outline-variant bg-surface-container-lowest text-xs text-on-surface-variant flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <span className="font-bold text-primary">SIMPEL-LAB</span>
            <span>— Sistem Informasi Manajemen Laboratorium &amp; Logistik Akademik</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <span>Unit Pelaksana Teknis Laboratorium Terpadu</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActivePage('pengaturan')}
              className="hover:text-primary transition-colors cursor-pointer"
            >
              SOP Peminjaman
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActivePage('pengaturan')}
              className="hover:text-primary transition-colors cursor-pointer"
            >
              Buku Panduan Petugas
            </button>
          </div>
        </footer>
      </div>

      {/* Modals */}
      <NewLoanModal
        open={newLoanModalOpen}
        onClose={() => setNewLoanModalOpen(false)}
        borrowers={borrowers}
        equipment={equipment}
        labs={labs}
        initialEquipmentId={newLoanEquipmentId}
        initialBorrowerId={newLoanBorrowerId}
        onCreateLoan={handleCreateLoan}
      />

      <VerifyReturnModal
        transaction={verifyTx}
        onClose={() => setVerifyTx(null)}
        onConfirmReturn={handleConfirmReturn}
      />

      <BarcodeScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        equipment={equipment}
        transactions={transactions}
        onBorrowFromScan={(eqId) => {
          setNewLoanEquipmentId(eqId);
          setNewLoanModalOpen(true);
        }}
        onVerifyFromScan={(tx) => setVerifyTx(tx)}
      />

      <WhatsAppReminderModal
        transaction={whatsAppTx}
        onClose={() => setWhatsAppTx(null)}
        onCopied={() =>
          pushToast(
            'success',
            'Pesan Pengingat Disalin',
            'Siap dikirimkan ke WhatsApp peminjam.'
          )
        }
      />

      <BeritaAcaraModal
        transaction={beritaAcaraTx}
        settings={settings}
        labs={labs}
        onClose={() => setBeritaAcaraTx(null)}
        onPrint={() => window.print()}
      />

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none no-print"
          aria-live="polite"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-lg shadow-lg border border-outline/30 flex items-start gap-3"
            >
              <span className="material-symbols-outlined text-lg text-secondary-fixed mt-0.5 shrink-0">
                {toast.type === 'success' ? 'check_circle' : 'info'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold">{toast.title}</p>
                {toast.detail && (
                  <p className="text-[11px] opacity-85 mt-0.5">{toast.detail}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
