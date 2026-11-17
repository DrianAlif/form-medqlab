import React, { useState } from 'react';
import { Plus, Trash2, PenTool, Calendar, Sparkles, Clock, CheckCircle, Wand2, CalendarRange, Filter, GripVertical, ChevronUp, ChevronDown, ArrowDown, Copy } from 'lucide-react';
import { formatSlashDate, getIndonesianDayName } from '../utils/dateUtils';
import { generateOvertimeEntries, getHolidayInfo, MONTH_NAMES_ID } from '../utils/holidays';
import { SignatureActionButton } from '../components/SignatureActionButton';
import { AssignEmployeeButton } from '../components/AssignEmployeeButton';

export function LemburForm({ data, onChange, onOpenSignatureModal, onOpenShareLink }) {
  // Batch Generator State
  const now = new Date();
  const defaultYear = now.getFullYear();
  const defaultMonth = now.getMonth(); // 0-indexed

  const [genMode, setGenMode] = useState('month'); // 'month' or 'range'
  const [selectedYear, setSelectedYear] = useState(defaultYear);
  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);
  const [rangeStart, setRangeStart] = useState(`${defaultYear}-${String(defaultMonth + 1).padStart(2, '0')}-01`);
  const [rangeEnd, setRangeEnd] = useState(`${defaultYear}-${String(defaultMonth + 1).padStart(2, '0')}-28`);

  const [includeSaturday, setIncludeSaturday] = useState(true);
  const [includeSunday, setIncludeSunday] = useState(true);
  const [includeHolidays, setIncludeHolidays] = useState(true);

  const [batchKeterangan, setBatchKeterangan] = useState('Support RSCM');
  const [batchWaktu, setBatchWaktu] = useState('09.00 - 17.00');
  const [batchJam, setBatchJam] = useState(8);

  // Single Quick Add
  const [quickDate, setQuickDate] = useState('');
  const [quickKeterangan, setQuickKeterangan] = useState('Support RSCM');

  const updateField = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  const updateItem = (index, field, value) => {
    const newItems = [...(data.items || [])];
    newItems[index] = { ...newItems[index], [field]: value };
    onChange({ ...data, items: newItems });
  };

  const addItem = () => {
    const todayFormatted = formatSlashDate(new Date());
    const dayName = getIndonesianDayName(new Date()) || 'Hari';
    const newItems = [
      ...(data.items || []),
      {
        id: `l-${Date.now()}`,
        tanggal: todayFormatted || '18/07/2026',
        hari: dayName,
        keterangan: 'Support RSCM',
        waktu: '09.00 - 17.00',
        hariCount: 1,
        jamCount: 8,
        hodApproved: true
      }
    ];
    onChange({ ...data, items: newItems });
  };

  const removeItem = (index) => {
    const newItems = (data.items || []).filter((_, i) => i !== index);
    onChange({ ...data, items: newItems });
  };

  // Drag and drop & move row helpers
  const [draggedIdx, setDraggedIdx] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);

  const handleDragStart = (e, index) => {
    setDraggedIdx(index);
    e.dataTransfer.effectAllowed = 'move';
    try {
      e.dataTransfer.setData('text/plain', String(index));
    } catch {
      // ignore
    }
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIdx !== index) {
      setDragOverIdx(index);
    }
  };

  const handleDragEnd = () => {
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === targetIndex) {
      setDraggedIdx(null);
      setDragOverIdx(null);
      return;
    }
    const newItems = [...(data.items || [])];
    const [movedItem] = newItems.splice(draggedIdx, 1);
    newItems.splice(targetIndex, 0, movedItem);
    onChange({ ...data, items: newItems });
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  const moveItem = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= (data.items || []).length) return;
    const newItems = [...(data.items || [])];
    const [movedItem] = newItems.splice(fromIndex, 1);
    newItems.splice(toIndex, 0, movedItem);
    onChange({ ...data, items: newItems });
  };

  const copyKeteranganToNext = (fromIndex) => {
    if (fromIndex >= (data.items || []).length - 1) return;
    const newItems = [...(data.items || [])];
    const sourceKeterangan = newItems[fromIndex]?.keterangan || '';
    newItems[fromIndex + 1] = {
      ...newItems[fromIndex + 1],
      keterangan: sourceKeterangan
    };
    onChange({ ...data, items: newItems });
  };

  const copyKeteranganToAllBelow = (fromIndex) => {
    const newItems = [...(data.items || [])];
    const sourceKeterangan = newItems[fromIndex]?.keterangan || '';
    for (let i = fromIndex + 1; i < newItems.length; i++) {
      newItems[i] = {
        ...newItems[i],
        keterangan: sourceKeterangan
      };
    }
    onChange({ ...data, items: newItems });
  };

  // Run Batch Generation
  const handleRunBatchGenerate = (mode = 'replace') => {
    let startStr = '';
    let endStr = '';
    let bulanLabel = '';

    if (genMode === 'month') {
      const firstDay = new Date(selectedYear, selectedMonth, 1);
      const lastDay = new Date(selectedYear, selectedMonth + 1, 0);

      const mStr = String(selectedMonth + 1).padStart(2, '0');
      startStr = `${selectedYear}-${mStr}-01`;
      endStr = `${selectedYear}-${mStr}-${String(lastDay.getDate()).padStart(2, '0')}`;
      bulanLabel = `${MONTH_NAMES_ID[selectedMonth]} ${selectedYear}`;
    } else {
      startStr = rangeStart;
      endStr = rangeEnd;
      const sD = new Date(rangeStart);
      const eD = new Date(rangeEnd);
      if (!isNaN(sD.getTime()) && !isNaN(eD.getTime())) {
        if (sD.getMonth() === eD.getMonth() && sD.getFullYear() === eD.getFullYear()) {
          bulanLabel = `${MONTH_NAMES_ID[sD.getMonth()]} ${sD.getFullYear()}`;
        } else {
          bulanLabel = `${MONTH_NAMES_ID[sD.getMonth()]} - ${MONTH_NAMES_ID[eD.getMonth()]} ${eD.getFullYear()}`;
        }
      }
    }

    const generated = generateOvertimeEntries({
      startDateStr: startStr,
      endDateStr: endStr,
      includeSaturday,
      includeSunday,
      includeHolidays,
      keterangan: batchKeterangan,
      waktu: batchWaktu,
      hariCount: 1,
      jamCount: batchJam
    });

    if (generated.length === 0) {
      alert('Tidak ada tanggal Sabtu/Minggu/Libur Nasional yang ditemukan pada rentang tersebut.');
      return;
    }

    const finalItems = mode === 'replace' ? generated : [...(data.items || []), ...generated];
    onChange({
      ...data,
      items: finalItems,
      bulan: data.bulan || bulanLabel
    });
  };

  // Add single item with date picker
  const handleAddWithDatePicker = (e) => {
    const dateVal = e.target.value;
    if (!dateVal) return;

    const formattedDate = formatSlashDate(dateVal);
    const dateObj = new Date(dateVal);
    let dayName = getIndonesianDayName(dateVal);

    const holiday = getHolidayInfo(dateObj);
    if (holiday) {
      dayName = `${dayName} (${holiday})`;
    }

    const newItems = [
      ...(data.items || []),
      {
        id: `l-${Date.now()}`,
        tanggal: formattedDate,
        hari: dayName,
        keterangan: quickKeterangan || 'Support RSCM',
        waktu: '09.00 - 17.00',
        hariCount: 1,
        jamCount: 8,
        hodApproved: true
      }
    ];
    onChange({ ...data, items: newItems });
    setQuickDate('');
  };

  return (
    <div className="space-y-6">
      {/* 1. SMART BATCH GENERATOR (Sabtu, Minggu & Hari Libur Nasional) */}
      <div className="bg-gradient-to-br from-blue-50 via-white to-slate-50 rounded-xl shadow-sm border-2 border-blue-200 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-blue-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-600 text-white rounded-lg">
              <Wand2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-blue-950">
                Auto-Generate Log Lembur (Sabtu, Minggu & Hari Libur Nasional)
              </h3>
              <p className="text-xs text-blue-700">
                Pilih periode sebulan atau rentang tanggal untuk mengisi tanggal merah & weekend otomatis
              </p>
            </div>
          </div>
        </div>

        {/* Period Selector Tabs */}
        <div className="space-y-3">
          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => setGenMode('month')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                genMode === 'month'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              📅 Pilih 1 Bulan Penuh
            </button>
            <button
              type="button"
              onClick={() => setGenMode('range')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                genMode === 'range'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              🗓️ Pilih Rentang Tanggal (Contoh: 18 Juli - 17 Agustus)
            </button>
          </div>

          {/* Month / Year picker */}
          {genMode === 'month' ? (
            <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-lg border border-slate-200">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Bulan</label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded bg-white font-medium"
                >
                  {MONTH_NAMES_ID.map((name, idx) => (
                    <option key={idx} value={idx}>{name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tahun</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded bg-white font-medium"
                >
                  <option value={2025}>2025</option>
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-lg border border-slate-200">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Dari Tanggal Mulai</label>
                <input
                  type="date"
                  value={rangeStart}
                  onChange={(e) => setRangeStart(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Sampai Tanggal Akhir</label>
                <input
                  type="date"
                  value={rangeEnd}
                  onChange={(e) => setRangeEnd(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                />
              </div>
            </div>
          )}

          {/* Filter Options */}
          <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-2">
            <span className="text-[11px] font-bold text-slate-700 block">Kriteria Hari yang Dimasukkan:</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <label className="flex items-center gap-2 text-slate-800 cursor-pointer bg-slate-50 px-2.5 py-1.5 rounded border border-slate-200 hover:bg-slate-100">
                <input
                  type="checkbox"
                  checked={includeSaturday}
                  onChange={(e) => setIncludeSaturday(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="font-semibold">Hari Sabtu</span>
              </label>

              <label className="flex items-center gap-2 text-slate-800 cursor-pointer bg-slate-50 px-2.5 py-1.5 rounded border border-slate-200 hover:bg-slate-100">
                <input
                  type="checkbox"
                  checked={includeSunday}
                  onChange={(e) => setIncludeSunday(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="font-semibold">Hari Minggu</span>
              </label>

              <label className="flex items-center gap-2 text-slate-800 cursor-pointer bg-red-50 text-red-900 px-2.5 py-1.5 rounded border border-red-200 hover:bg-red-100">
                <input
                  type="checkbox"
                  checked={includeHolidays}
                  onChange={(e) => setIncludeHolidays(e.target.checked)}
                  className="rounded text-red-600 focus:ring-red-500"
                />
                <span className="font-semibold">Hari Libur Nasional</span>
              </label>
            </div>
          </div>

          {/* Default values */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Keterangan Default</label>
              <input
                type="text"
                value={batchKeterangan}
                onChange={(e) => setBatchKeterangan(e.target.value)}
                placeholder="Support RSCM"
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Waktu / Jam Default</label>
              <input
                type="text"
                value={batchWaktu}
                onChange={(e) => setBatchWaktu(e.target.value)}
                placeholder="09.00 - 17.00"
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Jumlah Jam per Hari</label>
              <input
                type="number"
                value={batchJam}
                onChange={(e) => setBatchJam(Number(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white text-xs text-center"
              />
            </div>
          </div>

          {/* Action Trigger Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleRunBatchGenerate('replace')}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate & Isi Tabel Otomatis</span>
            </button>

            <button
              type="button"
              onClick={() => handleRunBatchGenerate('append')}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-medium rounded-lg transition"
            >
              <span>+ Tambahkan ke Tabel yang Ada</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. EMPLOYEE & PROJECT INFO */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
          Informasi Pegawai & Department
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <label className="block text-xs font-semibold text-slate-600">Nama Pegawai</label>
              <AssignEmployeeButton
                currentValue={data.nama}
                slotTitle="Pegawai Lembur"
                onSelect={(emp) => {
                  onChange({
                    ...data,
                    nama: emp.name,
                    dibuatOlehNama: emp.name,
                    nik: emp.nik || data.nik,
                    jabatan: emp.position || data.jabatan,
                    department: emp.department || data.department
                  });
                }}
                onClear={() => updateField('nama', '')}
              />
            </div>
            <input
              type="text"
              value={data.nama || ''}
              onChange={(e) => updateField('nama', e.target.value)}
              placeholder="Contoh: Alif"
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">NIK</label>
            <input
              type="text"
              value={data.nik || ''}
              onChange={(e) => updateField('nik', e.target.value)}
              placeholder="Contoh: NPP-0033"
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Jabatan</label>
            <input
              type="text"
              value={data.jabatan || ''}
              onChange={(e) => updateField('jabatan', e.target.value)}
              placeholder="Contoh: Implementator"
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Department</label>
            <input
              type="text"
              value={data.department || ''}
              onChange={(e) => updateField('department', e.target.value)}
              placeholder="Contoh: Project"
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Bulan Periode Lembur</label>
            <input
              type="text"
              value={data.bulan || ''}
              onChange={(e) => updateField('bulan', e.target.value)}
              placeholder="Contoh: Juli - Agustus 2026"
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Approvals Signatures */}
        <div className="border-t border-slate-100 pt-4">
          <label className="block text-xs font-bold text-slate-700 mb-3">Tanda Tangan Pengesahan (Bawah)</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Dibuat Oleh */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-slate-700">1. Dibuat Oleh</span>
                <AssignEmployeeButton
                  currentValue={data.dibuatOlehNama || data.nama}
                  slotTitle="Dibuat Oleh"
                  onSelect={(emp) => {
                    onChange({
                      ...data,
                      dibuatOlehNama: emp.name,
                      nama: data.nama || emp.name,
                      nik: data.nik || emp.nik,
                      jabatan: data.jabatan || emp.position,
                      department: data.department || emp.department
                    });
                  }}
                  onClear={() => updateField('dibuatOlehNama', '')}
                />
              </div>
              <input
                type="text"
                value={data.dibuatOlehNama || data.nama || ''}
                onChange={(e) => updateField('dibuatOlehNama', e.target.value)}
                placeholder="Nama Pemohon"
                className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded bg-white"
              />
              <SignatureActionButton
                targetField="dibuatOlehSign"
                assignedName={data.dibuatOlehNama || data.nama}
                slotType="dibuat"
                existingSignature={data.dibuatOlehSign}
                onOpenSignatureModal={onOpenSignatureModal}
                onOpenShareLink={onOpenShareLink}
                title={data.dibuatOlehNama || data.nama || 'Pemohon'}
              />
            </div>

            {/* Disetujui Oleh */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-slate-700">2. Disetujui Oleh (HOD)</span>
                <AssignEmployeeButton
                  currentValue={data.disetujuiOlehNama}
                  slotTitle="Disetujui Oleh (HOD)"
                  onSelect={(emp) => updateField('disetujuiOlehNama', emp.name)}
                  onClear={() => updateField('disetujuiOlehNama', '')}
                />
              </div>
              <input
                type="text"
                value={data.disetujuiOlehNama || ''}
                onChange={(e) => updateField('disetujuiOlehNama', e.target.value)}
                placeholder="Nama HOD"
                className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded bg-white"
              />
              <SignatureActionButton
                targetField="disetujuiOlehSign"
                assignedName={data.disetujuiOlehNama}
                slotType="hod"
                existingSignature={data.disetujuiOlehSign}
                onOpenSignatureModal={onOpenSignatureModal}
                onOpenShareLink={onOpenShareLink}
                title={data.disetujuiOlehNama || 'HOD'}
              />
            </div>

            {/* Diketahui Oleh */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-slate-700">3. Diketahui Oleh</span>
                <AssignEmployeeButton
                  currentValue={data.diketahuiOlehNama}
                  slotTitle="Diketahui Oleh"
                  onSelect={(emp) => updateField('diketahuiOlehNama', emp.name)}
                  onClear={() => updateField('diketahuiOlehNama', '')}
                />
              </div>
              <input
                type="text"
                value={data.diketahuiOlehNama || ''}
                onChange={(e) => updateField('diketahuiOlehNama', e.target.value)}
                placeholder="Nama Pejabat"
                className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded bg-white"
              />
              <SignatureActionButton
                targetField="diketahuiOlehSign"
                assignedName={data.diketahuiOlehNama}
                slotType="direktur"
                existingSignature={data.diketahuiOlehSign}
                onOpenSignatureModal={onOpenSignatureModal}
                onOpenShareLink={onOpenShareLink}
                title={data.diketahuiOlehNama || 'Direktur'}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. OVERTIME LOG ENTRIES LIST */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              Daftar Log Kompensasi Kerja (Lembur)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Total {(data.items || []).length} hari kerja lembur tercatat
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg shadow-sm transition"
            >
              <Plus className="w-4 h-4" /> Tambah Baris Manual
            </button>
          </div>
        </div>

        {/* Smart Date Picker Single Quick Add */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span>Tambah Tanggal Tertentu (Auto-Detect Nama Hari & Libur Nasional):</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Pilih Tanggal</label>
              <input
                type="date"
                value={quickDate}
                onChange={handleAddWithDatePicker}
                className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[10px] text-slate-600 font-semibold mb-0.5">Default Keterangan</label>
              <input
                type="text"
                value={quickKeterangan}
                onChange={(e) => setQuickKeterangan(e.target.value)}
                placeholder="Support RSCM"
                className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
              />
            </div>
          </div>
        </div>

        {/* Row List */}
        <div className="space-y-3">
          {(data.items || []).map((item, idx) => (
            <div
              key={item.id || idx}
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDrop={(e) => handleDrop(e, idx)}
              onDragEnd={handleDragEnd}
              className={`p-3.5 rounded-xl space-y-2.5 text-xs border transition-all ${
                draggedIdx === idx
                  ? 'opacity-40 scale-[0.99] border-dashed border-blue-400 bg-blue-50/40 shadow-inner'
                  : dragOverIdx === idx
                  ? 'border-blue-500 ring-2 ring-blue-300 bg-blue-50/60 shadow-md'
                  : item.isHoliday || (item.hari && item.hari.includes('('))
                  ? 'bg-red-50/60 border-red-200'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {/* Drag & Drop Handle */}
                  <div
                    className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700 p-1 rounded hover:bg-slate-200 transition"
                    title="Drag & Drop untuk memindahkan urutan baris ke atas / bawah"
                  >
                    <GripVertical className="w-4 h-4" />
                  </div>

                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    item.isHoliday || (item.hari && item.hari.includes('('))
                      ? 'bg-red-200 text-red-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}>
                    {idx + 1}
                  </span>
                  <span className="font-bold text-slate-700">Baris #{idx + 1}</span>

                  {/* Move Up / Down Quick Buttons */}
                  <div className="inline-flex items-center gap-0.5 bg-white border border-slate-200 rounded-md p-0.5 ml-1 shadow-2xs">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, idx - 1)}
                      className="p-1 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-25 disabled:cursor-not-allowed transition"
                      title="Pindah Baris ke Atas (Urutan Sebelumnya)"
                    >
                      <ChevronUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === (data.items || []).length - 1}
                      onClick={() => moveItem(idx, idx + 1)}
                      className="p-1 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-25 disabled:cursor-not-allowed transition"
                      title="Pindah Baris ke Bawah (Urutan Berikutnya)"
                    >
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>

                  {(item.isHoliday || (item.hari && item.hari.includes('('))) && (
                    <span className="text-[10px] px-2 py-0.5 bg-red-100 text-red-800 rounded font-semibold">
                      Tanggal Merah / Libur Nasional
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.hodApproved ?? true}
                      onChange={(e) => updateItem(idx, 'hodApproved', e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span>Disetujui HOD</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="text-rose-500 hover:bg-rose-50 p-1 rounded transition"
                    title="Hapus baris ini"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Baris Atas: Parameter Waktu & Hari */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500 font-semibold mb-0.5">Tanggal</label>
                  <input
                    type="text"
                    value={item.tanggal}
                    onChange={(e) => updateItem(idx, 'tanggal', e.target.value)}
                    placeholder="18/07/2026"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-semibold mb-0.5">Hari</label>
                  <input
                    type="text"
                    value={item.hari}
                    onChange={(e) => updateItem(idx, 'hari', e.target.value)}
                    placeholder="Sabtu / Minggu / Libur"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white text-xs"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] text-slate-500 font-semibold mb-0.5">Waktu / Jam</label>
                  <input
                    type="text"
                    value={item.waktu}
                    onChange={(e) => updateItem(idx, 'waktu', e.target.value)}
                    placeholder="09.00 - 17.00"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-semibold mb-0.5 text-center">Jml Hari</label>
                  <input
                    type="number"
                    value={item.hariCount}
                    onChange={(e) => updateItem(idx, 'hariCount', e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white text-xs text-center"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-semibold mb-0.5 text-center">Jml Jam</label>
                  <input
                    type="number"
                    value={item.jamCount}
                    onChange={(e) => updateItem(idx, 'jamCount', e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white text-xs text-center font-bold text-slate-800"
                  />
                </div>
              </div>

              {/* Baris Bawah: Bagian Keterangan Kompensasi (Pindah ke Bawah, Lebar Penuh) */}
              <div className="pt-0.5">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[10px] text-slate-600 font-bold flex items-center gap-1">
                    <span>Keterangan Kompensasi:</span>
                  </label>
                  {idx < (data.items || []).length - 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => copyKeteranganToNext(idx)}
                        title="Salin keterangan ini ke 1 baris tepat di bawahnya"
                        className="text-[10px] text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded border border-blue-200 font-semibold transition flex items-center gap-1"
                      >
                        <ArrowDown className="w-2.5 h-2.5" />
                        <span>Salin ke Bawah</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => copyKeteranganToAllBelow(idx)}
                        title="Salin keterangan ini ke semua baris di bawahnya"
                        className="text-[10px] text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded border border-indigo-200 font-semibold transition flex items-center gap-1"
                      >
                        <Copy className="w-2.5 h-2.5" />
                        <span>Salin ke Semua</span>
                      </button>
                    </div>
                  )}
                </div>
                <input
                  type="text"
                  value={item.keterangan}
                  onChange={(e) => updateItem(idx, 'keterangan', e.target.value)}
                  placeholder="Contoh: Update RSCM PK,MK,PA / Support Go-Live"
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg bg-white text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-2xs font-medium text-slate-800"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
