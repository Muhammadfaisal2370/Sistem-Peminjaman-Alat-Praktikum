export type ActivePage =
  | 'dashboard'
  | 'master-alat'
  | 'master-ruang'
  | 'master-peminjam'
  | 'sirkulasi'
  | 'laporan'
  | 'pengaturan';

export type LabId =
  | 'all'
  | 'lab-elektronika'
  | 'lab-biomedis'
  | 'lab-jaringan'
  | 'lab-robotika';

export type LoanStatus = 'Terlambat' | 'Berjalan' | 'Periksa Fisik' | 'Selesai';

export type EquipmentCondition = 'Siap Pakai' | 'Rusak Ringan' | 'Perlu Kalibrasi';

export interface LabRoom {
  id: Exclude<LabId, 'all'>;
  name: string;
  code: string;
  building: string;
  capacity: number;
  picName: string;
  status: 'Operasional' | 'Sedang Praktikum' | 'Pemeliharaan';
  activeWorkstations: number;
}

export interface EquipmentItem {
  id: string;
  name: string;
  barcode: string;
  category: string;
  labId: Exclude<LabId, 'all'>;
  totalUnits: number;
  availableUnits: number;
  minorDamageUnits: number;
  borrowCountMonth: number;
  utilizationRate: number;
  condition: EquipmentCondition;
  locationRack: string;
}

export interface Borrower {
  id: string;
  name: string;
  identifier: string; // NIM or NIP
  identifierType: 'NIM' | 'NIP';
  prodi: string;
  role: 'Mahasiswa' | 'Dosen' | 'Asisten Lab';
  phone: string;
  email: string;
  status: 'Aktif' | 'Dalam Pembinaan';
}

export interface LoanTransaction {
  id: string;
  borrowedAtLabel: string;
  borrowedAtIso: string;
  borrowerId: string;
  borrowerName: string;
  borrowerIdentifier: string;
  borrowerIdentifierType: 'NIM' | 'NIP';
  borrowerProdi: string;
  borrowerPhone: string;
  equipmentId: string;
  equipmentName: string;
  barcode: string;
  labId: Exclude<LabId, 'all'>;
  quantity: number;
  dueAtLabel: string;
  dueSubtext: string;
  status: LoanStatus;
  notes?: string;
  verifiedBy?: string;
  returnCondition?: 'Baik & Lengkap' | 'Rusak Ringan' | 'Komponen Kurang';
}

export interface PracticumSchedule {
  id: string;
  title: string;
  timeLabel: string;
  classAndLecturer: string;
  equipmentSummary: string;
  labId: Exclude<LabId, 'all'>;
  accentType: 'primary' | 'secondary' | 'neutral';
  participantCount: number;
}

export interface LabSettings {
  shiftName: 'Petugas Pagi' | 'Petugas Siang';
  operationalHours: string;
  maxLoanDaysStudent: number;
  maxLoanDaysLecturer: number;
  autoReminderHoursBefore: number;
  officerName: string;
  officerRole: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  detail?: string;
}
