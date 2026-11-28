import React from 'react';
import {
  CalendarCheck,
  UserCheck,
  PenTool,
  Upload,
  Trash2,
  Building,
  CalendarRange,
  Users
} from 'lucide-react';
import { AssignEmployeeButton } from '../components/AssignEmployeeButton';
import { SignatureActionButton } from '../components/SignatureActionButton';

// Timezone-safe ISO date parsing (YYYY-MM-DD)
function parseISODateLocal(dateStr) {
  if (!dateStr) return null;
  const m = String(dateStr).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

// Helper to count working days (Monday - Friday) between two dates
function calculateWorkingDays(startDate, endDate) {
  const start = parseISODateLocal(startDate);
  const end = parseISODateLocal(endDate);
  if (!start || !end || start > end) return 1;
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    const day = cur.getDay();
    if (day !== 0 && day !== 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count > 0 ? count : 1;
}

/**
 * Reusable signature card with HRIS assignment, upload, clear, date input, and WhatsApp share.
 */
function LeaveSignatureCard({
  title,
  accentClass = 'text-slate-900',
  nameField,
  nameLabel,
  nameValue,
  namePlaceholder,
  dateField,
  dateLabel = 'Date',
  dateValue,
  signField,
  signValue,
  slotType,
  slotTitle,
  onChangeField,
  onSelectEmployee,
  onClearEmployee,
  onUploadSignature,
  onOpenSignatureModal,
  onOpenShareLink
}) {
  return (
    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 flex flex-col justify-between">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-1">
          <span className={`font-bold text-xs ${accentClass}`}>{title}</span>
          <AssignEmployeeButton
            currentValue={nameValue}
            slotTitle={slotTitle}
            onSelect={onSelectEmployee}
            onClear={onClearEmployee}
          />
        </div>

        <div>
          <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">{nameLabel}</label>
          <input
            type="text"
            value={nameValue || ''}
            onChange={(e) => onChangeField(nameField, e.target.value)}
            placeholder={namePlaceholder}
            className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-semibold"
          />
        </div>

        {dateField && (
          <div>
            <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">{dateLabel}</label>
            <input
              type="date"
              value={dateValue || ''}
              onChange={(e) => onChangeField(dateField, e.target.value)}
              className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
            />
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-slate-200 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {signValue ? (
              <div className="w-16 h-10 bg-white border border-slate-300 rounded flex items-center justify-center p-1">
                <img src={signValue} alt={title} className="max-h-full max-w-full object-contain" />
              </div>
            ) : (
              <div className="w-16 h-10 bg-white border border-dashed border-slate-300 rounded flex items-center justify-center text-[9px] text-slate-400">
                Kosong
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            <label
              className="cursor-pointer px-2 py-1 rounded bg-white hover:bg-slate-100 text-slate-600 text-[10px] font-medium border border-slate-300 transition flex items-center gap-1"
              title="Upload gambar tanda tangan"
            >
              <Upload className="w-3 h-3 text-slate-500" />
              <span>Upload</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => onUploadSignature(signField, e)}
                className="hidden"
              />
            </label>
            {signValue && (
              <button
                type="button"
                onClick={() => onChangeField(signField, '')}
                className="p-1 rounded bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 transition"
                title="Hapus tanda tangan"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <SignatureActionButton
          targetField={signField}
          assignedName={nameValue}
          slotType={slotType}
          existingSignature={signValue}
          onOpenSignatureModal={onOpenSignatureModal}
          onOpenShareLink={onOpenShareLink}
          title={slotTitle}
        />
      </div>
    </div>
  );
}

export function CutiForm({ data, onChange, onOpenSignatureModal, onOpenShareLink }) {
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
      // Only recalculate HR balance automatically if HR Notes already has a Total Leave value
      if (data.totalCuti !== '' && data.totalCuti != null) {
        updated.cutiDiambil = days;
        updated.sisaCuti = Math.max(0, Number(data.totalCuti) - days);
      }
    }
    onChange(updated);
  };

  const handleLeaveBalanceChange = (field, rawVal) => {
    const updated = { ...data, [field]: rawVal };
    const t = field === 'totalCuti' ? rawVal : data.totalCuti;
    const k = field === 'cutiDiambil' ? rawVal : data.cutiDiambil;
    if (t !== '' && t != null && k !== '' && k != null) {
      updated.sisaCuti = Math.max(0, Number(t) - Number(k));
    } else if (t === '' && k === '') {
      updated.sisaCuti = '';
    }
    onChange(updated);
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
          <span>Leave Form Request (Sesuai Format Excel)</span>
        </div>
        <p className="text-[11px] text-slate-600 mt-1">
          Isi data pengajuan cuti di bawah ini. Live Preview di kanan langsung mengikuti tata letak resmi dokumen Excel <strong>LEAVE FORM REQUEST</strong>.
        </p>
      </div>

      {/* 1. EMPLOYEE INFORMATION & LEAVE PERIOD */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-teal-600" />
            <span>1. Data Pemohon & Periode Cuti</span>
          </label>
          <AssignEmployeeButton
            currentValue={data.nama}
            slotTitle="Pemohon Cuti"
            onSelect={(emp) => {
              onChange({
                ...data,
                nama: emp.name,
                pemohonNama: emp.name,
                nik: emp.nik || data.nik,
                jabatan: emp.position || '',
                departemen: emp.department || 'Development'
              });
            }}
            onClear={() => {
              onChange({
                ...data,
                nama: '',
                pemohonNama: '',
                jabatan: '',
                departemen: ''
              });
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Name *</label>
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
              placeholder="Adam Fauzi Ahmad"
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Position</label>
            <input
              type="text"
              value={data.jabatan || ''}
              onChange={(e) => updateField('jabatan', e.target.value)}
              placeholder="QA"
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Department / Division</label>
            <input
              type="text"
              value={data.departemen || ''}
              onChange={(e) => updateField('departemen', e.target.value)}
              placeholder="Development"
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-slate-100">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <CalendarRange className="w-3.5 h-3.5 text-teal-600" />
              <span>Leave Period (Mulai)</span>
            </label>
            <input
              type="date"
              value={data.tanggalMulai || '2026-11-26'}
              onChange={(e) => handleDateRangeChange('tanggalMulai', e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Leave Period (Selesai)</label>
            <input
              type="date"
              value={data.tanggalSelesai || '2026-11-27'}
              onChange={(e) => handleDateRangeChange('tanggalSelesai', e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              No. of working days
              <span className="text-[10px] text-slate-400 font-normal ml-1">(auto)</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="90"
                value={data.jumlahHari ?? ''}
                onChange={(e) => {
                  const val = e.target.value === '' ? '' : (parseInt(e.target.value, 10) || 1);
                  updateField('jumlahHari', val);
                }}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-bold text-teal-800"
              />
              <span className="absolute right-3 top-2 text-xs font-semibold text-slate-400">Day (s)</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. NOTES FOR HOD (FILL BY APPLICANT) */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-teal-600" />
            <span>2. Notes for HoD (fill by applicant)</span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Job Status (Pending)
          </label>
          <textarea
            rows={3}
            value={data.statusPekerjaan || ''}
            onChange={(e) => updateField('statusPekerjaan', e.target.value)}
            placeholder="New BUG Found At Leave Periode, And Task ..."
            className="w-full text-xs p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-medium"
          />
        </div>

        {/* Replaced by (Name & Signature) */}
        <LeaveSignatureCard
          title="Replaced by (Pengganti Tugas)"
          nameField="penggantiNama"
          nameLabel="Name"
          nameValue={data.penggantiNama}
          namePlaceholder="Opsional - Nama rekan pengganti"
          signField="penggantiSign"
          signValue={data.penggantiSign}
          slotType="staff"
          slotTitle="Rekan Pengganti"
          onChangeField={updateField}
          onSelectEmployee={(emp) => updateField('penggantiNama', emp.name)}
          onClearEmployee={() => updateField('penggantiNama', '')}
          onUploadSignature={handleUploadSignature}
          onOpenSignatureModal={onOpenSignatureModal}
          onOpenShareLink={onOpenShareLink}
        />

        {/* Optional Extended Leave Toggle */}
        <div className="pt-2 border-t border-slate-100">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(data.isExtended)}
              onChange={(e) => updateField('isExtended', e.target.checked)}
              className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4"
            />
            <span>Tambahkan Request for Extended Leave (Opsional)</span>
          </label>

          {data.isExtended && (
            <div className="mt-3 p-3 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2.5">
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
                  <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Extended Period</label>
                  <input
                    type="text"
                    value={data.extendedPeriod || ''}
                    onChange={(e) => updateField('extendedPeriod', e.target.value)}
                    placeholder="cth: 30 November - 01 December 2026"
                    className="w-full text-xs px-2.5 py-1.5 border border-amber-200 rounded-lg bg-white font-semibold"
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

      {/* 3. HR NOTES */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Building className="w-4 h-4 text-teal-600" />
            <span>3. HR Notes (Diisi Bagian HRD)</span>
          </label>
          <span className="text-[10px] text-slate-400">Kosongkan jika belum diverifikasi HR</span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Total Leave</label>
            <input
              type="number"
              min="0"
              max="60"
              value={data.totalCuti ?? ''}
              onChange={(e) => handleLeaveBalanceChange('totalCuti', e.target.value)}
              placeholder="-"
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-bold text-center"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Taken</label>
            <input
              type="number"
              min="0"
              max="60"
              value={data.cutiDiambil ?? ''}
              onChange={(e) => handleLeaveBalanceChange('cutiDiambil', e.target.value)}
              placeholder="-"
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 font-bold text-center"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Balance</label>
            <input
              type="number"
              min="0"
              max="60"
              value={data.sisaCuti ?? ''}
              onChange={(e) => updateField('sisaCuti', e.target.value)}
              placeholder="-"
              className="w-full text-xs px-3 py-2 border border-emerald-200 rounded-lg bg-emerald-50/40 font-bold text-emerald-900 text-center"
            />
          </div>
        </div>

        <LeaveSignatureCard
          title="Signed & Date (HR Notes)"
          accentClass="text-indigo-950"
          nameField="hrNama"
          nameLabel="Nama HRD"
          nameValue={data.hrNama}
          namePlaceholder="Dewi Rosni"
          dateField="hrTanggal"
          dateLabel="Date (HR)"
          dateValue={data.hrTanggal}
          signField="hrSign"
          signValue={data.hrSign}
          slotType="hr"
          slotTitle="HRD"
          onChangeField={updateField}
          onSelectEmployee={(emp) => updateField('hrNama', emp.name)}
          onClearEmployee={() => updateField('hrNama', '')}
          onUploadSignature={handleUploadSignature}
          onOpenSignatureModal={onOpenSignatureModal}
          onOpenShareLink={onOpenShareLink}
        />
      </div>

      {/* 4. EMPLOYEE & APPROVED BY HOD SIGNATURES */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <PenTool className="w-4 h-4 text-teal-600" />
            <span>4. Employee & Approved by HOD</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <LeaveSignatureCard
            title="Employee :"
            accentClass="text-slate-900"
            nameField="pemohonNama"
            nameLabel="Nama Employee"
            nameValue={data.pemohonNama || data.nama}
            namePlaceholder="Adam Fauzi Ahmad"
            dateField="pemohonTanggal"
            dateLabel="Date (Employee)"
            dateValue={data.pemohonTanggal}
            signField="pemohonSign"
            signValue={data.pemohonSign}
            slotType="pemohon"
            slotTitle="Employee"
            onChangeField={(f, v) => {
              if (f === 'pemohonNama') {
                onChange({ ...data, pemohonNama: v, nama: v });
              } else {
                updateField(f, v);
              }
            }}
            onSelectEmployee={(emp) => onChange({ ...data, pemohonNama: emp.name, nama: emp.name })}
            onClearEmployee={() => updateField('pemohonNama', '')}
            onUploadSignature={handleUploadSignature}
            onOpenSignatureModal={onOpenSignatureModal}
            onOpenShareLink={onOpenShareLink}
          />

          <LeaveSignatureCard
            title="Approved by HOD (Kotak 1)"
            accentClass="text-blue-950"
            nameField="hodNama"
            nameLabel="Nama HOD"
            nameValue={data.hodNama}
            namePlaceholder="Ikhsan Akbar"
            dateField="hodTanggal"
            dateLabel="Date (HOD)"
            dateValue={data.hodTanggal}
            signField="hodSign"
            signValue={data.hodSign}
            slotType="hod"
            slotTitle="HOD"
            onChangeField={updateField}
            onSelectEmployee={(emp) => updateField('hodNama', emp.name)}
            onClearEmployee={() => updateField('hodNama', '')}
            onUploadSignature={handleUploadSignature}
            onOpenSignatureModal={onOpenSignatureModal}
            onOpenShareLink={onOpenShareLink}
          />

          <LeaveSignatureCard
            title="Approved by HOD (Kotak 2)"
            accentClass="text-blue-950"
            nameField="hod2Nama"
            nameLabel="Nama Approver #2 (Opsional)"
            nameValue={data.hod2Nama}
            namePlaceholder="Opsional - GM / Director"
            dateField={null}
            signField="hod2Sign"
            signValue={data.hod2Sign}
            slotType="hod"
            slotTitle="HOD / Approver 2"
            onChangeField={updateField}
            onSelectEmployee={(emp) => updateField('hod2Nama', emp.name)}
            onClearEmployee={() => updateField('hod2Nama', '')}
            onUploadSignature={handleUploadSignature}
            onOpenSignatureModal={onOpenSignatureModal}
            onOpenShareLink={onOpenShareLink}
          />
        </div>
      </div>
    </div>
  );
}
