import React from 'react';
import applimetisLogoImg from '../assets/applimetis-logo.png';
import { formatEnglishFullDate, formatEnglishDate } from '../utils/dateUtils';

const CREAM_BG = '#FDEBC7';
const STEEL_BAR_BG = '#ADB9CA';
const GRAY_HEADER_BG = '#D9D9D9';
const EXCEL_FONT = "'Baskerville', 'Courier New', Georgia, serif";

export function CutiPreview({ data }) {
  const startDateText = formatEnglishFullDate(data.tanggalMulai || '2026-11-26');
  const endDateText = formatEnglishFullDate(data.tanggalSelesai || '2026-11-27');
  const hrDateText = data.hrTanggal ? formatEnglishDate(data.hrTanggal) : '';
  const pemohonDateText = data.pemohonTanggal ? formatEnglishDate(data.pemohonTanggal) : '';
  const hodDateText = data.hodTanggal ? formatEnglishDate(data.hodTanggal) : '';

  const hasValue = (val) => val !== undefined && val !== null && String(val).trim() !== '';

  return (
    <div id="pdf-export-container" className="w-full flex flex-col items-center gap-8 print:gap-0">
      <div
        className="pdf-sheet pdf-page-portrait text-black bg-white"
        style={{ fontFamily: EXCEL_FONT }}
      >
        {/* Outer Medium Black Frame matching Excel A2:J40 */}
        <div
          className="w-full h-full flex flex-col justify-between bg-white"
          style={{ border: '2px solid #000000', minHeight: '1040px' }}
        >
          {/* 1. Top Header Banner (A2:J6): Logo left + Centered LEAVE FORM REQUEST */}
          <div>
            <div className="relative flex items-center justify-center px-6 py-4" style={{ minHeight: '96px' }}>
              <div className="absolute left-6 top-1/2 -translate-y-1/2 flex items-center">
                <img
                  src={applimetisLogoImg}
                  alt="APPLIMETIS PARAMA SOLUSI"
                  className="h-[78px] w-auto object-contain"
                />
              </div>
              <h2
                className="text-[22px] font-bold tracking-wider uppercase text-black text-center"
                style={{ fontFamily: EXCEL_FONT }}
              >
                LEAVE FORM REQUEST
              </h2>
            </div>

            {/* 2. Top Steel Blue-Gray Divider Bar (Row 7: A7:J7) */}
            <div
              className="w-full"
              style={{ height: '22px', backgroundColor: STEEL_BAR_BG }}
            />

            {/* 3. Main Form Body (Rows 8..26) */}
            <div className="px-7 pt-7 pb-5 text-[13px] leading-snug text-black">
              {/* Applicant Information Rows (Rows 10..15) */}
              <div className="space-y-1.5">
                {/* Row 10: Name */}
                <div className="grid items-end" style={{ gridTemplateColumns: '40% 4% 40% 16%', minHeight: '32px' }}>
                  <div className="pb-1">Name</div>
                  <div className="pb-1 text-center">:</div>
                  <div
                    className="px-2 pb-0.5 pt-2 font-normal text-black"
                    style={{ backgroundColor: CREAM_BG, borderBottom: '2px solid #000000' }}
                  >
                    {data.nama || '\u00A0'}
                  </div>
                  <div />
                </div>

                {/* Row 11: Position */}
                <div className="grid items-end" style={{ gridTemplateColumns: '40% 4% 40% 16%', minHeight: '30px' }}>
                  <div className="pb-1">Position</div>
                  <div className="pb-1 text-center">:</div>
                  <div
                    className="px-2 pb-0.5 pt-1 text-black"
                    style={{ borderBottom: '2px solid #000000' }}
                  >
                    {data.jabatan || '\u00A0'}
                  </div>
                  <div />
                </div>

                {/* Row 12: Department / Division */}
                <div className="grid items-end" style={{ gridTemplateColumns: '40% 4% 40% 16%', minHeight: '30px' }}>
                  <div className="pb-1">Department / Division</div>
                  <div className="pb-1 text-center">:</div>
                  <div
                    className="px-2 pb-0.5 pt-1 text-black"
                    style={{ backgroundColor: CREAM_BG, borderBottom: '2px solid #000000' }}
                  >
                    {data.departemen || '\u00A0'}
                  </div>
                  <div />
                </div>

                {/* Row 13-14: Leave period (two date lines) */}
                <div className="grid items-end" style={{ gridTemplateColumns: '40% 4% 40% 16%', minHeight: '34px' }}>
                  <div className="pb-1">Leave period</div>
                  <div className="pb-1 text-center">:</div>
                  <div
                    className="px-2 pb-0.5 pt-1 text-black"
                    style={{ borderBottom: '2px solid #000000' }}
                  >
                    {startDateText || '\u00A0'}
                  </div>
                  <div />
                </div>
                <div className="grid items-end" style={{ gridTemplateColumns: '40% 4% 40% 16%', minHeight: '30px' }}>
                  <div />
                  <div />
                  <div
                    className="px-2 pb-0.5 pt-1 text-black"
                    style={{ borderBottom: '2px solid #000000' }}
                  >
                    {endDateText || '\u00A0'}
                  </div>
                  <div />
                </div>

                {/* Row 15: No. of working days */}
                <div className="grid items-end" style={{ gridTemplateColumns: '40% 4% 40% 16%', minHeight: '32px' }}>
                  <div className="pb-1">No. of working days</div>
                  <div className="pb-1 text-center">:</div>
                  <div
                    className="px-2 pb-0.5 pt-1 text-center text-black"
                    style={{ backgroundColor: CREAM_BG, borderBottom: '2px solid #000000' }}
                  >
                    {hasValue(data.jumlahHari) ? data.jumlahHari : '\u00A0'}
                  </div>
                  <div className="pb-1 pl-4 text-center">Day (s)</div>
                </div>
              </div>

              {/* Section 2: Notes for HoD (fill by applicant) (Rows 18..25) */}
              <div className="mt-9">
                <div className="font-bold underline text-[13.5px] mb-2">
                  Notes for HoD (fill by applicant)
                </div>

                {/* Row 19-21: Job Status (Pending) */}
                <div className="grid items-start" style={{ gridTemplateColumns: '40% 4% 40% 16%' }}>
                  <div className="pt-1">Job Status (Pending)</div>
                  <div className="pt-1 text-center">:</div>
                  <div
                    className="px-2 py-1.5 text-[12.5px] leading-snug whitespace-pre-wrap break-words"
                    style={{
                      backgroundColor: CREAM_BG,
                      minHeight: '118px'
                    }}
                  >
                    {data.statusPekerjaan || '\u00A0'}
                  </div>
                  <div />
                </div>

                {/* Row 22: Replaced by */}
                <div className="grid items-end mt-2" style={{ gridTemplateColumns: '40% 4% 40% 16%', minHeight: '28px' }}>
                  <div className="pb-1">Replaced by</div>
                  <div className="pb-1 text-center">:</div>
                  <div className="pb-1">
                    <div style={{ borderBottom: '1px solid #9ca3af', width: '58%' }} />
                  </div>
                  <div />
                </div>

                {/* Row 24: Name: (indented under Replaced by) */}
                <div className="grid items-end mt-4" style={{ gridTemplateColumns: '20% 20% 4% 40% 16%', minHeight: '32px' }}>
                  <div />
                  <div className="pb-1">Name:</div>
                  <div />
                  <div
                    className="px-2 pb-0.5 pt-2 text-black"
                    style={{ backgroundColor: CREAM_BG, borderBottom: '2px solid #000000' }}
                  >
                    {data.penggantiNama || '\u00A0'}
                  </div>
                  <div />
                </div>

                {/* Row 25: Signature: */}
                <div className="grid items-end mt-2" style={{ gridTemplateColumns: '20% 20% 4% 40% 16%', minHeight: '38px' }}>
                  <div />
                  <div className="pb-1">Signature:</div>
                  <div />
                  <div
                    className="px-2 pb-0.5 flex items-center justify-center"
                    style={{ borderBottom: '2px solid #000000', minHeight: '34px' }}
                  >
                    {data.penggantiSign ? (
                      <img src={data.penggantiSign} alt="TTD Pengganti" className="h-8 object-contain" />
                    ) : (
                      '\u00A0'
                    )}
                  </div>
                  <div />
                </div>
              </div>

              {/* Optional Extended Leave Section (Only shown when explicitly enabled) */}
              {data.isExtended && (
                <div className="mt-5 p-2.5 border border-black text-[11.5px] bg-slate-50">
                  <div className="font-bold underline uppercase mb-1">
                    Request for Extended Leave
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>Original leave period: <strong>{data.originalPeriod || '-'}</strong></div>
                    <div>Extended period: <strong>{data.extendedPeriod || '-'}</strong></div>
                  </div>
                  {data.alasanPerpanjangan && (
                    <div className="mt-1">Reason for extended: {data.alasanPerpanjangan}</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 4. Bottom Approval Grid (Rows 27..32) + Bottom Spacing & Steel Bar (Rows 33..40) */}
          <div className="mt-auto">
            {/* Table Header Bar (Row 27: Gray #D9D9D9 without internal vertical dividers) */}
            <div
              className="grid text-[12px] text-black"
              style={{
                gridTemplateColumns: '36.6% 22.6% 40.8%',
                backgroundColor: GRAY_HEADER_BG,
                borderTop: '2px solid #000000',
                borderBottom: '2px solid #000000',
                minHeight: '26px'
              }}
            >
              <div className="flex items-center justify-center px-2">HR Notes :</div>
              <div className="flex items-center px-2">Employee :</div>
              <div className="flex items-center px-2">Approved by HOD :</div>
            </div>

            {/* Table Body + Date Row (Rows 28..32) */}
            <div
              className="grid text-[12px] text-black"
              style={{ gridTemplateColumns: '36.6% 22.6% 20.4% 20.4%' }}
            >
              {/* Column 1: HR Notes (A28:D32) */}
              <div style={{ borderRight: '2px solid #000000' }}>
                {/* Row 28: Total Leave */}
                <div className="grid" style={{ gridTemplateColumns: '46% 54%', borderBottom: '1px solid #000000', minHeight: '24px' }}>
                  <div className="px-2.5 flex items-center" style={{ borderRight: '1px solid #000000' }}>Total Leave</div>
                  <div className="px-2.5 flex items-center justify-end font-semibold">
                    {hasValue(data.totalCuti) ? data.totalCuti : ''}
                  </div>
                </div>
                {/* Row 29: Taken */}
                <div className="grid" style={{ gridTemplateColumns: '46% 54%', borderBottom: '1px solid #000000', minHeight: '24px' }}>
                  <div className="px-2.5 flex items-center" style={{ borderRight: '1px solid #000000' }}>Taken</div>
                  <div className="px-2.5 flex items-center justify-end font-semibold">
                    {hasValue(data.cutiDiambil) ? data.cutiDiambil : ''}
                  </div>
                </div>
                {/* Row 30: Balance */}
                <div className="grid" style={{ gridTemplateColumns: '46% 54%', borderBottom: '1px solid #000000', minHeight: '22px' }}>
                  <div className="px-2.5 flex items-center" style={{ borderRight: '1px solid #000000' }}>Balance</div>
                  <div className="px-2.5 flex items-center justify-end font-semibold">
                    {hasValue(data.sisaCuti) ? data.sisaCuti : ''}
                  </div>
                </div>
                {/* Row 31: Signed */}
                <div className="grid" style={{ gridTemplateColumns: '46% 54%', minHeight: '26px' }}>
                  <div className="px-2.5 flex items-center" style={{ borderRight: '1px solid #000000' }}>Signed</div>
                  <div className="px-1 flex items-center justify-center">
                    {data.hrSign ? (
                      <img src={data.hrSign} alt="TTD HR" className="h-6 object-contain" />
                    ) : null}
                  </div>
                </div>
                {/* Row 32: Date : */}
                <div
                  className="px-2.5 flex items-center"
                  style={{
                    borderTop: '2px solid #000000',
                    borderBottom: '2px solid #000000',
                    minHeight: '26px'
                  }}
                >
                  Date : {hrDateText}
                </div>
              </div>

              {/* Column 2: Employee Signature Box + Date (E28:H32) */}
              <div className="flex flex-col" style={{ borderRight: '2px solid #000000' }}>
                <div
                  className="flex-1 flex flex-col items-center justify-center p-1.5"
                  style={{ backgroundColor: CREAM_BG }}
                >
                  {data.pemohonSign && (
                    <img src={data.pemohonSign} alt="TTD Employee" className="max-h-[76px] object-contain" />
                  )}
                </div>
                <div
                  className="px-1.5 py-0.5 text-[11.5px] flex items-start"
                  style={{
                    borderTop: '2px solid #000000',
                    borderBottom: '2px solid #000000',
                    minHeight: '26px'
                  }}
                >
                  Date : {pemohonDateText}
                </div>
              </div>

              {/* Column 3 & 4: Approved by HOD — Two Signature Cream Boxes + Merged Bottom Date (I28:J32) */}
              <div className="col-span-2 flex flex-col">
                <div className="flex-1 grid grid-cols-2">
                  {/* HOD Box 1 (I28:I31) */}
                  <div
                    className="flex items-center justify-center p-1.5"
                    style={{ backgroundColor: CREAM_BG, borderRight: '2px solid #000000' }}
                  >
                    {data.hodSign && (
                      <img src={data.hodSign} alt="TTD HOD 1" className="max-h-[76px] object-contain" />
                    )}
                  </div>
                  {/* HOD Box 2 (J28:J31) */}
                  <div
                    className="flex items-center justify-center p-1.5"
                    style={{ backgroundColor: CREAM_BG }}
                  >
                    {data.hod2Sign && (
                      <img src={data.hod2Sign} alt="TTD HOD 2" className="max-h-[76px] object-contain" />
                    )}
                  </div>
                </div>
                {/* Merged Date row I32:J32 */}
                <div
                  className="px-1.5 py-0.5 text-[11.5px] flex items-start"
                  style={{
                    borderTop: '2px solid #000000',
                    borderBottom: '2px solid #000000',
                    minHeight: '26px'
                  }}
                >
                  Date : {hodDateText}
                </div>
              </div>
            </div>

            {/* Rows 33..36 Whitespace, Rows 37..38 Steel Blue-Gray Bar, Rows 39..40 Bottom Space */}
            <div style={{ height: '72px' }} />
            <div className="w-full" style={{ height: '30px', backgroundColor: STEEL_BAR_BG }} />
            <div style={{ height: '24px' }} />
          </div>
        </div>
      </div>
    </div>
  );
}
