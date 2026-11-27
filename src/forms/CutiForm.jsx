import React from 'react';
import {
  CalendarCheck,
  UserCheck,
  Calendar,
  Briefcase,
  PenTool,
  Upload,
  Sparkles,
  Building,
  Clock,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Smartphone,
  Info,
  CalendarRange,
  Users
} from 'lucide-react';
import { useHRIS } from '../context/EmployeeContext';
import { getSignaturePermissionInfo } from '../utils/signaturePermission';
import { AssignEmployeeButton } from '../components/AssignEmployeeButton';
import { getTodayDateString } from '../utils/dateUtils';

// Helper to count working days (Monday - Friday) between two dates
function calculateWorkingDays(startDate, endDate) {
  if (!startDate || !endDate) return 1;
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) return 1;
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    const day = cur.getDay();
    if (day !== 0 && day !== 6) { // Exclude Sunday (0) and Saturday (6)
      count++;
    }
    cur.setDate(cur.getDate() + 1);
  }
  return count > 0 ? count : 1;
}

export function CutiForm({ data, onChange, onOpenSignatureModal, onOpenShareLink }) {
  const { employees, currentUser } = useHRIS();

  const permPemohon = getSignaturePermissionInfo(currentUser, data.pemohonNama || data.nama, 'personel');
  const permHod = getSignaturePermissionInfo(currentUser, data.hodNama, 'hod');
  const permHr = getSignaturePermissionInfo(currentUser, data.hrNama, 'hr');
  const permPengganti = getSignaturePermissionInfo(currentUser, data.penggantiNama, 'staff');

  const updateField = (field, value) => {
    onChange({
      ...data,
      [field]: value
    });
  };

  const handleDateRangeChange = (field, value) => {
    const updated = { ...data, [field]: value };
    const start = field === 'tanggalMulai' ? value : data.tanggalMulai;
    const end = field === 'tanggalSelesai' ? value : data.tanggalSelesai;
    if (start && end) {
      const days = calculateWorkingDays(start, end);
      updated.jumlahHari = days;
      // Also update cuti diambil and balance if sensible
      updated.cutiDiambil = days;
      const total = Number(data.totalCuti) || 12;
      updated.sisaCuti = Math.max(0, total - days);
    }
    onChange(updated);
  };

  const handleTotalCutiChange = (newTotal) => {
    const total = Number(newTotal) || 0;
    const diambil = Number(data.cutiDiambil) || Number(data.jumlahHari) || 0;
    onChange({
      ...data,
      totalCuti: total,
      sisaCuti: Math.max(0, total - diambil)
    });
  };

  const handleCutiDiambilChange = (newDiambil) => {
    const diambil = Number(newDiambil) || 0;
    const total = Number(data.totalCuti) || 12;
    onChange({
      ...data,
      cutiDiambil: diambil,
      sisaCuti: Math.max(0, total - diambil)
    });
  };

  const handleUploadSignature = (field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      updateField(field, evt.target.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-500/10 via-emerald-500/10 to-blue-500/10 border border-teal-200 shadow-2xs">
        <div className="flex items-center gap-2 text-teal-900 font-bold text-xs uppercase tracking-wider">
          <CalendarCheck className="w-4 h-4 text-teal-600" />
          <span>Formulir Permohonan Cuti Karyawan (Leave Form Request)</span>
        </div>
        <p className="text-[11px] text-slate-600 mt-1">
          Formulir permohonan cuti resmi lengkap dengan pencatatan serah terima tugas (job handover), saldo cuti HRD, dan persetujuan 3 pihak (Pemohon, HOD, dan HRD).
        </p>
      </div>

      {/* 1. INFORMASI DOKUMEN & PEMOHON */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-teal-600" />
            <span>1. Data Karyawan Pemohon Cuti *</span>
          </label>
          <AssignEmployeeButton
            currentValue={data.nama}
            slotTitle="Pemohon Cuti"
            onSelect={(emp) => {
              onChange({
                ...data,
                nama: emp.name,
                pemohonNama: emp.name,
                nik: emp.nik || '',
                jabatan: emp.position || '',
                departemen: emp.department || 'Development',
                telepon: emp.phone || data.telepon || ''
              });
            }}
            onClear={() => {
              onChange({
                ...data,
                nama: '',
                pemohonNama: '',
                nik: '',
                jabatan: '',
                departemen: ''
              });
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor Surat / Form Cuti</label>
            <input
              type="text"
              value={data.nomorSurat || ''}
              onChange={(e) => updateField('nomorSurat', e.target.value)}
              placeholder="001/HRD-CUTI/XI/2026"
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-mono font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Pengajuan</label>
            <input
              type="date"
              value={data.tanggalPengajuan || getTodayDateString()}
              onChange={(e) => updateField('tanggalPengajuan', e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap Pemohon *</label>
            <input
              type="text"
              value={data.nama || ''}
              onChange={(e) => {
                onChange({
                  ...data,
                  nama: e.target.value,
                  pemohonNama: e.target.value
                });
              }}
              placeholder="cth: Adam Fauzi Ahmad"
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">NIK / NIP</label>
            <input
              type="text"
              value={data.nik || ''}
              onChange={(e) => updateField('nik', e.target.value)}
              placeholder="cth: APS-2026007"
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Jabatan (Position)</label>
            <input
              type="text"
              value={data.jabatan || ''}
              onChange={(e) => updateField('jabatan', e.target.value)}
              placeholder="cth: QA Engineer"
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Departemen / Divisi</label>
            <input
              type="text"
              value={data.departemen || ''}
              onChange={(e) => updateField('departemen', e.target.value)}
              placeholder="cth: Development"
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor Telepon / WhatsApp</label>
            <input
              type="text"
              value={data.telepon || ''}
              onChange={(e) => updateField('telepon', e.target.value)}
              placeholder="0812-3456-7890"
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat Selama Cuti</label>
            <input
              type="text"
              value={data.alamatCuti || ''}
              onChange={(e) => updateField('alamatCuti', e.target.value)}
              placeholder="cth: Jl. Pemuda No. 12, Jakarta Timur"
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>
      </div>

      {/* 2. RINCIAN PERMOHONAN CUTI & KALKULASI HARI */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <CalendarRange className="w-4 h-4 text-teal-600" />
            <span>2. Rincian Permohonan Cuti (Leave Period) *</span>
          </label>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
            {data.jumlahHari || 1} Hari Kerja
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis Cuti</label>
            <select
              value={data.jenisCuti || 'Cuti Tahunan'}
              onChange={(e) => updateField('jenisCuti', e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-medium bg-white"
            >
              <option value="Cuti Tahunan">Cuti Tahunan (Annual Leave)</option>
              <option value="Cuti Sakit">Cuti Sakit (Sick Leave)</option>
              <option value="Cuti Khusus">Cuti Khusus (Pernikahan, Duka, Khitan, dll)</option>
              <option value="Cuti Melahirkan">Cuti Melahirkan (Maternity)</option>
              <option value="Cuti Tanpa Gaji">Cuti Tanpa Gaji (Unpaid Leave)</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Mulai Cuti</label>
            <input
              type="date"
              value={data.tanggalMulai || '2026-11-26'}
              onChange={(e) => handleDateRangeChange('tanggalMulai', e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Selesai Cuti</label>
            <input
              type="date"
              value={data.tanggalSelesai || '2026-11-27'}
              onChange={(e) => handleDateRangeChange('tanggalSelesai', e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-semibold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Jumlah Hari Kerja
              <span className="text-[10px] text-slate-400 font-normal ml-1">(auto-detect)</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="90"
                value={data.jumlahHari || 1}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10) || 1;
                  onChange({
                    ...data,
                    jumlahHari: val,
                    cutiDiambil: val,
                    sisaCuti: Math.max(0, (Number(data.totalCuti) || 12) - val)
                  });
                }}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-bold text-teal-800"
              />
              <span className="absolute right-3 top-2 text-xs font-bold text-slate-400">Hari</span>
            </div>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Alasan Pengajuan Cuti *</label>
            <input
              type="text"
              value={data.alasanCuti || ''}
              onChange={(e) => updateField('alasanCuti', e.target.value)}
              placeholder="cth: Keperluan Keluarga, Istirahat, Acara Pernikahan..."
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>
      </div>

      {/* 3. NOTES FOR HOD & PENDELEGASIAN TUGAS (JOB HANDOVER) */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-teal-600" />
            <span>3. Notes for HoD & Pendelegasian Tugas (fill by applicant)</span>
          </label>
          <span className="text-[10px] text-slate-400">Sesuai Form Excel Resmi</span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Job Status (Pending) / Rincian Tugas yang Ditinggalkan / Handover:
          </label>
          <textarea
            rows={3}
            value={data.statusPekerjaan || ''}
            onChange={(e) => updateField('statusPekerjaan', e.target.value)}
            placeholder="Tuliskan status pekerjaan, tiket bug, atau tanggung jawab yang dialihkan selama periode cuti..."
            className="w-full text-xs p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-medium"
          />
        </div>

        {/* Karyawan Pengganti (Replaced By) */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-slate-800">
              Replaced by (Karyawan Pengganti):
            </span>
            <AssignEmployeeButton
              currentValue={data.penggantiNama}
              slotTitle="Karyawan Pengganti"
              onSelect={(emp) => {
                onChange({
                  ...data,
                  penggantiNama: emp.name,
                  penggantiJabatan: emp.position || ''
                });
              }}
              onClear={() => {
                onChange({
                  ...data,
                  penggantiNama: '',
                  penggantiJabatan: ''
                });
              }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Nama Rekan Pengganti</label>
              <input
                type="text"
                value={data.penggantiNama || ''}
                onChange={(e) => updateField('penggantiNama', e.target.value)}
                placeholder="cth: Galih Wicaksono"
                className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Jabatan Rekan Pengganti</label>
              <input
                type="text"
                value={data.penggantiJabatan || ''}
                onChange={(e) => updateField('penggantiJabatan', e.target.value)}
                placeholder="cth: Lead Developer"
                className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
              />
            </div>
          </div>

          {/* Tanda Tangan Pengganti (Optional) */}
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {data.penggantiSign ? (
                <div className="w-16 h-10 bg-white border border-slate-300 rounded flex items-center justify-center p-1">
                  <img src={data.penggantiSign} alt="TTD Pengganti" className="max-h-full max-w-full object-contain" />
                </div>
              ) : (
                <div className="w-16 h-10 bg-white border border-dashed border-slate-300 rounded flex items-center justify-center text-[9px] text-slate-400">
                  Belum TTD
                </div>
              )}
              <div className="text-[10px] text-slate-600">
                <span className="font-semibold block">Tanda Tangan Rekan Pengganti</span>
                <span className="text-[9px] text-slate-400">Sebagai persetujuan serah terima tugas</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenSignatureModal('penggantiSign', 'Tanda Tangan Rekan Pengganti', 'staff', data.penggantiNama)}
                className="px-2.5 py-1 text-[11px] font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md transition"
              >
                Goreskan TTD
              </button>
              <label className="cursor-pointer px-2 py-1 text-[11px] font-semibold text-slate-600 bg-white hover:bg-slate-100 border border-slate-300 rounded-md transition flex items-center gap-1">
                <Upload className="w-3 h-3 text-slate-500" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUploadSignature('penggantiSign', e)}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Perpanjangan Cuti / Extended Leave Toggle */}
        <div className="pt-2 border-t border-slate-100">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(data.isExtended)}
              onChange={(e) => updateField('isExtended', e.target.checked)}
              className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4"
            />
            <span>Tambahkan Klausul Perpanjangan Cuti (Request for Extended Leave)</span>
          </label>

          {data.isExtended && (
            <div className="mt-3 p-3 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2.5 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Original Leave Period</label>
                  <input
                    type="text"
                    value={data.originalPeriod || ''}
                    onChange={(e) => updateField('originalPeriod', e.target.value)}
                    placeholder="cth: 26 - 27 November 2026"
                    className="w-full text-xs px-2.5 py-1.5 border border-amber-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Extended Period (Perpanjangan)</label>
                  <input
                    type="text"
                    value={data.extendedPeriod || ''}
                    onChange={(e) => updateField('extendedPeriod', e.target.value)}
                    placeholder="cth: 30 November - 01 Desember 2026"
                    className="w-full text-xs px-2.5 py-1.5 border border-amber-200 rounded-lg bg-white font-semibold text-amber-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Reason for Extended</label>
                <input
                  type="text"
                  value={data.alasanPerpanjangan || ''}
                  onChange={(e) => updateField('alasanPerpanjangan', e.target.value)}
                  placeholder="Alasan perpanjangan cuti..."
                  className="w-full text-xs px-2.5 py-1.5 border border-amber-200 rounded-lg bg-white"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. CATATAN HRD & SALDO HAK CUTI */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Building className="w-4 h-4 text-teal-600" />
            <span>4. Catatan HRD & Saldo Cuti (HR Notes) *</span>
          </label>
          <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
            Departemen HRD
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
            <span className="text-[10px] text-slate-500 font-semibold block uppercase">Total Hak Cuti</span>
            <input
              type="number"
              min="0"
              max="60"
              value={data.totalCuti ?? 12}
              onChange={(e) => handleTotalCutiChange(e.target.value)}
              className="w-20 mx-auto text-center font-bold text-sm text-slate-900 mt-1 py-1 border border-slate-200 rounded bg-white"
            />
            <span className="text-[9px] text-slate-400 block mt-0.5">Hari / Tahun</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-center">
            <span className="text-[10px] text-amber-800 font-semibold block uppercase">Cuti Diambil</span>
            <input
              type="number"
              min="0"
              max="60"
              value={data.cutiDiambil ?? data.jumlahHari ?? 2}
              onChange={(e) => handleCutiDiambilChange(e.target.value)}
              className="w-20 mx-auto text-center font-bold text-sm text-amber-950 mt-1 py-1 border border-amber-300 rounded bg-white"
            />
            <span className="text-[9px] text-amber-600 block mt-0.5">Hari</span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
            <span className="text-[10px] text-emerald-800 font-semibold block uppercase">Sisa Saldo Cuti</span>
            <div className="font-bold text-base text-emerald-950 mt-1.5">
              {data.sisaCuti ?? 10}
            </div>
            <span className="text-[9px] text-emerald-600 block mt-0.5">Hari Tersisa</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Verifikasi HRD</label>
          <input
            type="text"
            value={data.hrCatatan || ''}
            onChange={(e) => updateField('hrCatatan', e.target.value)}
            placeholder="cth: Hak cuti tahunan mencukupi."
            className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      {/* 5. PERSETUJUAN & TANDA TANGAN (3 PIHAK SESUAI TEMPLATE) */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <PenTool className="w-4 h-4 text-teal-600" />
            <span>5. Persetujuan & Tanda Tangan Resmi (3 Pihak)</span>
          </label>
          <span className="text-[10px] font-bold text-slate-500">Pemohon • HOD • HRD</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          
          {/* 1. Tanda Tangan Pemohon */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-slate-900 block">1. Pemohon (Employee)</span>
              <AssignEmployeeButton
                currentValue={data.pemohonNama || data.nama}
                slotTitle="Pemohon Cuti"
                onSelect={(emp) => {
                  onChange({
                    ...data,
                    pemohonNama: emp.name,
                    nama: emp.name,
                    nik: emp.nik || data.nik,
                    jabatan: emp.position || data.jabatan
                  });
                }}
                onClear={() => {
                  onChange({
                    ...data,
                    pemohonNama: ''
                  });
                }}
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Nama Pemohon</label>
              <input
                type="text"
                value={data.pemohonNama || data.nama || ''}
                onChange={(e) => {
                  onChange({
                    ...data,
                    pemohonNama: e.target.value,
                    nama: e.target.value
                  });
                }}
                className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-semibold"
              />
            </div>

            <div className="pt-2 border-t border-slate-200 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {data.pemohonSign ? (
                    <div className="w-16 h-10 bg-white border border-slate-300 rounded flex items-center justify-center p-1">
                      <img src={data.pemohonSign} alt="TTD Pemohon" className="max-h-full max-w-full object-contain" />
                    </div>
                  ) : (
                    <div className="w-16 h-10 bg-white border border-dashed border-slate-300 rounded flex items-center justify-center text-[9px] text-slate-400">
                      Kosong
                    </div>
                  )}
                  <span className="text-[10px] text-slate-500">Tanda Tangan</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenSignatureModal('pemohonSign', 'Pemohon Cuti', 'personel', data.pemohonNama || data.nama)}
                    className="px-2.5 py-1 rounded bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold shadow-xs transition"
                  >
                    Goreskan
                  </button>
                  <label className="cursor-pointer px-2 py-1 rounded bg-white hover:bg-slate-100 text-slate-600 text-[11px] font-medium border border-slate-300 transition flex items-center gap-1">
                    <Upload className="w-3 h-3 text-slate-500" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadSignature('pemohonSign', e)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {onOpenShareLink && !data.pemohonSign && (
                <button
                  type="button"
                  onClick={() => onOpenShareLink('pemohonSign', 'Pemohon Cuti', data.pemohonNama || data.nama)}
                  className="w-full flex items-center justify-center gap-1.5 text-[11px] bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 py-1 px-2 rounded-lg transition font-semibold active:scale-95 shadow-2xs mt-1"
                >
                  <Smartphone className="w-3.5 h-3.5 text-teal-600" />
                  <span>Kirim Link TTD Pemohon via WA</span>
                </button>
              )}
            </div>
          </div>

          {/* 2. Tanda Tangan Approved by HOD */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-blue-950 block">2. Approved by HOD</span>
              <AssignEmployeeButton
                currentValue={data.hodNama}
                slotTitle="HOD"
                onSelect={(emp) => {
                  onChange({
                    ...data,
                    hodNama: emp.name,
                    hodJabatan: emp.position || `HOD ${data.departemen || 'Development'}`
                  });
                }}
                onClear={() => {
                  onChange({
                    ...data,
                    hodNama: '',
                    hodJabatan: ''
                  });
                }}
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Nama HOD</label>
              <input
                type="text"
                value={data.hodNama || ''}
                onChange={(e) => updateField('hodNama', e.target.value)}
                placeholder="cth: Ikhsan Akbar"
                className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-semibold"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Jabatan HOD</label>
              <input
                type="text"
                value={data.hodJabatan || ''}
                onChange={(e) => updateField('hodJabatan', e.target.value)}
                placeholder="cth: HOD Development"
                className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
              />
            </div>

            <div className="pt-2 border-t border-slate-200 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {data.hodSign ? (
                    <div className="w-16 h-10 bg-white border border-slate-300 rounded flex items-center justify-center p-1">
                      <img src={data.hodSign} alt="TTD HOD" className="max-h-full max-w-full object-contain" />
                    </div>
                  ) : (
                    <div className="w-16 h-10 bg-white border border-dashed border-slate-300 rounded flex items-center justify-center text-[9px] text-slate-400">
                      Kosong
                    </div>
                  )}
                  <span className="text-[10px] text-slate-500">Tanda Tangan</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenSignatureModal('hodSign', 'Approved by HOD', 'hod', data.hodNama)}
                    className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold shadow-xs transition"
                  >
                    Goreskan
                  </button>
                  <label className="cursor-pointer px-2 py-1 rounded bg-white hover:bg-slate-100 text-slate-600 text-[11px] font-medium border border-slate-300 transition flex items-center gap-1">
                    <Upload className="w-3 h-3 text-slate-500" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadSignature('hodSign', e)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {onOpenShareLink && !data.hodSign && (
                <button
                  type="button"
                  onClick={() => onOpenShareLink('hodSign', 'Approved by HOD', data.hodNama)}
                  className="w-full flex items-center justify-center gap-1.5 text-[11px] bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 py-1 px-2 rounded-lg transition font-semibold active:scale-95 shadow-2xs mt-1"
                >
                  <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                  <span>Kirim Link TTD HOD via WA</span>
                </button>
              )}
            </div>
          </div>

          {/* 3. Tanda Tangan Signed by HR */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-indigo-950 block">3. Signed by HR</span>
              <AssignEmployeeButton
                currentValue={data.hrNama}
                slotTitle="HRD"
                onSelect={(emp) => {
                  onChange({
                    ...data,
                    hrNama: emp.name,
                    hrJabatan: emp.position || 'HRD Manager'
                  });
                }}
                onClear={() => {
                  onChange({
                    ...data,
                    hrNama: '',
                    hrJabatan: ''
                  });
                }}
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Nama HRD</label>
              <input
                type="text"
                value={data.hrNama || ''}
                onChange={(e) => updateField('hrNama', e.target.value)}
                placeholder="cth: Dewi Rosni"
                className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-semibold"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Jabatan HRD</label>
              <input
                type="text"
                value={data.hrJabatan || ''}
                onChange={(e) => updateField('hrJabatan', e.target.value)}
                placeholder="cth: HRD Manager"
                className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
              />
            </div>

            <div className="pt-2 border-t border-slate-200 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {data.hrSign ? (
                    <div className="w-16 h-10 bg-white border border-slate-300 rounded flex items-center justify-center p-1">
                      <img src={data.hrSign} alt="TTD HRD" className="max-h-full max-w-full object-contain" />
                    </div>
                  ) : (
                    <div className="w-16 h-10 bg-white border border-dashed border-slate-300 rounded flex items-center justify-center text-[9px] text-slate-400">
                      Kosong
                    </div>
                  )}
                  <span className="text-[10px] text-slate-500">Tanda Tangan</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenSignatureModal('hrSign', 'Signed by HR', 'hr', data.hrNama)}
                    className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-xs transition"
                  >
                    Goreskan
                  </button>
                  <label className="cursor-pointer px-2 py-1 rounded bg-white hover:bg-slate-100 text-slate-600 text-[11px] font-medium border border-slate-300 transition flex items-center gap-1">
                    <Upload className="w-3 h-3 text-slate-500" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadSignature('hrSign', e)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {onOpenShareLink && !data.hrSign && (
                <button
                  type="button"
                  onClick={() => onOpenShareLink('hrSign', 'Signed by HR', data.hrNama)}
                  className="w-full flex items-center justify-center gap-1.5 text-[11px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 py-1 px-2 rounded-lg transition font-semibold active:scale-95 shadow-2xs mt-1"
                >
                  <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Kirim Link TTD HRD via WA</span>
                </button>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
