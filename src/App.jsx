import React, { useState, Component, useEffect } from 'react';
import { Header } from './components/Header';
import { KosanForm, getNormalizedParentCategories } from './forms/KosanForm';
import { MakanForm } from './forms/MakanForm';
import { LemburForm } from './forms/LemburForm';
import { AkomodasiForm } from './forms/AkomodasiForm';
import { PembelianForm } from './forms/PembelianForm';
import { SuratForm } from './forms/SuratForm';
import { CutiForm } from './forms/CutiForm';
import { KosanPreview } from './templates/KosanPreview';
import { MakanPreview } from './templates/MakanPreview';
import { LemburPreview } from './templates/LemburPreview';
import { AkomodasiPreview } from './templates/AkomodasiPreview';
import { PembelianPreview } from './templates/PembelianPreview';
import { SuratPreview } from './templates/SuratPreview';
import { CutiPreview } from './templates/CutiPreview';
import { SignatureModal } from './components/SignatureModal';
import { HistoryModal } from './components/HistoryModal';
import { PublicSigningPage } from './components/PublicSigningPage';
import { ShareSignLinkModal } from './components/ShareSignLinkModal';
import { EmployeeProvider, useHRIS } from './context/EmployeeContext';
import { canSignSlot } from './utils/signaturePermission';
import { getRecentSignTokens } from './services/publicSignService';
import {
  initialKosanData,
  initialMakanData,
  initialLemburData,
  initialAkomodasiData,
  initialPembelianData,
  initialSuratData,
  initialCutiData
} from './utils/sampleData';
import { handleDownloadPDF, handlePrintDocument } from './utils/pdfExport';
import { saveDocument, fetchDocumentById } from './api/client';
import { CheckCircle2, AlertCircle, RefreshCw, ZoomIn, ZoomOut, RotateCcw, Eye, Edit3, Download, Save, ExternalLink, X } from 'lucide-react';

const TAB_LABELS = {
  kosan: '1. Uang Kosan',
  makan: '2. Uang Makan',
  lembur: '3. Uang Lembur',
  akomodasi: '4. Laporan Akomodasi',
  pembelian: '5. Pembelian Barang',
  surat: '6. Surat Tugas / SPPD',
  cuti: '7. Form Cuti'
};

// Error Boundary to prevent any blank screen crash
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('React Error Boundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl text-center space-y-4 border border-slate-200">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-slate-800">Terjadi Kesalahan Tampilan</h2>
            <p className="text-xs text-slate-500">
              {this.state.error?.message || 'Aplikasi mengalami kendala rendering.'}
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition"
            >
              <RefreshCw className="w-4 h-4" /> Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function MainApp() {
  // Check if opened via Public Guest Signing Link (from WhatsApp or external link)
  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const signToken = urlParams?.get('signToken');

  if (signToken) {
    return <PublicSigningPage token={signToken} />;
  }

  const { currentUser } = useHRIS();

  const [activeTab, setActiveTab] = useState('kosan'); // 'kosan' | 'makan' | 'lembur' | 'akomodasi' | 'pembelian' | 'surat'
  const [viewMode, setViewMode] = useState('form'); // 'form' | 'preview' (For mobile/tablet < lg)
  
  // Track active draft document ID per category so edits can update in-place without losing signatures
  const [activeDocs, setActiveDocs] = useState({
    kosan: null,
    makan: null,
    lembur: null,
    akomodasi: null,
    pembelian: null,
    surat: null,
    cuti: null
  });
  const activeDocsRef = React.useRef(activeDocs);
  useEffect(() => {
    activeDocsRef.current = activeDocs;
  }, [activeDocs]);

  const [kosanData, setKosanData] = useState(initialKosanData);
  const [makanData, setMakanData] = useState(initialMakanData);
  const [lemburData, setLemburData] = useState(initialLemburData);
  const [akomodasiData, setAkomodasiData] = useState(initialAkomodasiData);
  const [pembelianData, setPembelianData] = useState(initialPembelianData);
  const [suratData, setSuratData] = useState(initialSuratData);
  const [cutiData, setCutiData] = useState(initialCutiData);

  // Refs for fresh access inside async polling callbacks (avoids React 18 stale closures / batched state misses)
  const formDataByTabRef = React.useRef({});
  formDataByTabRef.current = {
    kosan: kosanData,
    makan: makanData,
    lembur: lemburData,
    akomodasi: akomodasiData,
    pembelian: pembelianData,
    surat: suratData,
    cuti: cutiData
  };

  const setDataForTab = (tab, nextData) => {
    formDataByTabRef.current[tab] = nextData;
    const setters = {
      kosan: setKosanData,
      makan: setMakanData,
      lembur: setLemburData,
      akomodasi: setAkomodasiData,
      pembelian: setPembelianData,
      surat: setSuratData,
      cuti: setCutiData
    };
    const setter = setters[tab];
    if (setter) setter(nextData);
  };

  // Responsive default Zoom Level
  const [zoomLevel, setZoomLevel] = useState(0.85);

  useEffect(() => {
    // Detect mobile viewport width and set appropriate initial zoom
    if (typeof window !== 'undefined') {
      const isMobile = window.innerWidth < 640;
      const isTablet = window.innerWidth >= 640 && window.innerWidth < 1024;
      const isLandscape = activeTab === 'lembur' || activeTab === 'akomodasi' || activeTab === 'pembelian';
      if (isMobile) {
        setZoomLevel(isLandscape ? 0.35 : 0.45);
      } else if (isTablet) {
        setZoomLevel(isLandscape ? 0.65 : 0.75);
      } else {
        setZoomLevel(isLandscape ? 0.85 : 0.95);
      }
    }
  }, [activeTab, viewMode]);

  // Modal States
  const [sigModal, setSigModal] = useState({
    isOpen: false,
    targetField: '',
    title: ''
  });

  const [shareSignModal, setShareSignModal] = useState({
    isOpen: false,
    slotField: '',
    slotTitle: 'Tanda Tangan',
    assignedName: '',
    formCategory: '',
    docTitle: '',
    docId: null,
    totalAmount: 0,
    docDetails: {}
  });

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimeoutRef = React.useRef(null);

  // Set of token IDs that have already been processed / applied to prevent infinite overwrite loops
  const processedTokensRef = React.useRef(new Set());
  const isInitialSyncRef = React.useRef(true);

  // Load previously processed tokens from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('applimetis_processed_tokens');
      if (stored) {
        const arr = JSON.parse(stored);
        if (Array.isArray(arr)) {
          arr.forEach(id => processedTokensRef.current.add(id));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const markTokenAsProcessed = (tokenId) => {
    if (!tokenId) return;
    processedTokensRef.current.add(tokenId);
    try {
      const arr = Array.from(processedTokensRef.current).slice(-200);
      localStorage.setItem('applimetis_processed_tokens', JSON.stringify(arr));
    } catch {
      // ignore
    }
  };

  const showToast = (toastInput, type = 'success') => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }

    if (typeof toastInput === 'string') {
      setToast({ message: toastInput, type });
      toastTimeoutRef.current = setTimeout(() => setToast(null), 4000);
    } else if (toastInput && typeof toastInput === 'object') {
      setToast({
        type: 'success',
        ...toastInput
      });
      const duration = toastInput.targetTab ? 8000 : 4000;
      toastTimeoutRef.current = setTimeout(() => setToast(null), duration);
    }
  };

  // Click on toast jumps straight to the corresponding tab/document without having to search for it
  const handleToastClick = async () => {
    if (!toast) return;
    const { targetTab, targetDocId } = toast;
    setToast(null);

    if (targetDocId && activeDocsRef.current[targetTab]?.id !== targetDocId) {
      const freshDoc = await fetchDocumentById(targetDocId);
      if (freshDoc) {
        handleLoadDocument(freshDoc);
        return;
      }
    }
    if (targetTab) {
      setActiveTab(targetTab);
    }
  };

  // Zoom Controls
  const handleZoomIn = () => setZoomLevel(prev => Math.min(1.4, Math.round((prev + 0.1) * 10) / 10));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(0.3, Math.round((prev - 0.1) * 10) / 10));
  const handleResetZoom = () => setZoomLevel((activeTab === 'lembur' || activeTab === 'akomodasi' || activeTab === 'pembelian') ? 0.85 : 0.95);
  const handleFitPage = () => {
    if (typeof window !== 'undefined') {
      const isMobile = window.innerWidth < 640;
      const isLandscape = activeTab === 'lembur' || activeTab === 'akomodasi' || activeTab === 'pembelian';
      setZoomLevel(isMobile ? (isLandscape ? 0.35 : 0.45) : (isLandscape ? 0.75 : 0.85));
    }
  };

  // Open Signature Modal with Role & Assignment Guard
  const handleOpenSignature = (targetField, title = '', slotType = 'general', assignedName = '') => {
    if (slotType && slotType !== 'general') {
      if (!canSignSlot(currentUser, assignedName, slotType)) {
        alert(`Akses Terkunci: Hanya Admin atau ${assignedName ? `"${assignedName}"` : 'pejabat yang di-assign'} yang memiliki wewenang menandatangani.`);
        return;
      }
    }
    setSigModal({
      isOpen: true,
      targetField,
      title
    });
  };

  // Helper to extract document metadata (title & total) for draft persistence
  const getDocMeta = (tab, data) => {
    let title = 'Dokumen Resmi';
    let total = 0;
    if (!data) return { title, total };

    if (tab === 'kosan') {
      title = `Kosan - ${data.rumahSakit || 'RSCM'} (${data.periode || 'Periode'})`;
      const pCats = getNormalizedParentCategories(data);
      total = pCats.reduce((accP, p) => {
        const pTot = (p.subCategories || []).reduce((accS, s) => {
          return accS + (s.items || []).reduce((accI, it) => accI + ((Number(it.qty) || 0) * (Number(it.hargaSatuan) || 0)), 0);
        }, 0);
        return accP + pTot;
      }, 0);
    } else if (tab === 'makan') {
      title = `Uang Makan - ${data.dibayarkanKepada || 'Tim'} (${data.periode || ''})`;
      total = (data.items || []).reduce((a, b) => a + ((Number(b.qty || b.porsi) || 0) * (Number(b.hargaSatuan) || 0)), 0);
    } else if (tab === 'lembur') {
      title = `Kompensasi Kerja - ${data.nama || ''} (${data.bulan || ''})`;
      total = (data.items || []).reduce((a, b) => a + (Number(b.jamCount) || 0), 0);
    } else if (tab === 'akomodasi') {
      title = `Laporan Akomodasi - ${data.nama || 'Pegawai'} (${data.customer || 'Project'})`;
      total = (data.items || []).reduce((acc, it) => {
        return acc + (Number(it.bensin) || 0) +
          (Number(it.tolParkir) || 0) +
          (Number(it.pjs) || 0) +
          (Number(it.hotel) || 0) +
          (Number(it.entertaint) || 0) +
          (Number(it.tiket) || 0) +
          (Number(it.fotocopy) || 0) +
          (Number(it.lainLain) || 0);
      }, 0);
    } else if (tab === 'pembelian') {
      title = `Pembelian Barang - ${data.nama || 'Galih'} (${data.dept || 'Developer'})`;
      total = (data.items || []).reduce((acc, it) => acc + ((Number(it.qty) || 0) * (Number(it.hargaSatuan) || 0)), 0);
    } else if (tab === 'surat') {
      title = `Surat Tugas - ${data.personelNama || 'Personel'} (${data.nomorSurat || 'SPPD'})`;
      total = 0;
    } else if (tab === 'cuti') {
      title = `Form Cuti - ${data.nama || 'Karyawan'} (${data.jenisCuti || 'Cuti Tahunan'})`;
      total = Number(data.jumlahHari) || 1;
    }
    return { title, total };
  };

  const getCurrentFormData = (tab) => {
    switch (tab) {
      case 'kosan': return kosanData;
      case 'makan': return makanData;
      case 'lembur': return lemburData;
      case 'akomodasi': return akomodasiData;
      case 'pembelian': return pembelianData;
      case 'surat': return suratData;
      case 'cuti': return cutiData;
      default: return kosanData;
    }
  };

  // Immediate Auto-Save to Cloudflare D1 whenever any signature is applied or received
  const autoSaveSignature = async (targetTab, updatedData, slotLabel = '', explicitDocId = null) => {
    try {
      const { title, total } = getDocMeta(targetTab, updatedData);
      const activeDoc = activeDocsRef.current[targetTab];
      const targetDocId = explicitDocId || activeDoc?.id || null;

      const res = await saveDocument(targetTab, title, updatedData, total, targetDocId);
      if (res && res.success && res.doc) {
        const docMetaObj = {
          id: res.doc.id,
          title: res.doc.title || title,
          created_at: res.doc.created_at,
          updated_at: res.doc.updated_at
        };
        activeDocsRef.current = { ...activeDocsRef.current, [targetTab]: docMetaObj };
        setActiveDocs(prev => ({
          ...prev,
          [targetTab]: docMetaObj
        }));
        showToast(`Tanda tangan ${slotLabel ? `"${slotLabel}" ` : ''}tersimpan otomatis ke D1!`, 'success');
      }
    } catch (err) {
      console.warn('Auto-save signature failed:', err);
    }
  };

  // Shared helper to apply a signature and optional signer name onto a form's data object
  const applySignatureToFormData = (prevData, slotField, signature, signerName = '') => {
    if (!prevData || !slotField) return prevData;
    if (slotField.startsWith('makan_item_')) {
      const itemIdx = parseInt(slotField.replace('makan_item_', ''), 10);
      const newItems = [...(prevData.items || [])];
      if (newItems[itemIdx]) {
        newItems[itemIdx] = { ...newItems[itemIdx], ttd: signature };
        return { ...prevData, items: newItems };
      }
      return prevData;
    }
    const updated = { ...prevData, [slotField]: signature };
    if (slotField.endsWith('Sign')) {
      const nameField = slotField.replace(/Sign$/, 'Nama');
      const cleanSigner = String(signerName || '').trim();
      if (!updated[nameField] && cleanSigner && cleanSigner.toLowerCase() !== 'pejabat terkait') {
        updated[nameField] = cleanSigner;
      }
    }
    return updated;
  };

  const doesTokenMatchFormData = (t, screenData) => {
    if (!t || !screenData) return false;
    const d = t.docDetails || {};
    const cmp = (a, b) => Boolean(String(a || '').trim() && String(b || '').trim() && String(a).trim().toLowerCase() === String(b).trim().toLowerCase());
    const diff = (a, b) => Boolean(String(a || '').trim() && String(b || '').trim() && String(a).trim().toLowerCase() !== String(b).trim().toLowerCase());

    if (diff(d.periode, screenData.periode) || diff(d.nomorSurat, screenData.nomorSurat) || diff(d.bulan, screenData.bulan)) {
      return false;
    }
    if (cmp(d.periode, screenData.periode) || cmp(d.nomorSurat, screenData.nomorSurat) || cmp(d.bulan, screenData.bulan)) {
      return true;
    }
    return cmp(d.dibayarkanKepada, screenData.dibayarkanKepada) || cmp(d.nama, screenData.nama);
  };

  // Save Signature callback from Canvas Modal
  const handleSaveSignature = (dataUrl) => {
    const { targetField, title } = sigModal;
    if (!targetField) return;

    const currentData = formDataByTabRef.current[activeTab];
    const updatedData = applySignatureToFormData(currentData, targetField, dataUrl);
    if (updatedData) {
      setDataForTab(activeTab, updatedData);
      autoSaveSignature(activeTab, updatedData, title || targetField);
    }
  };

  // Open 1-Hour Guest Signing Link Modal (WhatsApp Sharing)
  const handleOpenShareSign = async (slotField, slotTitle, assignedName) => {
    const sourceTab = activeTab;
    const details = formDataByTabRef.current[sourceTab] || {};
    let cat = 'Dokumen Resmi';
    let title = 'Pengajuan Dokumen';
    let total = 0;

    if (sourceTab === 'kosan') {
      cat = 'Uang Kosan';
      title = `Pengajuan Kosan - ${details.rumahSakit || 'RSCM'}`;
      const pCats = getNormalizedParentCategories(details);
      total = pCats.reduce((accP, p) => accP + (p.subCategories || []).reduce((accS, s) => accS + (s.items || []).reduce((accI, it) => accI + ((Number(it.qty) || 0) * (Number(it.hargaSatuan) || 0)), 0), 0), 0);
    } else if (sourceTab === 'makan') {
      cat = 'Uang Makan';
      title = `Pengajuan Makan - ${details.dibayarkanKepada || 'Tim'}`;
      total = (details.items || []).reduce((acc, it) => acc + ((Number(it.qty || it.porsi) || 0) * (Number(it.hargaSatuan) || 0)), 0);
    } else if (sourceTab === 'lembur') {
      cat = 'Uang Lembur';
      title = `Lembur - ${details.nama || 'Pegawai'}`;
      total = (details.items || []).reduce((acc, it) => acc + (Number(it.jamCount) || 0), 0);
    } else if (sourceTab === 'akomodasi') {
      cat = 'Laporan Akomodasi';
      title = `Akomodasi - ${details.nama || 'Pegawai'} (${details.customer || 'Project'})`;
      total = (details.items || []).reduce((acc, it) => {
        return acc + (Number(it.bensin) || 0) +
          (Number(it.tolParkir) || 0) +
          (Number(it.pjs) || 0) +
          (Number(it.hotel) || 0) +
          (Number(it.entertaint) || 0) +
          (Number(it.tiket) || 0) +
          (Number(it.fotocopy) || 0) +
          (Number(it.lainLain) || 0);
      }, 0);
    } else if (sourceTab === 'pembelian') {
      cat = 'Pembelian Barang';
      title = `Pembelian Barang - ${details.nama || 'Pemesan'}`;
      total = (details.items || []).reduce((acc, it) => acc + ((Number(it.qty) || 0) * (Number(it.hargaSatuan) || 0)), 0);
    } else if (sourceTab === 'surat') {
      cat = 'Surat Tugas & SPPD';
      title = `Surat Tugas - ${details.personelNama || 'Personel'}`;
    } else if (sourceTab === 'cuti') {
      cat = 'Form Cuti';
      title = `Permohonan Cuti - ${details.nama || 'Karyawan'}`;
      total = Number(details.jumlahHari) || 1;
    }

    // Ensure the document draft exists in D1 first so backend can persist incoming signatures directly by docId
    const existingDoc = activeDocsRef.current[sourceTab];
    let targetDocId = existingDoc?.id || null;
    try {
      const { title: metaTitle, total: metaTotal } = getDocMeta(sourceTab, details);
      const saved = await saveDocument(sourceTab, metaTitle, details, metaTotal, targetDocId);
      if (saved?.doc?.id) {
        targetDocId = saved.doc.id;
        const docMetaObj = {
          id: saved.doc.id,
          title: saved.doc.title || metaTitle,
          created_at: saved.doc.created_at,
          updated_at: saved.doc.updated_at
        };
        activeDocsRef.current = { ...activeDocsRef.current, [sourceTab]: docMetaObj };
        setActiveDocs(prev => ({ ...prev, [sourceTab]: docMetaObj }));
      }
    } catch (err) {
      console.warn('Pre-save before share sign failed:', err);
    }

    setShareSignModal({
      isOpen: true,
      targetTab: sourceTab,
      slotField,
      slotTitle: slotTitle || 'Tanda Tangan',
      assignedName: assignedName || '',
      formCategory: cat,
      docTitle: title,
      docId: targetDocId,
      totalAmount: total,
      docDetails: details
    });
  };

  // Immediate callback when public signature received from modal's live listener
  const handleSignatureReceivedFromShare = async (signature, signerName, slotFieldParam, tokenParam, docIdParam = null, syncedOnServer = false) => {
    const slotField = slotFieldParam || shareSignModal.slotField;
    const modalTab = shareSignModal.targetTab || activeTab;
    const targetDocId = docIdParam || shareSignModal.docId || activeDocsRef.current[modalTab]?.id || null;
    if (!slotField) return;

    if (tokenParam) {
      markTokenAsProcessed(tokenParam);
    }

    const isSameDocOnScreen = !targetDocId || activeDocsRef.current[modalTab]?.id === targetDocId;
    if (isSameDocOnScreen) {
      const nextData = applySignatureToFormData(formDataByTabRef.current[modalTab], slotField, signature, signerName);
      setDataForTab(modalTab, nextData);
      await autoSaveSignature(modalTab, nextData, shareSignModal.slotTitle || slotField, targetDocId);
    } else if (!syncedOnServer && targetDocId) {
      const targetDoc = await fetchDocumentById(targetDocId);
      if (targetDoc?.data) {
        const nextDocData = applySignatureToFormData(targetDoc.data, slotField, signature, signerName);
        const { title: metaTitle, total: metaTotal } = getDocMeta(modalTab, nextDocData);
        await saveDocument(modalTab, targetDoc.title || metaTitle, nextDocData, metaTotal, targetDocId);
      }
    }

    showToast({
      message: `Tanda tangan untuk ${shareSignModal.slotTitle || slotField} berhasil diterima & tersimpan di D1!`,
      type: 'success',
      targetTab: modalTab,
      targetDocId,
      targetLabel: TAB_LABELS[modalTab]
    });
  };

  // Background Auto-Sync: Polls server every 3s for signatures submitted via WhatsApp/Mobile
  const syncIncomingSignatures = async () => {
    try {
      const recentTokens = await getRecentSignTokens();
      if (!Array.isArray(recentTokens) || recentTokens.length === 0) return;

      // On initial mount, register past already-synced signed tokens so old tokens never spam toasts on refresh
      if (isInitialSyncRef.current) {
        isInitialSyncRef.current = false;
        recentTokens.forEach(t => {
          if (t.token && t.status === 'signed') {
            processedTokensRef.current.add(t.token);
          }
        });
        markTokenAsProcessed();
        return;
      }

      // Process only new live tokens signed during this session
      for (const t of recentTokens) {
        if (t.status === 'signed' && t.signature && t.slotField && t.token) {
          if (processedTokensRef.current.has(t.token)) {
            continue;
          }

          markTokenAsProcessed(t.token);

          const cat = (t.formCategory || '').toLowerCase();
          const title = (t.docTitle || '').toLowerCase();
          const slot = t.slotField;
          const sig = t.signature;
          const signer = t.signerName || t.assignedName || 'Pejabat Terkait';

          let targetTab = 'kosan';
          if (cat.includes('makan') || cat.includes('konsumsi') || title.includes('makan')) {
            targetTab = 'makan';
          } else if (cat.includes('lembur') || title.includes('lembur')) {
            targetTab = 'lembur';
          } else if (cat.includes('akomodasi') || cat.includes('dinas') || title.includes('akomodasi')) {
            targetTab = 'akomodasi';
          } else if (cat.includes('pembelian') || cat.includes('barang') || title.includes('pembelian')) {
            targetTab = 'pembelian';
          } else if (cat.includes('surat') || cat.includes('tugas') || cat.includes('sppd') || title.includes('surat')) {
            targetTab = 'surat';
          } else if (cat.includes('cuti') || title.includes('cuti')) {
            targetTab = 'cuti';
          }

          const activeDoc = activeDocsRef.current[targetTab];
          const currentScreenData = formDataByTabRef.current[targetTab];
          const isSameDocOnScreen = t.docId
            ? (activeDoc?.id === t.docId)
            : doesTokenMatchFormData(t, currentScreenData);

          if (isSameDocOnScreen && currentScreenData) {
            const nextData = applySignatureToFormData(currentScreenData, slot, sig, signer);
            setDataForTab(targetTab, nextData);
            if (!t.syncedToDoc || activeDoc?.id) {
              await autoSaveSignature(targetTab, nextData, t.slotTitle || slot, t.docId || activeDoc?.id || null);
            }
          }

          // Show interactive clickable notification (opens exact doc if another draft is currently on screen)
          showToast({
            message: `Tanda tangan "${signer}" (${t.docTitle || TAB_LABELS[targetTab]}) tersimpan otomatis ke D1!`,
            type: 'success',
            targetTab,
            targetDocId: t.docId || null,
            targetLabel: TAB_LABELS[targetTab],
            slotTitle: t.slotTitle || slot
          });
        }
      }
    } catch (e) {
      console.warn('Error syncing signatures:', e);
    }
  };

  useEffect(() => {
    syncIncomingSignatures();
    const interval = setInterval(() => {
      syncIncomingSignatures();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Reset to Sample Template Data (Detaches active draft ID)
  const handleResetSample = () => {
    if (window.confirm('Muat ulang data contoh template untuk kategori ini? Status draf aktif saat ini akan dilepas.')) {
      const initialMap = {
        kosan: initialKosanData,
        makan: initialMakanData,
        lembur: initialLemburData,
        akomodasi: initialAkomodasiData,
        pembelian: initialPembelianData,
        surat: initialSuratData,
        cuti: initialCutiData
      };
      if (initialMap[activeTab]) {
        setDataForTab(activeTab, initialMap[activeTab]);
      }

      activeDocsRef.current = { ...activeDocsRef.current, [activeTab]: null };
      setActiveDocs(prev => ({
        ...prev,
        [activeTab]: null
      }));
      showToast('Data contoh template berhasil dimuat!');
    }
  };

  // Start fresh new draft (detaches current active draft ID)
  const handleNewDoc = () => {
    activeDocsRef.current = { ...activeDocsRef.current, [activeTab]: null };
    setActiveDocs(prev => ({
      ...prev,
      [activeTab]: null
    }));
    showToast(`Draf dilepas. Simpan berikutnya akan menjadi Draf Baru.`);
  };

  // Save / Update Draft to Cloudflare D1
  const handleSaveDraft = async (forceNew = false) => {
    const currentData = getCurrentFormData(activeTab);
    const { title, total } = getDocMeta(activeTab, currentData);
    const existingDoc = activeDocsRef.current[activeTab];
    const targetDocId = (!forceNew && existingDoc) ? existingDoc.id : null;

    const res = await saveDocument(activeTab, title, currentData, total, targetDocId);
    if (res && res.success && res.doc) {
      const docMetaObj = {
        id: res.doc.id,
        title: res.doc.title || title,
        created_at: res.doc.created_at,
        updated_at: res.doc.updated_at
      };
      activeDocsRef.current = { ...activeDocsRef.current, [activeTab]: docMetaObj };
      setActiveDocs(prev => ({
        ...prev,
        [activeTab]: docMetaObj
      }));
      if (targetDocId) {
        showToast(`Draf "${title}" berhasil diperbarui di D1!`);
      } else {
        showToast(`Draf baru "${title}" berhasil disimpan ke D1!`);
      }
    } else {
      showToast('Gagal menyimpan draf', 'error');
    }
  };

  // Load Past Document from History safely
  const handleLoadDocument = (doc) => {
    if (!doc) return;
    const targetType = doc.type || 'kosan';
    setActiveTab(targetType);

    let parsedData = doc.data;
    if (typeof parsedData === 'string') {
      try {
        parsedData = JSON.parse(parsedData);
      } catch {
        parsedData = {};
      }
    }

    if (!parsedData || typeof parsedData !== 'object') {
      parsedData = {};
    }

    const initialMap = {
      kosan: initialKosanData,
      makan: initialMakanData,
      lembur: initialLemburData,
      akomodasi: initialAkomodasiData,
      pembelian: initialPembelianData,
      surat: initialSuratData,
      cuti: initialCutiData
    };
    const nextLoaded = { ...(initialMap[targetType] || initialKosanData), ...parsedData };
    setDataForTab(targetType, nextLoaded);

    const docMetaObj = {
      id: doc.id,
      title: doc.title,
      created_at: doc.created_at,
      updated_at: doc.updated_at
    };
    activeDocsRef.current = { ...activeDocsRef.current, [targetType]: docMetaObj };
    setActiveDocs(prev => ({
      ...prev,
      [targetType]: docMetaObj
    }));

    showToast(`Dokumen "${doc.title || 'Draft'}" berhasil dimuat!`);
  };

  // Export PDF with Multi-Page Sequential Canvas Engine
  const handleDownloadPdf = async () => {
    setIsExporting(true);
    let filename = 'dokumen.pdf';
    let orientation = 'portrait';

    if (activeTab === 'kosan') {
      filename = `Permintaan_Uang_Kosan_${kosanData.tanggal || '2026'}.pdf`;
      orientation = 'portrait';
    } else if (activeTab === 'makan') {
      filename = `Permintaan_Uang_Makan_${makanData.tanggal || '2026'}.pdf`;
      orientation = 'portrait';
    } else if (activeTab === 'lembur') {
      filename = `Kompensasi_Kerja_Lembur_${lemburData.nama || 'Staff'}.pdf`;
      orientation = 'landscape';
    } else if (activeTab === 'akomodasi') {
      filename = `Laporan_Akomodasi_${akomodasiData.nama || 'Pegawai'}_${akomodasiData.customer || 'Project'}.pdf`;
      orientation = 'landscape';
    } else if (activeTab === 'pembelian') {
      filename = `Permintaan_Pembelian_Barang_${pembelianData.nama || 'Staff'}_${pembelianData.tanggal || '2026'}.pdf`;
      orientation = 'landscape';
    } else if (activeTab === 'surat') {
      filename = `Surat_Tugas_${suratData.personelNama || 'Personel'}_${suratData.nomorSurat || 'SPPD'}.pdf`;
      orientation = 'portrait';
    } else if (activeTab === 'cuti') {
      filename = `Form_Cuti_${cutiData.nama || 'Karyawan'}_${cutiData.tanggalPengajuan || '2026'}.pdf`;
      orientation = 'portrait';
    }

    try {
      await handleDownloadPDF({
        containerId: 'pdf-export-container',
        orientation,
        filename
      });
      showToast('PDF berhasil di-download!');
    } catch (e) {
      console.error(e);
      showToast('Gagal export PDF, mencoba cetak langsung...', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  // Browser Print with Auto-Orientation Lock
  const handlePrint = () => {
    const orientation = (activeTab === 'lembur' || activeTab === 'akomodasi' || activeTab === 'pembelian') ? 'landscape' : 'portrait';
    handlePrintDocument(orientation);
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-100 font-sans print:h-auto print:w-full print:bg-white print:overflow-visible">
      {/* Toast Notification (Clickable to jump directly to form) */}
      {toast && (
        <div
          onClick={handleToastClick}
          className={`fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl text-xs font-medium border transition-all duration-200 select-none ${
            toast.targetTab
              ? 'bg-slate-900 text-white border-slate-700/80 cursor-pointer hover:bg-slate-800 hover:ring-2 hover:ring-emerald-500/40 active:scale-95'
              : toast.type === 'error'
              ? 'bg-rose-950 text-rose-100 border-rose-800'
              : 'bg-slate-900 text-white border-slate-700'
          }`}
          title={toast.targetTab ? `Klik untuk langsung menuju ${toast.targetLabel || 'formulir ini'}` : undefined}
        >
          {toast.type === 'error' ? (
            <div className="w-6 h-6 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/30">
              <AlertCircle className="w-3.5 h-3.5" />
            </div>
          ) : (
            <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          )}

          <div className="min-w-0 pr-1">
            <span className="font-semibold block text-slate-100 leading-snug">{toast.message}</span>
            {toast.targetTab && (
              <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                <span>👉 Klik untuk langsung buka form {toast.targetLabel}</span>
                <ExternalLink className="w-3 h-3 inline" />
              </span>
            )}
          </div>

          {toast.targetTab && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold shadow-xs shrink-0 ml-1">
              Buka Form ↗
            </span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setToast(null);
            }}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition shrink-0 ml-0.5"
            title="Tutup"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Header (Fixed Height, non-scrollable) */}
      <div className="shrink-0">
        <Header
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
          }}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onResetSample={handleResetSample}
          onSaveDraft={handleSaveDraft}
          onNewDoc={handleNewDoc}
          activeDoc={activeDocs[activeTab]}
          onOpenHistory={() => setIsHistoryOpen(true)}
          onDownloadPdf={handleDownloadPdf}
          onPrint={handlePrint}
          isExporting={isExporting}
        />
      </div>

      {/* Main Workspace: Independent Dual-Pane Scroll (Desktop) & Responsive Switcher (Mobile/Tablet) */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0 relative">
        {/* Left Column: Form Editor (Visible on Desktop OR when viewMode === 'form' on mobile) */}
        <section
          className={`w-full lg:w-[46%] xl:w-[44%] 2xl:w-[42%] h-full overflow-y-auto bg-slate-50/70 border-r border-slate-200 p-3 sm:p-5 no-print shrink-0 ${
            viewMode === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="max-w-2xl mx-auto space-y-4 pb-24 lg:pb-16">
            <div className="flex items-center justify-between py-2 border-b border-slate-200 mb-2">
              <h2 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                Editor Data Form
              </h2>
              <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium">
                Auto-sync ke Preview & D1
              </span>
            </div>

            {activeTab === 'kosan' && (
              <KosanForm
                data={kosanData}
                onChange={setKosanData}
                onOpenSignatureModal={handleOpenSignature}
                onOpenShareLink={handleOpenShareSign}
              />
            )}

            {activeTab === 'makan' && (
              <MakanForm
                data={makanData}
                onChange={setMakanData}
                onOpenSignatureModal={handleOpenSignature}
                onOpenShareLink={handleOpenShareSign}
              />
            )}

            {activeTab === 'lembur' && (
              <LemburForm
                data={lemburData}
                onChange={setLemburData}
                onOpenSignatureModal={handleOpenSignature}
                onOpenShareLink={handleOpenShareSign}
              />
            )}

            {activeTab === 'akomodasi' && (
              <AkomodasiForm
                data={akomodasiData}
                onChange={setAkomodasiData}
                onOpenSignatureModal={handleOpenSignature}
                onOpenShareLink={handleOpenShareSign}
              />
            )}

            {activeTab === 'pembelian' && (
              <PembelianForm
                data={pembelianData}
                onChange={setPembelianData}
                onOpenSignatureModal={handleOpenSignature}
                onOpenShareLink={handleOpenShareSign}
              />
            )}

            {activeTab === 'surat' && (
              <SuratForm
                data={suratData}
                onChange={setSuratData}
                onOpenSignatureModal={handleOpenSignature}
                onOpenShareLink={handleOpenShareSign}
              />
            )}

            {activeTab === 'cuti' && (
              <CutiForm
                data={cutiData}
                onChange={setCutiData}
                onOpenSignatureModal={handleOpenSignature}
                onOpenShareLink={handleOpenShareSign}
              />
            )}
          </div>
        </section>

        {/* Right Column: Live PDF Document Preview (Visible on Desktop OR when viewMode === 'preview' on mobile) */}
        <section
          className={`flex-1 h-full overflow-y-auto bg-slate-200/80 flex flex-col relative min-h-0 print:bg-white print:p-0 print:m-0 print:overflow-visible print:h-auto print:flex ${
            viewMode === 'form' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Sticky Preview Header / Toolbar */}
          <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-4 py-2 flex items-center justify-between no-print shadow-xs shrink-0 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
              <span className="text-xs font-bold text-slate-800 truncate">
                Live PDF Preview
              </span>
              <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-slate-100 font-semibold text-slate-600 border border-slate-200 truncate">
                {activeTab === 'lembur'
                  ? 'Landscape (1 Halaman)'
                  : activeTab === 'akomodasi'
                  ? 'Landscape (Multi-Halaman)'
                  : activeTab === 'pembelian'
                  ? 'Landscape (1 Halaman)'
                  : activeTab === 'surat' || activeTab === 'cuti'
                  ? 'Portrait (1 Halaman)'
                  : 'Portrait (2 Halaman)'}
              </span>
            </div>

            {/* Zoom & Viewport Controls */}
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 sm:p-1 rounded-lg border border-slate-200 text-xs shrink-0">
              <button
                type="button"
                onClick={handleZoomOut}
                className="p-1 text-slate-600 hover:text-slate-900 rounded hover:bg-slate-200 transition"
                title="Zoom Out (-)"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-1 font-bold text-[10px] sm:text-[11px] text-slate-700 min-w-[36px] sm:min-w-[42px] text-center">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                className="p-1 text-slate-600 hover:text-slate-900 rounded hover:bg-slate-200 transition"
                title="Zoom In (+)"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleFitPage}
                className="px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded transition border-l border-slate-200"
                title="Fit to screen"
              >
                Fit
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded transition"
                title="Reset zoom"
              >
                100%
              </button>
            </div>
          </div>

          {/* Document Preview Canvas with Smooth Zoom Scaling */}
          <div className="flex-1 p-2 sm:p-6 flex justify-center items-start overflow-x-auto min-h-0 print:p-0 print:m-0 print:overflow-visible print:bg-white">
            <div
              id="pdf-zoom-container"
              style={{
                transform: `scale(${zoomLevel})`,
                transformOrigin: 'top center',
                transition: 'transform 0.15s ease-out'
              }}
              className="pb-28 lg:pb-20 print:p-0 print:m-0 print:!transform-none print:bg-white"
            >
              {activeTab === 'kosan' && <KosanPreview data={kosanData} />}
              {activeTab === 'makan' && <MakanPreview data={makanData} />}
              {activeTab === 'lembur' && <LemburPreview data={lemburData} />}
              {activeTab === 'akomodasi' && <AkomodasiPreview data={akomodasiData} />}
              {activeTab === 'pembelian' && <PembelianPreview data={pembelianData} />}
              {activeTab === 'surat' && <SuratPreview data={suratData} />}
              {activeTab === 'cuti' && <CutiPreview data={cutiData} />}
            </div>
          </div>
        </section>

        {/* Mobile / Tablet Floating Action Bar (Sticky Bottom on < lg) */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 flex items-center justify-between shadow-lg gap-2 no-print">
          {viewMode === 'form' ? (
            <>
              <button
                type="button"
                onClick={() => setViewMode('preview')}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl shadow-sm transition"
              >
                <Eye className="w-4 h-4" />
                <span>Lihat Preview PDF</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isExporting}
                className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm transition disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>{isExporting ? 'Proses...' : 'Download'}</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setViewMode('form')}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm transition"
              >
                <Edit3 className="w-4 h-4" />
                <span>Kembali ke Edit Form</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isExporting}
                className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>{isExporting ? 'Proses...' : 'Download PDF'}</span>
              </button>
            </>
          )}
        </div>
      </main>

      {/* Signature Modal */}
      <SignatureModal
        isOpen={sigModal.isOpen}
        onClose={() => setSigModal(prev => ({ ...prev, isOpen: false }))}
        onSave={handleSaveSignature}
        targetTitle={sigModal.title}
      />

      {/* D1 History Modal */}
      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onLoadDoc={handleLoadDocument}
        activeDocId={activeDocs[activeTab]?.id}
      />

      {/* Public 1-Hour Guest Signing Link Modal (WhatsApp Sharing) */}
      <ShareSignLinkModal
        isOpen={shareSignModal.isOpen}
        onClose={() => setShareSignModal(prev => ({ ...prev, isOpen: false }))}
        slotField={shareSignModal.slotField}
        slotTitle={shareSignModal.slotTitle}
        assignedName={shareSignModal.assignedName}
        formCategory={shareSignModal.formCategory}
        docTitle={shareSignModal.docTitle}
        docId={shareSignModal.docId}
        totalAmount={shareSignModal.totalAmount}
        docDetails={shareSignModal.docDetails}
        onSignatureReceived={handleSignatureReceivedFromShare}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <EmployeeProvider>
        <MainApp />
      </EmployeeProvider>
    </ErrorBoundary>
  );
}
