import React from 'react';
import { CompanyHeader } from '../components/Logo';
import { formatIndonesianDate, getTodayDateString } from '../utils/dateUtils';

export function CutiPreview({ data }) {
  const formattedPengajuan = formatIndonesianDate(data.tanggalPengajuan || getTodayDateString());
  const formattedStart = formatIndonesianDate(data.tanggalMulai || '2026-11-26');
  const formattedEnd = formatIndonesianDate(data.tanggalSelesai || '2026-11-27');
  const formattedPemohonDate = formatIndonesianDate(data.pemohonTanggal || data.tanggalPengajuan || getTodayDateString());
  const formattedHodDate = formatIndonesianDate(data.hodTanggal || data.tanggalPengajuan || getTodayDateString());
  const formattedHrDate = formatIndonesianDate(data.hrTanggal || data.tanggalPengajuan || getTodayDateString());
  const formattedPenggantiDate = formatIndonesianDate(data.penggantiTanggal || data.tanggalPengajuan || getTodayDateString());

  return (
    <div id="pdf-export-container" className="w-full flex flex-col items-center gap-8 print:gap-0 font-sans">
      <div className="pdf-sheet pdf-page-portrait text-black text-[11px] leading-normal bg-white">
        <div className="page-inner-content flex flex-col justify-between h-full p-2 sm:p-5">
          
          <div>
            {/* 1. Official Letterhead (Kop Surat Resmi) */}
            <div className="border-b-2 border-black pb-2 mb-2.5">
              <CompanyHeader />
            </div>

            {/* 2. Document Title & Metadata */}
            <div className="text-center my-2 space-y-1">
              <h2 className="text-[15px] font-black tracking-wide uppercase underline">
                LEAVE FORM REQUEST
              </h2>
              <div className="flex justify-between items-center text-[10.5px] px-1 text-slate-700 font-medium">
                <span>Nomor: <strong className="text-black font-mono">{data.nomorSurat || '001/HRD-CUTI/XI/2026'}</strong></span>
                <span>Tanggal Pengajuan: <strong className="text-black">{formattedPengajuan}</strong></span>
              </div>
            </div>

            {/* 3. Section 1: Employee Information & Leave Period */}
            <div className="border border-black mb-3">
              <div className="bg-slate-100 border-b border-black px-2 py-1 font-bold text-[10.5px] uppercase tracking-wide">
                I. Data Karyawan & Rincian Cuti (Employee Information)
              </div>
              <table className="w-full border-collapse text-[10.5px]">
                <tbody>
                  <tr className="border-b border-black">
                    <td className="w-36 p-1.5 font-semibold border-r border-black bg-slate-50">Nama Lengkap</td>
                    <td className="p-1.5 font-bold uppercase w-64 border-r border-black">{data.nama || '-'}</td>
                    <td className="w-32 p-1.5 font-semibold border-r border-black bg-slate-50">NIK / NIP</td>
                    <td className="p-1.5 font-mono font-semibold">{data.nik || '-'}</td>
                  </tr>
                  <tr className="border-b border-black">
                    <td className="p-1.5 font-semibold border-r border-black bg-slate-50">Jabatan (Position)</td>
                    <td className="p-1.5 font-medium border-r border-black">{data.jabatan || '-'}</td>
                    <td className="p-1.5 font-semibold border-r border-black bg-slate-50">Departemen / Divisi</td>
                    <td className="p-1.5 font-medium">{data.departemen || 'Development'}</td>
                  </tr>
                  <tr className="border-b border-black">
                    <td className="p-1.5 font-semibold border-r border-black bg-slate-50">Jenis Cuti (Type)</td>
                    <td className="p-1.5 font-bold border-r border-black text-blue-900">{data.jenisCuti || 'Cuti Tahunan'}</td>
                    <td className="p-1.5 font-semibold border-r border-black bg-slate-50">No. Telepon / HP</td>
                    <td className="p-1.5 font-mono">{data.telepon || '-'}</td>
                  </tr>
                  <tr className="border-b border-black">
                    <td className="p-1.5 font-semibold border-r border-black bg-slate-50">Periode Cuti</td>
                    <td className="p-1.5 font-bold border-r border-black" colSpan="3">
                      {formattedStart} s.d. {formattedEnd}
                      <span className="ml-3 px-2 py-0.5 bg-blue-50 border border-blue-200 rounded text-blue-950 font-bold text-[10px]">
                        No. of working days: {data.jumlahHari || 1} Day(s) ({data.jumlahHari || 1} Hari Kerja)
                      </span>
                    </td>
                  </tr>
                  <tr className="border-b border-black">
                    <td className="p-1.5 font-semibold border-r border-black bg-slate-50">Alasan Cuti (Reason)</td>
                    <td className="p-1.5 font-medium" colSpan="3">{data.alasanCuti || '-'}</td>
                  </tr>
                  {data.alamatCuti && (
                    <tr>
                      <td className="p-1.5 font-semibold border-r border-black bg-slate-50">Alamat Selama Cuti</td>
                      <td className="p-1.5" colSpan="3">{data.alamatCuti}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* 4. Section 2: Notes for HoD & Job Handover (fill by applicant) */}
            <div className="border border-black mb-3">
              <div className="bg-slate-100 border-b border-black px-2 py-1 font-bold text-[10.5px] uppercase tracking-wide flex justify-between">
                <span>II. Notes for HoD (fill by applicant)</span>
                <span className="text-[9.5px] font-normal italic text-slate-600">Pendelegasian Tugas & Tanggung Jawab</span>
              </div>
              <table className="w-full border-collapse text-[10.5px]">
                <tbody>
                  <tr className="border-b border-black">
                    <td className="w-44 p-1.5 font-semibold border-r border-black bg-slate-50 align-top">
                      Job Status (Pending) / Tugas Tertunda
                    </td>
                    <td className="p-2 leading-relaxed italic bg-amber-50/20" colSpan="3">
                      {data.statusPekerjaan ? (
                        <div className="whitespace-pre-line text-slate-900">{data.statusPekerjaan}</div>
                      ) : (
                        <span className="text-slate-400">Tidak ada pekerjaan tertunda (pekerjaan telah diselesaikan sebelum cuti).</span>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="w-44 p-1.5 font-semibold border-r border-black bg-slate-50 align-middle">
                      Replaced by (Karyawan Pengganti)
                    </td>
                    <td className="p-1.5 border-r border-black">
                      <div className="font-bold text-slate-900">{data.penggantiNama || '-'}</div>
                      <div className="text-[9.5px] text-slate-600">{data.penggantiJabatan || '-'}</div>
                    </td>
                    <td className="w-28 p-1.5 font-semibold border-r border-black bg-slate-50 text-center align-middle">
                      Tanda Tangan Pengganti
                    </td>
                    <td className="w-36 p-1.5 text-center align-middle">
                      {data.penggantiSign ? (
                        <div className="flex flex-col items-center">
                          <img src={data.penggantiSign} alt="TTD Pengganti" className="h-10 object-contain" />
                          <span className="text-[8.5px] text-slate-500 mt-0.5">{formattedPenggantiDate}</span>
                        </div>
                      ) : (
                        <div className="h-10 border border-dashed border-slate-300 rounded flex items-center justify-center text-[9px] text-slate-400">
                          (Tanda Tangan)
                        </div>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 5. Section 3: Extended Leave (Optional / If active) */}
            {data.isExtended && (
              <div className="border border-black mb-3">
                <div className="bg-amber-100/70 border-b border-black px-2 py-1 font-bold text-[10.5px] uppercase tracking-wide">
                  REQUEST FOR EXTENDED LEAVE (Permohonan Perpanjangan Cuti)
                </div>
                <table className="w-full border-collapse text-[10.5px]">
                  <tbody>
                    <tr className="border-b border-black">
                      <td className="w-44 p-1.5 font-semibold border-r border-black bg-slate-50">Original Leave Period</td>
                      <td className="p-1.5 font-medium border-r border-black">{data.originalPeriod || '-'}</td>
                      <td className="w-36 p-1.5 font-semibold border-r border-black bg-slate-50">Extended Period</td>
                      <td className="p-1.5 font-bold text-amber-950">{data.extendedPeriod || '-'}</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 font-semibold border-r border-black bg-slate-50">Reason for Extended</td>
                      <td className="p-1.5 leading-relaxed" colSpan="3">{data.alasanPerpanjangan || '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 6. Section 4: 3-Column Bottom Approval, Signatures & HR Notes (Matching Excel Layout) */}
          <div className="border-2 border-black mt-2">
            <div className="grid grid-cols-3 divide-x-2 divide-black text-[10.5px]">
              
              {/* Kolom 1: HR Notes */}
              <div className="flex flex-col justify-between p-2.5 bg-slate-50/50">
                <div>
                  <div className="font-black text-center uppercase tracking-wide border-b border-black pb-1 mb-2 text-indigo-950">
                    HR NOTES
                  </div>
                  <div className="space-y-1 mb-2">
                    <div className="flex justify-between border-b border-dotted border-slate-300 pb-0.5">
                      <span className="font-medium text-slate-700">Total Leave:</span>
                      <strong className="font-mono text-black">{data.totalCuti ?? 12} Hari</strong>
                    </div>
                    <div className="flex justify-between border-b border-dotted border-slate-300 pb-0.5">
                      <span className="font-medium text-slate-700">Taken:</span>
                      <strong className="font-mono text-black">{data.cutiDiambil ?? data.jumlahHari ?? 2} Hari</strong>
                    </div>
                    <div className="flex justify-between border-b border-dotted border-slate-300 pb-0.5 bg-emerald-50 px-1 py-0.5 rounded">
                      <span className="font-bold text-emerald-900">Balance (Sisa):</span>
                      <strong className="font-mono text-emerald-900">{data.sisaCuti ?? 10} Hari</strong>
                    </div>
                  </div>
                  {data.hrCatatan && (
                    <div className="p-1.5 bg-white border border-slate-200 rounded text-[9.5px] italic text-slate-700 mb-2 leading-snug">
                      "{data.hrCatatan}"
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-black text-center mt-auto">
                  <div className="text-[10px] text-slate-600 mb-1">Signed by HR:</div>
                  <div className="h-16 flex items-center justify-center">
                    {data.hrSign ? (
                      <img src={data.hrSign} alt="TTD HR" className="h-14 object-contain" />
                    ) : (
                      <div className="text-[9.5px] text-slate-300 italic">(Tanda Tangan HRD)</div>
                    )}
                  </div>
                  <div className="font-bold text-[11px] underline uppercase text-slate-900">
                    {data.hrNama || 'Dewi Rosni'}
                  </div>
                  <div className="text-[9.5px] text-slate-600">{data.hrJabatan || 'HRD Manager'}</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">{formattedHrDate}</div>
                </div>
              </div>

              {/* Kolom 2: Employee (Pemohon) */}
              <div className="flex flex-col justify-between p-2.5 text-center">
                <div>
                  <div className="font-black uppercase tracking-wide border-b border-black pb-1 mb-2 text-slate-900">
                    EMPLOYEE (PEMOHON)
                  </div>
                  <p className="text-[9.5px] text-slate-500 italic mb-2">
                    Pemohon yang mengajukan permohonan cuti
                  </p>
                </div>

                <div className="mt-auto">
                  <div className="text-[10px] text-slate-600 mb-1">Tanda Tangan:</div>
                  <div className="h-16 flex items-center justify-center">
                    {data.pemohonSign ? (
                      <img src={data.pemohonSign} alt="TTD Pemohon" className="h-14 object-contain" />
                    ) : (
                      <div className="text-[9.5px] text-slate-300 italic">(Tanda Tangan Pemohon)</div>
                    )}
                  </div>
                  <div className="font-bold text-[11px] underline uppercase text-slate-900">
                    {data.pemohonNama || data.nama || 'Adam Fauzi Ahmad'}
                  </div>
                  <div className="text-[9.5px] text-slate-600">{data.jabatan || 'QA'}</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">{formattedPemohonDate}</div>
                </div>
              </div>

              {/* Kolom 3: Approved by HOD */}
              <div className="flex flex-col justify-between p-2.5 text-center bg-slate-50/50">
                <div>
                  <div className="font-black uppercase tracking-wide border-b border-black pb-1 mb-2 text-blue-950">
                    APPROVED BY HOD
                  </div>
                  <p className="text-[9.5px] text-slate-500 italic mb-2">
                    Persetujuan Kepala Departemen / Atasan Langsung
                  </p>
                </div>

                <div className="mt-auto">
                  <div className="text-[10px] text-slate-600 mb-1">Disetujui Oleh:</div>
                  <div className="h-16 flex items-center justify-center">
                    {data.hodSign ? (
                      <img src={data.hodSign} alt="TTD HOD" className="h-14 object-contain" />
                    ) : (
                      <div className="text-[9.5px] text-slate-300 italic">(Tanda Tangan HOD)</div>
                    )}
                  </div>
                  <div className="font-bold text-[11px] underline uppercase text-slate-900">
                    {data.hodNama || 'Ikhsan Akbar'}
                  </div>
                  <div className="text-[9.5px] text-slate-600">{data.hodJabatan || 'HOD Development'}</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">{formattedHodDate}</div>
                </div>
              </div>

            </div>
          </div>

          {/* 7. Footer Notice */}
          <div className="mt-2 pt-1 border-t border-slate-300 text-[9px] text-slate-500 flex justify-between items-center">
            <span>Dokumen Resmi Permohonan Cuti — PT. Applimetis Parama Solusi</span>
            <span className="font-mono">Hal 1 dari 1</span>
          </div>

        </div>
      </div>
    </div>
  );
}
