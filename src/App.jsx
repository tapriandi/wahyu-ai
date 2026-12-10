import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Sparkles,
  Users,
  UserPlus,
  CheckCircle2,
  XCircle,
  Clock,
  LayoutDashboard,
  Database,
  FileSpreadsheet,
  Settings,
  LogOut,
  Search,
  Copy,
  Check,
  AlertTriangle,
  TrendingUp,
  Target,
  HelpCircle,
  ExternalLink,
  Trash2,
  Edit3,
  ShieldCheck,
  Crown,
  RefreshCw,
  Download,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Award,
  DollarSign,
  Star,
  MapPin,
  Phone,
  Mail,
  Package,
  Video,
  Radio,
  Zap,
  LayoutGrid,
  List,
  Columns,
  MessageCircle,
  Calendar,
  BookOpen,
  X,
  Plus,
  Camera,
  Upload,
  Loader2,
  Wand2,
  Menu,
  Tag,
  Bell
} from 'lucide-react';

// --- HELPER LOAD JSPDF & AUTOTABLE SECARA DINAMIS UNTUK EXPORT .PDF ---
const loadJsPdfLibs = () =>
  new Promise((resolve, reject) => {
    if (window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API?.autoTable) {
      resolve(window.jspdf.jsPDF);
      return;
    }

    const loadScript = (src) =>
      new Promise((res, rej) => {
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
          if (existing.dataset.loaded === 'true') {
            res();
            return;
          }
          existing.addEventListener('load', () => res(), { once: true });
          existing.addEventListener('error', () => rej(new Error(`Gagal memuat ${src}`)), {
            once: true
          });
          return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => {
          script.dataset.loaded = 'true';
          res();
        };
        script.onerror = () => rej(new Error(`Gagal memuat ${src}`));
        document.head.appendChild(script);
      });

    loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')
      .then(() =>
        loadScript(
          'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'
        )
      )
      .then(() => {
        if (window.jspdf && window.jspdf.jsPDF) {
          resolve(window.jspdf.jsPDF);
        } else {
          reject(new Error('Library jsPDF tidak tersedia'));
        }
      })
      .catch(reject);
  });

// Helper Hitung Rentang Cut-off Direksi: Tanggal 25 Bulan Start s/d Tanggal 24 Bulan Berikutnya
const getCutoffPeriodRange = (startYear, startMonthIndex) => {
  const startDate = new Date(startYear, startMonthIndex, 25, 0, 0, 0, 0);
  const endDate = new Date(startYear, startMonthIndex + 1, 24, 23, 59, 59, 999);
  const startKey = formatDateObjToKey(startDate);
  const endKey = formatDateObjToKey(endDate);
  const label = `25 ${BULAN_INDO[startDate.getMonth()]} ${startDate.getFullYear()} – 24 ${
    BULAN_INDO[endDate.getMonth()]
  } ${endDate.getFullYear()}`;
  const shortPeriodName = `${BULAN_INDO[startDate.getMonth()].slice(0, 3)}-${BULAN_INDO[
    endDate.getMonth()
  ].slice(0, 3)}_${endDate.getFullYear()}`;

  return {
    startDate,
    endDate,
    startTs: startDate.getTime(),
    endTs: endDate.getTime(),
    startKey,
    endKey,
    label,
    shortPeriodName
  };
};

// --- KONSTANTA & KUNCI PENYIMPANAN ---
const STORAGE_KEYS = {
  CREATORS: 'wahyu_ai_creators_real_v4',
  STAFF: 'wahyu_ai_staff_v4',
  SHEET_CONFIG: 'wahyu_ai_sheet_config_v3',
  SESSION: 'wahyu_ai_session_v3',
  CALENDAR: 'wahyu_ai_calendar_real_v4'
};

const BULAN_INDO = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
];

const HARI_SINGKAT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const HARI_PENUH = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const PLATFORMS = ['TikTok', 'Instagram', 'YouTube', 'Shopee Video', 'Lemon8'];

const NICHES = [
  'Beauty & Skincare',
  'Fashion & Hijab',
  'Mom & Kids',
  'Gadget & Tech',
  'Home & Living',
  'Food & Culinary',
  'Health & Sport',
  'Lifestyle & Vlog'
];

const SAMPLE_PIPELINE = [
  'Baru Terdaftar',
  'Sample Dikirim',
  'Proses Konten',
  'Sudah Tayang',
  'Top / Repeat'
];

const KATEGORI_PIPELINE = [
  'Belum Reach Out',
  'Reach Out',
  'Nego',
  'Sent Product',
  'Storyline',
  'Drafting',
  'Done Post'
];

const CREATOR_CATEGORY_CONFIG = [
  {
    category: 'Belum Reach Out',
    tabId: 'cat_belum_reach_out',
    emoji: '📋',
    desc: 'Daftar kreator potensial yang baru dikumpulkan dan belum dihubungi tim',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    activeBtnClass: 'bg-slate-900 text-white border-slate-900 shadow-xs'
  },
  {
    category: 'Reach Out',
    tabId: 'cat_reach_out',
    emoji: '📩',
    desc: 'Daftar kreator yang sudah dikirimkan pesan penawaran kerjasama awal',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    activeBtnClass: 'bg-slate-900 text-white border-slate-900 shadow-xs'
  },
  {
    category: 'Nego',
    tabId: 'cat_nego',
    emoji: '💬',
    desc: 'Daftar kreator dalam tahap negosiasi rate card, komisi, dan detail SOW',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    activeBtnClass: 'bg-slate-900 text-white border-slate-900 shadow-xs'
  },
  {
    category: 'Sent Product',
    tabId: 'cat_sent_product',
    emoji: '📦',
    desc: 'Daftar kreator yang produk sampelnya sudah dikirim / dalam perjalanan',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    activeBtnClass: 'bg-slate-900 text-white border-slate-900 shadow-xs'
  },
  {
    category: 'Storyline',
    tabId: 'cat_storyline',
    emoji: '📝',
    desc: 'Daftar kreator yang sedang menyusun atau mereview konsep / storyline konten',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    activeBtnClass: 'bg-slate-900 text-white border-slate-900 shadow-xs'
  },
  {
    category: 'Drafting',
    tabId: 'cat_drafting',
    emoji: '🎬',
    desc: 'Daftar kreator yang sedang proses syuting, editing, atau review draft video',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    activeBtnClass: 'bg-slate-900 text-white border-slate-900 shadow-xs'
  },
  {
    category: 'Done Post',
    tabId: 'cat_done_post',
    emoji: '✅',
    desc: 'Daftar kreator yang sudah menyelesaikan postingan video / sesi live sesuai SOW',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    activeBtnClass: 'bg-slate-900 text-white border-slate-900 shadow-xs'
  }
];

const getCreatorCategoryMeta = (catName = '') =>
  CREATOR_CATEGORY_CONFIG.find((item) => item.category === catName) || {
    category: catName || 'Belum Reach Out',
    emoji: '📋',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    activeBtnClass: 'bg-slate-900 text-white border-slate-900'
  };

const AFFILIATE_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8];

const getRecent3MonthLabels = (refTs = Date.now()) => {
  const base = new Date(Number(refTs) || Date.now());
  return [2, 1, 0].map((offset) => {
    const d = new Date(base.getFullYear(), base.getMonth() - offset, 1);
    return `${BULAN_INDO[d.getMonth()]} ${d.getFullYear()}`;
  });
};

const AVAILABLE_TAGS = [
  'Baru Kerjasama',
  'Lanjutkan Kerjasama',
  'Butuh Perhatian',
  'Blacklist'
];

const CREATOR_TAG_CONFIG = [
  {
    tag: 'Baru Kerjasama',
    tabId: 'tag_baru',
    emoji: '🆕',
    desc: 'Daftar kreator yang baru bergabung atau sedang menjalani kampanye kerjasama pertama',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    activeBtnClass: 'bg-slate-900 text-white border-slate-900 shadow-xs',
    cardBg: 'from-slate-50 to-white border-slate-200'
  },
  {
    tag: 'Lanjutkan Kerjasama',
    tabId: 'tag_lanjut',
    emoji: '🤝',
    desc: 'Daftar kreator potensial & kooperatif yang direkomendasikan untuk repeat kerjasama',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    activeBtnClass: 'bg-slate-900 text-white border-slate-900 shadow-xs',
    cardBg: 'from-slate-50 to-white border-slate-200'
  },
  {
    tag: 'Butuh Perhatian',
    tabId: 'tag_perhatian',
    emoji: '⚠️',
    desc: 'Daftar kreator yang memerlukan follow-up ekstra (slow respon, jadwal mundur, atau evaluasi konten)',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    activeBtnClass: 'bg-slate-900 text-white border-slate-900 shadow-xs',
    cardBg: 'from-slate-50 to-white border-slate-200'
  },
  {
    tag: 'Blacklist',
    tabId: 'tag_blacklist',
    emoji: '🚫',
    desc: 'Daftar kreator yang diblokir dan tidak direkomendasikan untuk kerjasama kembali',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    activeBtnClass: 'bg-rose-600 text-white border-rose-600 shadow-xs',
    cardBg: 'from-slate-50 to-white border-slate-200'
  }
];

const getCreatorTagMeta = (tagName = '') =>
  CREATOR_TAG_CONFIG.find((item) => item.tag === tagName) || {
    tag: tagName,
    emoji: '🏷️',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    activeBtnClass: 'bg-slate-900 text-white border-slate-900'
  };

const PROMO_COLOR_OPTIONS = [
  {
    id: 'indigo',
    label: 'Indigo',
    swatch: 'bg-indigo-600',
    calendarChip: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    solidBadge: 'bg-indigo-600 text-white',
    cardBorder: 'border-indigo-200/80 hover:border-indigo-400',
    detailCard: 'border-indigo-200 bg-indigo-50/40',
    briefBox: 'border-indigo-100'
  },
  {
    id: 'emerald',
    label: 'Emerald',
    swatch: 'bg-emerald-600',
    calendarChip: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    solidBadge: 'bg-emerald-600 text-white',
    cardBorder: 'border-emerald-200/80 hover:border-emerald-400',
    detailCard: 'border-emerald-200 bg-emerald-50/40',
    briefBox: 'border-emerald-100'
  },
  {
    id: 'amber',
    label: 'Amber',
    swatch: 'bg-amber-500',
    calendarChip: 'bg-amber-50 text-amber-800 border-amber-200',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    solidBadge: 'bg-amber-600 text-white',
    cardBorder: 'border-amber-200/80 hover:border-amber-400',
    detailCard: 'border-amber-200 bg-amber-50/40',
    briefBox: 'border-amber-100'
  },
  {
    id: 'rose',
    label: 'Rose',
    swatch: 'bg-rose-600',
    calendarChip: 'bg-rose-50 text-rose-800 border-rose-200',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    solidBadge: 'bg-rose-600 text-white',
    cardBorder: 'border-rose-200/80 hover:border-rose-400',
    detailCard: 'border-rose-200 bg-rose-50/40',
    briefBox: 'border-rose-100'
  },
  {
    id: 'purple',
    label: 'Ungu',
    swatch: 'bg-purple-600',
    calendarChip: 'bg-purple-50 text-purple-800 border-purple-200',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    solidBadge: 'bg-purple-600 text-white',
    cardBorder: 'border-purple-200/80 hover:border-purple-400',
    detailCard: 'border-purple-200 bg-purple-50/40',
    briefBox: 'border-purple-100'
  },
  {
    id: 'sky',
    label: 'Biru Sky',
    swatch: 'bg-sky-600',
    calendarChip: 'bg-sky-50 text-sky-800 border-sky-200',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    solidBadge: 'bg-sky-600 text-white',
    cardBorder: 'border-sky-200/80 hover:border-sky-400',
    detailCard: 'border-sky-200 bg-sky-50/40',
    briefBox: 'border-sky-100'
  },
  {
    id: 'orange',
    label: 'Oranye',
    swatch: 'bg-orange-500',
    calendarChip: 'bg-orange-50 text-orange-800 border-orange-200',
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    solidBadge: 'bg-orange-600 text-white',
    cardBorder: 'border-orange-200/80 hover:border-orange-400',
    detailCard: 'border-orange-200 bg-orange-50/40',
    briefBox: 'border-orange-100'
  },
  {
    id: 'teal',
    label: 'Teal',
    swatch: 'bg-teal-600',
    calendarChip: 'bg-teal-50 text-teal-800 border-teal-200',
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    solidBadge: 'bg-teal-600 text-white',
    cardBorder: 'border-teal-200/80 hover:border-teal-400',
    detailCard: 'border-teal-200 bg-teal-50/40',
    briefBox: 'border-teal-100'
  }
];

const getPromoColorMeta = (colorId = 'indigo') =>
  PROMO_COLOR_OPTIONS.find((c) => c.id === colorId) || PROMO_COLOR_OPTIONS[0];

// --- HELPER FORMAT & KALKULASI ---
const normalizeUsername = (uname = '') =>
  String(uname).trim().replace(/^@+/, '').replace(/\s+/g, '').toLowerCase();

const formatUsernameDisplay = (uname = '') => {
  const clean = String(uname).trim().replace(/^@+/, '').replace(/\s+/g, '');
  return clean ? `@${clean}` : '';
};

const formatRupiah = (num = 0) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(num) || 0);

const formatCompactNumber = (num = 0) => {
  const n = Number(num) || 0;
  if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(n);
};

// Helper format ribuan otomatis dengan titik pada kolom input (1000 -> 1.000, 1000000 -> 1.000.000)
const formatThousandInput = (val) => {
  if (val === '' || val === null || val === undefined) return '';
  const digits = String(val).replace(/\D/g, '');
  if (!digits) return '';
  const cleanDigits = digits.replace(/^0+(?=\d)/, '');
  return cleanDigits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const parseThousandInput = (raw) => {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits);
};

const getCreatorTier = (followers = 0) => {
  const f = Number(followers) || 0;
  if (f >= 1000000)
    return { label: 'Mega', badge: 'bg-slate-900 text-white border-slate-900' };
  if (f >= 250000)
    return { label: 'Macro', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
  if (f >= 50000)
    return { label: 'Mid-Tier', badge: 'bg-sky-50 text-sky-700 border-sky-200' };
  if (f >= 10000)
    return { label: 'Micro', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  return { label: 'Nano', badge: 'bg-slate-100 text-slate-700 border-slate-200' };
};

const calculateCPM = (rateCard = 0, avgViews = 0) => {
  const cost = Number(rateCard) || 0;
  const views = Number(avgViews) || 0;
  if (cost <= 0 || views <= 0) return 0;
  return Math.round((cost / views) * 1000);
};

const REMINDER_SLA_DAYS = 14;

const getCreatorOverdueReminder = (creator) => {
  if (!creator || creator.status === 'Rejected') return null;
  if ((creator.tags || []).includes('Blacklist')) return null;

  const createdTs = Number(creator.createdAt) || 0;
  if (!createdTs) return null;

  const daysElapsed = Math.floor((Date.now() - createdTs) / (24 * 60 * 60 * 1000));
  if (daysElapsed < REMINDER_SLA_DAYS) return null;

  const needVideo = creator.sowType === 'Video' || creator.sowType === 'Video & Live';
  const needLive = creator.sowType === 'Live' || creator.sowType === 'Video & Live';

  const videoItems = Array.isArray(creator.videoItems) ? creator.videoItems : [];
  const liveItems = Array.isArray(creator.liveItems) ? creator.liveItems : [];

  const missingVideos = needVideo
    ? videoItems.length > 0
      ? videoItems.filter((v) => !String(v?.videoLink || '').trim()).length
      : 1
    : 0;

  const missingLives = needLive
    ? liveItems.length > 0
      ? liveItems.filter((l) => !String(l?.liveDate || '').trim()).length
      : 1
    : 0;

  if (missingVideos === 0 && missingLives === 0) return null;

  const reasons = [];
  if (missingVideos > 0) {
    reasons.push(`${missingVideos} Link Video belum diinput`);
  }
  if (missingLives > 0) {
    reasons.push(`${missingLives} Jadwal Live belum diinput`);
  }

  return {
    creator,
    daysElapsed,
    isPaidKol: creator.type === 'KOL Berbayar',
    missingVideos,
    missingLives,
    reasons,
    summaryText: reasons.join(' & ')
  };
};

const buildFollowUpWaUrl = (creator, summaryText, daysElapsed) => {
  const cleanWa = String(creator?.whatsapp || '')
    .replace(/\D/g, '')
    .replace(/^0/, '62');
  if (!cleanWa) return '';
  const msg = `Halo Kak ${creator.fullName || creator.username}, izin follow-up kerjasama konten (${creator.sowType}) yang sudah berjalan ${daysElapsed} hari. Mohon bantuannya untuk update ${summaryText} ya Kak. Terima kasih! 🙏`;
  return `https://wa.me/${cleanWa}?text=${encodeURIComponent(msg)}`;
};

const formatDateObjToKey = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDateIndoLong = (dateKey) => {
  if (!dateKey) return '-';
  const parts = String(dateKey).split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateKey;
  const dObj = new Date(parts[0], parts[1] - 1, parts[2]);
  return `${HARI_PENUH[dObj.getDay()]}, ${parts[2]} ${BULAN_INDO[parts[1] - 1]} ${parts[0]}`;
};

const formatDateIndoShort = (dateKey) => {
  if (!dateKey) return '-';
  const parts = String(dateKey).split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateKey;
  return `${parts[2]} ${BULAN_INDO[parts[1] - 1]?.slice(0, 3) || ''} ${parts[0]}`;
};

const addDaysToDateKey = (dateKey, daysToAdd = 0) => {
  const parts = String(dateKey || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateKey;
  const d = new Date(parts[0], parts[1] - 1, parts[2] + Number(daysToAdd));
  return formatDateObjToKey(d);
};

const getDaysBetweenDates = (startKey, endKey, maxDays = 120) => {
  if (!startKey) return [];
  const sParts = String(startKey).split('-').map(Number);
  if (sParts.length !== 3 || sParts.some(isNaN)) return [startKey];
  const effectiveEnd = endKey && endKey >= startKey ? endKey : startKey;
  const eParts = String(effectiveEnd).split('-').map(Number);
  if (eParts.length !== 3 || eParts.some(isNaN)) return [startKey];

  const startObj = new Date(sParts[0], sParts[1] - 1, sParts[2]);
  const endObj = new Date(eParts[0], eParts[1] - 1, eParts[2]);
  const keys = [];
  const cursor = new Date(startObj);

  while (cursor <= endObj && keys.length < maxDays) {
    keys.push(formatDateObjToKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return keys.length > 0 ? keys : [startKey];
};

const parsePromoEventMeta = (ev) => {
  if (!ev || ev.type !== 'Promo') return ev;
  let endDate = ev.endDate || '';
  let promoDetail = ev.promoDetail || '';
  let promoColor = ev.promoColor || '';

  if (typeof ev.exclusivity === 'string' && ev.exclusivity.includes('||')) {
    const parts = ev.exclusivity.split('||');
    if (!endDate && /^\d{4}-\d{2}-\d{2}$/.test(parts[0])) {
      endDate = parts[0];
    }
    if (parts.length >= 3 && PROMO_COLOR_OPTIONS.some((c) => c.id === parts[1])) {
      if (!promoColor) promoColor = parts[1];
      if (!promoDetail) promoDetail = parts.slice(2).join('||');
    } else if (!promoDetail && parts.length > 1) {
      promoDetail = parts.slice(1).join('||');
    }
  } else if (!endDate && typeof ev.exclusivity === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ev.exclusivity)) {
    endDate = ev.exclusivity;
  }

  const validEnd = endDate && endDate >= ev.date ? endDate : ev.date;
  const spanDays = getDaysBetweenDates(ev.date, validEnd);
  const resolvedColor = PROMO_COLOR_OPTIONS.some((c) => c.id === promoColor)
    ? promoColor
    : 'indigo';

  return {
    ...ev,
    endDate: validEnd,
    promoDetail,
    promoColor: resolvedColor,
    promoTotalDays: spanDays.length
  };
};

const formatDateTimeShort = (ts) => {
  if (!ts) return '-';
  return new Date(ts).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

// --- HELPER EKSTRAKSI PROFIL SCREENSHOT DENGAN GEMINI AI ---
const fileToBase64Data = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve({
        previewUrl: result,
        mimeType: file.type || 'image/png',
        base64: commaIdx >= 0 ? result.slice(commaIdx + 1) : result
      });
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

const extractProfileFromImageWithAI = async (base64ImageData, mimeType = 'image/png') => {
  const apiUrl = '/api/gemini';

  const prompt = `Analisis gambar screenshot profil media sosial (TikTok, Instagram, YouTube, Shopee Video, atau Lemon8) ini secara teliti dan ekstrak datanya ke format JSON.

Aturan ekstraksi penting:
1. Bedakan dengan tepat antara Nama Tampilan (fullName) dan Username/Handle unik (username):
   - Contoh pada TikTok desktop "KAI | kai.sptraa": fullName adalah "KAI", dan username adalah "kai.sptraa".
   - Hilangkan spasi pada username.
2. Konversi angka singkatan ke angka bulat penuh (integer):
   - Contoh: "50.8K" atau "50,8RB" -> 50800
   - Contoh: "6.5M" atau "6,5JT" -> 6500000
   - Contoh: "1.250" -> 1250
3. Deteksi platform dari ciri tampilan tombol/layout:
   - Tombol Follow merah/pink dengan Following, Followers, Likes -> "TikTok"
   - Posts, Followers, Following -> "Instagram"
   - Subscribers -> "YouTube"
   - Oranye Shopee -> "Shopee Video"
   - Kuning/hijau Lemon8 -> "Lemon8"
4. Pilih niche yang paling mendekati dari daftar resmi berikut berdasarkan bio/profil:
   "Beauty & Skincare", "Fashion & Hijab", "Mom & Kids", "Gadget & Tech", "Home & Living", "Food & Culinary", "Health & Sport", "Lifestyle & Vlog".
5. Jika di bio tertulis nomor WhatsApp/HP, email, atau kota domisili, ekstrak juga. Jika video thumbnails terlihat beserta angka views-nya, hitung perkiraan rata-rata views ke avgViews (jika tidak terlihat isi 0).`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType,
              data: base64ImageData
            }
          }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          username: { type: 'STRING' },
          fullName: { type: 'STRING' },
          platform: { type: 'STRING' },
          niche: { type: 'STRING' },
          gender: { type: 'STRING' },
          followers: { type: 'INTEGER' },
          following: { type: 'INTEGER' },
          totalLikes: { type: 'INTEGER' },
          avgViews: { type: 'INTEGER' },
          engagementRate: { type: 'NUMBER' },
          whatsapp: { type: 'STRING' },
          email: { type: 'STRING' },
          city: { type: 'STRING' },
          bio: { type: 'STRING' }
        },
        propertyOrdering: [
          'username',
          'fullName',
          'platform',
          'niche',
          'gender',
          'followers',
          'following',
          'totalLikes',
          'avgViews',
          'engagementRate',
          'whatsapp',
          'email',
          'city',
          'bio'
        ]
      }
    }
  };

  const delays = [1000, 2000, 4000];
  let lastError = null;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const detail = await response.json().catch(() => null);
        const error = new Error(detail?.error || `HTTP ${response.status}`);
        if (response.status >= 400 && response.status < 500 && response.status !== 429 || response.status === 503) {
          throw Object.assign(error, { retryable: false });
        }
        throw error;
      }

      const result = await response.json();
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        throw new Error('Respons AI kosong');
      }
      return JSON.parse(text);
    } catch (err) {
      lastError = err;
      if (attempt < delays.length) {
        await new Promise((res) => setTimeout(res, delays[attempt]));
      }
    }
  }

  throw lastError || new Error('Gagal memproses gambar dengan AI.');
};

// Sinkronisasi panjang array SOW Video / Live
const syncSowListLength = (arr = [], count = 0, createEmpty) => {
  const safeCount = Math.max(0, Math.min(20, Number(count) || 0));
  const next = Array.isArray(arr) ? [...arr] : [];
  while (next.length < safeCount) {
    next.push(createEmpty());
  }
  return next.slice(0, safeCount);
};

const normalizeCreatorRecord = (creator) => {
  const sowType = ['Video', 'Live', 'Video & Live'].includes(creator?.sowType)
    ? creator.sowType
    : 'Video';

  const includeVideo = sowType === 'Video' || sowType === 'Video & Live';
  const includeLive = sowType === 'Live' || sowType === 'Video & Live';

  const vCount = includeVideo ? Math.max(1, Number(creator?.videoCount) || 1) : 0;
  const lCount = includeLive ? Math.max(1, Number(creator?.liveCount) || 1) : 0;

  const rawVideos =
    Array.isArray(creator?.videoItems) && creator.videoItems.length > 0
      ? creator.videoItems.map((v) => ({
          videoLink: v.videoLink || '',
          boostCode: v.boostCode || '',
          isBoosted: Boolean(v.isBoosted),
          boostedAt: v.boostedAt || null,
          postDate: v.postDate || '',
          postTime: v.postTime || ''
        }))
      : [
          {
            videoLink: creator?.contentLink || '',
            boostCode: '',
            isBoosted: false,
            boostedAt: null,
            postDate: '',
            postTime: ''
          }
        ];

  const rawLives =
    Array.isArray(creator?.liveItems) && creator.liveItems.length > 0
      ? creator.liveItems.map((l) => ({
          liveDate: l.liveDate || '',
          liveTime: l.liveTime || '',
          exclusivity: l.exclusivity === 'Campuran' ? 'Campuran' : 'Exclusive',
          status: l.status || ''
        }))
      : [
          {
            liveDate: '',
            liveTime: '',
            exclusivity: 'Exclusive',
            status: ''
          }
        ];

  return {
    id: creator?.id || `cr-${Date.now()}`,
    username: formatUsernameDisplay(creator?.username || ''),
    fullName: creator?.fullName || '',
    gender: creator?.gender || 'Wanita',
    affiliateLevel:
      Number(creator?.affiliateLevel) >= 1 && Number(creator?.affiliateLevel) <= 8
        ? Number(creator.affiliateLevel)
        : 1,
    managementType: creator?.managementType === 'Agency' ? 'Agency' : 'Perorangan',
    agencyName:
      creator?.managementType === 'Agency' ? String(creator?.agencyName || '').trim() : '',
    city: creator?.city || '',
    whatsapp: creator?.whatsapp || '',
    email: creator?.email || '',
    shippingAddress: creator?.shippingAddress || '',
    platform: creator?.platform || 'TikTok',
    secondaryPlatform: creator?.secondaryPlatform || '',
    niche: creator?.niche || NICHES[0],
    followers: Number(creator?.followers) || 0,
    avgViews: Number(creator?.avgViews) || 0,
    engagementRate: Number(creator?.engagementRate) || 0,
    type: creator?.type === 'KOL Berbayar' ? 'KOL Berbayar' : 'Affiliate',
    commissionRate: Number(creator?.commissionRate) || 10,
    estMonthlyGmv: Number(creator?.estMonthlyGmv) || 0,
    gmvHistory: (() => {
      const defaultLabels = getRecent3MonthLabels(creator?.createdAt);
      const rawHistory = Array.isArray(creator?.gmvHistory) ? creator.gmvHistory : [];
      return [0, 1, 2].map((idx) => ({
        label: String(rawHistory[idx]?.label || defaultLabels[idx]),
        amount: Number(rawHistory[idx]?.amount) || 0
      }));
    })(),
    rateCard: Number(creator?.rateCard) || 0,
    status: creator?.status || 'Approved',
    reviewNote: creator?.reviewNote || '',
    sampleProducts: (() => {
      if (Array.isArray(creator?.sampleProducts) && creator.sampleProducts.length > 0) {
        return creator.sampleProducts
          .map((item) => String(item || '').trim())
          .filter(Boolean);
      }
      if (creator?.sampleProduct) {
        return String(creator.sampleProduct)
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean);
      }
      return [];
    })(),
    sampleProduct: (() => {
      if (Array.isArray(creator?.sampleProducts) && creator.sampleProducts.length > 0) {
        return creator.sampleProducts
          .map((item) => String(item || '').trim())
          .filter(Boolean)
          .join(', ');
      }
      return String(creator?.sampleProduct || '').trim();
    })(),
    sampleStatus: SAMPLE_PIPELINE.includes(creator?.sampleStatus)
      ? creator.sampleStatus
      : 'Baru Terdaftar',
    category: KATEGORI_PIPELINE.includes(creator?.category)
      ? creator.category
      : 'Belum Reach Out',
    rating: Number(creator?.rating) || 4,
    isFavorite: Boolean(creator?.isFavorite),
    tags: Array.isArray(creator?.tags) ? creator.tags : [],
    notes: creator?.notes || '',
    sowType,
    videoCount: vCount,
    videoItems: includeVideo
      ? syncSowListLength(rawVideos, vCount, () => ({
          videoLink: '',
          boostCode: '',
          isBoosted: false,
          boostedAt: null,
          postDate: '',
          postTime: ''
        }))
      : [],
    liveCount: lCount,
    liveItems: includeLive
      ? syncSowListLength(rawLives, lCount, () => ({
          liveDate: '',
          liveTime: '',
          exclusivity: 'Exclusive',
          status: ''
        }))
      : [],
    createdBy: creator?.createdBy || 'admin',
    createdByName: creator?.createdByName || 'Super Admin Wahyu AI',
    createdAt: creator?.createdAt || Date.now()
  };
};

// --- AKUN STAFF BAWAAN APLIKASI (TERSIMPAN PERMANEN) ---
const BUILTIN_STAFF = [
  {
    id: 'stf-builtin-1',
    name: 'Staff 1',
    username: 'staff1',
    password: 'andrea123',
    monthlyTarget: 1500,
    isBuiltIn: true
  },
  {
    id: 'stf-builtin-2',
    name: 'Staff 2',
    username: 'staff2',
    password: 'berkat123',
    monthlyTarget: 1500,
    isBuiltIn: true
  },
  {
    id: 'stf-builtin-3',
    name: 'Staff 3',
    username: 'staff3',
    password: 'abadi123',
    monthlyTarget: 1500,
    isBuiltIn: true
  }
];

const mergeWithBuiltinStaff = (savedList = []) => {
  const list = Array.isArray(savedList) ? savedList : [];
  const mergedBuiltins = BUILTIN_STAFF.map((builtin) => {
    const existing = list.find(
      (s) => String(s?.username || '').toLowerCase() === builtin.username
    );
    return {
      ...builtin,
      name: existing?.name?.trim() ? existing.name.trim() : builtin.name,
      monthlyTarget:
        Number(existing?.monthlyTarget) > 0
          ? Number(existing.monthlyTarget)
          : builtin.monthlyTarget,
      username: builtin.username,
      password: builtin.password,
      isBuiltIn: true
    };
  });

  const extraCustomStaff = list
    .filter(
      (s) =>
        s?.username &&
        !BUILTIN_STAFF.some((b) => b.username === String(s.username).toLowerCase()) &&
        s.id !== 'stf-1' &&
        s.id !== 'stf-2'
    )
    .map((s) => ({
      ...s,
      monthlyTarget: Number(s?.monthlyTarget) > 0 ? Number(s.monthlyTarget) : 1500
    }));

  return [...mergedBuiltins, ...extraCustomStaff];
};

const GOOGLE_APPS_SCRIPT_CODE = `function getOrCreateSheet(ss, sheetName, headers) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    // Gunakan sheet pertama jika masih kosong atau belum bernama khusus
    if (sheetName === "Database_Kreator" && ss.getSheets().length === 1 && ss.getSheets()[0].getLastRow() <= 1) {
      sheet = ss.getSheets()[0];
      sheet.setName(sheetName);
    } else if (sheetName === "Database_Kreator" && !ss.getSheetByName("Database_Kreator")) {
      sheet = ss.getSheets()[0];
    } else {
      sheet = ss.insertSheet(sheetName);
    }
  }
  if (sheet.getLastRow() === 0 && headers && headers.length > 0) {
    sheet.appendRow(headers);
  }
  return sheet;
}

var CREATOR_HEADERS = [
  "ID", "Waktu Input", "Username", "Nama Lengkap", "Platform", "Niche",
  "Followers", "Avg Views", "ER (%)", "Skema", "Rate Card", "Est GMV",
  "Status Approval", "Tahap Sample", "SOW Tipe", "Detail Video & Boost Ads",
  "Detail Jadwal Live", "WhatsApp", "Alamat Pengiriman", "Diinput Oleh", "JSON_Sistem"
];

var CALENDAR_HEADERS = [
  "ID", "Tanggal", "Jam", "Tipe", "Username", "Nama Lengkap",
  "Platform", "Judul", "Eksklusivitas", "Link", "Status", "Diinput Oleh", "JSON_Sistem"
];

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var creatorSheet = getOrCreateSheet(ss, "Database_Kreator", CREATOR_HEADERS);
  var calSheet = getOrCreateSheet(ss, "Kalender_Tayang", CALENDAR_HEADERS);

  var creators = [];
  var cLastRow = creatorSheet.getLastRow();
  if (cLastRow > 1) {
    var cValues = creatorSheet.getRange(2, 1, cLastRow - 1, 21).getValues();
    for (var i = 0; i < cValues.length; i++) {
      var r = cValues[i];
      var uname = String(r[2] || "").trim();
      if (!uname && !r[0]) continue;

      var baseObj = {};
      if (r[20]) {
        try { baseObj = JSON.parse(String(r[20])); } catch (err) { baseObj = {}; }
      }

      creators.push({
        id: String(r[0] || baseObj.id || ("sheet-row-" + (i + 2))),
        createdAt: baseObj.createdAt || (r[1] ? new Date(r[1]).getTime() : Date.now()),
        username: uname || baseObj.username || "",
        fullName: String(r[3] || baseObj.fullName || ""),
        platform: String(r[4] || baseObj.platform || "TikTok"),
        niche: String(r[5] || baseObj.niche || "Beauty & Skincare"),
        followers: Number(r[6]) || Number(baseObj.followers) || 0,
        avgViews: Number(r[7]) || Number(baseObj.avgViews) || 0,
        engagementRate: Number(r[8]) || Number(baseObj.engagementRate) || 0,
        type: String(r[9] || baseObj.type || "Affiliate"),
        rateCard: Number(r[10]) || Number(baseObj.rateCard) || 0,
        estMonthlyGmv: Number(r[11]) || Number(baseObj.estMonthlyGmv) || 0,
        status: String(r[12] || baseObj.status || "Approved"),
        sampleStatus: String(r[13] || baseObj.sampleStatus || "Baru Terdaftar"),
        sowType: String(r[14] || baseObj.sowType || "Video"),
        whatsapp: String(r[17] || baseObj.whatsapp || ""),
        shippingAddress: String(r[18] || baseObj.shippingAddress || ""),
        createdByName: String(r[19] || baseObj.createdByName || "Spreadsheet"),
        createdBy: baseObj.createdBy || "admin",
        gender: baseObj.gender || "Wanita",
        affiliateLevel: Number(baseObj.affiliateLevel) || 1,
        managementType: baseObj.managementType || "Perorangan",
        agencyName: baseObj.agencyName || "",
        city: baseObj.city || "",
        email: baseObj.email || "",
        secondaryPlatform: baseObj.secondaryPlatform || "",
        commissionRate: Number(baseObj.commissionRate) || 10,
        gmvHistory: Array.isArray(baseObj.gmvHistory) ? baseObj.gmvHistory : [],
        reviewNote: baseObj.reviewNote || "",
        category: baseObj.category || "Belum Reach Out",
        sampleProducts: Array.isArray(baseObj.sampleProducts) ? baseObj.sampleProducts : [],
        sampleProduct: baseObj.sampleProduct || "",
        rating: Number(baseObj.rating) || 4,
        isFavorite: Boolean(baseObj.isFavorite),
        tags: Array.isArray(baseObj.tags) ? baseObj.tags : [],
        notes: baseObj.notes || "",
        videoCount: baseObj.videoCount,
        videoItems: Array.isArray(baseObj.videoItems) ? baseObj.videoItems : [],
        liveCount: baseObj.liveCount,
        liveItems: Array.isArray(baseObj.liveItems) ? baseObj.liveItems : []
      });
    }
  }

  var calendar = [];
  var kLastRow = calSheet.getLastRow();
  if (kLastRow > 1) {
    var kValues = calSheet.getRange(2, 1, kLastRow - 1, 13).getValues();
    for (var j = 0; j < kValues.length; j++) {
      var kr = kValues[j];
      if (!kr[0] && !kr[4]) continue;
      var kBase = {};
      if (kr[12]) {
        try { kBase = JSON.parse(String(kr[12])); } catch (err2) { kBase = {}; }
      }
      var dateStr = kr[1] instanceof Date
        ? Utilities.formatDate(kr[1], Session.getScriptTimeZone(), "yyyy-MM-dd")
        : String(kr[1] || kBase.date || "");
      calendar.push({
        id: String(kr[0] || kBase.id || ("cal-row-" + (j + 2))),
        date: dateStr,
        endDate: String(kBase.endDate || ""),
        time: String(kr[2] || kBase.time || "19:00"),
        type: String(kr[3] || kBase.type || "Video"),
        username: String(kr[4] || kBase.username || ""),
        fullName: String(kr[5] || kBase.fullName || ""),
        platform: String(kr[6] || kBase.platform || "TikTok"),
        title: String(kr[7] || kBase.title || ""),
        promoDetail: String(kBase.promoDetail || ""),
        promoColor: String(kBase.promoColor || ""),
        exclusivity: String(kr[8] || kBase.exclusivity || "Exclusive"),
        videoLink: String(kr[9] || kBase.videoLink || ""),
        status: String(kr[10] || kBase.status || "Terjadwal"),
        createdByName: String(kr[11] || kBase.createdByName || "Tim"),
        createdBy: kBase.createdBy || "admin",
        creatorId: kBase.creatorId || ""
      });
    }
  }

  return ContentService.createTextOutput(JSON.stringify({
    status: "ok",
    creators: creators.reverse(),
    calendar: calendar
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var payload = JSON.parse(e.postData.contents);
  var action = payload.action || "upsertCreators";

  if (action === "upsertCreators") {
    var sheet = getOrCreateSheet(ss, "Database_Kreator", CREATOR_HEADERS);
    var items = Array.isArray(payload.records) ? payload.records : [payload];
    var lastRow = sheet.getLastRow();
    var existing = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, 3).getValues() : [];

    items.forEach(function(d) {
      var cleanTarget = String(d.username || "").replace(/^@+/, "").trim().toLowerCase();
      var rowIndex = -1;
      for (var i = 0; i < existing.length; i++) {
        var rowId = String(existing[i][0] || "");
        var rowUname = String(existing[i][2] || "").replace(/^@+/, "").trim().toLowerCase();
        if ((d.id && rowId === String(d.id)) || (cleanTarget && rowUname === cleanTarget)) {
          rowIndex = i + 2;
          break;
        }
      }

      var rowValues = [
        d.id || "",
        new Date(d.createdAt || Date.now()).toLocaleString("id-ID"),
        d.username || "",
        d.fullName || "",
        d.platform || "",
        d.niche || "",
        d.followers || 0,
        d.avgViews || 0,
        d.engagementRate || 0,
        d.type || "",
        d.rateCard || 0,
        d.estMonthlyGmv || 0,
        d.status || "",
        d.sampleStatus || "",
        d.sowType || "",
        d.videoSummary || "",
        d.liveSummary || "",
        d.whatsapp || "",
        d.shippingAddress || "",
        d.createdByName || "",
        JSON.stringify(d)
      ];

      if (rowIndex > 1) {
        sheet.getRange(rowIndex, 1, 1, rowValues.length).setValues([rowValues]);
      } else {
        sheet.appendRow(rowValues);
        existing.push([d.id, "", d.username]);
      }
    });

    return ContentService.createTextOutput(JSON.stringify({ status: "ok", count: items.length }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "deleteCreator") {
    var sheetDel = getOrCreateSheet(ss, "Database_Kreator", CREATOR_HEADERS);
    var lr = sheetDel.getLastRow();
    if (lr > 1) {
      var rows = sheetDel.getRange(2, 1, lr - 1, 3).getValues();
      var targetU = String(payload.username || "").replace(/^@+/, "").trim().toLowerCase();
      for (var k = rows.length - 1; k >= 0; k--) {
        var rId = String(rows[k][0] || "");
        var rUn = String(rows[k][2] || "").replace(/^@+/, "").trim().toLowerCase();
        if ((payload.id && rId === String(payload.id)) || (targetU && rUn === targetU)) {
          sheetDel.deleteRow(k + 2);
        }
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ status: "ok" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "upsertCalendar") {
    var calSheetUp = getOrCreateSheet(ss, "Kalender_Tayang", CALENDAR_HEADERS);
    var evs = Array.isArray(payload.records) ? payload.records : [payload.record];
    var clr = calSheetUp.getLastRow();
    var cExisting = clr > 1 ? calSheetUp.getRange(2, 1, clr - 1, 1).getValues() : [];

    evs.forEach(function(ev) {
      if (!ev) return;
      var foundIdx = -1;
      for (var m = 0; m < cExisting.length; m++) {
        if (String(cExisting[m][0] || "") === String(ev.id)) {
          foundIdx = m + 2;
          break;
        }
      }
      var evRow = [
        ev.id || "",
        ev.date || "",
        ev.time || "",
        ev.type || "Video",
        ev.username || "",
        ev.fullName || "",
        ev.platform || "",
        ev.title || "",
        ev.exclusivity || "Exclusive",
        ev.videoLink || "",
        ev.status || "Terjadwal",
        ev.createdByName || "",
        JSON.stringify(ev)
      ];
      if (foundIdx > 1) {
        calSheetUp.getRange(foundIdx, 1, 1, evRow.length).setValues([evRow]);
      } else {
        calSheetUp.appendRow(evRow);
        cExisting.push([ev.id]);
      }
    });

    return ContentService.createTextOutput(JSON.stringify({ status: "ok" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (action === "deleteCalendar") {
    var calSheetDel = getOrCreateSheet(ss, "Kalender_Tayang", CALENDAR_HEADERS);
    var dlr = calSheetDel.getLastRow();
    if (dlr > 1) {
      var cRows = calSheetDel.getRange(2, 1, dlr - 1, 1).getValues();
      for (var n = cRows.length - 1; n >= 0; n--) {
        if (String(cRows[n][0] || "") === String(payload.id)) {
          calSheetDel.deleteRow(n + 2);
        }
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ status: "ok" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService.createTextOutput(JSON.stringify({ status: "unknown_action" }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

// --- KOMPONEN EDITOR SCOPE OF WORK (VIDEO / LIVE / VIDEO & LIVE) ---
function ScopeOfWorkEditor({ value, onChange, isSuperAdmin }) {
  const sowType = value.sowType || 'Video';
  const showVideo = sowType === 'Video' || sowType === 'Video & Live';
  const showLive = sowType === 'Live' || sowType === 'Video & Live';

  const handleSowTypeSelect = (nextType) => {
    const needVideo = nextType === 'Video' || nextType === 'Video & Live';
    const needLive = nextType === 'Live' || nextType === 'Video & Live';
    const nextVCount = needVideo ? Math.max(1, Number(value.videoCount) || 1) : 0;
    const nextLCount = needLive ? Math.max(1, Number(value.liveCount) || 1) : 0;

    onChange({
      ...value,
      sowType: nextType,
      videoCount: nextVCount,
      videoItems: needVideo
        ? syncSowListLength(value.videoItems, nextVCount, () => ({
            videoLink: '',
            boostCode: '',
            isBoosted: false,
            boostedAt: null,
            postDate: '',
            postTime: ''
          }))
        : [],
      liveCount: nextLCount,
      liveItems: needLive
        ? syncSowListLength(value.liveItems, nextLCount, () => ({
            liveDate: '',
            liveTime: '',
            exclusivity: 'Exclusive',
            status: ''
          }))
        : []
    });
  };

  const handleVideoCountChange = (raw) => {
    const count = Math.max(1, Math.min(20, Number(raw) || 1));
    onChange({
      ...value,
      videoCount: count,
      videoItems: syncSowListLength(value.videoItems, count, () => ({
        videoLink: '',
        boostCode: '',
        isBoosted: false,
        boostedAt: null,
        postDate: '',
        postTime: ''
      }))
    });
  };

  const handleLiveCountChange = (raw) => {
    const count = Math.max(1, Math.min(20, Number(raw) || 1));
    onChange({
      ...value,
      liveCount: count,
      liveItems: syncSowListLength(value.liveItems, count, () => ({
        liveDate: '',
        liveTime: '',
        exclusivity: 'Exclusive',
        status: ''
      }))
    });
  };

  const updateVideoField = (idx, field, fieldVal) => {
    const updated = (value.videoItems || []).map((item, i) => {
      if (i !== idx) return item;
      const next = { ...item, [field]: fieldVal };
      if (field === 'isBoosted') {
        next.boostedAt = fieldVal ? Date.now() : null;
      }
      return next;
    });
    onChange({ ...value, videoItems: updated });
  };

  const updateLiveField = (idx, field, fieldVal) => {
    const updated = (value.liveItems || []).map((item, i) =>
      i === idx ? { ...item, [field]: fieldVal } : item
    );
    onChange({ ...value, liveItems: updated });
  };

  return (
    <div className="space-y-4">
      {/* Pilihan Tipe SOW */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-2">
          Pilih Paket Scope of Work (SOW) *
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            {
              id: 'Video',
              title: '🎬 Video Saja',
              desc: 'Jumlah video, link tayang & kode boost'
            },
            {
              id: 'Live',
              title: '📡 Live Streaming',
              desc: 'Jumlah live, tanggal, jam & exclusive/campuran'
            },
            {
              id: 'Video & Live',
              title: '✨ Video & Live',
              desc: 'Tampilkan lengkap semua isian Video + Live'
            }
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSowTypeSelect(opt.id)}
              className={`p-3.5 rounded-xl border text-left transition ${
                sowType === opt.id
                  ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
              }`}
            >
              <p className={`text-xs font-semibold ${sowType === opt.id ? 'text-white' : 'text-slate-800'}`}>
                {opt.title}
              </p>
              <p className={`text-[10px] mt-0.5 ${sowType === opt.id ? 'text-slate-300' : 'text-slate-500'}`}>
                {opt.desc}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Bagian Detail Video */}
      {showVideo && (
        <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-slate-700" />
              <h4 className="text-xs font-semibold text-slate-900">
                Detail SOW Konten Video
              </h4>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[11px] font-medium text-slate-600">
                Jumlah Video:
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={value.videoCount || 1}
                onChange={(e) => handleVideoCountChange(e.target.value)}
                className="w-20 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-center outline-none focus:border-slate-400"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            {(value.videoItems || []).map((vid, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                    🎬 Video #{idx + 1}
                  </span>

                  {/* Kontrol Boost Ads Khusus Super Admin */}
                  {isSuperAdmin ? (
                    <button
                      type="button"
                      onClick={() => updateVideoField(idx, 'isBoosted', !vid.isBoosted)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition ${
                        vid.isBoosted
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5" />
                      {vid.isBoosted ? '⚡ Sudah di-Boost Ads' : 'Tandai Sudah Boost Ads'}
                    </button>
                  ) : (
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold inline-flex items-center gap-1 ${
                        vid.isBoosted
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Zap className="w-3 h-3" />
                      {vid.isBoosted ? 'Sudah di-Boost Ads (Admin)' : 'Belum Boost Ads'}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Link Video Tayang #{idx + 1}
                    </label>
                    <input
                      type="url"
                      value={vid.videoLink || ''}
                      onChange={(e) => updateVideoField(idx, 'videoLink', e.target.value)}
                      placeholder="https://www.tiktok.com/@kreator/video/..."
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Link / Kode Boost Ads #{idx + 1}
                    </label>
                    <input
                      type="text"
                      value={vid.boostCode || ''}
                      onChange={(e) => updateVideoField(idx, 'boostCode', e.target.value)}
                      placeholder="Contoh: #BST-88291A atau Link Spark Ads"
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">
                      Jadwal Tanggal Post Video (Opsional - Muncul di Kalender)
                    </label>
                    <input
                      type="date"
                      value={vid.postDate || ''}
                      onChange={(e) => updateVideoField(idx, 'postDate', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">
                      Jam Post Video (Opsional)
                    </label>
                    <input
                      type="time"
                      value={vid.postTime || ''}
                      onChange={(e) => updateVideoField(idx, 'postTime', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bagian Detail Live Streaming */}
      {showLive && (
        <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-slate-700" />
              <h4 className="text-xs font-semibold text-slate-900">
                Detail SOW Sesi Live Streaming
              </h4>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[11px] font-medium text-slate-600">
                Jumlah Sesi Live:
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={value.liveCount || 1}
                onChange={(e) => handleLiveCountChange(e.target.value)}
                className="w-20 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-center outline-none focus:border-slate-400"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            {(value.liveItems || []).map((lv, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                    📡 Sesi Live #{idx + 1}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">
                    Otomatis tampil di Kalender Affiliate
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Tanggal Live
                    </label>
                    <input
                      type="date"
                      value={lv.liveDate || ''}
                      onChange={(e) => updateLiveField(idx, 'liveDate', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Jam Live (WIB)
                    </label>
                    <input
                      type="time"
                      value={lv.liveTime || ''}
                      onChange={(e) => updateLiveField(idx, 'liveTime', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Keterangan Etalase
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {['Exclusive', 'Campuran'].map((exc) => (
                        <button
                          key={exc}
                          type="button"
                          onClick={() => updateLiveField(idx, 'exclusivity', exc)}
                          className={`py-2 px-2 rounded-lg text-[11px] font-semibold border transition ${
                            lv.exclusivity === exc
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {exc}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// --- KOMPONEN INPUT MULTIPLE SAMPLE PRODUK ---
function MultipleSampleProductsEditor({ samples = [''], onChange }) {
  const safeList = Array.isArray(samples) && samples.length > 0 ? samples : [''];

  const handleItemChange = (idx, val) => {
    const next = safeList.map((item, i) => (i === idx ? val : item));
    onChange(next);
  };

  const handleAddSample = () => {
    onChange([...safeList, '']);
  };

  const handleRemoveSample = (idx) => {
    if (safeList.length <= 1) {
      onChange(['']);
      return;
    }
    onChange(safeList.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-[11px] font-medium text-slate-600">
          Daftar Produk Sample (Bisa Input Multiple Produk)
        </label>
        <button
          type="button"
          onClick={handleAddSample}
          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-[11px] inline-flex items-center gap-1 transition"
        >
          <Plus className="w-3 h-3" /> Tambah Produk Sample
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {safeList.map((prod, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400">
                #{idx + 1}
              </span>
              <input
                type="text"
                value={prod}
                onChange={(e) => handleItemChange(idx, e.target.value)}
                placeholder={`Nama produk sample ke-${idx + 1}...`}
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-slate-400 text-xs outline-none"
              />
            </div>
            {(safeList.length > 1 || prod) && (
              <button
                type="button"
                onClick={() => handleRemoveSample(idx)}
                title="Hapus produk sample"
                className="p-2 rounded-lg bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// --- KOMPONEN INPUT GMV 3 BULAN TERAKHIR (KHUSUS KOL BERBAYAR) ---
function GmvThreeMonthsEditor({ gmvHistory = [], onChange }) {
  const defaultLabels = getRecent3MonthLabels();
  const safeItems = [0, 1, 2].map((idx) => ({
    label: gmvHistory[idx]?.label || defaultLabels[idx],
    amount: gmvHistory[idx]?.amount ?? ''
  }));

  const updateItem = (idx, field, val) => {
    const next = safeItems.map((item, i) =>
      i === idx ? { ...item, [field]: val } : item
    );
    onChange(next);
  };

  const totalGmv3M = safeItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const avgGmv3M = Math.round(totalGmv3M / 3);

  return (
    <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-200/80 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white font-semibold text-[10px]">
            WAJIB UNTUK PENGAJUAN KOL BERBAYAR
          </span>
          <h4 className="text-xs font-semibold text-slate-900 mt-1">
            Data Performa GMV 3 Bulan Terakhir (Per Bulan)
          </h4>
          <p className="text-[11px] text-slate-500">
            Rincian GMV bulanan ini otomatis ditampilkan ke Super Admin sebagai bahan pertimbangan persetujuan budget KOL.
          </p>
        </div>
        {totalGmv3M > 0 && (
          <div className="text-right bg-white px-3 py-2 rounded-lg border border-indigo-200">
            <p className="text-[10px] text-slate-500">Rata-rata GMV / Bulan</p>
            <p className="text-xs font-semibold text-indigo-700">{formatRupiah(avgGmv3M)}</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {safeItems.map((item, idx) => (
          <div
            key={idx}
            className="p-3 rounded-xl bg-white border border-slate-200 space-y-2"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                Bulan Ke-{idx + 1}
              </span>
              <input
                type="text"
                value={item.label}
                onChange={(e) => updateItem(idx, 'label', e.target.value)}
                placeholder="Nama Bulan"
                className="text-[11px] font-medium text-slate-600 text-right bg-transparent border-b border-dashed border-slate-200 focus:border-slate-400 outline-none w-28"
              />
            </div>
            <div>
              <label className="block text-[10px] font-medium text-slate-500 mb-1">
                GMV {item.label} (Rp) *
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                value={formatThousandInput(item.amount)}
                onChange={(e) =>
                  updateItem(idx, 'amount', parseThousandInput(e.target.value))
                }
                placeholder="Contoh: 45.000.000"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-400 text-xs font-semibold text-slate-900 outline-none"
              />
            </div>
          </div>
        ))}
      </div>

      {totalGmv3M > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-600">
          <span>
            Total Akumulasi GMV 3 Bulan:{' '}
            <strong className="text-slate-900">{formatRupiah(totalGmv3M)}</strong>
          </span>
          <span>
            Rata-rata Bulanan:{' '}
            <strong className="text-indigo-700">{formatRupiah(avgGmv3M)}</strong>
          </span>
        </div>
      )}
    </div>
  );
}

// --- KOMPONEN UTAMA WAHYU AI ---
export default function App() {
  // State Sesi Login User Aktif
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SESSION);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // State Daftar Staff (3 Akun Bawaan staff1, staff2, staff3 otomatis tersimpan)
  const [staffList, setStaffList] = useState(() => {
    try {
      const savedV4 = localStorage.getItem(STORAGE_KEYS.STAFF);
      if (savedV4) {
        return mergeWithBuiltinStaff(JSON.parse(savedV4));
      }
      const savedV3 = localStorage.getItem('wahyu_ai_staff_v3');
      if (savedV3) {
        const parsedV3 = JSON.parse(savedV3);
        const migrated = Array.isArray(parsedV3)
          ? parsedV3.map((s) => ({ ...s, monthlyTarget: 1500 }))
          : BUILTIN_STAFF;
        return mergeWithBuiltinStaff(migrated);
      }
      return mergeWithBuiltinStaff(BUILTIN_STAFF);
    } catch {
      return mergeWithBuiltinStaff(BUILTIN_STAFF);
    }
  });

  // State Konfigurasi Google Spreadsheet
  const [sheetConfig, setSheetConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SHEET_CONFIG);
      return saved
        ? JSON.parse(saved)
        : {
            webhookUrl: '',
            sheetViewUrl: '',
            autoSync: true,
            lastSyncedAt: null
          };
    } catch {
      return {
        webhookUrl: '',
        sheetViewUrl: '',
        autoSync: true,
        lastSyncedAt: null
      };
    }
  });

  // State Database Kreator Real (TANPA DATA DUMMY - Murni dari Google Spreadsheet)
  const [creators, setCreators] = useState(() => {
    try {
      const cfgRaw = localStorage.getItem(STORAGE_KEYS.SHEET_CONFIG);
      const cfg = cfgRaw ? JSON.parse(cfgRaw) : null;
      if (!cfg?.webhookUrl) return [];
      const saved = localStorage.getItem(STORAGE_KEYS.CREATORS);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.map(normalizeCreatorRecord) : [];
    } catch {
      return [];
    }
  });

  // State Kalender Affiliate & KOL Real (TANPA DATA DUMMY - Murni dari Google Spreadsheet)
  const [calendarEvents, setCalendarEvents] = useState(() => {
    try {
      const cfgRaw = localStorage.getItem(STORAGE_KEYS.SHEET_CONFIG);
      const cfg = cfgRaw ? JSON.parse(cfgRaw) : null;
      if (!cfg?.webhookUrl) return [];
      const saved = localStorage.getItem(STORAGE_KEYS.CALENDAR);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // State Form Login
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // State Navigasi & Notifikasi
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showGuideBanner, setShowGuideBanner] = useState(true);
  const [toast, setToast] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isFetchingSheet, setIsFetchingSheet] = useState(false);
  const [sheetFetchError, setSheetFetchError] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // State Periode Cut-off Laporan Direksi PDF (Tanggal 25 s/d 24 Bulan Berikutnya)
  const [reportCutoffAnchor, setReportCutoffAnchor] = useState(() => {
    const now = new Date();
    if (now.getDate() >= 25) {
      return { year: now.getFullYear(), month: now.getMonth() };
    }
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return { year: prev.getFullYear(), month: prev.getMonth() };
  });
  const [reportExecutiveNotes, setReportExecutiveNotes] = useState('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // State Filter Waktu Ringkasan Dashboard
  const [timeframe, setTimeframe] = useState('month'); // 'day' | 'week' | 'month' | 'year'

  // State Filter & Mode Tampilan Database Kreator
  const [dbViewMode, setDbViewMode] = useState('table'); // 'table' | 'grid' | 'kanban'
  const [dbSearch, setDbSearch] = useState('');
  const [dbTypeFilter, setDbTypeFilter] = useState('ALL');
  const [dbPlatformFilter, setDbPlatformFilter] = useState('ALL');
  const [dbStatusFilter, setDbStatusFilter] = useState('ALL');
  const [dbBoostFilter, setDbBoostFilter] = useState('ALL');

  // State Filter & Tampilan Menu List Tag Kreator
  const [tagListSearch, setTagListSearch] = useState('');
  const [tagListPlatform, setTagListPlatform] = useState('ALL');
  const [tagListType, setTagListType] = useState('ALL');
  const [tagListViewMode, setTagListViewMode] = useState('table'); // 'table' | 'grid'

  // State Filter & Tampilan Menu List Kategori Kreator
  const [catListSearch, setCatListSearch] = useState('');
  const [catListPlatform, setCatListPlatform] = useState('ALL');
  const [catListType, setCatListType] = useState('ALL');
  const [catListViewMode, setCatListViewMode] = useState('table'); // 'table' | 'grid'

  // State Modal Profil 360°, Edit Kreator & Hapus Kreator
  const [selectedCreatorId, setSelectedCreatorId] = useState(null);
  const [editingCreator, setEditingCreator] = useState(null);
  const [confirmDeleteCreator, setConfirmDeleteCreator] = useState(null);

  // State Reminder SLA 14 Hari & Warning Popup KOL Berbayar
  const [paidKolWarningOpen, setPaidKolWarningOpen] = useState(false);
  const [hasConnectedSheet, setHasConnectedSheet] = useState(false);
  const [reminderFilter, setReminderFilter] = useState('ALL'); // 'ALL' | 'PAID_KOL' | 'AFFILIATE'
  const lastAlertedPaidSignatureRef = useRef('');

  // State Form Input Kreator Baru
  const createEmptyCreatorForm = (
    defaultTag = 'Baru Kerjasama',
    defaultCategory = 'Belum Reach Out'
  ) => ({
    username: '',
    fullName: '',
    gender: 'Wanita',
    affiliateLevel: 1,
    managementType: 'Perorangan',
    agencyName: '',
    city: '',
    whatsapp: '',
    email: '',
    shippingAddress: '',
    platform: 'TikTok',
    secondaryPlatform: '',
    niche: NICHES[0],
    followers: '',
    avgViews: '',
    engagementRate: '',
    type: 'Affiliate',
    commissionRate: 12,
    estMonthlyGmv: '',
    gmvHistory: getRecent3MonthLabels().map((lbl) => ({
      label: lbl,
      amount: ''
    })),
    rateCard: '',
    sampleProducts: [''],
    sampleProduct: '',
    sampleStatus: 'Baru Terdaftar',
    category: KATEGORI_PIPELINE.includes(defaultCategory)
      ? defaultCategory
      : 'Belum Reach Out',
    rating: 4,
    isFavorite: false,
    tags: defaultTag ? [defaultTag] : ['Baru Kerjasama'],
    notes: '',
    sowType: 'Video',
    videoCount: 1,
    videoItems: [
      {
        videoLink: '',
        boostCode: '',
        isBoosted: false,
        boostedAt: null,
        postDate: '',
        postTime: ''
      }
    ],
    liveCount: 0,
    liveItems: []
  });

  const prepareCreatorForEdit = (creator) => {
    const norm = normalizeCreatorRecord(creator);
    return {
      ...norm,
      sampleProducts:
        Array.isArray(norm.sampleProducts) && norm.sampleProducts.length > 0
          ? [...norm.sampleProducts]
          : [''],
      gmvHistory:
        Array.isArray(norm.gmvHistory) && norm.gmvHistory.length === 3
          ? norm.gmvHistory.map((g) => ({ ...g }))
          : getRecent3MonthLabels(norm.createdAt).map((lbl) => ({
              label: lbl,
              amount: 0
            }))
    };
  };

  const [creatorForm, setCreatorForm] = useState(createEmptyCreatorForm);

  // State AI Smart Paste Screenshot Profil
  const [aiScanState, setAiScanState] = useState({
    isScanning: false,
    previewUrl: '',
    extractedSummary: null,
    error: ''
  });
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const screenshotInputRef = useRef(null);

  // State Manajemen Staff (Super Admin)
  const [staffForm, setStaffForm] = useState({
    id: null,
    name: '',
    username: '',
    password: '',
    monthlyTarget: 1500,
    isBuiltIn: false
  });
  const [confirmDeleteStaff, setConfirmDeleteStaff] = useState(null);

  // State Kalender Bulanan (Semua Role)
  const todayDateKey = useMemo(() => formatDateObjToKey(new Date()), []);
  const [calendarMonthDate, setCalendarMonthDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(() =>
    formatDateObjToKey(new Date())
  );
  const [calendarTypeFilter, setCalendarTypeFilter] = useState('ALL');
  const [calendarSearch, setCalendarSearch] = useState('');
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [confirmDeleteScheduleId, setConfirmDeleteScheduleId] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({
    id: null,
    source: 'calendar',
    sowIndex: null,
    creatorId: '',
    customUsername: '',
    platform: 'TikTok',
    type: 'Video',
    date: formatDateObjToKey(new Date()),
    endDate: formatDateObjToKey(new Date()),
    time: '19:00',
    title: '',
    promoDetail: '',
    promoColor: 'indigo',
    exclusivity: 'Exclusive',
    videoLink: '',
    status: 'Terjadwal'
  });

  const isSuperAdmin = currentUser?.role === 'superadmin';

  // --- PERSISTENSI LOCALSTORAGE ---
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.SESSION);
      }
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(staffList));
    } catch (e) {
      console.error(e);
    }
  }, [staffList]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CREATORS, JSON.stringify(creators));
    } catch (e) {
      console.error(e);
    }
  }, [creators]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SHEET_CONFIG, JSON.stringify(sheetConfig));
    } catch (e) {
      console.error(e);
    }
  }, [sheetConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CALENDAR, JSON.stringify(calendarEvents));
    } catch (e) {
      console.error(e);
    }
  }, [calendarEvents]);

  // Helper Toast Notifikasi
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
  };

  const copyTextToClipboard = async (text, label = 'Teks') => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} berhasil disalin!`, 'success');
    } catch {
      showToast(`Gagal menyalin ${label}.`, 'warning');
    }
  };

  // --- SINKRONISASI 2 ARAH REALTIME DENGAN GOOGLE SPREADSHEET ---
  const formatCreatorForSheet = (c) => {
    const videoSummary = (c.videoItems || [])
      .map(
        (v, i) =>
          `V${i + 1}: ${v.videoLink || '-'} | Boost: ${v.boostCode || '-'} [${
            v.isBoosted ? 'SUDAH BOOST ADS' : 'BELUM BOOST'
          }]`
      )
      .join(' ; ');

    const liveSummary = (c.liveItems || [])
      .map(
        (l, i) =>
          `L${i + 1}: ${l.liveDate || '-'} ${l.liveTime || '-'} (${l.exclusivity || 'Exclusive'})`
      )
      .join(' ; ');

    return {
      ...c,
      videoSummary,
      liveSummary
    };
  };

  // Tarik semua data real (Kreator & Kalender) langsung dari Google Spreadsheet
  const fetchFromGoogleSheet = useCallback(
    async (silent = false, customUrl = '') => {
      const targetUrl = (customUrl || sheetConfig.webhookUrl || '').trim();
      if (!targetUrl) {
        setCreators([]);
        setCalendarEvents([]);
        setHasConnectedSheet(false);
        lastAlertedPaidSignatureRef.current = '';
        if (!silent) {
          showToast('Hubungkan Web App URL Google Apps Script terlebih dahulu.', 'warning');
        }
        return;
      }

      setIsFetchingSheet(true);
      setSheetFetchError('');
      try {
        const sep = targetUrl.includes('?') ? '&' : '?';
        const response = await fetch(`${targetUrl}${sep}action=readAll&t=${Date.now()}`, {
          method: 'GET',
          redirect: 'follow'
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        if (result && result.status === 'ok') {
          const realCreators = Array.isArray(result.creators)
            ? result.creators.map(normalizeCreatorRecord)
            : [];
          const realCalendar = Array.isArray(result.calendar) ? result.calendar : [];

          setCreators(realCreators);
          setCalendarEvents(realCalendar);
          setHasConnectedSheet(true);
          setSheetConfig((prev) => ({ ...prev, lastSyncedAt: Date.now() }));

          if (!silent) {
            showToast(
              `Data real berhasil ditarik dari Google Spreadsheet (${realCreators.length} Kreator & ${realCalendar.length} Jadwal)!`,
              'success'
            );
          }
        } else {
          throw new Error('Format respons Spreadsheet belum sesuai');
        }
      } catch (err) {
        console.error(err);
        setSheetFetchError(
          'Gagal membaca data dari Google Spreadsheet. Pastikan Apps Script sudah memakai kode terbaru (mendukung doGet) dan di-deploy dengan akses "Anyone".'
        );
        if (!silent) {
          showToast(
            'Gagal menarik data dari Spreadsheet. Periksa URL Web App & pastikan script terbaru sudah di-deploy (Anyone).',
            'warning'
          );
        }
      } finally {
        setIsFetchingSheet(false);
      }
    },
    [sheetConfig.webhookUrl]
  );

  // Auto-fetch saat aplikasi dibuka / login / URL Spreadsheet berubah + polling realtime
  useEffect(() => {
    const cleanUrl = (sheetConfig.webhookUrl || '').trim();
    if (!cleanUrl) {
      setCreators([]);
      setCalendarEvents([]);
      return;
    }

    fetchFromGoogleSheet(true, cleanUrl);

    if (!sheetConfig.autoSync) return;
    const intervalId = setInterval(() => {
      fetchFromGoogleSheet(true, cleanUrl);
    }, 30000);

    return () => clearInterval(intervalId);
  }, [sheetConfig.webhookUrl, sheetConfig.autoSync, fetchFromGoogleSheet]);

  const pushToGoogleSheet = async (recordsToPush, silent = false) => {
    if (!sheetConfig.webhookUrl) {
      if (!silent) {
        showToast('Masukkan Web App URL Google Apps Script terlebih dahulu.', 'warning');
      }
      return;
    }
    setIsSyncing(true);
    try {
      const list = Array.isArray(recordsToPush) ? recordsToPush : [recordsToPush];
      await fetch(sheetConfig.webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'upsertCreators',
          source: 'Wahyu AI',
          records: list.map(formatCreatorForSheet)
        })
      });
      setSheetConfig((prev) => ({ ...prev, lastSyncedAt: Date.now() }));
      if (!silent) {
        showToast(`Berhasil menyinkronkan ${list.length} data ke Google Spreadsheet!`, 'success');
      }
    } catch (err) {
      console.error(err);
      if (!silent) {
        showToast('Gagal menghubungi URL Webhook Google Spreadsheet.', 'warning');
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const deleteCreatorFromGoogleSheet = async (creator) => {
    if (!sheetConfig.webhookUrl || !creator) return;
    setIsSyncing(true);
    try {
      await fetch(sheetConfig.webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'deleteCreator',
          id: creator.id,
          username: creator.username
        })
      });
      setSheetConfig((prev) => ({ ...prev, lastSyncedAt: Date.now() }));
    } catch (err) {
      console.error(err);
    } finally {
      setIsSyncing(false);
    }
  };

  const pushCalendarToGoogleSheet = async (eventsToPush) => {
    if (!sheetConfig.webhookUrl) return;
    try {
      const list = Array.isArray(eventsToPush) ? eventsToPush : [eventsToPush];
      await fetch(sheetConfig.webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'upsertCalendar',
          records: list
        })
      });
      setSheetConfig((prev) => ({ ...prev, lastSyncedAt: Date.now() }));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteCalendarFromGoogleSheet = async (scheduleId) => {
    if (!sheetConfig.webhookUrl || !scheduleId) return;
    try {
      await fetch(sheetConfig.webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'deleteCalendar',
          id: scheduleId
        })
      });
      setSheetConfig((prev) => ({ ...prev, lastSyncedAt: Date.now() }));
    } catch (err) {
      console.error(err);
    }
  };

  // Export CSV kompatibel Google Sheets / Excel
  const handleExportCSV = () => {
    const headers = [
      'Username',
      'Nama Lengkap',
      'Kategori Tahapan',
      'Level Affiliate',
      'Tipe Manajemen',
      'Nama Agency',
      'Tag Status Kreator',
      'Gender',
      'Kota',
      'WhatsApp',
      'Platform',
      'Niche',
      'Followers',
      'Avg Views',
      'ER (%)',
      'Skema',
      'Rate Card',
      'Est GMV Bulanan',
      'GMV 3 Bulan Terakhir',
      'Status Approval',
      'Daftar Produk Sample',
      'Tahap Sample',
      'Tipe SOW',
      'Detail Video & Status Boost Ads',
      'Detail Jadwal Live',
      'Alamat Pengiriman',
      'Diinput Oleh',
      'Tanggal Input'
    ];

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = creators.map((c) => {
      const formatted = formatCreatorForSheet(c);
      const gmv3Summary = (c.gmvHistory || [])
        .map((g) => `${g.label}: ${formatRupiah(g.amount || 0)}`)
        .join(' | ');
      return [
        c.username,
        c.fullName,
        c.category || 'Belum Reach Out',
        `Level ${c.affiliateLevel || 1}`,
        c.managementType || 'Perorangan',
        c.managementType === 'Agency' ? c.agencyName || '-' : '-',
        (c.tags || []).join(', ') || '-',
        c.gender,
        c.city,
        c.whatsapp,
        c.platform,
        c.niche,
        c.followers,
        c.avgViews,
        c.engagementRate,
        c.type,
        c.rateCard,
        c.estMonthlyGmv,
        c.type === 'KOL Berbayar' ? gmv3Summary : '-',
        c.status,
        (c.sampleProducts || []).join(', ') || c.sampleProduct || '-',
        c.sampleStatus,
        c.sowType,
        formatted.videoSummary,
        formatted.liveSummary,
        c.shippingAddress,
        c.createdByName,
        formatDateTimeShort(c.createdAt)
      ]
        .map(escapeCsv)
        .join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wahyu-ai-database-${formatDateObjToKey(new Date())}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('File CSV Database Wahyu AI berhasil diunduh!', 'success');
  };

  // --- AUTENTIKASI LOGIN & LOGOUT ---
  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');
    const u = loginUsername.trim();
    const p = loginPassword;

    if (u.toLowerCase() === 'admin' && p === 'andreaberkatabadi22') {
      setCurrentUser({
        id: 'superadmin',
        username: 'admin',
        name: 'Super Admin Wahyu AI',
        role: 'superadmin'
      });
      setLoginUsername('');
      setLoginPassword('');
      setActiveTab('dashboard');
      showToast('Selamat datang kembali, Super Admin Wahyu AI!', 'success');
      return;
    }

    const foundStaff = staffList.find(
      (s) => s.username.toLowerCase() === u.toLowerCase() && s.password === p
    );
    if (foundStaff) {
      setCurrentUser({
        id: foundStaff.id,
        username: foundStaff.username,
        name: foundStaff.name,
        role: 'staff'
      });
      setLoginUsername('');
      setLoginPassword('');
      setActiveTab('dashboard');
      showToast(`Halo ${foundStaff.name}, selamat bertugas di Wahyu AI!`, 'success');
      return;
    }

    setLoginError('Username atau password salah. Silakan periksa kembali.');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedCreatorId(null);
    setEditingCreator(null);
  };

  // --- DETEKSI ANTI-DOUBLE USERNAME OTOMATIS ---
  const duplicateCreatorMatch = useMemo(() => {
    const cleanInput = normalizeUsername(creatorForm.username);
    if (!cleanInput) return null;
    return creators.find((c) => normalizeUsername(c.username) === cleanInput) || null;
  }, [creatorForm.username, creators]);

  const editDuplicateMatch = useMemo(() => {
    if (!editingCreator) return null;
    const cleanInput = normalizeUsername(editingCreator.username);
    if (!cleanInput) return null;
    return (
      creators.find(
        (c) => c.id !== editingCreator.id && normalizeUsername(c.username) === cleanInput
      ) || null
    );
  }, [editingCreator, creators]);

  // --- PROSES GAMBAR SCREENSHOT PROFIL DENGAN WAHYU AI ---
  const processPastedProfileImage = useCallback(
    async (imageFile) => {
      if (!imageFile || !imageFile.type.startsWith('image/')) {
        showToast('File yang ditempel harus berupa gambar screenshot (PNG/JPG/WebP).', 'warning');
        return;
      }

      try {
        const { previewUrl, mimeType, base64 } = await fileToBase64Data(imageFile);
        setAiScanState({
          isScanning: true,
          previewUrl,
          extractedSummary: null,
          error: ''
        });

        const data = await extractProfileFromImageWithAI(base64, mimeType);

        const cleanHandle = normalizeUsername(data.username || '');
        const formattedUname = cleanHandle ? `@${cleanHandle}` : '';
        const matchedPlatform = PLATFORMS.find(
          (p) => p.toLowerCase() === String(data.platform || '').trim().toLowerCase()
        );
        const matchedNiche = NICHES.find(
          (n) => n.toLowerCase() === String(data.niche || '').trim().toLowerCase()
        );
        const validGenders = ['Wanita', 'Pria', 'Pasangan / Family'];
        const matchedGender = validGenders.find(
          (g) => g.toLowerCase() === String(data.gender || '').trim().toLowerCase()
        );

        const followersNum = Number(data.followers) || 0;
        const likesNum = Number(data.totalLikes) || 0;
        const followingNum = Number(data.following) || 0;
        const avgViewsNum = Number(data.avgViews) || 0;
        const erNum = Number(data.engagementRate) || 0;
        const bioText = String(data.bio || '').trim();

        const extraNotesParts = [];
        if (bioText) extraNotesParts.push(`Bio: "${bioText}"`);
        if (likesNum > 0) extraNotesParts.push(`Total Likes: ${formatCompactNumber(likesNum)}`);
        if (followingNum > 0) extraNotesParts.push(`Following: ${followingNum}`);
        const autoNoteLine =
          extraNotesParts.length > 0 ? `[Scan Wahyu AI] ${extraNotesParts.join(' • ')}` : '';

        const filledFields = [];
        if (formattedUname) filledFields.push(`Username (${formattedUname})`);
        if (data.fullName) filledFields.push(`Nama (${data.fullName})`);
        if (matchedPlatform) filledFields.push(`Platform (${matchedPlatform})`);
        if (followersNum > 0)
          filledFields.push(`Followers (${followersNum.toLocaleString('id-ID')})`);
        if (likesNum > 0) filledFields.push(`Likes (${formatCompactNumber(likesNum)})`);
        if (matchedNiche) filledFields.push(`Niche (${matchedNiche})`);
        if (data.whatsapp) filledFields.push(`WA (${data.whatsapp})`);
        if (data.email) filledFields.push(`Email (${data.email})`);
        if (data.city) filledFields.push(`Kota (${data.city})`);
        if (bioText) filledFields.push('Bio Profil');

        setCreatorForm((prev) => ({
          ...prev,
          username: formattedUname || prev.username,
          fullName: (data.fullName || '').trim() || prev.fullName,
          platform: matchedPlatform || prev.platform,
          niche: matchedNiche || prev.niche,
          gender: matchedGender || prev.gender,
          followers: followersNum > 0 ? followersNum : prev.followers,
          avgViews: avgViewsNum > 0 ? avgViewsNum : prev.avgViews,
          engagementRate: erNum > 0 ? erNum : prev.engagementRate,
          whatsapp: (data.whatsapp || '').trim() || prev.whatsapp,
          email: (data.email || '').trim() || prev.email,
          city: (data.city || '').trim() || prev.city,
          notes: autoNoteLine
            ? prev.notes
              ? `${autoNoteLine}\n${prev.notes}`
              : autoNoteLine
            : prev.notes
        }));

        setAiScanState({
          isScanning: false,
          previewUrl,
          extractedSummary: {
            fields: filledFields,
            bio: bioText,
            totalLikes: likesNum
          },
          error: ''
        });

        showToast(
          `✨ Wahyu AI berhasil mengisi ${filledFields.length} data profil dari screenshot!`,
          'success'
        );
      } catch (err) {
        console.error(err);
        setAiScanState((prev) => ({
          ...prev,
          isScanning: false,
          error: 'Gagal membaca gambar screenshot. Pastikan gambar jelas lalu coba paste ulang.'
        }));
        showToast('Gagal menganalisis gambar dengan AI. Silakan coba lagi.', 'warning');
      }
    },
    []
  );

  // Global Listener Paste (Ctrl+V / Cmd+V) saat berada di tab Input Affiliate / KOL
  useEffect(() => {
    if (activeTab !== 'input' || !currentUser) return;

    const handleWindowPaste = (e) => {
      const clipboardItems = e.clipboardData?.items;
      if (!clipboardItems) return;
      for (let i = 0; i < clipboardItems.length; i++) {
        const item = clipboardItems[i];
        if (item.type && item.type.startsWith('image/')) {
          e.preventDefault();
          const blob = item.getAsFile();
          if (blob) {
            processPastedProfileImage(blob);
          }
          break;
        }
      }
    };

    window.addEventListener('paste', handleWindowPaste);
    return () => window.removeEventListener('paste', handleWindowPaste);
  }, [activeTab, currentUser, processPastedProfileImage]);

  const handleReadClipboardButton = async () => {
    try {
      if (!navigator.clipboard || !navigator.clipboard.read) {
        showToast('Tekan langsung Ctrl + V (atau Cmd + V) pada keyboard untuk paste gambar!', 'warning');
        return;
      }
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imageType = item.types.find((t) => t.startsWith('image/'));
        if (imageType) {
          const blob = await item.getType(imageType);
          processPastedProfileImage(new File([blob], 'pasted-profile.png', { type: imageType }));
          return;
        }
      }
      showToast('Tidak ditemukan gambar di clipboard. Screenshot profil dulu lalu tekan Ctrl + V.', 'warning');
    } catch {
      showToast('Tekan langsung tombol Ctrl + V (atau Cmd + V) di halaman ini untuk menempel screenshot!', 'warning');
    }
  };

  // --- SIMPAN KREATOR BARU ---
  const handleSubmitCreator = (e) => {
    e.preventDefault();
    if (!sheetConfig.webhookUrl) {
      showToast(
        'Hubungkan URL Google Spreadsheet terlebih dahulu di menu Google Spreadsheet agar data real langsung tersimpan!',
        'warning'
      );
      setActiveTab('sheets');
      return;
    }
    const cleanUname = normalizeUsername(creatorForm.username);
    if (!cleanUname) {
      showToast('Username kreator wajib diisi!', 'warning');
      return;
    }
    if (duplicateCreatorMatch) {
      showToast(
        `Ditolak otomatis: Username ${duplicateCreatorMatch.username} sudah ada di database!`,
        'warning'
      );
      return;
    }

    if (creatorForm.managementType === 'Agency' && !String(creatorForm.agencyName || '').trim()) {
      showToast('Nama Agency wajib diisi ketika memilih kategori Agency!', 'warning');
      return;
    }

    const cleanSamples = (creatorForm.sampleProducts || [])
      .map((item) => String(item || '').trim())
      .filter(Boolean);

    const isPaidKol = creatorForm.type === 'KOL Berbayar';
    const cleanGmvHistory = (creatorForm.gmvHistory || []).map((g, idx) => ({
      label: String(g?.label || getRecent3MonthLabels()[idx]),
      amount: Number(g?.amount) || 0
    }));
    const avgGmvFrom3Months =
      cleanGmvHistory.length > 0
        ? Math.round(
            cleanGmvHistory.reduce((sum, g) => sum + (Number(g.amount) || 0), 0) /
              cleanGmvHistory.length
          )
        : 0;

    const newRecord = normalizeCreatorRecord({
      ...creatorForm,
      id: `cr-${Date.now()}`,
      username: cleanUname,
      sampleProducts: cleanSamples,
      sampleProduct: cleanSamples.join(', '),
      gmvHistory: cleanGmvHistory,
      estMonthlyGmv:
        isPaidKol && avgGmvFrom3Months > 0
          ? avgGmvFrom3Months
          : Number(creatorForm.estMonthlyGmv) || 0,
      status: isPaidKol && !isSuperAdmin ? 'Pending Review' : 'Approved',
      createdBy: currentUser?.username || 'admin',
      createdByName: currentUser?.name || 'Super Admin Wahyu AI',
      createdAt: Date.now()
    });

    setCreators((prev) => [newRecord, ...prev]);

    if (sheetConfig.webhookUrl) {
      pushToGoogleSheet(newRecord, true);
    }

    setCreatorForm(createEmptyCreatorForm());
    setAiScanState({
      isScanning: false,
      previewUrl: '',
      extractedSummary: null,
      error: ''
    });

    showToast(
      isPaidKol && !isSuperAdmin
        ? `Pengajuan KOL Berbayar ${newRecord.username} berhasil dikirim ke Super Admin!`
        : `Data ${newRecord.username} berhasil disimpan ke Database & Google Spreadsheet!`,
      'success'
    );
    setActiveTab('database');
  };

  // --- HELPER UPDATE CEPAT DATA KREATOR ---
  const handleQuickUpdateCreator = (targetCreator, patch, successMsg = '') => {
    if (!targetCreator) return;
    let updatedRecord = null;
    setCreators((prev) =>
      prev.map((item) => {
        if (item.id !== targetCreator.id) return item;
        updatedRecord = normalizeCreatorRecord({ ...item, ...patch });
        return updatedRecord;
      })
    );

    if (updatedRecord && sheetConfig.webhookUrl) {
      pushToGoogleSheet(updatedRecord, true);
    }

    if (successMsg) {
      showToast(successMsg, 'success');
    }
  };

  // --- SIMPAN PERUBAHAN EDIT PROFIL & SOW KREATOR ---
  const handleSaveEditedCreator = (e) => {
    e.preventDefault();
    if (!editingCreator) return;
    const cleanUname = normalizeUsername(editingCreator.username);
    if (!cleanUname) {
      showToast('Username kreator wajib diisi!', 'warning');
      return;
    }
    if (editDuplicateMatch) {
      showToast(
        `Username ${editDuplicateMatch.username} sudah dipakai oleh ${editDuplicateMatch.fullName}!`,
        'warning'
      );
      return;
    }

    const cleanSamples = (editingCreator.sampleProducts || [])
      .map((item) => String(item || '').trim())
      .filter(Boolean);

    const updatedRecord = normalizeCreatorRecord({
      ...editingCreator,
      username: cleanUname,
      sampleProducts: cleanSamples,
      sampleProduct: cleanSamples.join(', ')
    });

    setCreators((prev) =>
      prev.map((item) => (item.id === updatedRecord.id ? updatedRecord : item))
    );

    if (sheetConfig.webhookUrl) {
      pushToGoogleSheet(updatedRecord, true);
    }

    setEditingCreator(null);
    showToast(`Profil ${updatedRecord.username} berhasil diperbarui!`, 'success');
  };

  // --- KEPUTUSAN REVIEW KOL BERBAYAR (SUPER ADMIN) ---
  const handleReviewDecision = (targetCreator, decisionStatus, note = '') => {
    handleQuickUpdateCreator(
      targetCreator,
      {
        status: decisionStatus,
        reviewNote: note
      },
      decisionStatus === 'Approved'
        ? `KOL Berbayar ${targetCreator.username} telah disetujui!`
        : `Pengajuan KOL Berbayar ${targetCreator.username} ditolak.`
    );
  };

  // --- TOGGLE TANDA VIDEO SUDAH BOOST ADS (SUPER ADMIN) ---
  const handleToggleVideoBoostSuperAdmin = (targetCreator, videoIdx) => {
    if (!isSuperAdmin || !targetCreator) return;
    const nextVideos = (targetCreator.videoItems || []).map((v, idx) =>
      idx === videoIdx
        ? {
            ...v,
            isBoosted: !v.isBoosted,
            boostedAt: !v.isBoosted ? Date.now() : null
          }
        : v
    );
    const toggledItem = nextVideos[videoIdx];
    handleQuickUpdateCreator(
      targetCreator,
      { videoItems: nextVideos },
      toggledItem?.isBoosted
        ? `⚡ Video #${videoIdx + 1} (${targetCreator.username}) ditandai SUDAH Boost Ads!`
        : `Tanda Boost Ads pada Video #${videoIdx + 1} (${targetCreator.username}) dibatalkan.`
    );
  };

  // --- SIMPAN AKUN STAFF / TARGET BULANAN (SUPER ADMIN) ---
  const handleSaveStaff = (e) => {
    e.preventDefault();
    if (!isSuperAdmin) return;

    const cleanName = String(staffForm.name || '').trim();
    const cleanUsername = String(staffForm.username || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '');
    const cleanPassword = String(staffForm.password || '').trim();
    const targetNum = Math.max(1, Number(staffForm.monthlyTarget) || 1500);

    if (!cleanName || !cleanUsername || !cleanPassword) {
      showToast('Nama profil, username, dan password staff wajib diisi!', 'warning');
      return;
    }

    if (staffForm.id) {
      setStaffList((prev) =>
        mergeWithBuiltinStaff(
          prev.map((st) =>
            st.id === staffForm.id
              ? {
                  ...st,
                  name: cleanName,
                  username: st.isBuiltIn ? st.username : cleanUsername,
                  password: st.isBuiltIn ? st.password : cleanPassword,
                  monthlyTarget: targetNum
                }
              : st
          )
        )
      );
      showToast(`Profil & target bulanan ${cleanName} berhasil diperbarui!`, 'success');
    } else {
      const exists = staffList.some(
        (s) => s.username.toLowerCase() === cleanUsername || cleanUsername === 'admin'
      );
      if (exists) {
        showToast(`Username "${cleanUsername}" sudah digunakan akun lain!`, 'warning');
        return;
      }
      const newStaff = {
        id: `stf-${Date.now()}`,
        name: cleanName,
        username: cleanUsername,
        password: cleanPassword,
        monthlyTarget: targetNum,
        isBuiltIn: false
      };
      setStaffList((prev) => mergeWithBuiltinStaff([...prev, newStaff]));
      showToast(`Akun staff baru "${cleanName}" berhasil ditambahkan!`, 'success');
    }

    setStaffForm({
      id: null,
      name: '',
      username: '',
      password: '',
      monthlyTarget: 1500,
      isBuiltIn: false
    });
  };

  // --- HANDLER NAVIGASI & CRUD KALENDER AFFILIATE / KOL / PROMO ---
  const handlePrevMonth = () => {
    setCalendarMonthDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCalendarMonthDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  const handleGoToToday = () => {
    const now = new Date();
    setCalendarMonthDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedCalendarDate(formatDateObjToKey(now));
  };

  const openAddScheduleModal = (dateKey, defaultType = 'Video') => {
    const targetDate = dateKey || selectedCalendarDate || todayDateKey;
    const isPromoType = defaultType === 'Promo';
    const firstCreator = creators[0];

    setScheduleForm({
      id: null,
      source: 'calendar',
      sowIndex: null,
      creatorId: isPromoType
        ? 'ALL_CREATORS'
        : firstCreator
        ? firstCreator.id
        : 'MANUAL',
      customUsername: '',
      platform: isPromoType
        ? 'Semua Platform'
        : firstCreator
        ? firstCreator.platform
        : 'TikTok',
      type: defaultType,
      date: targetDate,
      endDate: isPromoType ? addDaysToDateKey(targetDate, 2) : targetDate,
      time: isPromoType ? '00:00' : '19:00',
      title: '',
      promoDetail: '',
      promoColor: 'indigo',
      exclusivity: 'Exclusive',
      videoLink: '',
      status: isPromoType ? 'Promo Aktif' : 'Terjadwal'
    });
    setScheduleModalOpen(true);
  };

  const openEditScheduleModal = (ev) => {
    const parsed = ev.type === 'Promo' ? parsePromoEventMeta(ev) : ev;
    const matchedCreator = parsed.creatorId
      ? creators.find((c) => c.id === parsed.creatorId)
      : null;

    setScheduleForm({
      id: parsed.id,
      source: parsed.source || 'calendar',
      sowIndex: parsed.sowIndex ?? null,
      creatorId:
        parsed.type === 'Promo' && !matchedCreator
          ? 'ALL_CREATORS'
          : matchedCreator
          ? matchedCreator.id
          : 'MANUAL',
      customUsername: matchedCreator ? '' : parsed.username || '',
      platform: parsed.platform || 'TikTok',
      type: parsed.type || 'Video',
      date: parsed.date || selectedCalendarDate,
      endDate: parsed.endDate || parsed.date || selectedCalendarDate,
      time: parsed.time || '19:00',
      title: parsed.title || '',
      promoDetail: parsed.promoDetail || '',
      promoColor: parsed.promoColor || 'indigo',
      exclusivity: parsed.exclusivity || 'Exclusive',
      videoLink: parsed.videoLink || '',
      status:
        parsed.status || (parsed.type === 'Promo' ? 'Promo Aktif' : 'Terjadwal')
    });
    setScheduleModalOpen(true);
  };

  const handleSaveSchedule = (e) => {
    e.preventDefault();
    const isPromo = scheduleForm.type === 'Promo';

    if (isPromo && !isSuperAdmin) {
      showToast('Hanya Super Admin yang dapat membuat atau mengubah Promo.', 'warning');
      return;
    }

    // Jika mengedit jadwal yang terhubung langsung dengan SOW Kreator
    if (scheduleForm.source === 'sow' && scheduleForm.creatorId) {
      const targetCreator = creators.find((c) => c.id === scheduleForm.creatorId);
      if (targetCreator) {
        if (scheduleForm.type === 'Video') {
          const updatedVideos = (targetCreator.videoItems || []).map((v, idx) =>
            idx === scheduleForm.sowIndex
              ? {
                  ...v,
                  postDate: scheduleForm.date,
                  postTime: scheduleForm.time,
                  videoLink: scheduleForm.videoLink
                }
              : v
          );
          handleQuickUpdateCreator(
            targetCreator,
            { videoItems: updatedVideos },
            `Jadwal SOW Video ${targetCreator.username} diperbarui!`
          );
        } else if (scheduleForm.type === 'Live') {
          const updatedLives = (targetCreator.liveItems || []).map((lv, idx) =>
            idx === scheduleForm.sowIndex
              ? {
                  ...lv,
                  liveDate: scheduleForm.date,
                  liveTime: scheduleForm.time,
                  exclusivity: scheduleForm.exclusivity,
                  status: scheduleForm.status
                }
              : lv
          );
          handleQuickUpdateCreator(
            targetCreator,
            { liveItems: updatedLives },
            `Jadwal SOW Live ${targetCreator.username} diperbarui!`
          );
        }
      }
      setScheduleModalOpen(false);
      return;
    }

    // Resolusi identitas kreator / target promo
    let resolvedUsername = '';
    let resolvedFullName = '';
    let resolvedCreatorId = '';
    let resolvedPlatform = scheduleForm.platform || 'TikTok';

    if (isPromo && scheduleForm.creatorId === 'ALL_CREATORS') {
      resolvedUsername = 'Semua Kreator';
      resolvedFullName = 'Semua Kreator Affiliate & KOL';
      resolvedCreatorId = '';
    } else if (scheduleForm.creatorId && scheduleForm.creatorId !== 'MANUAL') {
      const found = creators.find((c) => c.id === scheduleForm.creatorId);
      if (found) {
        resolvedCreatorId = found.id;
        resolvedUsername = found.username;
        resolvedFullName = found.fullName;
        resolvedPlatform = found.platform;
      }
    } else {
      const cleanCustom = formatUsernameDisplay(scheduleForm.customUsername);
      if (!cleanCustom) {
        showToast('Username kreator wajib diisi!', 'warning');
        return;
      }
      resolvedUsername = cleanCustom;
      resolvedFullName = cleanCustom;
    }

    const validEndDate = isPromo
      ? scheduleForm.endDate && scheduleForm.endDate >= scheduleForm.date
        ? scheduleForm.endDate
        : scheduleForm.date
      : scheduleForm.date;

    const record = {
      id: scheduleForm.id || `cal-${Date.now()}`,
      date: scheduleForm.date,
      endDate: isPromo ? validEndDate : '',
      time: isPromo ? '00:00' : scheduleForm.time || '19:00',
      type: scheduleForm.type,
      creatorId: resolvedCreatorId,
      username: resolvedUsername,
      fullName: resolvedFullName,
      platform: resolvedPlatform,
      title:
        scheduleForm.title.trim() ||
        (scheduleForm.type === 'Live'
          ? `Sesi Live ${resolvedUsername}`
          : scheduleForm.type === 'Promo'
          ? `Campaign Promo ${resolvedUsername}`
          : `Post Video ${resolvedUsername}`),
      promoDetail: isPromo ? scheduleForm.promoDetail.trim() : '',
      promoColor: isPromo ? scheduleForm.promoColor || 'indigo' : '',
      exclusivity: isPromo
        ? `${validEndDate}||${scheduleForm.promoColor || 'indigo'}||${scheduleForm.promoDetail.trim()}`
        : scheduleForm.exclusivity || 'Exclusive',
      videoLink: scheduleForm.videoLink.trim(),
      status:
        scheduleForm.status || (isPromo ? 'Promo Aktif' : 'Terjadwal'),
      createdBy: currentUser?.username || 'admin',
      createdByName: currentUser?.name || 'Tim Wahyu AI'
    };

    if (scheduleForm.id) {
      setCalendarEvents((prev) =>
        prev.map((item) => (item.id === record.id ? record : item))
      );
      showToast(
        isPromo
          ? 'Promo multi-hari berhasil diperbarui!'
          : 'Jadwal kalender berhasil diperbarui!',
        'success'
      );
    } else {
      setCalendarEvents((prev) => [record, ...prev]);
      showToast(
        isPromo
          ? 'Promo multi-hari berhasil ditambahkan ke kalender!'
          : 'Jadwal baru berhasil ditambahkan ke kalender!',
        'success'
      );
    }

    if (scheduleForm.date) {
      setSelectedCalendarDate(scheduleForm.date);
    }

    if (sheetConfig.webhookUrl) {
      pushCalendarToGoogleSheet(record);
    }

    setScheduleModalOpen(false);
  };

  const handleToggleScheduleStatus = (ev) => {
    const isPromo = ev.type === 'Promo';
    const isDone = ev.status === 'Sudah Tayang' || ev.status === 'Selesai';
    const nextStatus = isPromo
      ? isDone
        ? 'Promo Aktif'
        : 'Selesai'
      : isDone
      ? 'Terjadwal'
      : 'Sudah Tayang';

    if (ev.source === 'sow' && ev.creatorId) {
      const targetCreator = creators.find((c) => c.id === ev.creatorId);
      if (targetCreator && ev.type === 'Live') {
        const updatedLives = (targetCreator.liveItems || []).map((lv, idx) =>
          idx === ev.sowIndex ? { ...lv, status: nextStatus } : lv
        );
        handleQuickUpdateCreator(
          targetCreator,
          { liveItems: updatedLives },
          `Status Live ${targetCreator.username} diubah menjadi ${nextStatus}.`
        );
      } else {
        showToast(
          'Untuk menandai SOW Video sudah tayang, silakan lengkapi Link Video pada profil kreator.',
          'warning'
        );
      }
      return;
    }

    let updatedRecord = null;
    setCalendarEvents((prev) =>
      prev.map((item) => {
        if (item.id !== ev.id) return item;
        updatedRecord = { ...item, status: nextStatus };
        return updatedRecord;
      })
    );

    if (updatedRecord && sheetConfig.webhookUrl) {
      pushCalendarToGoogleSheet(updatedRecord);
    }
    showToast(`Status berhasil diubah menjadi "${nextStatus}".`, 'success');
  };

  const handleDeleteSchedule = (ev) => {
    if (ev.type === 'Promo' && !isSuperAdmin) {
      showToast('Hanya Super Admin yang dapat menghapus Promo.', 'warning');
      return;
    }

    if (ev.source === 'sow' && ev.creatorId) {
      const targetCreator = creators.find((c) => c.id === ev.creatorId);
      if (targetCreator) {
        if (ev.type === 'Video') {
          const updatedVideos = (targetCreator.videoItems || []).map((v, idx) =>
            idx === ev.sowIndex ? { ...v, postDate: '', postTime: '' } : v
          );
          handleQuickUpdateCreator(
            targetCreator,
            { videoItems: updatedVideos },
            `Jadwal tanggal SOW Video ${targetCreator.username} dikosongkan.`
          );
        } else if (ev.type === 'Live') {
          const updatedLives = (targetCreator.liveItems || []).map((lv, idx) =>
            idx === ev.sowIndex ? { ...lv, liveDate: '', liveTime: '' } : lv
          );
          handleQuickUpdateCreator(
            targetCreator,
            { liveItems: updatedLives },
            `Jadwal tanggal SOW Live ${targetCreator.username} dikosongkan.`
          );
        }
      }
      setConfirmDeleteScheduleId(null);
      return;
    }

    setCalendarEvents((prev) => prev.filter((item) => item.id !== ev.id));
    if (sheetConfig.webhookUrl) {
      deleteCalendarFromGoogleSheet(ev.id);
    }
    setConfirmDeleteScheduleId(null);
    showToast('Jadwal berhasil dihapus dari kalender.', 'success');
  };

  // --- KALKULASI ANALITIK DASHBOARD, FILTER DATABASE & KALENDER ---
  const filteredByTimeframeCreators = useMemo(() => {
    const now = new Date();
    return creators.filter((c) => {
      const created = new Date(c.createdAt || Date.now());
      if (timeframe === 'day') {
        return (
          created.getFullYear() === now.getFullYear() &&
          created.getMonth() === now.getMonth() &&
          created.getDate() === now.getDate()
        );
      }
      if (timeframe === 'week') {
        const diffMs = now.getTime() - created.getTime();
        return diffMs >= 0 && diffMs <= 7 * 24 * 60 * 60 * 1000;
      }
      if (timeframe === 'month') {
        return (
          created.getFullYear() === now.getFullYear() &&
          created.getMonth() === now.getMonth()
        );
      }
      if (timeframe === 'year') {
        return created.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [creators, timeframe]);

  const dashboardStats = useMemo(() => {
    const list = filteredByTimeframeCreators;
    const total = list.length;
    const affiliates = list.filter((c) => c.type === 'Affiliate').length;
    const paidApproved = list.filter(
      (c) => c.type === 'KOL Berbayar' && c.status === 'Approved'
    ).length;
    const pendingReview = creators.filter((c) => c.status === 'Pending Review').length;
    const totalReach = list.reduce((acc, c) => acc + (Number(c.followers) || 0), 0);
    const totalEstGmv = list.reduce((acc, c) => acc + (Number(c.estMonthlyGmv) || 0), 0);
    const avgEr =
      total > 0
        ? (
            list.reduce((acc, c) => acc + (Number(c.engagementRate) || 0), 0) / total
          ).toFixed(1)
        : '0.0';

    let totalVideos = 0;
    let boostedVideos = 0;
    list.forEach((c) => {
      (c.videoItems || []).forEach((v) => {
        totalVideos += 1;
        if (v.isBoosted) boostedVideos += 1;
      });
    });

    return {
      total,
      affiliates,
      paidApproved,
      pendingReview,
      totalReach,
      totalEstGmv,
      avgEr,
      totalVideos,
      boostedVideos
    };
  }, [filteredByTimeframeCreators, creators]);

  const staffMonthlyProgress = useMemo(() => {
    const now = new Date();
    return staffList
      .map((st) => {
        const achieved = creators.filter((c) => {
          const d = new Date(c.createdAt || Date.now());
          return (
            String(c.createdBy || '').toLowerCase() === st.username.toLowerCase() &&
            d.getFullYear() === now.getFullYear() &&
            d.getMonth() === now.getMonth() &&
            c.status !== 'Rejected'
          );
        }).length;
        const target = Math.max(1, Number(st.monthlyTarget) || 1500);
        const pct = Math.min(100, Math.round((achieved / target) * 100));
        return {
          ...st,
          achieved,
          target,
          pct
        };
      })
      .sort((a, b) => b.achieved - a.achieved);
  }, [staffList, creators]);

  const pendingKolList = useMemo(
    () => creators.filter((c) => c.type === 'KOL Berbayar' && c.status === 'Pending Review'),
    [creators]
  );

  // Kalkulasi Reminder SLA >= 14 Hari (Link Video / Schedule Live Belum Diinput)
  const overdueReminders = useMemo(() => {
    return creators
      .map(getCreatorOverdueReminder)
      .filter(Boolean)
      .sort((a, b) => {
        if (a.isPaidKol !== b.isPaidKol) return a.isPaidKol ? -1 : 1;
        return b.daysElapsed - a.daysElapsed;
      });
  }, [creators]);

  const overduePaidKolReminders = useMemo(
    () => overdueReminders.filter((item) => item.isPaidKol),
    [overdueReminders]
  );

  const overdueAffiliateReminders = useMemo(
    () => overdueReminders.filter((item) => !item.isPaidKol),
    [overdueReminders]
  );

  const filteredReminderItems = useMemo(() => {
    if (reminderFilter === 'PAID_KOL') return overduePaidKolReminders;
    if (reminderFilter === 'AFFILIATE') return overdueAffiliateReminders;
    return overdueReminders;
  }, [overdueReminders, overduePaidKolReminders, overdueAffiliateReminders, reminderFilter]);

  // Otomatis Munculkan Warning Popup KOL Berbayar >= 14 Hari Saat Terhubung Spreadsheet
  useEffect(() => {
    if (!currentUser || !hasConnectedSheet || !sheetConfig.webhookUrl) return;
    if (overduePaidKolReminders.length === 0) {
      lastAlertedPaidSignatureRef.current = '';
      return;
    }

    const signature = `${sheetConfig.webhookUrl}::${overduePaidKolReminders
      .map((r) => r.creator.id)
      .sort()
      .join(',')}`;

    if (lastAlertedPaidSignatureRef.current !== signature) {
      lastAlertedPaidSignatureRef.current = signature;
      setPaidKolWarningOpen(true);
    }
  }, [currentUser, hasConnectedSheet, sheetConfig.webhookUrl, overduePaidKolReminders]);

  const filteredDatabaseCreators = useMemo(() => {
    const q = dbSearch.trim().toLowerCase();
    return creators.filter((c) => {
      if (dbTypeFilter !== 'ALL' && c.type !== dbTypeFilter) return false;
      if (dbPlatformFilter !== 'ALL' && c.platform !== dbPlatformFilter) return false;
      if (dbStatusFilter !== 'ALL' && c.status !== dbStatusFilter) return false;

      if (dbBoostFilter !== 'ALL') {
        const vids = c.videoItems || [];
        const hasBoosted = vids.some((v) => v.isBoosted);
        const hasBoostCode = vids.some((v) => Boolean((v.boostCode || '').trim()));
        if (dbBoostFilter === 'BOOSTED' && !hasBoosted) return false;
        if (dbBoostFilter === 'READY' && (!hasBoostCode || hasBoosted)) return false;
        if (dbBoostFilter === 'UNBOOSTED' && hasBoosted) return false;
      }

      if (!q) return true;
      return (
        c.username.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        (c.agencyName || '').toLowerCase().includes(q) ||
        `level ${c.affiliateLevel || 1}`.includes(q) ||
        (c.city || '').toLowerCase().includes(q) ||
        (c.niche || '').toLowerCase().includes(q) ||
        (c.sampleProduct || '').toLowerCase().includes(q) ||
        (c.createdByName || '').toLowerCase().includes(q)
      );
    });
  }, [creators, dbSearch, dbTypeFilter, dbPlatformFilter, dbStatusFilter, dbBoostFilter]);

  const selectedCreator = useMemo(
    () => creators.find((c) => c.id === selectedCreatorId) || null,
    [creators, selectedCreatorId]
  );

  // Konfigurasi & Filter untuk 4 Menu List Tag Kreator
  const activeTagMenuConfig = useMemo(
    () => CREATOR_TAG_CONFIG.find((item) => item.tabId === activeTab) || null,
    [activeTab]
  );

  const filteredTagMenuCreators = useMemo(() => {
    if (!activeTagMenuConfig) return [];
    const q = tagListSearch.trim().toLowerCase();
    return creators.filter((c) => {
      if (!(c.tags || []).includes(activeTagMenuConfig.tag)) return false;
      if (tagListPlatform !== 'ALL' && c.platform !== tagListPlatform) return false;
      if (tagListType !== 'ALL' && c.type !== tagListType) return false;
      if (!q) return true;
      return (
        c.username.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        (c.niche || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q) ||
        (c.notes || '').toLowerCase().includes(q) ||
        (c.createdByName || '').toLowerCase().includes(q)
      );
    });
  }, [creators, activeTagMenuConfig, tagListSearch, tagListPlatform, tagListType]);

  // Konfigurasi & Filter untuk 7 Menu List Kategori Tahapan Kreator
  const activeCategoryMenuConfig = useMemo(
    () => CREATOR_CATEGORY_CONFIG.find((item) => item.tabId === activeTab) || null,
    [activeTab]
  );

  const filteredCategoryMenuCreators = useMemo(() => {
    if (!activeCategoryMenuConfig) return [];
    const q = catListSearch.trim().toLowerCase();
    return creators.filter((c) => {
      const currentCat = c.category || 'Belum Reach Out';
      if (currentCat !== activeCategoryMenuConfig.category) return false;
      if (catListPlatform !== 'ALL' && c.platform !== catListPlatform) return false;
      if (catListType !== 'ALL' && c.type !== catListType) return false;
      if (!q) return true;
      return (
        c.username.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        (c.niche || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q) ||
        (c.sampleProduct || '').toLowerCase().includes(q) ||
        (c.notes || '').toLowerCase().includes(q) ||
        (c.createdByName || '').toLowerCase().includes(q)
      );
    });
  }, [creators, activeCategoryMenuConfig, catListSearch, catListPlatform, catListType]);

  // Gabungan Jadwal Kalender Manual + Promo Multi-Hari + Jadwal dari SOW Video/Live
  const allCombinedSchedules = useMemo(() => {
    const fromManual = calendarEvents.map((ev) =>
      parsePromoEventMeta({
        ...ev,
        source: 'calendar'
      })
    );

    const fromSow = [];
    creators.forEach((c) => {
      (c.videoItems || []).forEach((v, idx) => {
        if (v.postDate) {
          fromSow.push({
            id: `sow-vid-${c.id}-${idx}`,
            source: 'sow',
            sowIndex: idx,
            creatorId: c.id,
            username: c.username,
            fullName: c.fullName,
            platform: c.platform,
            type: 'Video',
            date: v.postDate,
            time: v.postTime || '19:00',
            title: `SOW Post Video #${idx + 1}${c.sampleProduct ? ` (${c.sampleProduct})` : ''}`,
            exclusivity: 'Exclusive',
            videoLink: v.videoLink || '',
            status: v.videoLink ? 'Sudah Tayang' : 'Terjadwal',
            createdBy: c.createdBy,
            createdByName: c.createdByName
          });
        }
      });

      (c.liveItems || []).forEach((lv, idx) => {
        if (lv.liveDate) {
          fromSow.push({
            id: `sow-live-${c.id}-${idx}`,
            source: 'sow',
            sowIndex: idx,
            creatorId: c.id,
            username: c.username,
            fullName: c.fullName,
            platform: c.platform,
            type: 'Live',
            date: lv.liveDate,
            time: lv.liveTime || '20:00',
            title: `SOW Live #${idx + 1} (${lv.exclusivity || 'Exclusive'})`,
            exclusivity: lv.exclusivity || 'Exclusive',
            videoLink: '',
            status: lv.status || 'Terjadwal',
            createdBy: c.createdBy,
            createdByName: c.createdByName
          });
        }
      });
    });

    const q = calendarSearch.trim().toLowerCase();
    return [...fromManual, ...fromSow]
      .filter((ev) => {
        if (calendarTypeFilter !== 'ALL' && ev.type !== calendarTypeFilter) return false;
        if (!q) return true;
        return (
          (ev.username || '').toLowerCase().includes(q) ||
          (ev.fullName || '').toLowerCase().includes(q) ||
          (ev.title || '').toLowerCase().includes(q) ||
          (ev.promoDetail || '').toLowerCase().includes(q) ||
          (ev.platform || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.type === 'Promo' && b.type !== 'Promo') return -1;
        if (a.type !== 'Promo' && b.type === 'Promo') return 1;
        return (a.time || '').localeCompare(b.time || '');
      });
  }, [calendarEvents, creators, calendarTypeFilter, calendarSearch]);

  const schedulesByDateMap = useMemo(() => {
    const map = {};
    allCombinedSchedules.forEach((ev) => {
      if (!ev.date) return;
      if (ev.type === 'Promo') {
        const rangeKeys = getDaysBetweenDates(ev.date, ev.endDate || ev.date);
        rangeKeys.forEach((dKey, idx) => {
          if (!map[dKey]) map[dKey] = [];
          map[dKey].push({
            ...ev,
            displayDate: dKey,
            promoDayIndex: idx + 1,
            promoTotalDays: rangeKeys.length
          });
        });
      } else {
        if (!map[ev.date]) map[ev.date] = [];
        map[ev.date].push(ev);
      }
    });
    return map;
  }, [allCombinedSchedules]);

  const currentMonthSchedules = useMemo(() => {
    const year = calendarMonthDate.getFullYear();
    const month = calendarMonthDate.getMonth();
    const monthStartKey = formatDateObjToKey(new Date(year, month, 1));
    const monthEndKey = formatDateObjToKey(new Date(year, month + 1, 0));

    return allCombinedSchedules.filter((ev) => {
      if (!ev.date) return false;
      if (ev.type === 'Promo') {
        const evEnd = ev.endDate && ev.endDate >= ev.date ? ev.endDate : ev.date;
        return ev.date <= monthEndKey && evEnd >= monthStartKey;
      }
      return ev.date >= monthStartKey && ev.date <= monthEndKey;
    });
  }, [allCombinedSchedules, calendarMonthDate]);

  const currentMonthPromos = useMemo(
    () =>
      currentMonthSchedules
        .filter((ev) => ev.type === 'Promo')
        .sort((a, b) => (a.date || '').localeCompare(b.date || '')),
    [currentMonthSchedules]
  );

  const selectedDateSchedules = useMemo(
    () => schedulesByDateMap[selectedCalendarDate] || [],
    [schedulesByDateMap, selectedCalendarDate]
  );

  // Grid 42 Hari (Senin - Minggu) untuk Kalender Bulanan
  const calendarGridDays = useMemo(() => {
    const year = calendarMonthDate.getFullYear();
    const month = calendarMonthDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7; // Senin = 0 ... Minggu = 6

    const cells = [];
    for (let i = 0; i < 42; i++) {
      const cellDate = new Date(year, month, 1 - startOffset + i);
      cells.push({
        dateKey: formatDateObjToKey(cellDate),
        dayNumber: cellDate.getDate(),
        isCurrentMonth: cellDate.getMonth() === month
      });
    }
    return cells;
  }, [calendarMonthDate]);

  // --- KALKULASI DATA & ANALISA ILMIAH LAPORAN DIREKSI (PERIODE 25 - 24) ---
  const executiveReportData = useMemo(() => {
    const period = getCutoffPeriodRange(reportCutoffAnchor.year, reportCutoffAnchor.month);

    const periodCreators = creators
      .filter((c) => {
        const ts = Number(c.createdAt) || 0;
        return ts >= period.startTs && ts <= period.endTs;
      })
      .sort((a, b) => (Number(b.estMonthlyGmv) || 0) - (Number(a.estMonthlyGmv) || 0));

    const periodManualSchedules = calendarEvents.filter((ev) => {
      if (!ev.date) return false;
      const parsed = parsePromoEventMeta(ev);
      const evEnd = parsed.endDate || parsed.date;
      return parsed.date <= period.endKey && evEnd >= period.startKey;
    });

    const totalCreators = periodCreators.length;
    const affiliates = periodCreators.filter((c) => c.type === 'Affiliate');
    const paidKols = periodCreators.filter((c) => c.type === 'KOL Berbayar');
    const approvedKols = paidKols.filter((c) => c.status === 'Approved');
    const pendingKols = paidKols.filter((c) => c.status === 'Pending Review');
    const rejectedKols = paidKols.filter((c) => c.status === 'Rejected');

    const agencyCreators = periodCreators.filter((c) => c.managementType === 'Agency');
    const directCreators = periodCreators.filter((c) => c.managementType !== 'Agency');

    const totalFollowers = periodCreators.reduce((s, c) => s + (Number(c.followers) || 0), 0);
    const totalAvgViews = periodCreators.reduce((s, c) => s + (Number(c.avgViews) || 0), 0);
    const avgEngagementRate =
      totalCreators > 0
        ? periodCreators.reduce((s, c) => s + (Number(c.engagementRate) || 0), 0) / totalCreators
        : 0;

    const totalEstGmv = periodCreators.reduce((s, c) => s + (Number(c.estMonthlyGmv) || 0), 0);
    const totalPaidBudget = approvedKols.reduce((s, c) => s + (Number(c.rateCard) || 0), 0);
    const totalPendingBudget = pendingKols.reduce((s, c) => s + (Number(c.rateCard) || 0), 0);
    const paidKolEstGmv = approvedKols.reduce((s, c) => s + (Number(c.estMonthlyGmv) || 0), 0);
    const projectedRoas = totalPaidBudget > 0 ? paidKolEstGmv / totalPaidBudget : 0;

    let totalVideoSlots = 0;
    let filledVideoLinks = 0;
    let boostedVideoCount = 0;
    let totalLiveSlots = 0;
    let scheduledLiveCount = 0;

    periodCreators.forEach((c) => {
      (c.videoItems || []).forEach((v) => {
        totalVideoSlots += 1;
        if (String(v.videoLink || '').trim()) filledVideoLinks += 1;
        if (v.isBoosted) boostedVideoCount += 1;
      });
      (c.liveItems || []).forEach((l) => {
        totalLiveSlots += 1;
        if (String(l.liveDate || '').trim()) scheduledLiveCount += 1;
      });
    });

    const videoCompletionRate =
      totalVideoSlots > 0 ? (filledVideoLinks / totalVideoSlots) * 100 : 0;
    const liveScheduleRate =
      totalLiveSlots > 0 ? (scheduledLiveCount / totalLiveSlots) * 100 : 0;
    const boostUtilizationRate =
      filledVideoLinks > 0 ? (boostedVideoCount / filledVideoLinks) * 100 : 0;

    const donePostCount = periodCreators.filter((c) => c.category === 'Done Post').length;
    const sentProductCount = periodCreators.filter((c) =>
      ['Sent Product', 'Storyline', 'Drafting', 'Done Post'].includes(c.category)
    ).length;
    const sampleToPostConversion =
      sentProductCount > 0 ? (donePostCount / sentProductCount) * 100 : 0;

    const repeatReadyCount = periodCreators.filter((c) =>
      (c.tags || []).includes('Lanjutkan Kerjasama')
    ).length;
    const attentionCount = periodCreators.filter((c) =>
      (c.tags || []).includes('Butuh Perhatian')
    ).length;
    const blacklistCount = periodCreators.filter((c) =>
      (c.tags || []).includes('Blacklist')
    ).length;
    const slaOverdueCount = periodCreators.filter((c) =>
      Boolean(getCreatorOverdueReminder(c))
    ).length;

    // Distribusi Platform
    const platformBreakdown = PLATFORMS.map((pl) => {
      const subset = periodCreators.filter((c) => c.platform === pl);
      return {
        platform: pl,
        count: subset.length,
        sharePct: totalCreators > 0 ? (subset.length / totalCreators) * 100 : 0,
        followers: subset.reduce((s, c) => s + (Number(c.followers) || 0), 0),
        estGmv: subset.reduce((s, c) => s + (Number(c.estMonthlyGmv) || 0), 0)
      };
    })
      .filter((x) => x.count > 0)
      .sort((a, b) => b.count - a.count);

    // Distribusi Kategori Tahapan
    const categoryBreakdown = CREATOR_CATEGORY_CONFIG.map((cfg) => {
      const count = periodCreators.filter(
        (c) => (c.category || 'Belum Reach Out') === cfg.category
      ).length;
      return {
        category: cfg.category,
        count,
        pct: totalCreators > 0 ? (count / totalCreators) * 100 : 0
      };
    });

    // Kinerja Tim Staff pada Periode Cut-off 25 - 24
    const staffBreakdown = staffList
      .map((st) => {
        const subset = periodCreators.filter(
          (c) =>
            String(c.createdBy || '').toLowerCase() === st.username.toLowerCase() &&
            c.status !== 'Rejected'
        );
        const target = Math.max(1, Number(st.monthlyTarget) || 1500);
        const achieved = subset.length;
        return {
          name: st.name,
          username: st.username,
          achieved,
          target,
          pct: (achieved / target) * 100,
          estGmv: subset.reduce((s, c) => s + (Number(c.estMonthlyGmv) || 0), 0),
          donePost: subset.filter((c) => c.category === 'Done Post').length
        };
      })
      .sort((a, b) => b.achieved - a.achieved);

    // --- SINTESIS ANALISA ILMIAH: PLUS (KEKUATAN), MINUS (KELEMAHAN), & REKOMENDASI ---
    const plusPoints = [];
    const minusPoints = [];
    const actionPlan = [];

    if (totalCreators > 0) {
      plusPoints.push(
        `Ekspansi Basis Kreator & Jangkauan: Tercatat ${totalCreators.toLocaleString(
          'id-ID'
        )} kreator terakuisisi dalam siklus cut-off (${affiliates.length} Affiliate & ${
          paidKols.length
        } KOL Berbayar) dengan akumulasi audiens potensial ${formatCompactNumber(
          totalFollowers
        )} followers dan rata-rata proyeksi views ${formatCompactNumber(totalAvgViews)}.`
      );
    } else {
      minusPoints.push(
        `Kekosongan Akuisisi Data pada Siklus Cut-Off: Belum terdapat entri kreator baru pada rentang ${period.label}. Perlu verifikasi sinkronisasi Google Spreadsheet maupun kedisiplinan input harian tim.`
      );
    }

    if (avgEngagementRate >= 3.5) {
      plusPoints.push(
        `Kualitas Interaksi Audiens di Atas Benchmark Industri: Rata-rata Engagement Rate (ER) mencapai ${avgEngagementRate.toFixed(
          2
        )}% (melampaui standar sehat e-commerce affiliate 3,0%), menandakan relevansi audiens yang kuat terhadap kategori produk PT Andrea Berkat Abadi.`
      );
    } else if (totalCreators > 0) {
      minusPoints.push(
        `Rasio Engagement Rate Moderat (${avgEngagementRate.toFixed(
          2
        )}%): Kualitas interaksi rata-rata kreator masih berada di bawah ambang optimal 3,5%, sehingga berpotensi menurunkan rasio klik keranjang kuning (CTR).`
      );
      actionPlan.push(
        `Perketat Kurasi Berbasis Data (Data-Driven Screening): Tetapkan ambang batas minimum ER >= 3,5% dan verifikasi riwayat GMV 3 bulan terakhir sebelum menyetujui pengiriman sample maupun kontrak KOL Berbayar.`
      );
    }

    if (totalPaidBudget > 0) {
      if (projectedRoas >= 3) {
        plusPoints.push(
          `Efisiensi Anggaran KOL Berbayar Optimal: Dari total realisasi fee KOL sebesar ${formatRupiah(
            totalPaidBudget
          )}, proyeksi kontribusi GMV mencapai ${formatRupiah(
            paidKolEstGmv
          )} atau setara proyeksi ROAS ${projectedRoas.toFixed(2)}x.`
        );
      } else {
        minusPoints.push(
          `Tekanan Efisiensi ROAS KOL Berbayar (${projectedRoas.toFixed(
            2
          )}x): Realisasi anggaran KOL sebesar ${formatRupiah(
            totalPaidBudget
          )} menghasilkan proyeksi GMV ${formatRupiah(
            paidKolEstGmv
          )}, masih memerlukan optimalisasi negosiasi rate card atau skema hybrid komisi.`
        );
        actionPlan.push(
          `Restrukturisasi Skema Pembayaran KOL: Terapkan skema hybrid (base fee lebih rendah + kenaikan komisi afiliasi) bagi kreator dengan ROAS historis di bawah 3,0x untuk menekan risiko biaya tetap.`
        );
      }
    }

    if (videoCompletionRate >= 70 && totalVideoSlots > 0) {
      plusPoints.push(
        `Tingkat Kepatuhan Publikasi Konten Tinggi: Sebanyak ${filledVideoLinks} dari ${totalVideoSlots} slot video SOW (${videoCompletionRate.toFixed(
          1
        )}%) telah terpublikasi dan terverifikasi tautannya.`
      );
    } else if (totalVideoSlots > 0) {
      minusPoints.push(
        `Bottleneck Realisasi Konten Video (${videoCompletionRate.toFixed(
          1
        )}%): Baru ${filledVideoLinks} dari ${totalVideoSlots} slot video SOW yang memiliki tautan tayang. Masih terdapat ${
          totalVideoSlots - filledVideoLinks
        } konten tertahan di tahap produksi/drafting.`
      );
      actionPlan.push(
        `Percepatan SLA Produksi & Follow-Up Otomatis: Wajibkan penjadwalan tanggal post di Kalender Affiliate sejak sample diterima dan aktifkan penagihan rutin H+7 & H+14 agar rasio konversi sample ke Done Post meningkat minimal 80%.`
      );
    }

    if (boostedVideoCount > 0) {
      plusPoints.push(
        `Amplifikasi Performa via Spark/Boost Ads: Sebanyak ${boostedVideoCount} konten video berpotensi tinggi (${boostUtilizationRate.toFixed(
          1
        )}% dari video tayang) telah di-boost oleh Super Admin untuk memperpanjang siklus penjualan.`
      );
    } else if (filledVideoLinks > 0) {
      minusPoints.push(
        `Belum Optimalnya Pemanfaatan Kode Boost Ads: Dari ${filledVideoLinks} video yang sudah tayang, belum ada konten yang ditandai aktif Boost Ads untuk mendorong skala GMV organik menjadi berbayar.`
      );
      actionPlan.push(
        `Audit Mingguan Konten Pemenang (Winning Content): Super Admin melakukan seleksi setiap Jumat terhadap video organik dengan CTR/GMV tertinggi untuk segera diaktivasi kode Boost Ads-nya.`
      );
    }

    if (repeatReadyCount > 0) {
      plusPoints.push(
        `Retensi Kreator Potensial: Terdapat ${repeatReadyCount} kreator bertag "Lanjutkan Kerjasama" yang siap masuk gelombang kampanye berikutnya dengan biaya akuisisi lebih rendah.`
      );
    }

    if (slaOverdueCount > 0 || attentionCount > 0 || blacklistCount > 0) {
      minusPoints.push(
        `Risiko Operasional & Kepatuhan Kreator: Teridentifikasi ${slaOverdueCount} kreator melewati SLA 14 hari tanpa bukti tayang/jadwal live, ${attentionCount} kreator berstatus "Butuh Perhatian", dan ${blacklistCount} kreator masuk daftar "Blacklist".`
      );
      actionPlan.push(
        `Penegakan Kebijakan Sanksi & Evaluasi Vendor/Agency: Lakukan peninjauan khusus terhadap ${slaOverdueCount} kreator yang menunggak SOW >14 hari serta evaluasi performa Agency bila keterlambatan terjadi berulang.`
      );
    }

    if (pendingKols.length > 0) {
      minusPoints.push(
        `Antrean Persetujuan Anggaran: Masih terdapat ${pendingKols.length} pengajuan KOL Berbayar senilai ${formatRupiah(
          totalPendingBudget
        )} dalam status Pending Review yang berpotensi menunda momentum kampanye.`
      );
    }

    const totalStaffTarget = staffBreakdown.reduce((s, x) => s + x.target, 0);
    const totalStaffAchieved = staffBreakdown.reduce((s, x) => s + x.achieved, 0);
    const teamTargetPct =
      totalStaffTarget > 0 ? (totalStaffAchieved / totalStaffTarget) * 100 : 0;

    if (totalStaffTarget > 0 && teamTargetPct < 60) {
      minusPoints.push(
        `Kesenjangan Pencapaian Target Akuisisi Tim (${teamTargetPct.toFixed(
          1
        )}%): Realisasi akuisisi tim baru mencapai ${totalStaffAchieved.toLocaleString(
          'id-ID'
        )} dari total target ${totalStaffTarget.toLocaleString('id-ID')} kreator pada siklus ini.`
      );
      actionPlan.push(
        `Optimasi Produktivitas Tim & AI Smart Paste: Maksimalkan fitur AI Smart Paste Screenshot untuk mempercepat input database 3x lebih cepat serta tetapkan KPI harian terukur per staff (${Math.ceil(
          1500 / 26
        )} kreator/hari kerja).`
      );
    }

    if (plusPoints.length === 0) {
      plusPoints.push(
        `Infrastruktur Sistem & Tata Kelola Data Terstandarisasi: Seluruh alur akuisisi, anti-duplikasi username, pemantauan SOW, serta sinkronisasi Google Spreadsheet telah terintegrasi secara real-time.`
      );
    }
    if (minusPoints.length === 0) {
      minusPoints.push(
        `Tidak ditemukan deviasi operasional signifikan pada siklus cut-off ini; tantangan utama adalah menjaga konsistensi kualitas kreator saat peningkatan volume akuisisi.`
      );
    }
    if (actionPlan.length === 0) {
      actionPlan.push(
        `Skalabilitas Kampanye & Bundling Produk: Pertahankan standar kurasi saat ini sambil memperluas kolaborasi multi-produk pada kreator kategori "Lanjutkan Kerjasama".`
      );
    }

    return {
      period,
      periodCreators,
      periodManualSchedules,
      totalCreators,
      affiliates,
      paidKols,
      approvedKols,
      pendingKols,
      rejectedKols,
      agencyCreators,
      directCreators,
      totalFollowers,
      totalAvgViews,
      avgEngagementRate,
      totalEstGmv,
      totalPaidBudget,
      totalPendingBudget,
      paidKolEstGmv,
      projectedRoas,
      totalVideoSlots,
      filledVideoLinks,
      boostedVideoCount,
      totalLiveSlots,
      scheduledLiveCount,
      videoCompletionRate,
      liveScheduleRate,
      boostUtilizationRate,
      donePostCount,
      sentProductCount,
      sampleToPostConversion,
      repeatReadyCount,
      attentionCount,
      blacklistCount,
      slaOverdueCount,
      platformBreakdown,
      categoryBreakdown,
      staffBreakdown,
      teamTargetPct,
      plusPoints,
      minusPoints,
      actionPlan
    };
  }, [creators, calendarEvents, staffList, reportCutoffAnchor]);

  // --- GENERATOR FILE .PDF ILMIAH & EKSEKUTIF UNTUK DIREKSI PT ANDREA BERKAT ABADI ---
  const handleDownloadExecutivePdf = async () => {
    if (!isSuperAdmin) return;
    setIsGeneratingPdf(true);
    try {
      const JsPDF = await loadJsPdfLibs();
      const doc = new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 14;
      const contentWidth = pageWidth - margin * 2;
      const r = executiveReportData;

      const ensureSpace = (neededHeight = 25) => {
        if (y + neededHeight > pageHeight - 16) {
          doc.addPage();
          y = 18;
        }
      };

      const drawSectionTitle = (num, title) => {
        ensureSpace(16);
        doc.setFillColor(15, 23, 42);
        doc.rect(margin, y, 3, 6, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42);
        doc.text(`${num}. ${title}`, margin + 5.5, y + 4.5);
        y += 9;
      };

      // --- KOP SURAT / HEADER EKSEKUTIF PT ANDREA BERKAT ABADI ---
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageWidth, 34, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(255, 255, 255);
      doc.text('PT ANDREA BERKAT ABADI', margin, 12);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(203, 213, 225);
      doc.text(
        'LAPORAN EKSEKUTIF & EVALUASI ILMIAH KINERJA AFFILIATE DAN KOL',
        margin,
        18
      );

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(248, 250, 252);
      doc.text(`Periode Cut-Off Operasional: ${r.period.label}`, margin, 25);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      const printedAtStr = new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      doc.text(
        `Disusun oleh: ${currentUser?.name || 'Super Admin'} (Sistem Wahyu AI)  |  Dicetak: ${printedAtStr} WIB`,
        margin,
        30.5
      );

      let y = 41;

      // --- 1. RINGKASAN EKSEKUTIF & METODOLOGI EVALUASI ---
      drawSectionTitle('I', 'RINGKASAN EKSEKUTIF & METODOLOGI EVALUASI');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      const introText = `Dokumen ini menyajikan laporan pertanggungjawaban kuantitatif dan kualitatif divisi Affiliate & Key Opinion Leader (KOL) PT Andrea Berkat Abadi untuk siklus buku tanggal 25 hingga 24 bulan berikutnya (${r.period.label}). Analisis disusun secara ilmiah berbasis data terverifikasi dari sistem Wahyu AI & Google Spreadsheet menggunakan pendekatan evaluasi input-proses-output (akuisisi kreator, efektivitas biaya/ROAS, rasio penyelesaian Scope of Work, dan retensi mitra).`;
      const introLines = doc.splitTextToSize(introText, contentWidth);
      doc.text(introLines, margin, y);
      y += introLines.length * 4.3 + 4;

      // --- 2. INDIKATOR KINERJA UTAMA (KPI) SIKLUS CUT-OFF ---
      drawSectionTitle('II', 'INDIKATOR KINERJA UTAMA (KPI) PERIODE 25 – 24');
      doc.autoTable({
        startY: y,
        margin: { left: margin, right: margin },
        head: [['Indikator / Parameter Evaluasi', 'Capaian Kuantitatif', 'Keterangan & Benchmark Analitis']],
        body: [
          [
            'Total Kreator Terakuisisi',
            `${r.totalCreators.toLocaleString('id-ID')} Kreator`,
            `${r.affiliates.length} Affiliate Komisi • ${r.paidKols.length} KOL Berbayar (${r.directCreators.length} Perorangan, ${r.agencyCreators.length} Agency)`
          ],
          [
            'Akumulasi Jangkauan (Total Reach)',
            `${r.totalFollowers.toLocaleString('id-ID')} Followers`,
            `Rata-rata proyeksi views: ${Math.round(r.totalAvgViews).toLocaleString('id-ID')} views/konten`
          ],
          [
            'Rata-Rata Engagement Rate (ER)',
            `${r.avgEngagementRate.toFixed(2)}%`,
            r.avgEngagementRate >= 3.5
              ? 'Di atas benchmark industri e-commerce (>= 3,50%)'
              : 'Di bawah benchmark optimal 3,50% (Perlu kurasi lebih ketat)'
          ],
          [
            'Proyeksi Estimasi GMV Bulanan',
            formatRupiah(r.totalEstGmv),
            `Kontribusi GMV dari KOL Approved: ${formatRupiah(r.paidKolEstGmv)}`
          ],
          [
            'Realisasi Anggaran KOL Berbayar',
            formatRupiah(r.totalPaidBudget),
            `Proyeksi ROAS: ${r.projectedRoas.toFixed(2)}x | Pending Review: ${formatRupiah(r.totalPendingBudget)}`
          ],
          [
            'Realisasi SOW Video & Boost Ads',
            `${r.filledVideoLinks} / ${r.totalVideoSlots} Video (${r.videoCompletionRate.toFixed(1)}%)`,
            `${r.boostedVideoCount} video telah di-Boost Ads (${r.boostUtilizationRate.toFixed(1)}% dari video tayang)`
          ],
          [
            'Realisasi SOW Live & Agenda Kalender',
            `${r.scheduledLiveCount} / ${r.totalLiveSlots} Sesi Live (${r.liveScheduleRate.toFixed(1)}%)`,
            `${r.periodManualSchedules.length} agenda/promo terjadwal pada Kalender Affiliate`
          ],
          [
            'Konversi Sample ke Done Post & Retensi',
            `${r.donePostCount} Done Post (${r.sampleToPostConversion.toFixed(1)}%)`,
            `${r.repeatReadyCount} Siap Repeat • ${r.slaOverdueCount} Lewat SLA 14 Hari • ${r.blacklistCount} Blacklist`
          ]
        ],
        theme: 'grid',
        styles: { fontSize: 8.3, cellPadding: 2.5, textColor: [30, 41, 59] },
        headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
        columnStyles: {
          0: { cellWidth: 56, fontStyle: 'bold' },
          1: { cellWidth: 46, fontStyle: 'bold' },
          2: { cellWidth: 'auto' }
        }
      });
      y = doc.lastAutoTable.finalY + 7;

      // --- 3. DISTRIBUSI PLATFORM & PIPELINE TAHAPAN KERJASAMA ---
      drawSectionTitle('III', 'DISTRIBUSI CHANNEL PLATFORM & PIPELINE TAHAPAN');
      doc.autoTable({
        startY: y,
        margin: { left: margin, right: margin },
        head: [['Platform', 'Jumlah Kreator', 'Porsi (%)', 'Total Followers', 'Estimasi GMV']],
        body:
          r.platformBreakdown.length > 0
            ? r.platformBreakdown.map((p) => [
                p.platform,
                `${p.count.toLocaleString('id-ID')} Kreator`,
                `${p.sharePct.toFixed(1)}%`,
                p.followers.toLocaleString('id-ID'),
                formatRupiah(p.estGmv)
              ])
            : [['Belum ada data platform pada periode ini', '-', '-', '-', '-']],
        theme: 'striped',
        styles: { fontSize: 8.2, cellPadding: 2.3 },
        headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255] }
      });
      y = doc.lastAutoTable.finalY + 5;

      doc.autoTable({
        startY: y,
        margin: { left: margin, right: margin },
        head: [['Tahapan Pipeline', 'Jumlah Kreator', 'Proporsi (%)', 'Status Operasional']],
        body: r.categoryBreakdown.map((cat) => [
          cat.category,
          `${cat.count.toLocaleString('id-ID')} Kreator`,
          `${cat.pct.toFixed(1)}%`,
          cat.category === 'Done Post'
            ? 'Output Selesai & Terverifikasi'
            : ['Storyline', 'Drafting', 'Sent Product'].includes(cat.category)
            ? 'Dalam Proses Produksi'
            : 'Tahap Akuisisi & Negosiasi'
        ]),
        theme: 'grid',
        styles: { fontSize: 8.2, cellPadding: 2.2 },
        headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255] }
      });
      y = doc.lastAutoTable.finalY + 7;

      // --- 4. EVALUASI PRODUKTIVITAS TIM PIC / STAFF ---
      drawSectionTitle('IV', 'EVALUASI KINERJA & TARGET TIM OPERASIONAL');
      doc.autoTable({
        startY: y,
        margin: { left: margin, right: margin },
        head: [['Nama PIC / Staff', 'Username', 'Realisasi Input', 'Target Siklus', 'Pencapaian (%)', 'Done Post', 'Est. GMV']],
        body: r.staffBreakdown.map((st) => [
          st.name,
          `@${st.username}`,
          `${st.achieved.toLocaleString('id-ID')}`,
          `${st.target.toLocaleString('id-ID')}`,
          `${st.pct.toFixed(1)}%`,
          `${st.donePost}`,
          formatRupiah(st.estGmv)
        ]),
        theme: 'grid',
        styles: { fontSize: 8.2, cellPadding: 2.3 },
        headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] }
      });
      y = doc.lastAutoTable.finalY + 8;

      // --- 5. ANALISA ILMIAH: PLUS (KEKUATAN), MINUS (KELEMAHAN) & REKOMENDASI PERBAIKAN ---
      drawSectionTitle('V', 'ANALISA ILMIAH (PLUS, MINUS & RENCANA PERBAIKAN KE DEPAN)');

      // Blok PLUS (Kekuatan & Capaian Positif)
      ensureSpace(24);
      doc.setFillColor(236, 253, 245);
      doc.setDrawColor(167, 243, 208);
      doc.roundedRect(margin, y, contentWidth, 7, 1.5, 1.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(6, 95, 70);
      doc.text('A. FAKTOR PLUS (KEKUATAN & CAPAIAN POSITIF)', margin + 3, y + 4.8);
      y += 9.5;

      r.plusPoints.forEach((pt, idx) => {
        const lines = doc.splitTextToSize(`${idx + 1}. ${pt}`, contentWidth - 4);
        ensureSpace(lines.length * 4.3 + 3);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(30, 41, 59);
        doc.text(lines, margin + 2, y);
        y += lines.length * 4.3 + 2;
      });
      y += 2;

      // Blok MINUS (Kelemahan, Hambatan & Risiko)
      ensureSpace(24);
      doc.setFillColor(255, 241, 242);
      doc.setDrawColor(254, 205, 211);
      doc.roundedRect(margin, y, contentWidth, 7, 1.5, 1.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(159, 18, 57);
      doc.text('B. FAKTOR MINUS (KELEMAHAN, HAMBATAN & RISIKO OPERASIONAL)', margin + 3, y + 4.8);
      y += 9.5;

      r.minusPoints.forEach((pt, idx) => {
        const lines = doc.splitTextToSize(`${idx + 1}. ${pt}`, contentWidth - 4);
        ensureSpace(lines.length * 4.3 + 3);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(30, 41, 59);
        doc.text(lines, margin + 2, y);
        y += lines.length * 4.3 + 2;
      });
      y += 2;

      // Blok REKOMENDASI PERBAIKAN KE DEPAN
      ensureSpace(24);
      doc.setFillColor(238, 242, 255);
      doc.setDrawColor(199, 210, 254);
      doc.roundedRect(margin, y, contentWidth, 7, 1.5, 1.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(49, 46, 129);
      doc.text('C. REKOMENDASI STRATEGIS & LANGKAH PERBAIKAN PERIODE BERIKUTNYA', margin + 3, y + 4.8);
      y += 9.5;

      r.actionPlan.forEach((pt, idx) => {
        const lines = doc.splitTextToSize(`${idx + 1}. ${pt}`, contentWidth - 4);
        ensureSpace(lines.length * 4.3 + 3);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(30, 41, 59);
        doc.text(lines, margin + 2, y);
        y += lines.length * 4.3 + 2;
      });

      if (reportExecutiveNotes.trim()) {
        y += 2;
        ensureSpace(22);
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(margin, y, contentWidth, 7, 1.5, 1.5, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.8);
        doc.setTextColor(15, 23, 42);
        doc.text('D. CATATAN KHUSUS PIMPINAN / SUPER ADMIN UNTUK DIREKSI', margin + 3, y + 4.8);
        y += 9.5;
        const noteLines = doc.splitTextToSize(reportExecutiveNotes.trim(), contentWidth - 4);
        ensureSpace(noteLines.length * 4.3 + 4);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        doc.text(noteLines, margin + 2, y);
        y += noteLines.length * 4.3 + 4;
      }

      // --- 6. LAMPIRAN LENGKAP DATABASE KREATOR PERIODE 25 – 24 ---
      doc.addPage();
      y = 18;
      drawSectionTitle(
        'VI',
        `LAMPIRAN DATA LENGKAP KREATOR PERIODE ${r.period.label.toUpperCase()} (${r.totalCreators} DATA)`
      );

      doc.autoTable({
        startY: y,
        margin: { left: margin, right: margin },
        head: [
          [
            'No',
            'Username & Nama',
            'Platform / Niche',
            'Folls / ER',
            'Skema & Fee',
            'Tahapan & Tag',
            'SOW & Boost',
            'PIC'
          ]
        ],
        body:
          r.periodCreators.length > 0
            ? r.periodCreators.map((c, idx) => {
                const boosted = (c.videoItems || []).filter((v) => v.isBoosted).length;
                const vTotal = (c.videoItems || []).length;
                return [
                  idx + 1,
                  `${c.username}\n${c.fullName}${
                    c.managementType === 'Agency' ? `\n[Agency: ${c.agencyName || '-'}]` : ''
                  }`,
                  `${c.platform}\n${c.niche}`,
                  `${formatCompactNumber(c.followers)}\nER ${c.engagementRate}%`,
                  c.type === 'KOL Berbayar'
                    ? `KOL Berbayar\n${formatRupiah(c.rateCard)}`
                    : `Affiliate\nKomisi ${c.commissionRate}%`,
                  `${c.category || 'Belum Reach Out'}\n(${(c.tags || []).join(', ') || '-'})`,
                  `${c.sowType}\nBoost: ${boosted}/${vTotal}`,
                  c.createdByName || c.createdBy
                ];
              })
            : [
                [
                  '-',
                  'Tidak ada data kreator pada rentang tanggal 25 - 24 ini',
                  '-',
                  '-',
                  '-',
                  '-',
                  '-',
                  '-'
                ]
              ],
        theme: 'grid',
        styles: { fontSize: 7.4, cellPadding: 2, overflow: 'linebreak', textColor: [30, 41, 59] },
        headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
        columnStyles: {
          0: { cellWidth: 8, halign: 'center' },
          1: { cellWidth: 34 },
          2: { cellWidth: 25 },
          3: { cellWidth: 20 },
          4: { cellWidth: 26 },
          5: { cellWidth: 27 },
          6: { cellWidth: 22 },
          7: { cellWidth: 20 }
        }
      });

      // Kolom Tanda Tangan Pengesahan Direksi
      y = doc.lastAutoTable.finalY + 12;
      ensureSpace(34);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text(`Jakarta, ${new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}`, margin, y);
      y += 5;
      doc.text('Disusun & Diverifikasi Oleh,', margin, y);
      doc.text('Mengetahui & Menyetujui,', pageWidth - margin - 55, y);
      y += 18;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(`${currentUser?.name || 'Super Admin'}`, margin, y);
      doc.text('Direksi PT Andrea Berkat Abadi', pageWidth - margin - 55, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(100, 116, 139);
      doc.text('Head of Affiliate & KOL Operations', margin, y + 4);
      doc.text('Board of Directors', pageWidth - margin - 55, y + 4);

      // Nomor Halaman Footer di Semua Halaman
      const totalPages = doc.internal.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Dokumen Rahasia Internal Direksi PT Andrea Berkat Abadi  •  Periode ${r.period.label}`,
          margin,
          pageHeight - 7
        );
        doc.text(`Halaman ${p} dari ${totalPages}`, pageWidth - margin - 24, pageHeight - 7);
      }

      doc.save(
        `Laporan_Direksi_PT_Andrea_Berkat_Abadi_${r.period.shortPeriodName}.pdf`
      );
      showToast(
        `Laporan Direksi PT Andrea Berkat Abadi (${r.period.label}) berhasil diunduh dalam format .PDF!`,
        'success'
      );
    } catch (err) {
      console.error(err);
      showToast(
        'Gagal membuat file PDF. Pastikan koneksi internet aktif untuk memuat generator PDF.',
        'warning'
      );
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // ============================================================================
  // HALAMAN LOGIN (JIKA BELUM LOGIN)
  // ============================================================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Panel Branding Kiri */}
          <div className="md:col-span-6 p-8 sm:p-10 bg-slate-900 text-white flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-slate-200 font-medium text-xs border border-white/10">
                <Sparkles className="w-3.5 h-3.5 text-slate-300" />
                Affiliate & KOL Intelligence Hub
              </div>
              <h1 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight">
                Wahyu <span className="text-slate-400">AI</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Sistem database Affiliator & KOL modern dengan deteksi anti-duplikat otomatis, manajemen Scope of Work (Video & Live), penanda Boost Ads, kalender tayang bulanan, serta sinkronisasi realtime Google Spreadsheet.
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Role Super Admin & Staff</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Kelola target bulanan staff, review pengajuan KOL berbayar, dan tandai video Boost Ads.
                  </p>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                <Calendar className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Kalender Tayang & Google Sheets</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Pantau jadwal Post Video & Live setiap bulan dan sinkronkan ke Spreadsheet.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Panel Form Login Kanan */}
          <div className="md:col-span-6 p-8 sm:p-10 flex flex-col justify-center">
            <h2 className="text-xl font-semibold text-slate-900">Masuk ke Wahyu AI</h2>
            <p className="text-xs text-slate-500 mt-1 mb-6">
              Silakan login menggunakan akun Super Admin atau Staff Anda
            </p>

            {loginError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder="Masukkan username (contoh: admin)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs font-medium outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs font-medium outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-xs transition"
              >
                Masuk Sekarang
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Daftar Menu Navigasi Berdasarkan Kategori di Sidebar
  const navSections = [
    {
      title: 'Menu Utama',
      items: [
        { id: 'dashboard', label: 'Ringkasan & Target', icon: LayoutDashboard },
        { id: 'input', label: 'Input Affiliate / KOL', icon: UserPlus },
        {
          id: 'calendar',
          label: 'Kalender Affiliate',
          icon: Calendar,
          badge: currentMonthSchedules.length
        },
        {
          id: 'database',
          label: 'Database Kreator',
          icon: Database,
          badge: creators.length
        },
        {
          id: 'reminders',
          label: 'Reminder 14 Hari',
          icon: Bell,
          badge: overdueReminders.length,
          highlight: overduePaidKolReminders.length > 0,
          badgeStyle:
            overdueReminders.length > 0
              ? 'bg-amber-50 text-amber-700'
              : 'bg-slate-100 text-slate-600'
        }
      ]
    },
    {
      title: 'List Tag Kreator',
      items: [
        {
          id: 'tag_baru',
          label: 'Baru Kerjasama',
          icon: Sparkles,
          emoji: '🆕',
          badge: creators.filter((c) => (c.tags || []).includes('Baru Kerjasama')).length,
          badgeStyle: 'bg-slate-100 text-slate-700'
        },
        {
          id: 'tag_lanjut',
          label: 'Lanjutkan Kerjasama',
          icon: Award,
          emoji: '🤝',
          badge: creators.filter((c) => (c.tags || []).includes('Lanjutkan Kerjasama')).length,
          badgeStyle: 'bg-emerald-50 text-emerald-700'
        },
        {
          id: 'tag_perhatian',
          label: 'Butuh Perhatian',
          icon: AlertTriangle,
          emoji: '⚠️',
          badge: creators.filter((c) => (c.tags || []).includes('Butuh Perhatian')).length,
          badgeStyle: 'bg-amber-50 text-amber-700'
        },
        {
          id: 'tag_blacklist',
          label: 'Blacklist',
          icon: XCircle,
          emoji: '🚫',
          badge: creators.filter((c) => (c.tags || []).includes('Blacklist')).length,
          badgeStyle: 'bg-rose-50 text-rose-700'
        }
      ]
    },
    {
      title: 'Kategori Tahapan',
      items: CREATOR_CATEGORY_CONFIG.map((catItem) => ({
        id: catItem.tabId,
        label: catItem.category,
        icon: Tag,
        emoji: catItem.emoji,
        badge: creators.filter(
          (c) => (c.category || 'Belum Reach Out') === catItem.category
        ).length,
        badgeStyle: catItem.badgeClass
      }))
    },
    {
      title: isSuperAdmin ? 'Sistem & Super Admin' : 'Integrasi Sistem',
      items: [
        ...(isSuperAdmin
          ? [
              {
                id: 'approvals',
                label: 'Review KOL Berbayar',
                icon: ShieldCheck,
                badge: pendingKolList.length,
                highlight: pendingKolList.length > 0
              },
              {
                id: 'director_report',
                label: 'Laporan Direksi (PDF)',
                icon: Award
              }
            ]
          : []),
        { id: 'sheets', label: 'Google Spreadsheet', icon: FileSpreadsheet },
        ...(isSuperAdmin
          ? [{ id: 'settings', label: 'Pengaturan & Staff', icon: Settings }]
          : [])
      ]
    }
  ];

  const activeNavItem =
    navSections.flatMap((sec) => sec.items).find((item) => item.id === activeTab) ||
    navSections[0].items[0];

  // ============================================================================
  // HALAMAN UTAMA APLIKASI WAHYU AI (DENGAN SIDEBAR RAPI)
  // ============================================================================
  return (
    <div className="min-h-screen bg-slate-50/80 text-slate-800 flex antialiased">
      {/* Notifikasi Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-xs font-medium border border-slate-800">
          {toast.type === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Backdrop Mobile Sidebar */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* SIDEBAR NAVIGASI KIRI */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-white border-r border-slate-200 flex flex-col justify-between transition-all duration-300 shrink-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isSidebarCollapsed ? 'lg:w-20 w-64' : 'w-64'}`}
      >
        {/* Bagian Atas Sidebar: Logo Branding */}
        <div className="p-4 border-b border-slate-200/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            {!isSidebarCollapsed && (
              <div className="min-w-0">
                <h1 className="text-sm font-semibold text-slate-900 truncate leading-tight">
                  Wahyu AI
                </h1>
                <p className="text-[11px] text-slate-500 truncate">
                  Affiliate & KOL Database
                </p>
              </div>
            )}
          </div>

          {/* Tombol Lipat Sidebar (Desktop) & Tutup (Mobile) */}
          <button
            type="button"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            title={isSidebarCollapsed ? 'Perlebar Sidebar' : 'Kecilkan Sidebar'}
            className="hidden lg:flex w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 items-center justify-center shrink-0 transition"
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Daftar Menu Terkategori */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navSections.map((section) => (
            <div key={section.title} className="space-y-1">
              {!isSidebarCollapsed && (
                <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  {section.title}
                </p>
              )}

              {section.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={isSidebarCollapsed ? item.label : undefined}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsSidebarOpen(false);
                    }}
                    className={`w-full flex items-center ${
                      isSidebarCollapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2'
                    } rounded-xl text-xs font-medium transition relative group ${
                      active
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {item.emoji && !isSidebarCollapsed ? (
                        <span className="text-sm leading-none shrink-0">{item.emoji}</span>
                      ) : (
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            active ? 'text-white' : 'text-slate-400 group-hover:text-slate-700'
                          }`}
                        />
                      )}
                      {!isSidebarCollapsed && (
                        <span className="truncate text-left">{item.label}</span>
                      )}
                    </div>

                    {!isSidebarCollapsed && typeof item.badge === 'number' && (
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                          active
                            ? 'bg-white/15 text-white'
                            : item.highlight
                            ? 'bg-rose-600 text-white'
                            : item.badgeStyle || 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}

                    {isSidebarCollapsed && item.highlight && (
                      <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bagian Bawah Sidebar: Profil User & Tombol Keluar */}
        <div className="p-3 border-t border-slate-200/80 bg-slate-50/50 space-y-2">
          {!isSidebarCollapsed ? (
            <div className="px-3 py-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span
                  className={`inline-block px-2 py-0.5 rounded-md text-[9px] font-semibold ${
                    isSuperAdmin
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {isSuperAdmin ? 'SUPER ADMIN' : 'STAFF CREATOR'}
                </span>
                <p className="text-xs font-semibold text-slate-900 truncate mt-1">
                  {currentUser.name}
                </p>
                <p className="text-[10px] text-slate-400 truncate">@{currentUser.username}</p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                title="Keluar Akun"
                className="p-2 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 shrink-0 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              title={`Keluar (${currentUser.name})`}
              className="w-full py-2.5 rounded-xl bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 flex items-center justify-center border border-slate-200 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* AREA KONTEN KANAN (HEADER RINGKAS + MAIN CONTENT) */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Header Atas Ringkas */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                aria-label="Buka Menu Sidebar"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div>
                <h2 className="text-sm sm:text-base font-semibold text-slate-900 leading-tight">
                  {activeNavItem.label}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {sheetConfig.webhookUrl ? (
                    <span className="text-emerald-600 font-medium">
                      ● Realtime Google Spreadsheet Aktif
                      {sheetConfig.lastSyncedAt
                        ? ` (Sync: ${new Date(sheetConfig.lastSyncedAt).toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })})`
                        : ''}
                    </span>
                  ) : (
                    <span className="text-slate-500 font-medium">
                      ○ Belum Terhubung ke Google Spreadsheet
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {overdueReminders.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (overduePaidKolReminders.length > 0) {
                      setPaidKolWarningOpen(true);
                    } else {
                      setActiveTab('reminders');
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg font-semibold text-xs inline-flex items-center gap-1.5 border transition ${
                    overduePaidKolReminders.length > 0
                      ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
                      : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                  }`}
                  title="Lihat kreator >= 14 hari yang belum input Link Video / Jadwal Live"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>
                    {overduePaidKolReminders.length > 0
                      ? `${overduePaidKolReminders.length} KOL Berbayar >14H`
                      : `${overdueReminders.length} Reminder >14H`}
                  </span>
                </button>
              )}

              {sheetConfig.webhookUrl ? (
                <button
                  type="button"
                  disabled={isFetchingSheet}
                  onClick={() => fetchFromGoogleSheet(false)}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs inline-flex items-center gap-1.5 border border-slate-200 transition disabled:opacity-60"
                  title="Tarik data terbaru dari Google Spreadsheet"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isFetchingSheet ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">
                    {isFetchingSheet ? 'Menarik Data...' : 'Refresh Sheet'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab('sheets')}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs inline-flex items-center gap-1.5 transition"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Hubungkan Sheet</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowGuideBanner(!showGuideBanner)}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs inline-flex items-center gap-1.5 border border-slate-200 transition"
              >
                <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">Panduan Step</span>
              </button>
            </div>
          </div>
        </header>

        {/* Kontainer Utama */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-14 space-y-5">
        {/* Peringatan Koneksi jika Google Spreadsheet Belum Terhubung / Error */}
        {!sheetConfig.webhookUrl && activeTab !== 'sheets' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-semibold text-slate-900">
                  Mode Data Real Aktif — Google Spreadsheet Belum Dihubungkan
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                  Seluruh data dummy telah dihapus. Hubungkan Web App URL Google Spreadsheet Anda agar seluruh data kreator & jadwal kalender diambil langsung secara realtime dari Spreadsheet.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('sheets')}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs shrink-0 transition"
            >
              Hubungkan Google Spreadsheet →
            </button>
          </div>
        )}

        {sheetConfig.webhookUrl && sheetFetchError && (
          <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs font-medium text-rose-800">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{sheetFetchError}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchFromGoogleSheet(false)}
                className="px-3 py-1.5 rounded-lg bg-white text-rose-700 border border-rose-200 font-medium text-xs"
              >
                Coba Lagi
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('sheets')}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-medium text-xs"
              >
                Cek Script & URL
              </button>
            </div>
          </div>
        )}

        {/* Banner Panduan Step-by-Step Mudah */}
        {showGuideBanner && (
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-500" />
                <h2 className="text-xs sm:text-sm font-semibold text-slate-900">
                  Panduan Cepat Alur Kerja Wahyu AI (4 Langkah Mudah)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideBanner(false)}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Sembunyikan
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-semibold text-[10px]">
                  STEP 1 • INPUT & ANTI-DOUBLE
                </span>
                <p className="font-semibold text-slate-900 mt-2">Input Profil & Cek Username</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                  Ketik username di menu <strong>Input Affiliate / KOL</strong>. Sistem otomatis menolak username ganda.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-semibold text-[10px]">
                  STEP 2 • SOW & REVIEW KOL
                </span>
                <p className="font-semibold text-slate-900 mt-2">Atur Video/Live & Review</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                  Pilih SOW <strong>Video, Live, atau Video & Live</strong>. KOL Berbayar dari Staff masuk ke persetujuan Admin.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-semibold text-[10px]">
                  STEP 3 • KALENDER & BOOST ADS
                </span>
                <p className="font-semibold text-slate-900 mt-2">Jadwal Tayang & Boost Ads</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                  Semua role bisa mengisi <strong>Kalender Affiliate</strong>. Super Admin bisa menandai video yang sudah di-Boost Ads.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-semibold text-[10px]">
                  STEP 4 • TARGET & SPREADSHEET
                </span>
                <p className="font-semibold text-slate-900 mt-2">Pantau Target & Sync Sheet</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                  Hubungkan URL Apps Script di tab <strong>Google Spreadsheet</strong> agar setiap data tersimpan realtime.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 1: DASHBOARD RINGKASAN & TARGET BULANAN STAFF
        ==================================================================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-5">
            {/* Filter Periode Waktu */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-slate-900">
                  Ringkasan Performa Database & Target Bulanan
                </h2>
                <p className="text-xs text-slate-500">
                  Pantau akuisisi Affiliator & KOL secara real-time berdasarkan rentang waktu
                </p>
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {[
                  { id: 'day', label: 'Hari Ini' },
                  { id: 'week', label: 'Minggu Ini' },
                  { id: 'month', label: 'Bulan Ini' },
                  { id: 'year', label: 'Tahun Ini' }
                ].map((tf) => (
                  <button
                    key={tf.id}
                    type="button"
                    onClick={() => setTimeframe(tf.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      timeframe === tf.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 6 Kartu KPI Utama */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">Total Kreator Masuk</span>
                  <Users className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-2xl font-semibold text-slate-900">
                  {dashboardStats.total.toLocaleString('id-ID')}
                </p>
                <p className="text-[11px] text-slate-500">
                  {dashboardStats.affiliates} Affiliate • {dashboardStats.paidApproved} KOL Approved
                </p>
              </div>

              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">Total Potensi Reach</span>
                  <TrendingUp className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-2xl font-semibold text-slate-900">
                  {formatCompactNumber(dashboardStats.totalReach)}
                </p>
                <p className="text-[11px] text-emerald-600 font-medium">
                  Rata-rata ER: {dashboardStats.avgEr}%
                </p>
              </div>

              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">Estimasi GMV Bulanan</span>
                  <DollarSign className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-lg sm:text-xl font-semibold text-slate-900 truncate">
                  {formatRupiah(dashboardStats.totalEstGmv)}
                </p>
                <p className="text-[11px] text-slate-500">
                  Akumulasi proyeksi penjualan kreator
                </p>
              </div>

              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">Video & Boost Ads</span>
                  <Zap className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl font-semibold text-slate-900">
                  {dashboardStats.boostedVideos}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    / {dashboardStats.totalVideos} Video
                  </span>
                </p>
                <p className="text-[11px] text-amber-700">
                  ⚡ Konten telah ditandai Boost Ads
                </p>
              </div>

              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">Antrean Review KOL</span>
                  <Clock className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-2xl font-semibold text-slate-900">
                  {dashboardStats.pendingReview}
                </p>
                <p className="text-[11px] text-slate-500">
                  Menunggu persetujuan Super Admin
                </p>
              </div>

              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">SLA Reminder ≥ 14 Hari</span>
                  <Bell className="w-4 h-4 text-rose-500" />
                </div>
                <p className="text-2xl font-semibold text-slate-900">
                  {overdueReminders.length}
                </p>
                <p className="text-[11px] text-rose-600">
                  {overduePaidKolReminders.length} KOL Berbayar • {overdueAffiliateReminders.length} Affiliate
                </p>
              </div>
            </div>

            {/* Pencapaian Target Bulanan Staff */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-slate-700" />
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                    Pencapaian Target Bulanan Tim Staff ({BULAN_INDO[new Date().getMonth()]}{' '}
                    {new Date().getFullYear()})
                  </h3>
                </div>
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 underline"
                  >
                    Atur Target Staff →
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {staffMonthlyProgress.map((st, idx) => (
                  <div
                    key={st.id}
                    className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-slate-900">
                          {idx === 0 ? '🥇 ' : idx === 1 ? '🥈 ' : idx === 2 ? '🥉 ' : ''}
                          {st.name}
                        </p>
                        <p className="text-[11px] text-slate-500">@{st.username}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-xs font-semibold text-slate-800">
                        {st.pct}%
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-slate-900 rounded-full transition-all duration-500"
                        style={{ width: `${st.pct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-600">
                      <span>
                        Tercapai: <strong>{st.achieved.toLocaleString('id-ID')}</strong>
                      </span>
                      <span>
                        Target: <strong>{st.target.toLocaleString('id-ID')}</strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ringkasan Pipeline Kategori Tahapan */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                  Distribusi Kategori Tahapan Kerjasama
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('database')}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Lihat Semua Database →
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {CREATOR_CATEGORY_CONFIG.map((cat) => {
                  const count = creators.filter(
                    (c) => (c.category || 'Belum Reach Out') === cat.category
                  ).length;
                  return (
                    <button
                      key={cat.tabId}
                      type="button"
                      onClick={() => setActiveTab(cat.tabId)}
                      className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-base">{cat.emoji}</span>
                        <span className="text-sm font-semibold text-slate-900">{count}</span>
                      </div>
                      <p className="text-[11px] font-medium text-slate-700 truncate">
                        {cat.category}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 2: FORM INPUT AFFILIATE / KOL + AI SMART PASTE SCREENSHOT
        ==================================================================== */}
        {activeTab === 'input' && (
          <div className="max-w-4xl mx-auto space-y-5">
            {/* Kotak AI Smart Paste Screenshot Profil */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingImage(true);
              }}
              onDragLeave={() => setIsDraggingImage(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingImage(false);
                const file = e.dataTransfer?.files?.[0];
                if (file) processPastedProfileImage(file);
              }}
              className={`bg-white rounded-2xl p-5 sm:p-6 border-2 border-dashed transition space-y-4 ${
                isDraggingImage
                  ? 'border-indigo-500 bg-indigo-50/40'
                  : 'border-slate-300 hover:border-slate-400'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <Wand2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                        AI Smart Paste Screenshot Profil Kreator
                      </h2>
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold text-[10px]">
                        AUTO-FILL AI
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Cukup tekan <strong>Ctrl + V (Paste)</strong> tangkapan layar profil TikTok / Instagram / Shopee / YouTube di halaman ini, AI akan otomatis membaca Username, Nama, Followers, Niche & Bio ke kolom formulir!
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    ref={screenshotInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) processPastedProfileImage(file);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleReadClipboardButton}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5" /> Paste Clipboard
                  </button>
                  <button
                    type="button"
                    onClick={() => screenshotInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs inline-flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" /> Pilih Gambar
                  </button>
                </div>
              </div>

              {aiScanState.isScanning && (
                <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center gap-3 text-xs font-medium text-indigo-900">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-600 shrink-0" />
                  <span>
                    Wahyu AI sedang membaca gambar screenshot profil dan mengisi kolom formulir secara otomatis...
                  </span>
                </div>
              )}

              {aiScanState.error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                  {aiScanState.error}
                </div>
              )}

              {aiScanState.extractedSummary && (
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-emerald-900">
                      ✅ Berhasil mengekstrak {aiScanState.extractedSummary.fields.length} atribut profil:
                    </p>
                    <p className="text-[11px] text-emerald-800">
                      {aiScanState.extractedSummary.fields.join(' • ')}
                    </p>
                  </div>
                  {aiScanState.previewUrl && (
                    <img
                      src={aiScanState.previewUrl}
                      alt="Preview Screenshot"
                      className="h-14 w-auto rounded-lg border border-emerald-200 object-cover"
                    />
                  )}
                </div>
              )}
            </div>

            {/* Form Utama Input Affiliate / KOL */}
            <form
              onSubmit={handleSubmitCreator}
              className="bg-white rounded-2xl p-5 sm:p-7 border border-slate-200 space-y-6"
            >
              <div className="pb-4 border-b border-slate-200/80">
                <h2 className="text-base sm:text-lg font-semibold text-slate-900">
                  Formulir Pendaftaran Affiliate & KOL Baru
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Lengkapi detail profil, metrik performa, skema kerjasama, serta Scope of Work (Video / Live)
                </p>
              </div>

              {/* Bagian 1: Identitas & Deteksi Anti-Double */}
              <div className="space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  1. Identitas Kreator & Validasi Anti-Double Username
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Username Media Sosial *
                    </label>
                    <input
                      type="text"
                      required
                      value={creatorForm.username}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, username: e.target.value })
                      }
                      placeholder="Contoh: @kai.sptraa"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-medium outline-none ${
                        duplicateCreatorMatch
                          ? 'bg-rose-50 border-rose-400 text-rose-900'
                          : 'bg-slate-50 border-slate-200 focus:bg-white focus:border-slate-400'
                      }`}
                    />
                    {duplicateCreatorMatch ? (
                      <div className="mt-1.5 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-700 font-medium flex items-start gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          <strong>Username Ganda Terdeteksi!</strong> Akun{' '}
                          <strong>{duplicateCreatorMatch.username}</strong> ({duplicateCreatorMatch.fullName}) sudah terdaftar oleh{' '}
                          <strong>{duplicateCreatorMatch.createdByName}</strong>.
                        </span>
                      </div>
                    ) : (
                      normalizeUsername(creatorForm.username) && (
                        <p className="text-[11px] text-emerald-600 font-medium mt-1">
                          ✓ Username tersedia & belum terdaftar di database
                        </p>
                      )
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nama Lengkap / Nama Panggung *
                    </label>
                    <input
                      type="text"
                      required
                      value={creatorForm.fullName}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, fullName: e.target.value })
                      }
                      placeholder="Contoh: Meidinti Ayu Ramadhani"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs font-medium outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Platform Utama *
                    </label>
                    <select
                      value={creatorForm.platform}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, platform: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                    >
                      {PLATFORMS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Niche Konten *
                    </label>
                    <select
                      value={creatorForm.niche}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, niche: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                    >
                      {NICHES.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Level Affiliate (1 - 8)
                    </label>
                    <select
                      value={creatorForm.affiliateLevel}
                      onChange={(e) =>
                        setCreatorForm({
                          ...creatorForm,
                          affiliateLevel: Number(e.target.value)
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold outline-none"
                    >
                      {AFFILIATE_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          Level {lvl}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Tipe Manajemen: Perorangan / Agency */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Tipe Kreator (Perorangan / Agency) *
                    </label>
                    <select
                      value={creatorForm.managementType}
                      onChange={(e) =>
                        setCreatorForm({
                          ...creatorForm,
                          managementType: e.target.value,
                          agencyName:
                            e.target.value === 'Agency' ? creatorForm.agencyName : ''
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                    >
                      <option value="Perorangan">👤 Perorangan (Direct Creator)</option>
                      <option value="Agency">🏢 Agency / MCN</option>
                    </select>
                  </div>

                  {creatorForm.managementType === 'Agency' && (
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-800 mb-1">
                        Nama Agency / Management *
                      </label>
                      <input
                        type="text"
                        required
                        value={creatorForm.agencyName}
                        onChange={(e) =>
                          setCreatorForm({ ...creatorForm, agencyName: e.target.value })
                        }
                        placeholder="Masukkan nama Agency / MCN yang menaungi kreator..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-indigo-50/40 border border-indigo-200 focus:bg-white focus:border-indigo-400 text-xs font-medium outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Gender / Tipe Akun
                    </label>
                    <select
                      value={creatorForm.gender}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, gender: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                    >
                      <option value="Wanita">Wanita</option>
                      <option value="Pria">Pria</option>
                      <option value="Pasangan / Family">Pasangan / Family</option>
                    </select>
                  </div>
                </div>

                {/* Kontak & Alamat Pengiriman Sample */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nomor WhatsApp *
                    </label>
                    <input
                      type="text"
                      required
                      value={creatorForm.whatsapp}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, whatsapp: e.target.value })
                      }
                      placeholder="0812xxxxxxxx"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Kota / Domisili
                    </label>
                    <input
                      type="text"
                      value={creatorForm.city}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, city: e.target.value })
                      }
                      placeholder="Contoh: Jakarta Selatan"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Email (Opsional)
                    </label>
                    <input
                      type="email"
                      value={creatorForm.email}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, email: e.target.value })
                      }
                      placeholder="kreator@email.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Alamat Lengkap Pengiriman Sample Produk
                  </label>
                  <textarea
                    rows={2}
                    value={creatorForm.shippingAddress}
                    onChange={(e) =>
                      setCreatorForm({ ...creatorForm, shippingAddress: e.target.value })
                    }
                    placeholder="Jalan, Nomor Rumah, RT/RW, Kelurahan, Kecamatan, Kota/Kabupaten, Kode Pos..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs outline-none"
                  />
                </div>
              </div>

              {/* Bagian 2: Metrik Performa & Multiple Sample Produk */}
              <div className="space-y-4 pt-4 border-t border-slate-200/80">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  2. Metrik Performa & Sample Produk
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Jumlah Followers *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={formatThousandInput(creatorForm.followers)}
                      onChange={(e) =>
                        setCreatorForm({
                          ...creatorForm,
                          followers: parseThousandInput(e.target.value)
                        })
                      }
                      placeholder="Contoh: 50.800"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs font-semibold outline-none"
                    />
                    {Number(creatorForm.followers) > 0 && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        Auto-Tier: <strong>{getCreatorTier(creatorForm.followers).label}</strong>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Rata-rata Views / Konten
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formatThousandInput(creatorForm.avgViews)}
                      onChange={(e) =>
                        setCreatorForm({
                          ...creatorForm,
                          avgViews: parseThousandInput(e.target.value)
                        })
                      }
                      placeholder="Contoh: 15.000"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs font-semibold outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Engagement Rate / ER (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={creatorForm.engagementRate}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, engagementRate: e.target.value })
                      }
                      placeholder="Contoh: 4.5"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs font-semibold outline-none"
                    />
                  </div>
                </div>

                {/* Input Multiple Sample Produk */}
                <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200">
                  <MultipleSampleProductsEditor
                    samples={creatorForm.sampleProducts}
                    onChange={(nextSamples) =>
                      setCreatorForm({ ...creatorForm, sampleProducts: nextSamples })
                    }
                  />
                </div>
              </div>

              {/* Bagian 3: Skema Affiliate vs KOL Berbayar + GMV 3 Bulan Terakhir */}
              <div className="space-y-4 pt-4 border-t border-slate-200/80">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  3. Skema Kerjasama (Affiliate Komisi vs KOL Berbayar)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      id: 'Affiliate',
                      title: '🤝 Affiliate (Free Sample + Komisi)',
                      desc: 'Langsung masuk ke Database Aktif tanpa perlu persetujuan fee'
                    },
                    {
                      id: 'KOL Berbayar',
                      title: '💎 KOL Berbayar (Rate Card + GMV 3 Bulan)',
                      desc: isSuperAdmin
                        ? 'Input langsung KOL Berbayar sebagai Super Admin'
                        : 'Otomatis masuk ke Meja Review Super Admin untuk persetujuan biaya'
                    }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCreatorForm({ ...creatorForm, type: opt.id })}
                      className={`p-3.5 rounded-xl border text-left transition ${
                        creatorForm.type === opt.id
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <p
                        className={`text-xs font-semibold ${
                          creatorForm.type === opt.id ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {opt.title}
                      </p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          creatorForm.type === opt.id ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {opt.desc}
                      </p>
                    </button>
                  ))}
                </div>

                {creatorForm.type === 'Affiliate' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Persentase Komisi Affiliate (%)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={creatorForm.commissionRate}
                        onChange={(e) =>
                          setCreatorForm({ ...creatorForm, commissionRate: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Estimasi GMV Bulanan (Rp)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={formatThousandInput(creatorForm.estMonthlyGmv)}
                        onChange={(e) =>
                          setCreatorForm({
                            ...creatorForm,
                            estMonthlyGmv: parseThousandInput(e.target.value)
                          })
                        }
                        placeholder="Contoh: 25.000.000"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Pengajuan Biaya / Rate Card KOL (Rp) *
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          required
                          value={formatThousandInput(creatorForm.rateCard)}
                          onChange={(e) =>
                            setCreatorForm({
                              ...creatorForm,
                              rateCard: parseThousandInput(e.target.value)
                            })
                          }
                          placeholder="Contoh: 1.500.000"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Komisi Tambahan (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={creatorForm.commissionRate}
                          onChange={(e) =>
                            setCreatorForm({ ...creatorForm, commissionRate: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold outline-none"
                        />
                      </div>
                    </div>

                    {/* Input Data GMV 3 Bulan Terakhir Per Bulan */}
                    <GmvThreeMonthsEditor
                      gmvHistory={creatorForm.gmvHistory}
                      onChange={(nextHistory) =>
                        setCreatorForm({ ...creatorForm, gmvHistory: nextHistory })
                      }
                    />
                  </div>
                )}
              </div>

              {/* Bagian 4: Scope of Work (Video / Live / Video & Live) */}
              <div className="space-y-4 pt-4 border-t border-slate-200/80">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  4. Scope of Work (Video, Live, atau Video & Live)
                </h3>

                <ScopeOfWorkEditor
                  value={creatorForm}
                  onChange={setCreatorForm}
                  isSuperAdmin={isSuperAdmin}
                />
              </div>

              {/* Bagian 5: Kategori Tahapan, Tag Status & Catatan */}
              <div className="space-y-4 pt-4 border-t border-slate-200/80">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  5. Kategori Tahapan Kerjasama, Tag Status & Catatan
                </h3>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Pilih Kategori Tahapan Awal
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
                    {CREATOR_CATEGORY_CONFIG.map((catItem) => {
                      const active = creatorForm.category === catItem.category;
                      return (
                        <button
                          key={catItem.category}
                          type="button"
                          onClick={() =>
                            setCreatorForm({ ...creatorForm, category: catItem.category })
                          }
                          className={`px-2.5 py-2 rounded-lg border text-[11px] font-medium flex items-center justify-center gap-1 transition ${
                            active
                              ? catItem.activeBtnClass
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span>{catItem.emoji}</span>
                          <span className="truncate">{catItem.category}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Tag Status Kreator
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {CREATOR_TAG_CONFIG.map((item) => {
                      const active = (creatorForm.tags || []).includes(item.tag);
                      return (
                        <button
                          key={item.tag}
                          type="button"
                          onClick={() =>
                            setCreatorForm({ ...creatorForm, tags: [item.tag] })
                          }
                          className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition ${
                            active
                              ? item.activeBtnClass
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span>{item.emoji}</span>
                          <span>{item.tag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Catatan Tambahan / Brief Singkat
                  </label>
                  <textarea
                    rows={2}
                    value={creatorForm.notes}
                    onChange={(e) =>
                      setCreatorForm({ ...creatorForm, notes: e.target.value })
                    }
                    placeholder="Catatan karakteristik kreator, kesepakatan khusus, atau hasil scan bio..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-slate-200/80">
                <button
                  type="button"
                  onClick={() => {
                    setCreatorForm(createEmptyCreatorForm());
                    setAiScanState({
                      isScanning: false,
                      previewUrl: '',
                      extractedSummary: null,
                      error: ''
                    });
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs"
                >
                  Reset Formulir
                </button>
                <button
                  type="submit"
                  disabled={Boolean(duplicateCreatorMatch)}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold text-xs shadow-xs"
                >
                  {creatorForm.type === 'KOL Berbayar' && !isSuperAdmin
                    ? 'Ajukan KOL Berbayar ke Admin'
                    : 'Simpan ke Database & Spreadsheet'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ====================================================================
            TAB 3: KALENDER AFFILIATE & KOL BULANAN (SEMUA ROLE)
        ==================================================================== */}
        {activeTab === 'calendar' && (
          <div className="space-y-4">
            {/* Header Kontrol Kalender Bulanan */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900">
                    Kalender Affiliate & KOL —{' '}
                    {BULAN_INDO[calendarMonthDate.getMonth()]}{' '}
                    {calendarMonthDate.getFullYear()}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Lihat jadwal bulanan, klik tanggal mana pun untuk mengisi jam Post Video / Live, serta pantau campaign Promo multi-hari
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      className="px-2.5 py-1.5 rounded-lg hover:bg-white text-slate-700 text-xs font-medium inline-flex items-center gap-1 transition"
                    >
                      <ChevronLeft className="w-4 h-4" /> Bulan Lalu
                    </button>
                    <button
                      type="button"
                      onClick={handleGoToToday}
                      className="px-3 py-1.5 rounded-lg bg-white text-slate-900 shadow-xs text-xs font-semibold mx-1"
                    >
                      Hari Ini
                    </button>
                    <button
                      type="button"
                      onClick={handleNextMonth}
                      className="px-2.5 py-1.5 rounded-lg hover:bg-white text-slate-700 text-xs font-medium inline-flex items-center gap-1 transition"
                    >
                      Bulan Depan <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => openAddScheduleModal(selectedCalendarDate, 'Promo')}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                    >
                      <Tag className="w-3.5 h-3.5" /> Input Promo Multi-Hari
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openAddScheduleModal(selectedCalendarDate, 'Video')}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Isi Jadwal Video / Live
                  </button>
                </div>
              </div>

              {/* Filter Tipe & Pencarian Kalender */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'ALL', label: `Semua Agenda (${currentMonthSchedules.length})` },
                    { id: 'Video', label: '🎬 Post Video' },
                    { id: 'Live', label: '📡 Live Streaming' },
                    { id: 'Promo', label: '🏷️ Promo Multi-Hari' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setCalendarTypeFilter(f.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                        calendarTypeFilter === f.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={calendarSearch}
                    onChange={(e) => setCalendarSearch(e.target.value)}
                    placeholder="Cari kreator atau judul promo..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs outline-none"
                  />
                </div>
              </div>

              {/* Strip Campaign Promo Multi-Hari yang Berlangsung Bulan Ini */}
              {currentMonthPromos.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <p className="text-[11px] font-semibold text-slate-600">
                    🏷️ Campaign Promo Kreator Berlangsung Bulan Ini ({currentMonthPromos.length}):
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {currentMonthPromos.map((pr) => {
                      const cMeta = getPromoColorMeta(pr.promoColor);
                      return (
                        <div
                          key={pr.id}
                          onClick={() => setSelectedCalendarDate(pr.date)}
                          className={`p-3 rounded-xl border bg-white cursor-pointer transition space-y-1.5 ${cMeta.cardBorder}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${cMeta.solidBadge}`}
                            >
                              {formatDateIndoShort(pr.date)} – {formatDateIndoShort(pr.endDate)} (
                              {pr.promoTotalDays}H)
                            </span>
                            <span className="text-[10px] font-medium text-slate-500">
                              {pr.username}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-900 line-clamp-1">
                            {pr.title}
                          </p>
                          {pr.promoDetail && (
                            <p className="text-[11px] text-slate-500 line-clamp-1">
                              {pr.promoDetail}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Layout 2 Kolom: Grid Kalender Bulanan + Panel Detail Harian */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Grid Kalender 7 Hari */}
              <div className="lg:col-span-8 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200">
                <div className="grid grid-cols-7 gap-1.5 mb-2">
                  {HARI_SINGKAT.map((hari) => (
                    <div
                      key={hari}
                      className="text-center text-[11px] font-semibold text-slate-500 py-1.5"
                    >
                      {hari}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {calendarGridDays.map((cell) => {
                    const dayEvents = schedulesByDateMap[cell.dateKey] || [];
                    const isSelected = selectedCalendarDate === cell.dateKey;
                    const isToday = todayDateKey === cell.dateKey;

                    return (
                      <div
                        key={cell.dateKey}
                        onClick={() => setSelectedCalendarDate(cell.dateKey)}
                        className={`min-h-[96px] sm:min-h-[112px] p-1.5 rounded-xl border transition cursor-pointer flex flex-col justify-between group ${
                          isSelected
                            ? 'border-slate-900 bg-slate-50/90 ring-1 ring-slate-900'
                            : cell.isCurrentMonth
                            ? 'border-slate-200/80 bg-white hover:border-slate-300'
                            : 'border-slate-100 bg-slate-50/40 opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`w-6 h-6 rounded-lg text-[11px] font-semibold flex items-center justify-center ${
                              isToday
                                ? 'bg-slate-900 text-white'
                                : cell.isCurrentMonth
                                ? 'text-slate-800'
                                : 'text-slate-400'
                            }`}
                          >
                            {cell.dayNumber}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openAddScheduleModal(cell.dateKey, 'Video');
                            }}
                            title={`Tambah jadwal tanggal ${cell.dateKey}`}
                            className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded-md bg-slate-900 text-white flex items-center justify-center transition"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="space-y-1 mt-1 overflow-hidden">
                          {dayEvents.slice(0, 3).map((ev, idx) => {
                            if (ev.type === 'Promo') {
                              const pColor = getPromoColorMeta(ev.promoColor);
                              return (
                                <div
                                  key={`${ev.id}-${idx}`}
                                  className={`px-1.5 py-0.5 rounded-md border text-[9px] font-semibold truncate ${pColor.calendarChip}`}
                                >
                                  🏷️ {ev.title} ({ev.promoDayIndex}/{ev.promoTotalDays})
                                </div>
                              );
                            }
                            return (
                              <div
                                key={`${ev.id}-${idx}`}
                                className={`px-1.5 py-0.5 rounded-md text-[9px] font-medium truncate ${
                                  ev.type === 'Live'
                                    ? 'bg-rose-50 text-rose-800 border border-rose-200/80'
                                    : 'bg-sky-50 text-sky-800 border border-sky-200/80'
                                }`}
                              >
                                {ev.type === 'Live' ? '📡' : '🎬'} {ev.time} {ev.username}
                              </div>
                            );
                          })}

                          {dayEvents.length > 3 && (
                            <p className="text-[9px] font-semibold text-slate-500 px-1">
                              +{dayEvents.length - 3} agenda lainnya
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Panel Detail Jadwal Tanggal Terpilih */}
              <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200 space-y-4 h-fit">
                <div className="pb-3 border-b border-slate-200/80 flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Agenda Tanggal Terpilih
                    </span>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 mt-0.5">
                      {formatDateIndoLong(selectedCalendarDate)}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => openAddScheduleModal(selectedCalendarDate, 'Video')}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah
                  </button>
                </div>

                {selectedDateSchedules.length === 0 ? (
                  <div className="py-8 text-center space-y-2.5">
                    <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="text-xs font-medium text-slate-700">
                      Belum ada jadwal tayang di tanggal ini
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Klik tombol di bawah untuk mengisi jam Post Video atau Live Streaming
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openAddScheduleModal(selectedCalendarDate, 'Video')}
                        className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-medium text-xs"
                      >
                        + Jadwal Video / Live
                      </button>
                      {isSuperAdmin && (
                        <button
                          type="button"
                          onClick={() => openAddScheduleModal(selectedCalendarDate, 'Promo')}
                          className="px-3.5 py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium text-xs"
                        >
                          + Promo Multi-Hari
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedDateSchedules.map((ev, idx) => {
                      const isPromo = ev.type === 'Promo';
                      const pColor = isPromo ? getPromoColorMeta(ev.promoColor) : null;
                      const isDone =
                        ev.status === 'Sudah Tayang' || ev.status === 'Selesai';

                      return (
                        <div
                          key={`${ev.id}-${idx}`}
                          className={`p-3.5 rounded-xl border space-y-2.5 ${
                            isPromo ? pColor.detailCard : 'border-slate-200 bg-slate-50/70'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {isPromo ? (
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${pColor.solidBadge}`}
                                  >
                                    🏷️ PROMO HARI {ev.promoDayIndex}/{ev.promoTotalDays}
                                  </span>
                                ) : (
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                                      ev.type === 'Live'
                                        ? 'bg-rose-600 text-white'
                                        : 'bg-slate-900 text-white'
                                    }`}
                                  >
                                    {ev.type === 'Live' ? '📡 LIVE' : '🎬 VIDEO'} • {ev.time} WIB
                                  </span>
                                )}

                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                                    isDone
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : 'bg-white text-slate-600 border-slate-200'
                                  }`}
                                >
                                  {ev.status}
                                </span>
                              </div>

                              <h4 className="text-xs font-semibold text-slate-900">
                                {ev.title}
                              </h4>
                              <p className="text-[11px] text-slate-600">
                                {ev.username} • {ev.platform}
                                {ev.type === 'Live' ? ` • ${ev.exclusivity}` : ''}
                              </p>
                            </div>
                          </div>

                          {isPromo && ev.promoDetail && (
                            <div
                              className={`p-2.5 rounded-lg bg-white border text-[11px] text-slate-600 space-y-1.5 ${pColor.briefBox}`}
                            >
                              <p>{ev.promoDetail}</p>
                              <button
                                type="button"
                                onClick={() =>
                                  copyTextToClipboard(
                                    `${ev.title} (${formatDateIndoShort(
                                      ev.date
                                    )} - ${formatDateIndoShort(ev.endDate)}): ${ev.promoDetail}`,
                                    'Brief Promo'
                                  )
                                }
                                className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-[10px] inline-flex items-center gap-1"
                              >
                                <Copy className="w-3 h-3" /> Salin Brief Promo
                              </button>
                            </div>
                          )}

                          {ev.videoLink && (
                            <a
                              href={ev.videoLink}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] font-semibold text-indigo-700 hover:underline inline-flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" /> Buka Link Konten / Materi
                            </a>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-slate-200/70">
                            <button
                              type="button"
                              onClick={() => handleToggleScheduleStatus(ev)}
                              className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200 text-[11px] font-medium"
                            >
                              {isDone ? '↺ Tandai Terjadwal' : '✓ Tandai Selesai'}
                            </button>

                            {(!isPromo || isSuperAdmin) && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditScheduleModal(ev)}
                                  className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"
                                  title="Edit Jadwal"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>

                                {confirmDeleteScheduleId === ev.id ? (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteSchedule(ev)}
                                    className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-semibold"
                                  >
                                    Hapus?
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteScheduleId(ev.id)}
                                    className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-slate-200"
                                    title="Hapus Jadwal"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 4A: DATABASE KREATOR (TABEL, KATALOG KARTU, & PAPAN KANBAN)
        ==================================================================== */}
        {activeTab === 'database' && (
          <div className="space-y-4">
            {/* Header & Filter Database */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900">
                    Database Affiliator & KOL ({filteredDatabaseCreators.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Kelola seluruh data kreator, ubah kategori tahapan, pantau status Boost Ads, atau klik kreator untuk Profil 360°
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center bg-slate-100 p-1 rounded-xl">
                    {[
                      { id: 'table', label: 'Tabel', icon: List },
                      { id: 'grid', label: 'Kartu', icon: LayoutGrid },
                      { id: 'kanban', label: 'Kanban', icon: Columns }
                    ].map((mode) => {
                      const ModeIcon = mode.icon;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setDbViewMode(mode.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition ${
                            dbViewMode === mode.id
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <ModeIcon className="w-3.5 h-3.5" />
                          <span>{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={creators.length === 0}
                    onClick={handleExportCSV}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 border border-slate-200 font-medium text-xs inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> CSV
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('input')}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Input Baru
                  </button>
                </div>
              </div>

              {/* Baris Pencarian & Filter */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                <div className="relative lg:col-span-2">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={dbSearch}
                    onChange={(e) => setDbSearch(e.target.value)}
                    placeholder="Cari username, nama, agency, niche, kota, atau sample..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs outline-none"
                  />
                </div>

                <select
                  value={dbTypeFilter}
                  onChange={(e) => setDbTypeFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                >
                  <option value="ALL">Semua Skema</option>
                  <option value="Affiliate">🤝 Affiliate</option>
                  <option value="KOL Berbayar">💎 KOL Berbayar</option>
                </select>

                <select
                  value={dbPlatformFilter}
                  onChange={(e) => setDbPlatformFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                >
                  <option value="ALL">Semua Platform</option>
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>

                <select
                  value={dbBoostFilter}
                  onChange={(e) => setDbBoostFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                >
                  <option value="ALL">Semua Status Boost Ads</option>
                  <option value="BOOSTED">⚡ Sudah di-Boost Ads</option>
                  <option value="READY">🔑 Siap Boost (Ada Kode)</option>
                  <option value="UNBOOSTED">⏳ Belum di-Boost Ads</option>
                </select>
              </div>
            </div>

            {/* Konten Database Sesuai Mode Tampilan */}
            {filteredDatabaseCreators.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 space-y-3">
                <Database className="w-9 h-9 text-slate-300 mx-auto" />
                <h3 className="text-sm font-semibold text-slate-900">
                  {creators.length === 0
                    ? 'Database Kreator Masih Kosong'
                    : 'Tidak Ada Kreator yang Cocok dengan Filter'}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {creators.length === 0
                    ? 'Hubungkan Google Spreadsheet untuk menarik data real atau mulai tambahkan data Affiliate / KOL baru.'
                    : 'Coba ubah kata kunci pencarian atau atur ulang filter di atas.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('input')}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs"
                  >
                    + Input Affiliate / KOL
                  </button>
                  {!sheetConfig.webhookUrl && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('sheets')}
                      className="px-4 py-2 rounded-xl bg-white text-slate-700 border border-slate-200 font-medium text-xs"
                    >
                      Hubungkan Google Spreadsheet
                    </button>
                  )}
                </div>
              </div>
            ) : dbViewMode === 'table' ? (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 text-[11px] font-semibold border-b border-slate-200">
                        <th className="py-3 px-4">Kreator & Identitas</th>
                        <th className="py-3 px-3">Metrik & ER</th>
                        <th className="py-3 px-3">Skema & Biaya</th>
                        <th className="py-3 px-3">SOW & Boost Ads</th>
                        <th className="py-3 px-3">Kategori Tahapan</th>
                        <th className="py-3 px-3">Tag Status</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredDatabaseCreators.map((c) => {
                        const tier = getCreatorTier(c.followers);
                        const overdue = getCreatorOverdueReminder(c);
                        const boostedCount = (c.videoItems || []).filter(
                          (v) => v.isBoosted
                        ).length;
                        const totalVid = (c.videoItems || []).length;
                        const currentTag = (c.tags || [])[0] || 'Baru Kerjasama';
                        const tagMeta = getCreatorTagMeta(currentTag);
                        const catMeta = getCreatorCategoryMeta(
                          c.category || 'Belum Reach Out'
                        );
                        const cleanWa = String(c.whatsapp || '')
                          .replace(/\D/g, '')
                          .replace(/^0/, '62');

                        return (
                          <tr
                            key={c.id}
                            onClick={() => setSelectedCreatorId(c.id)}
                            className="hover:bg-slate-50/80 transition cursor-pointer"
                          >
                            <td className="py-3.5 px-4">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-semibold text-slate-900">
                                  {c.username}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${tier.badge}`}
                                >
                                  {tier.label}
                                </span>
                                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700">
                                  Lv.{c.affiliateLevel || 1}
                                </span>
                                {overdue && (
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                                    ⏰ {overdue.daysElapsed}H+ Belum SOW
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                {c.fullName} • {c.platform} • {c.niche}
                                {c.managementType === 'Agency'
                                  ? ` • 🏢 ${c.agencyName}`
                                  : ''}
                              </p>
                            </td>

                            <td className="py-3.5 px-3">
                              <p className="font-semibold text-slate-800">
                                {formatCompactNumber(c.followers)} Folls
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Views {formatCompactNumber(c.avgViews)} • ER {c.engagementRate}%
                              </p>
                            </td>

                            <td className="py-3.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                                  c.type === 'KOL Berbayar'
                                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                {c.type}
                              </span>
                              <p className="text-[11px] font-medium text-slate-700 mt-1">
                                {c.type === 'KOL Berbayar'
                                  ? formatRupiah(c.rateCard)
                                  : `Komisi ${c.commissionRate}%`}
                              </p>
                            </td>

                            <td className="py-3.5 px-3">
                              <p className="font-medium text-slate-800">{c.sowType}</p>
                              <div className="flex flex-wrap items-center gap-1 mt-1">
                                {totalVid > 0 && (
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                                      boostedCount > 0
                                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                        : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    ⚡ Boost {boostedCount}/{totalVid}
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-3.5 px-3" onClick={(e) => e.stopPropagation()}>
                              <select
                                value={c.category || 'Belum Reach Out'}
                                onChange={(e) =>
                                  handleQuickUpdateCreator(
                                    c,
                                    { category: e.target.value },
                                    `Kategori ${c.username} diubah menjadi "${e.target.value}"`
                                  )
                                }
                                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium outline-none ${catMeta.badgeClass}`}
                              >
                                {KATEGORI_PIPELINE.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {getCreatorCategoryMeta(cat).emoji} {cat}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="py-3.5 px-3" onClick={(e) => e.stopPropagation()}>
                              <select
                                value={currentTag}
                                onChange={(e) =>
                                  handleQuickUpdateCreator(
                                    c,
                                    { tags: [e.target.value] },
                                    `Tag ${c.username} diubah menjadi "${e.target.value}"`
                                  )
                                }
                                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium outline-none ${tagMeta.badgeClass}`}
                              >
                                {AVAILABLE_TAGS.map((tg) => (
                                  <option key={tg} value={tg}>
                                    {getCreatorTagMeta(tg).emoji} {tg}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td
                              className="py-3.5 px-4 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1">
                                {cleanWa && (
                                  <a
                                    href={`https://wa.me/${cleanWa}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/70"
                                    title="Chat WhatsApp"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setSelectedCreatorId(c.id)}
                                  className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200"
                                  title="Lihat Profil 360°"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingCreator(prepareCreatorForEdit(c))}
                                  className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200"
                                  title="Edit Data"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCreator(c)}
                                  className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 text-rose-600 border border-slate-200"
                                  title="Hapus Data"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : dbViewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredDatabaseCreators.map((c) => {
                  const tier = getCreatorTier(c.followers);
                  const cleanWa = String(c.whatsapp || '')
                    .replace(/\D/g, '')
                    .replace(/^0/, '62');
                  const boostedCount = (c.videoItems || []).filter(
                    (v) => v.isBoosted
                  ).length;

                  return (
                    <div
                      key={c.id}
                      onClick={() => setSelectedCreatorId(c.id)}
                      className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-slate-300 transition cursor-pointer flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h3 className="text-sm font-semibold text-slate-900">
                                {c.username}
                              </h3>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${tier.badge}`}
                              >
                                {tier.label}
                              </span>
                              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700">
                                Lv.{c.affiliateLevel || 1}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {c.fullName} • {c.platform} • {c.niche}
                            </p>
                          </div>
                          {boostedCount > 0 && (
                            <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold shrink-0">
                              ⚡ {boostedCount} Boost
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                          <div>
                            <p className="text-[10px] text-slate-500">Followers</p>
                            <p className="text-xs font-semibold text-slate-900">
                              {formatCompactNumber(c.followers)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-500">Avg Views</p>
                            <p className="text-xs font-semibold text-slate-900">
                              {formatCompactNumber(c.avgViews)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-500">ER %</p>
                            <p className="text-xs font-semibold text-slate-900">
                              {c.engagementRate}%
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                            {c.category || 'Belum Reach Out'}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                            SOW: {c.sowType}
                          </span>
                        </div>
                      </div>

                      <div
                        className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="text-xs font-semibold text-slate-800">
                          {c.type === 'KOL Berbayar'
                            ? formatRupiah(c.rateCard)
                            : `Komisi ${c.commissionRate}%`}
                        </span>

                        <div className="flex items-center gap-1.5">
                          {cleanWa && (
                            <a
                              href={`https://wa.me/${cleanWa}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-medium text-[11px] inline-flex items-center gap-1"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> WA
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedCreatorId(c.id)}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-[11px]"
                          >
                            Profil 360°
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Mode Tampilan Papan Kanban Pipeline */
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {SAMPLE_PIPELINE.map((stage, stageIdx) => {
                  const stageCreators = filteredDatabaseCreators.filter(
                    (c) => (c.sampleStatus || 'Baru Terdaftar') === stage
                  );
                  return (
                    <div
                      key={stage}
                      className="bg-slate-100/70 rounded-2xl p-3.5 border border-slate-200/80 space-y-3"
                    >
                      <div className="flex items-center justify-between px-1">
                        <h3 className="text-xs font-semibold text-slate-800">{stage}</h3>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-700">
                          {stageCreators.length}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {stageCreators.map((c) => (
                          <div
                            key={c.id}
                            onClick={() => setSelectedCreatorId(c.id)}
                            className="bg-white rounded-xl p-3 border border-slate-200 hover:border-slate-300 cursor-pointer space-y-2"
                          >
                            <div>
                              <p className="text-xs font-semibold text-slate-900 truncate">
                                {c.username}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {c.platform} • {formatCompactNumber(c.followers)}
                              </p>
                            </div>

                            <div
                              className="flex items-center justify-between gap-1 pt-1 border-t border-slate-100"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                disabled={stageIdx === 0}
                                onClick={() =>
                                  handleQuickUpdateCreator(
                                    c,
                                    { sampleStatus: SAMPLE_PIPELINE[stageIdx - 1] },
                                    `Tahap ${c.username} mundur ke ${SAMPLE_PIPELINE[stageIdx - 1]}`
                                  )
                                }
                                className="px-2 py-1 rounded-md bg-slate-100 disabled:opacity-30 text-slate-700 text-[10px] font-medium"
                              >
                                ← Mundur
                              </button>
                              <button
                                type="button"
                                disabled={stageIdx === SAMPLE_PIPELINE.length - 1}
                                onClick={() =>
                                  handleQuickUpdateCreator(
                                    c,
                                    { sampleStatus: SAMPLE_PIPELINE[stageIdx + 1] },
                                    `Tahap ${c.username} maju ke ${SAMPLE_PIPELINE[stageIdx + 1]}`
                                  )
                                }
                                className="px-2 py-1 rounded-md bg-slate-900 disabled:opacity-30 text-white text-[10px] font-medium"
                              >
                                Maju →
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ====================================================================
            TAB 4B: REVIEW PERSETUJUAN KOL BERBAYAR (KHUSUS SUPER ADMIN)
        ==================================================================== */}
        {activeTab === 'reminders' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-semibold text-[10px]">
                    MONITORING SLA ≥ 14 HARI SEJAK INPUT
                  </span>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 mt-1.5">
                    Reminder Kreator Belum Input Link Video / Jadwal Live ({filteredReminderItems.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Daftar kreator yang telah melewati 14 hari sejak tanggal pendaftaran namun belum melengkapi Link Video atau Jadwal Live sesuai paket SOW
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl">
                  {[
                    { id: 'ALL', label: `Semua (${overdueReminders.length})` },
                    {
                      id: 'PAID_KOL',
                      label: `🚨 KOL Berbayar (${overduePaidKolReminders.length})`
                    },
                    {
                      id: 'AFFILIATE',
                      label: `🤝 Affiliate (${overdueAffiliateReminders.length})`
                    }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setReminderFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        reminderFilter === f.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredReminderItems.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 space-y-2">
                <CheckCircle2 className="w-9 h-9 text-emerald-500 mx-auto" />
                <p className="text-sm font-semibold text-slate-900">
                  Tidak Ada Tunggakan SOW ≥ 14 Hari!
                </p>
                <p className="text-xs text-slate-500">
                  Semua kreator pada filter ini sudah melengkapi link video / jadwal live tepat waktu.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredReminderItems.map((item) => {
                  const c = item.creator;
                  const waUrl = buildFollowUpWaUrl(c, item.summaryText, item.daysElapsed);
                  return (
                    <div
                      key={c.id}
                      className={`bg-white rounded-2xl p-5 border space-y-3.5 ${
                        item.isPaidKol ? 'border-rose-200 bg-rose-50/20' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded-md font-semibold text-[10px] ${
                                item.isPaidKol
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              ⏰ Lewat {item.daysElapsed} Hari
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[10px]">
                              {c.type}
                            </span>
                          </div>
                          <h3 className="text-sm font-semibold text-slate-900 mt-1.5">
                            {c.username} — {c.fullName}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {c.platform} • {c.niche} • PIC: {c.createdByName}
                          </p>
                        </div>

                        {item.isPaidKol && (
                          <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
                            {formatRupiah(c.rateCard)}
                          </span>
                        )}
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700">
                        <p>
                          <strong>Kekurangan SOW ({c.sowType}):</strong>{' '}
                          <span className="text-rose-700 font-semibold">{item.summaryText}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-medium text-xs inline-flex items-center gap-1.5"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> Follow Up WA
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedCreatorId(c.id)}
                          className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-medium text-xs"
                        >
                          Detail 360°
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCreator(prepareCreatorForEdit(c))}
                          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Input Link / Jadwal
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ====================================================================
            MENU KHUSUS LIST TAG KREATOR:
            - Baru Kerjasama, Lanjutkan Kerjasama, Butuh Perhatian, Blacklist
        ==================================================================== */}
        {activeTagMenuConfig && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span
                    className={`px-2.5 py-1 rounded-md text-[10px] font-semibold border inline-flex items-center gap-1.5 ${activeTagMenuConfig.badgeClass}`}
                  >
                    <span>{activeTagMenuConfig.emoji}</span>
                    <span>LIST TAG STATUS KREATOR</span>
                  </span>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 mt-1.5">
                    {activeTagMenuConfig.emoji} Tag: {activeTagMenuConfig.tag} (
                    {filteredTagMenuCreators.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{activeTagMenuConfig.desc}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCreatorForm(createEmptyCreatorForm(activeTagMenuConfig.tag));
                    setActiveTab('input');
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Input Kreator ({activeTagMenuConfig.tag})
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={tagListSearch}
                      onChange={(e) => setTagListSearch(e.target.value)}
                      placeholder={`Cari kreator di ${activeTagMenuConfig.tag}...`}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs outline-none"
                    />
                  </div>

                  <select
                    value={tagListType}
                    onChange={(e) => setTagListType(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                  >
                    <option value="ALL">Semua Skema (Affiliate & KOL)</option>
                    <option value="Affiliate">🤝 Affiliate</option>
                    <option value="KOL Berbayar">💎 KOL Berbayar</option>
                  </select>

                  <select
                    value={tagListPlatform}
                    onChange={(e) => setTagListPlatform(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                  >
                    <option value="ALL">Semua Platform</option>
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setTagListViewMode('table')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 ${
                      tagListViewMode === 'table'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" /> Tabel
                  </button>
                  <button
                    type="button"
                    onClick={() => setTagListViewMode('grid')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 ${
                      tagListViewMode === 'grid'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" /> Kartu
                  </button>
                </div>
              </div>
            </div>

            {filteredTagMenuCreators.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 space-y-3">
                <div className="text-3xl">{activeTagMenuConfig.emoji}</div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Belum Ada Kreator dengan Tag "{activeTagMenuConfig.tag}"
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Anda dapat mengubah tag kreator langsung dari halaman Database Kreator atau Profil 360°.
                </p>
              </div>
            ) : tagListViewMode === 'table' ? (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 text-[11px] font-semibold border-b border-slate-200">
                        <th className="py-3 px-4">Kreator & Platform</th>
                        <th className="py-3 px-3">Metrik & ER</th>
                        <th className="py-3 px-3">Kategori Tahapan</th>
                        <th className="py-3 px-3">Catatan</th>
                        <th className="py-3 px-3">Ubah Tag</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredTagMenuCreators.map((c) => (
                        <tr
                          key={c.id}
                          onClick={() => setSelectedCreatorId(c.id)}
                          className="hover:bg-slate-50/80 transition cursor-pointer"
                        >
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-slate-900">{c.username}</p>
                            <p className="text-[11px] text-slate-500">
                              {c.fullName} • {c.platform} • {c.niche}
                            </p>
                          </td>
                          <td className="py-3.5 px-3">
                            <p className="font-semibold text-slate-800">
                              {formatCompactNumber(c.followers)} Folls
                            </p>
                            <p className="text-[11px] text-slate-500">ER {c.engagementRate}%</p>
                          </td>
                          <td className="py-3.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                                getCreatorCategoryMeta(c.category || 'Belum Reach Out').badgeClass
                              }`}
                            >
                              {getCreatorCategoryMeta(c.category || 'Belum Reach Out').emoji}{' '}
                              {c.category || 'Belum Reach Out'}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 max-w-xs">
                            <p className="text-[11px] text-slate-600 line-clamp-1">
                              {c.notes || '-'}
                            </p>
                          </td>
                          <td className="py-3.5 px-3" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={(c.tags || [])[0] || activeTagMenuConfig.tag}
                              onChange={(e) =>
                                handleQuickUpdateCreator(
                                  c,
                                  { tags: [e.target.value] },
                                  `Tag ${c.username} diubah menjadi "${e.target.value}"`
                                )
                              }
                              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium outline-none ${activeTagMenuConfig.badgeClass}`}
                            >
                              {AVAILABLE_TAGS.map((tg) => (
                                <option key={tg} value={tg}>
                                  {getCreatorTagMeta(tg).emoji} {tg}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td
                            className="py-3.5 px-4 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedCreatorId(c.id)}
                              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-medium text-[11px]"
                            >
                              Profil 360°
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTagMenuCreators.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCreatorId(c.id)}
                    className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-slate-300 transition cursor-pointer space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">{c.username}</h3>
                        <p className="text-xs text-slate-500">
                          {c.fullName} • {c.platform}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${activeTagMenuConfig.badgeClass}`}
                      >
                        {activeTagMenuConfig.emoji} {activeTagMenuConfig.tag}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">{c.notes || c.niche}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ====================================================================
            MENU KHUSUS LIST KATEGORI TAHAPAN KREATOR:
            - Belum Reach Out, Reach Out, Nego, Sent Product,
              Storyline, Drafting, Done Post
        ==================================================================== */}
        {activeCategoryMenuConfig && (
          <div className="space-y-4">
            {/* Banner Header Kategori */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span
                    className={`px-2.5 py-1 rounded-md text-[10px] font-semibold border inline-flex items-center gap-1.5 ${activeCategoryMenuConfig.badgeClass}`}
                  >
                    <span>{activeCategoryMenuConfig.emoji}</span>
                    <span>LIST KATEGORI TAHAPAN KERJASAMA</span>
                  </span>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 mt-1.5">
                    {activeCategoryMenuConfig.emoji} Kategori: {activeCategoryMenuConfig.category} (
                    {filteredCategoryMenuCreators.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {activeCategoryMenuConfig.desc}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCreatorForm(
                        createEmptyCreatorForm(
                          'Baru Kerjasama',
                          activeCategoryMenuConfig.category
                        )
                      );
                      setActiveTab('input');
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Input Kreator ({activeCategoryMenuConfig.category})
                  </button>
                </div>
              </div>

              {/* Strip Pindah Cepat Antar 7 Kategori */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {CREATOR_CATEGORY_CONFIG.map((item) => {
                  const count = creators.filter(
                    (c) => (c.category || 'Belum Reach Out') === item.category
                  ).length;
                  const isCurrent = item.tabId === activeCategoryMenuConfig.tabId;
                  return (
                    <button
                      key={item.tabId}
                      type="button"
                      onClick={() => setActiveTab(item.tabId)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border inline-flex items-center gap-1.5 transition ${
                        isCurrent
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <span>{item.emoji}</span>
                      <span>{item.category}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded-md text-[10px] font-semibold ${
                          isCurrent
                            ? 'bg-white/20 text-white'
                            : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Ringkasan KPI Khusus Kategori Ini */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[11px] font-medium text-slate-500">Total di Kategori Ini</p>
                  <p className="text-xl font-semibold text-slate-900 mt-0.5">
                    {filteredCategoryMenuCreators.length}{' '}
                    <span className="text-xs font-normal text-slate-500">Kreator</span>
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[11px] font-medium text-slate-500">Total Followers</p>
                  <p className="text-xl font-semibold text-slate-900 mt-0.5">
                    {formatCompactNumber(
                      filteredCategoryMenuCreators.reduce(
                        (sum, c) => sum + (Number(c.followers) || 0),
                        0
                      )
                    )}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[11px] font-medium text-slate-500">Komposisi Skema</p>
                  <p className="text-xs font-semibold text-slate-800 mt-1.5">
                    {filteredCategoryMenuCreators.filter((c) => c.type === 'Affiliate').length}{' '}
                    Affiliate •{' '}
                    {filteredCategoryMenuCreators.filter((c) => c.type === 'KOL Berbayar').length}{' '}
                    KOL
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[11px] font-medium text-slate-500">Rata-rata ER</p>
                  <p className="text-xl font-semibold text-slate-900 mt-0.5">
                    {filteredCategoryMenuCreators.length > 0
                      ? (
                          filteredCategoryMenuCreators.reduce(
                            (sum, c) => sum + (Number(c.engagementRate) || 0),
                            0
                          ) / filteredCategoryMenuCreators.length
                        ).toFixed(1)
                      : '0.0'}
                    %
                  </p>
                </div>
              </div>

              {/* Filter & Pencarian dalam Menu Kategori */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={catListSearch}
                      onChange={(e) => setCatListSearch(e.target.value)}
                      placeholder={`Cari kreator di ${activeCategoryMenuConfig.category}...`}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs outline-none"
                    />
                  </div>

                  <select
                    value={catListType}
                    onChange={(e) => setCatListType(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                  >
                    <option value="ALL">Semua Skema (Affiliate & KOL)</option>
                    <option value="Affiliate">🤝 Affiliate</option>
                    <option value="KOL Berbayar">💎 KOL Berbayar</option>
                  </select>

                  <select
                    value={catListPlatform}
                    onChange={(e) => setCatListPlatform(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                  >
                    <option value="ALL">Semua Platform</option>
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setCatListViewMode('table')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 ${
                      catListViewMode === 'table'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" /> Tabel
                  </button>
                  <button
                    type="button"
                    onClick={() => setCatListViewMode('grid')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 ${
                      catListViewMode === 'grid'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" /> Kartu
                  </button>
                </div>
              </div>
            </div>

            {/* Konten Daftar Kreator Sesuai Kategori */}
            {filteredCategoryMenuCreators.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 space-y-3">
                <div className="text-3xl">{activeCategoryMenuConfig.emoji}</div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Belum Ada Kreator di Kategori "{activeCategoryMenuConfig.category}"
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Tambahkan kreator baru langsung ke kategori ini atau pindahkan kategori kreator dari menu Database Kreator.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('database')}
                    className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-medium text-xs"
                  >
                    Pilih dari Database Kreator
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreatorForm(
                        createEmptyCreatorForm(
                          'Baru Kerjasama',
                          activeCategoryMenuConfig.category
                        )
                      );
                      setActiveTab('input');
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs"
                  >
                    + Input Kreator Baru
                  </button>
                </div>
              </div>
            ) : catListViewMode === 'table' ? (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 text-[11px] font-semibold border-b border-slate-200">
                        <th className="py-3 px-4">Kreator & Platform</th>
                        <th className="py-3 px-3">Metrik & ER</th>
                        <th className="py-3 px-3">Skema & SOW</th>
                        <th className="py-3 px-3">Produk Sample / Catatan</th>
                        <th className="py-3 px-3">Pindahkan Kategori</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredCategoryMenuCreators.map((c) => {
                        const tier = getCreatorTier(c.followers);
                        const cleanWa = String(c.whatsapp || '')
                          .replace(/\D/g, '')
                          .replace(/^0/, '62');
                        return (
                          <tr
                            key={c.id}
                            onClick={() => setSelectedCreatorId(c.id)}
                            className="hover:bg-slate-50/80 transition cursor-pointer"
                          >
                            <td className="py-3.5 px-4">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-semibold text-slate-900">
                                  {c.username}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${tier.badge}`}
                                >
                                  {tier.label}
                                </span>
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                                  Lv.{c.affiliateLevel || 1}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500">
                                {c.fullName} • {c.platform} • {c.niche}
                              </p>
                            </td>

                            <td className="py-3.5 px-3">
                              <p className="font-semibold text-slate-800">
                                {formatCompactNumber(c.followers)} Folls
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Views {formatCompactNumber(c.avgViews)} • ER {c.engagementRate}%
                              </p>
                            </td>

                            <td className="py-3.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                                  c.type === 'KOL Berbayar'
                                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                {c.type}
                              </span>
                              <p className="text-[11px] text-slate-600 mt-1">
                                SOW: <strong>{c.sowType}</strong> ({c.sampleStatus})
                              </p>
                            </td>

                            <td className="py-3.5 px-3 max-w-xs">
                              <p className="text-[11px] text-slate-700 font-medium line-clamp-1">
                                {c.sampleProduct || '-'}
                              </p>
                              {c.notes && (
                                <p className="text-[11px] text-slate-500 line-clamp-1">
                                  {c.notes}
                                </p>
                              )}
                            </td>

                            <td className="py-3.5 px-3" onClick={(e) => e.stopPropagation()}>
                              <select
                                value={c.category || activeCategoryMenuConfig.category}
                                onChange={(e) =>
                                  handleQuickUpdateCreator(
                                    c,
                                    { category: e.target.value },
                                    `Kategori ${c.username} dipindahkan ke "${e.target.value}"`
                                  )
                                }
                                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium outline-none ${activeCategoryMenuConfig.badgeClass}`}
                              >
                                {KATEGORI_PIPELINE.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {getCreatorCategoryMeta(cat).emoji} {cat}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td
                              className="py-3.5 px-4 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1">
                                {cleanWa && (
                                  <a
                                    href={`https://wa.me/${cleanWa}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/70"
                                    title="Chat WhatsApp"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setSelectedCreatorId(c.id)}
                                  className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/70"
                                  title="Profil 360°"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingCreator(prepareCreatorForEdit(c))}
                                  className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/70"
                                  title="Edit Kreator"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCategoryMenuCreators.map((c) => {
                  const tier = getCreatorTier(c.followers);
                  const cleanWa = String(c.whatsapp || '')
                    .replace(/\D/g, '')
                    .replace(/^0/, '62');
                  return (
                    <div
                      key={c.id}
                      onClick={() => setSelectedCreatorId(c.id)}
                      className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-slate-300 transition cursor-pointer flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="text-sm font-semibold text-slate-900">
                                {c.username}
                              </h3>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${tier.badge}`}
                              >
                                {tier.label}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500">
                              {c.fullName} • {c.platform} • {c.niche}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${activeCategoryMenuConfig.badgeClass}`}
                          >
                            {activeCategoryMenuConfig.emoji} {activeCategoryMenuConfig.category}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                          <div>
                            <p className="text-[10px] text-slate-500">Followers</p>
                            <p className="text-xs font-semibold text-slate-900">
                              {formatCompactNumber(c.followers)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-500">Avg Views</p>
                            <p className="text-xs font-semibold text-slate-900">
                              {formatCompactNumber(c.avgViews)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-500">ER %</p>
                            <p className="text-xs font-semibold text-slate-900">
                              {c.engagementRate}%
                            </p>
                          </div>
                        </div>

                        {c.sampleProduct && (
                          <p className="text-[11px] text-slate-600">
                            📦 Sample: <strong>{c.sampleProduct}</strong>
                          </p>
                        )}
                      </div>

                      <div
                        className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          value={c.category || activeCategoryMenuConfig.category}
                          onChange={(e) =>
                            handleQuickUpdateCreator(
                              c,
                              { category: e.target.value },
                              `Kategori ${c.username} dipindahkan ke "${e.target.value}"`
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-700 outline-none"
                        >
                          {KATEGORI_PIPELINE.map((cat) => (
                            <option key={cat} value={cat}>
                              Pindah: {cat}
                            </option>
                          ))}
                        </select>

                        <div className="flex items-center gap-1.5">
                          {cleanWa && (
                            <a
                              href={`https://wa.me/${cleanWa}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-medium text-[11px] inline-flex items-center gap-1"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> WA
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedCreatorId(c.id)}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-[11px]"
                          >
                            Detail
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ====================================================================
            TAB 4: REVIEW PERSETUJUAN KOL BERBAYAR (KHUSUS SUPER ADMIN)
        ==================================================================== */}
        {activeTab === 'approvals' && isSuperAdmin && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200">
              <h2 className="text-base sm:text-lg font-semibold text-slate-900">
                Meja Review Pengajuan KOL Berbayar ({pendingKolList.length})
              </h2>
              <p className="text-xs text-slate-500">
                Evaluasi efisiensi Rate Card vs Rata-rata Views (CPM) sebelum menyetujui budget KOL yang diajukan Staff
              </p>
            </div>

            {pendingKolList.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 space-y-2">
                <CheckCircle2 className="w-9 h-9 text-emerald-500 mx-auto" />
                <p className="text-sm font-semibold text-slate-900">
                  Semua Pengajuan KOL Berbayar Sudah Direview!
                </p>
                <p className="text-xs text-slate-500">
                  Belum ada pengajuan KOL berbayar baru dari tim Staff.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingKolList.map((c) => {
                  const cpm = calculateCPM(c.rateCard, c.avgViews);
                  const gmvList = Array.isArray(c.gmvHistory) ? c.gmvHistory : [];
                  const totalGmv3M = gmvList.reduce(
                    (sum, item) => sum + (Number(item?.amount) || 0),
                    0
                  );
                  const avgGmv3M = gmvList.length > 0 ? Math.round(totalGmv3M / gmvList.length) : 0;
                  return (
                    <div
                      key={c.id}
                      className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-semibold text-[10px]">
                              DIAJUKAN OLEH: {c.createdByName}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-semibold text-[10px]">
                              Affiliate Level {c.affiliateLevel || 1}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium text-[10px]">
                              {c.managementType === 'Agency'
                                ? `🏢 Agency: ${c.agencyName || '-'}`
                                : '👤 Perorangan'}
                            </span>
                          </div>
                          <h3 className="text-base font-semibold text-slate-900 mt-1.5">
                            {c.username} — {c.fullName}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {c.platform} • {c.niche} • {formatCompactNumber(c.followers)} Followers
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedCreatorId(c.id)}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs shrink-0"
                        >
                          Detail 360°
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <div>
                          <p className="text-[10px] font-medium text-slate-500">Rate Card</p>
                          <p className="text-xs font-semibold text-slate-900 mt-0.5">
                            {formatRupiah(c.rateCard)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-slate-500">Avg Views & ER</p>
                          <p className="text-xs font-semibold text-slate-900 mt-0.5">
                            {formatCompactNumber(c.avgViews)} ({c.engagementRate}%)
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-slate-500">Analisa CPM</p>
                          <p className="text-xs font-semibold text-slate-900 mt-0.5">
                            {cpm > 0 ? formatRupiah(cpm) : '-'}
                          </p>
                        </div>
                      </div>

                      {/* Rincian GMV 3 Bulan Terakhir untuk Pertimbangan Persetujuan Admin */}
                      <div className="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-200/80 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-indigo-950">
                            📊 Riwayat GMV 3 Bulan Terakhir
                          </span>
                          <span className="text-[10px] font-semibold text-indigo-700 bg-white px-2 py-0.5 rounded-md border border-indigo-200">
                            Avg: {formatRupiah(avgGmv3M)}/bln
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {gmvList.map((g, gIdx) => (
                            <div
                              key={gIdx}
                              className="p-2 rounded-lg bg-white border border-slate-200"
                            >
                              <p className="text-[10px] text-slate-500 truncate">
                                {g.label || `Bulan ${gIdx + 1}`}
                              </p>
                              <p className="text-[11px] font-semibold text-slate-900 mt-0.5 truncate">
                                {formatRupiah(g.amount || 0)}
                              </p>
                            </div>
                          ))}
                        </div>
                        <p className="text-[10px] text-slate-600">
                          Total GMV 3 Bulan: <strong className="text-slate-900">{formatRupiah(totalGmv3M)}</strong>
                        </p>
                      </div>

                      <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1">
                        <p>
                          <strong>Paket SOW:</strong> {c.sowType} ({c.videoCount} Video, {c.liveCount} Live)
                        </p>
                        {(c.sampleProducts || []).length > 0 && (
                          <p>
                            <strong>Produk Sample ({c.sampleProducts.length}):</strong>{' '}
                            {c.sampleProducts.join(', ')}
                          </p>
                        )}
                        {c.notes && <p className="mt-1 text-slate-500">“{c.notes}”</p>}
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleReviewDecision(c, 'Rejected', 'Budget belum sesuai target CPM')
                          }
                          className="px-4 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 font-medium text-xs inline-flex items-center gap-1.5"
                        >
                          <XCircle className="w-4 h-4" /> Tolak Pengajuan
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleReviewDecision(c, 'Approved', 'Disetujui Super Admin')
                          }
                          className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" /> Setujui KOL Berbayar
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ====================================================================
            TAB KHUSUS SUPER ADMIN: LAPORAN DIREKSI PT ANDREA BERKAT ABADI (.PDF)
            PERIODE CUT-OFF TANGGAL 25 – 24 BULAN BERIKUTNYA
        ==================================================================== */}
        {activeTab === 'director_report' && isSuperAdmin && (
          <div className="space-y-5">
            {/* Header & Kontrol Periode Cut-off 25 - 24 */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 text-white font-semibold text-[10px]">
                    <Crown className="w-3.5 h-3.5 text-amber-300" />
                    KHUSUS SUPER ADMIN • EXECUTIVE BOARD REPORT
                  </div>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 mt-1.5">
                    Laporan Eksekutif & Analisa Ilmiah Direksi PT Andrea Berkat Abadi
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Rekapitulasi menyeluruh data Affiliate & KOL selama siklus cut-off{' '}
                    <strong>tanggal 25 s/d tanggal 24 bulan berikutnya</strong>, lengkap dengan evaluasi Plus-Minus dan rencana perbaikan strategis dalam format <strong>.PDF</strong>.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isGeneratingPdf}
                  onClick={handleDownloadExecutivePdf}
                  className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold text-xs inline-flex items-center gap-2 shadow-xs transition shrink-0"
                >
                  {isGeneratingPdf ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Menyusun Dokumen PDF...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      Download Laporan Direksi (.PDF)
                    </>
                  )}
                </button>
              </div>

              {/* Pemilih Siklus Cut-Off Tanggal 25 - 24 */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-semibold text-slate-700">
                    Pilih Periode Cut-Off (25 – 24):
                  </span>
                  <select
                    value={reportCutoffAnchor.month}
                    onChange={(e) =>
                      setReportCutoffAnchor((prev) => ({
                        ...prev,
                        month: Number(e.target.value)
                      }))
                    }
                    className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-800 outline-none"
                  >
                    {BULAN_INDO.map((bln, idx) => {
                      const nextIdx = (idx + 1) % 12;
                      return (
                        <option key={bln} value={idx}>
                          25 {bln} – 24 {BULAN_INDO[nextIdx]}
                        </option>
                      );
                    })}
                  </select>

                  <select
                    value={reportCutoffAnchor.year}
                    onChange={(e) =>
                      setReportCutoffAnchor((prev) => ({
                        ...prev,
                        year: Number(e.target.value)
                      }))
                    }
                    className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-800 outline-none"
                  >
                    {[2024, 2025, 2026, 2027, 2028].map((yr) => (
                      <option key={yr} value={yr}>
                        Tahun {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700">
                  Rentang Aktif:{' '}
                  <strong className="text-slate-900">{executiveReportData.period.label}</strong>
                </div>
              </div>

              {/* Catatan Tambahan Super Admin untuk Direksi */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Catatan Khusus / Arahan Tambahan Super Admin untuk Direksi (Opsional - Akan Tercetak di PDF)
                </label>
                <textarea
                  rows={2}
                  value={reportExecutiveNotes}
                  onChange={(e) => setReportExecutiveNotes(e.target.value)}
                  placeholder="Contoh: Fokus kampanye periode depan diarahkan pada produk bundling skincare & penambahan kuota KOL Live Exclusive..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs outline-none"
                />
              </div>
            </div>

            {/* Preview Ringkasan Metrik Periode 25 - 24 */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <p className="text-[11px] font-medium text-slate-500">Kreator Periode Ini</p>
                <p className="text-2xl font-semibold text-slate-900 mt-1">
                  {executiveReportData.totalCreators.toLocaleString('id-ID')}
                </p>
                <p className="text-[10px] text-slate-500 mt-1">
                  {executiveReportData.affiliates.length} Affiliate •{' '}
                  {executiveReportData.paidKols.length} KOL
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <p className="text-[11px] font-medium text-slate-500">Total Reach & Avg ER</p>
                <p className="text-2xl font-semibold text-slate-900 mt-1">
                  {formatCompactNumber(executiveReportData.totalFollowers)}
                </p>
                <p className="text-[10px] text-emerald-600 mt-1">
                  Rata-rata ER: {executiveReportData.avgEngagementRate.toFixed(2)}%
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <p className="text-[11px] font-medium text-slate-500">Proyeksi GMV & ROAS KOL</p>
                <p className="text-base font-semibold text-slate-900 mt-1.5 truncate">
                  {formatRupiah(executiveReportData.totalEstGmv)}
                </p>
                <p className="text-[10px] text-indigo-600 mt-1">
                  Budget KOL: {formatRupiah(executiveReportData.totalPaidBudget)} (ROAS{' '}
                  {executiveReportData.projectedRoas.toFixed(2)}x)
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <p className="text-[11px] font-medium text-slate-500">Realisasi Konten & Boost</p>
                <p className="text-2xl font-semibold text-slate-900 mt-1">
                  {executiveReportData.filledVideoLinks}/{executiveReportData.totalVideoSlots}
                </p>
                <p className="text-[10px] text-amber-700 mt-1">
                  ⚡ {executiveReportData.boostedVideoCount} Video Boost Ads •{' '}
                  {executiveReportData.donePostCount} Done Post
                </p>
              </div>
            </div>

            {/* Preview Analisa Ilmiah: Plus, Minus & Rencana Perbaikan ke Depan */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* PLUS */}
              <div className="bg-white rounded-2xl p-5 border border-emerald-200 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-[10px]">
                    ANALISA PLUS (+)
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Kekuatan & Capaian Positif
                </h3>
                <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                  {executiveReportData.plusPoints.map((item, idx) => (
                    <li key={idx} className="p-3 rounded-xl bg-emerald-50/40 border border-emerald-100">
                      <strong className="text-emerald-900">{idx + 1}.</strong> {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* MINUS */}
              <div className="bg-white rounded-2xl p-5 border border-rose-200 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-800 border border-rose-200 font-semibold text-[10px]">
                    ANALISA MINUS (–)
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Kelemahan, Hambatan & Risiko
                </h3>
                <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                  {executiveReportData.minusPoints.map((item, idx) => (
                    <li key={idx} className="p-3 rounded-xl bg-rose-50/40 border border-rose-100">
                      <strong className="text-rose-900">{idx + 1}.</strong> {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* PERBAIKAN KE DEPAN */}
              <div className="bg-white rounded-2xl p-5 border border-indigo-200 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200 font-semibold text-[10px]">
                    ACTION PLAN
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Rekomendasi Perbaikan ke Depan
                </h3>
                <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                  {executiveReportData.actionPlan.map((item, idx) => (
                    <li key={idx} className="p-3 rounded-xl bg-indigo-50/40 border border-indigo-100">
                      <strong className="text-indigo-900">{idx + 1}.</strong> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Preview Lampiran Data Periode 25 - 24 */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Pratinjau Lampiran Data Kreator ({executiveReportData.period.label})
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Seluruh {executiveReportData.totalCreators} data di bawah ini akan otomatis dirangkum rapi ke dalam tabel lampiran PDF Direksi
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isGeneratingPdf}
                  onClick={handleDownloadExecutivePdf}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export .PDF Sekarang
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 text-[11px] font-semibold border-b border-slate-200">
                      <th className="py-3 px-4">No</th>
                      <th className="py-3 px-3">Kreator</th>
                      <th className="py-3 px-3">Platform & Niche</th>
                      <th className="py-3 px-3">Followers & ER</th>
                      <th className="py-3 px-3">Skema & Nilai</th>
                      <th className="py-3 px-3">Tahapan & Tag</th>
                      <th className="py-3 px-4">PIC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {executiveReportData.periodCreators.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-slate-500">
                          Belum ada data kreator yang tercatat pada periode{' '}
                          <strong>{executiveReportData.period.label}</strong>. Anda tetap dapat mengunduh laporan PDF periode ini atau memilih bulan lain di atas.
                        </td>
                      </tr>
                    ) : (
                      executiveReportData.periodCreators.map((c, idx) => (
                        <tr key={c.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4 text-slate-500">{idx + 1}</td>
                          <td className="py-3 px-3">
                            <p className="font-semibold text-slate-900">{c.username}</p>
                            <p className="text-[11px] text-slate-500">{c.fullName}</p>
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-medium text-slate-800">{c.platform}</p>
                            <p className="text-[11px] text-slate-500">{c.niche}</p>
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-semibold text-slate-800">
                              {formatCompactNumber(c.followers)}
                            </p>
                            <p className="text-[11px] text-slate-500">ER {c.engagementRate}%</p>
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-medium text-slate-800">{c.type}</p>
                            <p className="text-[11px] text-slate-500">
                              {c.type === 'KOL Berbayar'
                                ? formatRupiah(c.rateCard)
                                : `Komisi ${c.commissionRate}%`}
                            </p>
                          </td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium">
                              {c.category || 'Belum Reach Out'}
                            </span>
                            <p className="text-[10px] text-slate-500 mt-1">
                              {(c.tags || []).join(', ') || '-'}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-[11px] text-slate-600">
                            {c.createdByName || c.createdBy}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 5: INTEGRASI REALTIME GOOGLE SPREADSHEET
        ==================================================================== */}
        {activeTab === 'sheets' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-semibold text-slate-900">
                    Koneksi 2 Arah Realtime Google Spreadsheet
                  </h2>
                  <p className="text-xs text-slate-500">
                    Semua data aplikasi ditarik langsung dari Google Spreadsheet (tanpa data dummy) & tersinkron otomatis dua arah
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Google Apps Script Web App URL (Webhook)
                  </label>
                  <input
                    type="url"
                    value={sheetConfig.webhookUrl}
                    onChange={(e) =>
                      setSheetConfig({ ...sheetConfig, webhookUrl: e.target.value })
                    }
                    placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Link Google Spreadsheet (Untuk Tombol Buka Cepat)
                  </label>
                  <input
                    type="url"
                    value={sheetConfig.sheetViewUrl}
                    onChange={(e) =>
                      setSheetConfig({ ...sheetConfig, sheetViewUrl: e.target.value })
                    }
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs outline-none"
                  />
                </div>

                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sheetConfig.autoSync}
                    onChange={(e) =>
                      setSheetConfig({ ...sheetConfig, autoSync: e.target.checked })
                    }
                    className="w-4 h-4 accent-slate-900"
                  />
                  <span className="text-xs font-medium text-slate-800">
                    Aktifkan Auto-Sync Realtime (Tarik Otomatis tiap 30 detik & Simpan Langsung)
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={isFetchingSheet || !sheetConfig.webhookUrl}
                  onClick={() => fetchFromGoogleSheet(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isFetchingSheet ? 'animate-spin' : ''}`} />
                  {isFetchingSheet ? 'Menarik Data Sheet...' : 'Tarik Data Real dari Sheet'}
                </button>

                <button
                  type="button"
                  disabled={isSyncing || creators.length === 0 || !sheetConfig.webhookUrl}
                  onClick={() => pushToGoogleSheet(creators, false)}
                  className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 border border-slate-200 font-medium text-xs inline-flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {isSyncing ? 'Mengirim...' : `Kirim Ulang (${creators.length} Data)`}
                </button>

                <button
                  type="button"
                  disabled={creators.length === 0}
                  onClick={handleExportCSV}
                  className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 border border-slate-200 font-medium text-xs inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>

                {sheetConfig.sheetViewUrl && (
                  <a
                    href={sheetConfig.sheetViewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium text-xs inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Buka Sheet
                  </a>
                )}
              </div>
            </div>

            {/* Panduan 4 Langkah + Kode Google Apps Script */}
            <div className="lg:col-span-6 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">
                  Panduan 4 Langkah Pasang Google Apps Script
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    copyTextToClipboard(GOOGLE_APPS_SCRIPT_CODE, 'Kode Google Apps Script');
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2500);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-xs inline-flex items-center gap-1.5"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedCode ? 'Tersalin!' : 'Salin Kode Script'}
                </button>
              </div>

              <ol className="text-xs text-slate-600 space-y-1.5 list-decimal list-inside">
                <li>Buka Google Spreadsheet Anda, lalu klik menu <strong>Extensions → Apps Script</strong>.</li>
                <li>Hapus kode lama, lalu tempel (Paste) kode script <strong>2-Arah (doGet & doPost)</strong> di bawah ini dan klik <strong>Save</strong>.</li>
                <li>Klik <strong>Deploy → New deployment</strong> (atau <em>Manage deployments → Edit → New version</em> jika memperbarui script lama), pilih tipe <strong>Web app</strong>, dan set <em>Who has access</em> ke <strong>Anyone</strong>.</li>
                <li>Salin <strong>Web App URL</strong> ke kolom di kiri lalu klik <strong>Tarik Data Real dari Sheet</strong>!</li>
              </ol>

              <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-200 text-[11px] overflow-x-auto max-h-60 leading-relaxed">
                {GOOGLE_APPS_SCRIPT_CODE}
              </pre>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 6: PENGATURAN STAFF & TARGET BULANAN (SUPER ADMIN)
        ==================================================================== */}
        {activeTab === 'settings' && isSuperAdmin && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Form Tambah / Edit Staff */}
            <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-4">
              <div>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[10px]">
                  KHUSUS SUPER ADMIN
                </span>
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 mt-1.5">
                  {staffForm.id
                    ? `Edit Nama Profil & Target (${staffForm.username})`
                    : 'Tambah Role Staff Tambahan'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {staffForm.isBuiltIn
                    ? 'Akun bawaan aplikasi: Username & Password terkunci permanen, silakan ubah Nama Profil & Target Bulanan.'
                    : 'Klik tombol "Edit Nama Profil" pada daftar di kanan untuk mengubah nama profil staff1, staff2, atau staff3.'}
                </p>
              </div>

              <form onSubmit={handleSaveStaff} className="space-y-3.5">
                {staffForm.isBuiltIn && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-700 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-slate-600 shrink-0" />
                    <span>
                      Kredensial <strong>{staffForm.username}</strong> tersimpan permanen di aplikasi. Nama profil yang Anda ubah akan langsung tampil saat staff login.
                    </span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nama Profil Staff *
                  </label>
                  <input
                    type="text"
                    required
                    value={staffForm.name}
                    onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                    placeholder="Contoh: Nadia Kusuma"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs font-medium outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Username Login {staffForm.isBuiltIn ? '(Permanen)' : '*'}
                    </label>
                    <input
                      type="text"
                      required
                      disabled={Boolean(staffForm.isBuiltIn)}
                      value={staffForm.username}
                      onChange={(e) => setStaffForm({ ...staffForm, username: e.target.value })}
                      placeholder="username"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-medium outline-none ${
                        staffForm.isBuiltIn
                          ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                          : 'bg-slate-50 border-slate-200 focus:bg-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Password {staffForm.isBuiltIn ? '(Permanen)' : '*'}
                    </label>
                    <input
                      type="text"
                      required
                      disabled={Boolean(staffForm.isBuiltIn)}
                      value={staffForm.password}
                      onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                      placeholder="Password staff"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-medium outline-none ${
                        staffForm.isBuiltIn
                          ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                          : 'bg-slate-50 border-slate-200 focus:bg-white'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Target Input Kreator Bulanan *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={formatThousandInput(staffForm.monthlyTarget)}
                    onChange={(e) =>
                      setStaffForm({
                        ...staffForm,
                        monthlyTarget: parseThousandInput(e.target.value)
                      })
                    }
                    placeholder="1.500"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs font-semibold text-slate-900 outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  {staffForm.id && (
                    <button
                      type="button"
                      onClick={() =>
                        setStaffForm({
                          id: null,
                          name: '',
                          username: '',
                          password: '',
                          monthlyTarget: 1500,
                          isBuiltIn: false
                        })
                      }
                      className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-medium text-xs"
                    >
                      Batal Edit
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs"
                  >
                    {staffForm.id ? 'Simpan Nama Profil & Target' : '+ Tambah Role Staff'}
                  </button>
                </div>
              </form>
            </div>

            {/* Daftar Akun Staff */}
            <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-900">
                  Daftar Akun Staff Aktif ({staffList.length})
                </h3>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium text-[10px]">
                  3 Akun Staff Utama Tersimpan Otomatis
                </span>
              </div>

              <div className="space-y-3">
                {staffList.map((st) => (
                  <div
                    key={st.id}
                    className="p-4 rounded-xl bg-slate-50/70 border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">{st.name}</p>
                        {st.isBuiltIn && (
                          <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-medium text-[10px]">
                            🔒 Akun Bawaan
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        Username: <strong>{st.username}</strong> • Password:{' '}
                        <strong>{st.password}</strong> • Target Bulanan:{' '}
                        <strong className="text-slate-900">
                          {Number(st.monthlyTarget || 0).toLocaleString('id-ID')} Kreator/bulan
                        </strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setStaffForm({ ...st })}
                        className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-medium text-xs inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit Nama Profil & Target
                      </button>

                      {!st.isBuiltIn && (
                        confirmDeleteStaff === st.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setStaffList((prev) => prev.filter((x) => x.id !== st.id));
                                setConfirmDeleteStaff(null);
                                showToast(`Akun staff ${st.name} telah dihapus.`, 'warning');
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-semibold text-xs"
                            >
                              Ya, Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteStaff(null)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-700 font-medium text-xs"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteStaff(st.id)}
                            className="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 font-medium text-xs inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Hapus
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        </main>
      </div>

      {/* ======================================================================
          MODAL PROFIL 360° KREATOR + PENANDA VIDEO BOOST ADS (SUPER ADMIN)
      ====================================================================== */}
      {selectedCreator && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-7 shadow-xl border border-slate-200 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200/80">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-semibold text-slate-900">
                    {selectedCreator.username}
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-medium border ${
                      getCreatorTier(selectedCreator.followers).badge
                    }`}
                  >
                    Tier {getCreatorTier(selectedCreator.followers).label}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    Affiliate Level {selectedCreator.affiliateLevel || 1}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {selectedCreator.managementType === 'Agency'
                      ? `🏢 Agency: ${selectedCreator.agencyName || '-'}`
                      : '👤 Perorangan'}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-medium border ${
                      selectedCreator.status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : selectedCreator.status === 'Pending Review'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {selectedCreator.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {selectedCreator.fullName} • {selectedCreator.gender} •{' '}
                  {selectedCreator.city || 'Domisili belum diisi'} • Diinput oleh{' '}
                  <strong>{selectedCreator.createdByName}</strong>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingCreator(prepareCreatorForEdit(selectedCreator));
                    setSelectedCreatorId(null);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-xs inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Profil & SOW
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCreatorId(null)}
                  className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Ringkasan Metrik 360° */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-[10px] font-medium text-slate-500">Followers ({selectedCreator.platform})</p>
                <p className="text-base font-semibold text-slate-900 mt-0.5">
                  {formatCompactNumber(selectedCreator.followers)}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-[10px] font-medium text-slate-500">Avg Views & ER</p>
                <p className="text-base font-semibold text-slate-900 mt-0.5">
                  {formatCompactNumber(selectedCreator.avgViews)} ({selectedCreator.engagementRate}%)
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-[10px] font-medium text-slate-500">{selectedCreator.type}</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {selectedCreator.type === 'KOL Berbayar'
                    ? formatRupiah(selectedCreator.rateCard)
                    : `Komisi ${selectedCreator.commissionRate}%`}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-[10px] font-medium text-slate-500">Est. GMV Bulanan</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {formatRupiah(selectedCreator.estMonthlyGmv)}
                </p>
              </div>
            </div>

            {/* Rincian GMV 3 Bulan Terakhir di Profil 360° (Untuk KOL Berbayar) */}
            {selectedCreator.type === 'KOL Berbayar' &&
              Array.isArray(selectedCreator.gmvHistory) && (
                <div className="p-4 rounded-xl bg-indigo-50/40 border border-indigo-200/80 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      📊 Riwayat GMV 3 Bulan Terakhir (Data Pengajuan KOL Berbayar)
                    </span>
                    <span className="text-[11px] font-semibold text-indigo-700">
                      Total 3 Bulan:{' '}
                      {formatRupiah(
                        selectedCreator.gmvHistory.reduce(
                          (sum, g) => sum + (Number(g?.amount) || 0),
                          0
                        )
                      )}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {selectedCreator.gmvHistory.map((g, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-white border border-slate-200 flex items-center justify-between sm:block"
                      >
                        <p className="text-[10px] font-medium text-slate-500">
                          {g.label || `Bulan Ke-${idx + 1}`}
                        </p>
                        <p className="text-xs font-semibold text-slate-900 sm:mt-0.5">
                          {formatRupiah(g.amount || 0)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {/* Kontrol Cepat Tag Status Kreator di Profil 360° */}
            <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900">
                  Kategori Tahapan Kerjasama
                </span>
                <span className="text-[11px] text-slate-500">
                  Klik untuk memindahkan tahapan kategori kreator
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
                {CREATOR_CATEGORY_CONFIG.map((catItem) => {
                  const isCurrent =
                    (selectedCreator.category || 'Belum Reach Out') === catItem.category;
                  return (
                    <button
                      key={catItem.category}
                      type="button"
                      onClick={() =>
                        handleQuickUpdateCreator(
                          selectedCreator,
                          { category: catItem.category },
                          `Kategori ${selectedCreator.username} diubah menjadi "${catItem.category}"`
                        )
                      }
                      className={`px-2.5 py-2 rounded-lg border text-[11px] font-medium flex items-center justify-center gap-1 transition ${
                        isCurrent
                          ? catItem.activeBtnClass
                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <span>{catItem.emoji}</span>
                      <span className="truncate">{catItem.category}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kontrol Cepat Tag Status Kreator di Profil 360° */}
            <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900">
                  Tag Status Kerjasama Kreator
                </span>
                <span className="text-[11px] text-slate-500">
                  Klik untuk memindahkan kategori list kreator
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CREATOR_TAG_CONFIG.map((item) => {
                  const isCurrent = (selectedCreator.tags || []).includes(item.tag);
                  return (
                    <button
                      key={item.tag}
                      type="button"
                      onClick={() =>
                        handleQuickUpdateCreator(
                          selectedCreator,
                          { tags: [item.tag] },
                          `Tag ${selectedCreator.username} diubah menjadi "${item.tag}"`
                        )
                      }
                      className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition ${
                        isCurrent
                          ? item.activeBtnClass
                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <span>{item.emoji}</span>
                      <span>{item.tag}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Detail SOW Video & Kontrol Boost Ads Super Admin */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
                  Scope of Work: {selectedCreator.sowType}
                </h4>
                {isSuperAdmin && (
                  <span className="text-[11px] font-medium text-slate-500">
                    ⚡ Klik tombol Boost di bawah untuk menandai video yang sudah di-Boost Ads
                  </span>
                )}
              </div>

              {(selectedCreator.videoItems || []).length > 0 && (
                <div className="space-y-2">
                  {selectedCreator.videoItems.map((vid, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                        vid.isBoosted
                          ? 'bg-amber-50/50 border-amber-200'
                          : 'bg-slate-50/70 border-slate-200'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 font-semibold text-[11px]">
                            🎬 Video #{idx + 1}
                          </span>
                          {vid.postDate && (
                            <span className="text-[11px] font-medium text-slate-500">
                              Jadwal: {vid.postDate} {vid.postTime}
                            </span>
                          )}
                          {vid.isBoosted && (
                            <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-semibold text-[10px]">
                              ⚡ SUDAH DI-BOOST ADS
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          {vid.videoLink ? (
                            <a
                              href={vid.videoLink}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-800 font-semibold hover:underline inline-flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" /> Tonton Video Tayang
                            </a>
                          ) : (
                            <span className="text-slate-400">Link video belum diisi</span>
                          )}

                          {vid.boostCode && (
                            <button
                              type="button"
                              onClick={() => copyTextToClipboard(vid.boostCode, 'Kode Boost')}
                              className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 font-medium text-[11px] text-slate-700 inline-flex items-center gap-1"
                            >
                              <Copy className="w-3 h-3" /> Kode Boost: {vid.boostCode}
                            </button>
                          )}
                        </div>
                      </div>

                      {isSuperAdmin ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleVideoBoostSuperAdmin(selectedCreator, idx)
                          }
                          className={`px-3.5 py-2 rounded-lg font-medium text-xs inline-flex items-center gap-1.5 transition ${
                            vid.isBoosted
                              ? 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                              : 'bg-slate-900 hover:bg-slate-800 text-white'
                          }`}
                        >
                          <Zap className="w-3.5 h-3.5" />
                          {vid.isBoosted ? 'Batalkan Tanda Boost' : '⚡ Tandai Sudah Boost Ads'}
                        </button>
                      ) : (
                        <span className="text-[11px] font-medium text-slate-500">
                          {vid.isBoosted ? '⚡ Sudah Boost Ads' : '⏳ Belum Boost Ads'}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {(selectedCreator.liveItems || []).length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedCreator.liveItems.map((lv, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                    >
                      <div>
                        <span className="text-xs font-semibold text-slate-900">
                          📡 Sesi Live #{idx + 1}
                        </span>
                        <p className="text-[11px] text-slate-500">
                          {lv.liveDate || 'Tanggal belum diisi'} • {lv.liveTime || '--:--'} WIB
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-md text-[10px] font-semibold ${
                          lv.exclusivity === 'Exclusive'
                            ? 'bg-slate-900 text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        {lv.exclusivity}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Alamat Pengiriman & Kontak */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-500" /> Alamat Pengiriman Sample Produk
                </span>
                {selectedCreator.shippingAddress && (
                  <button
                    type="button"
                    onClick={() =>
                      copyTextToClipboard(
                        `${selectedCreator.fullName} (${selectedCreator.whatsapp}) - ${selectedCreator.shippingAddress}`,
                        'Alamat Pengiriman'
                      )
                    }
                    className="px-2.5 py-1 rounded-md bg-white border border-slate-200 font-medium text-[11px] inline-flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> Salin Alamat Lengkap
                  </button>
                )}
              </div>
              <p className="text-slate-600">
                {selectedCreator.shippingAddress || 'Alamat pengiriman belum dilengkapi.'}
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> WA: {selectedCreator.whatsapp || '-'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> Email: {selectedCreator.email || '-'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Package className="w-3.5 h-3.5" /> Tahap: {selectedCreator.sampleStatus}
                </span>
              </div>
              {(selectedCreator.sampleProducts || []).length > 0 && (
                <div className="pt-2 border-t border-slate-200/70 space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-700">
                    Daftar Sample Produk ({selectedCreator.sampleProducts.length}):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCreator.sampleProducts.map((prod, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-medium text-slate-700"
                      >
                        📦 #{idx + 1} {prod}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL EDIT PROFIL & SOW KREATOR
      ====================================================================== */}
      {editingCreator && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveEditedCreator}
            className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-7 shadow-xl border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Edit Profil & Scope of Work ({editingCreator.username})
                </h3>
                <p className="text-xs text-slate-500">
                  Perbarui data kontak, metrik, link video tayang, kode boost, maupun jadwal live
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingCreator(null)}
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Username *
                </label>
                <input
                  type="text"
                  required
                  value={editingCreator.username}
                  onChange={(e) =>
                    setEditingCreator({ ...editingCreator, username: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                />
                {editDuplicateMatch && (
                  <p className="text-[11px] font-medium text-rose-600 mt-1">
                    Username sudah dipakai oleh {editDuplicateMatch.fullName}!
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={editingCreator.fullName}
                  onChange={(e) =>
                    setEditingCreator({ ...editingCreator, fullName: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Followers
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatThousandInput(editingCreator.followers)}
                  onChange={(e) =>
                    setEditingCreator({
                      ...editingCreator,
                      followers: parseThousandInput(e.target.value)
                    })
                  }
                  placeholder="50.000"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Avg Views
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatThousandInput(editingCreator.avgViews)}
                  onChange={(e) =>
                    setEditingCreator({
                      ...editingCreator,
                      avgViews: parseThousandInput(e.target.value)
                    })
                  }
                  placeholder="15.000"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  ER (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={editingCreator.engagementRate}
                  onChange={(e) =>
                    setEditingCreator({ ...editingCreator, engagementRate: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  WhatsApp
                </label>
                <input
                  type="text"
                  value={editingCreator.whatsapp}
                  onChange={(e) =>
                    setEditingCreator({ ...editingCreator, whatsapp: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs outline-none"
                />
              </div>
            </div>

            {/* Edit Level Affiliate & Tipe Manajemen (Perorangan / Agency) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Level Affiliate (1 - 8)
                </label>
                <select
                  value={editingCreator.affiliateLevel || 1}
                  onChange={(e) =>
                    setEditingCreator({
                      ...editingCreator,
                      affiliateLevel: Number(e.target.value)
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold outline-none"
                >
                  {AFFILIATE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      Level {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Tipe Manajemen
                </label>
                <select
                  value={editingCreator.managementType || 'Perorangan'}
                  onChange={(e) =>
                    setEditingCreator({
                      ...editingCreator,
                      managementType: e.target.value,
                      agencyName:
                        e.target.value === 'Agency' ? editingCreator.agencyName || '' : ''
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                >
                  <option value="Perorangan">👤 Perorangan (Direct)</option>
                  <option value="Agency">🏢 Agency / MCN</option>
                </select>
              </div>

              {editingCreator.managementType === 'Agency' && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Nama Agency *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCreator.agencyName || ''}
                    onChange={(e) =>
                      setEditingCreator({ ...editingCreator, agencyName: e.target.value })
                    }
                    placeholder="Nama Agency / MCN..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs font-medium outline-none"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Alamat Pengiriman Sample
              </label>
              <input
                type="text"
                value={editingCreator.shippingAddress}
                onChange={(e) =>
                  setEditingCreator({ ...editingCreator, shippingAddress: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs outline-none"
              />
            </div>

            {/* Edit Multiple Sample Produk */}
            <MultipleSampleProductsEditor
              samples={editingCreator.sampleProducts}
              onChange={(nextSamples) =>
                setEditingCreator({ ...editingCreator, sampleProducts: nextSamples })
              }
            />

            {/* Edit Data GMV 3 Bulan Terakhir (Khusus KOL Berbayar) */}
            {editingCreator.type === 'KOL Berbayar' && (
              <GmvThreeMonthsEditor
                gmvHistory={editingCreator.gmvHistory}
                onChange={(nextHistory) =>
                  setEditingCreator({ ...editingCreator, gmvHistory: nextHistory })
                }
              />
            )}

            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1.5">
                Kategori Tahapan Kerjasama
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
                {CREATOR_CATEGORY_CONFIG.map((catItem) => {
                  const active =
                    (editingCreator.category || 'Belum Reach Out') === catItem.category;
                  return (
                    <button
                      key={catItem.category}
                      type="button"
                      onClick={() =>
                        setEditingCreator({
                          ...editingCreator,
                          category: catItem.category
                        })
                      }
                      className={`px-2.5 py-2 rounded-lg border text-[11px] font-medium flex items-center justify-center gap-1 transition ${
                        active
                          ? catItem.activeBtnClass
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>{catItem.emoji}</span>
                      <span className="truncate">{catItem.category}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1.5">
                Tag Status Kreator
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CREATOR_TAG_CONFIG.map((item) => {
                  const active = (editingCreator.tags || []).includes(item.tag);
                  return (
                    <button
                      key={item.tag}
                      type="button"
                      onClick={() =>
                        setEditingCreator({ ...editingCreator, tags: [item.tag] })
                      }
                      className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition ${
                        active
                          ? item.activeBtnClass
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>{item.emoji}</span>
                      <span>{item.tag}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Catatan Internal / Evaluasi Kreator
              </label>
              <textarea
                rows={2}
                value={editingCreator.notes || ''}
                onChange={(e) =>
                  setEditingCreator({ ...editingCreator, notes: e.target.value })
                }
                placeholder="Catatan hasil kerjasama, alasan butuh perhatian, atau alasan blacklist..."
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs outline-none"
              />
            </div>

            <ScopeOfWorkEditor
              value={editingCreator}
              onChange={setEditingCreator}
              isSuperAdmin={isSuperAdmin}
            />

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200/80">
              <button
                type="button"
                onClick={() => setEditingCreator(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-medium text-xs"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={Boolean(editDuplicateMatch)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================================================================
          MODAL KONFIRMASI HAPUS KREATOR
      ====================================================================== */}
      {confirmDeleteCreator && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-base font-semibold text-slate-900">
                Hapus Data Kreator?
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin menghapus profil{' '}
              <strong>{confirmDeleteCreator.username}</strong> ({confirmDeleteCreator.fullName}) dari database Wahyu AI?
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteCreator(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-medium text-xs"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = confirmDeleteCreator;
                  setCreators((prev) => prev.filter((item) => item.id !== target.id));
                  deleteCreatorFromGoogleSheet(target);
                  showToast(
                    `Profil ${target.username} berhasil dihapus dari aplikasi & Google Spreadsheet.`,
                    'warning'
                  );
                  setConfirmDeleteCreator(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs"
              >
                Ya, Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL ISI / EDIT JADWAL KALENDER POST VIDEO, LIVE & PROMO MULTI-HARI
      ====================================================================== */}
      {scheduleModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveSchedule}
            className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-xl border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200/80">
              <div>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold text-[10px]">
                  {scheduleForm.type === 'Promo'
                    ? 'FITUR SUPER ADMIN • CAMPAIGN PROMO MULTI-HARI'
                    : 'KALENDER AFFILIATE & KOL'}
                </span>
                <h3 className="text-lg font-semibold text-slate-900 mt-1">
                  {scheduleForm.id
                    ? scheduleForm.type === 'Promo'
                      ? 'Edit Post Promo Kreator (Multi-Hari)'
                      : 'Edit Jadwal Tayang Video / Live'
                    : scheduleForm.type === 'Promo'
                    ? 'Input Post Promo Kreator (Multi-Hari)'
                    : 'Isi Jadwal Baru Post Video / Live'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setScheduleModalOpen(false)}
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Jenis Agenda Kalender *
              </label>
              <div
                className={`grid gap-2.5 ${
                  isSuperAdmin && scheduleForm.source !== 'sow'
                    ? 'grid-cols-1 sm:grid-cols-3'
                    : 'grid-cols-2'
                }`}
              >
                <button
                  type="button"
                  disabled={scheduleForm.source === 'sow'}
                  onClick={() =>
                    setScheduleForm((prev) => ({
                      ...prev,
                      type: 'Video',
                      creatorId:
                        prev.creatorId === 'ALL_CREATORS'
                          ? creators[0]?.id || 'MANUAL'
                          : prev.creatorId,
                      platform:
                        prev.platform === 'Semua Platform'
                          ? creators[0]?.platform || 'TikTok'
                          : prev.platform,
                      time: prev.time === '00:00' ? '19:00' : prev.time,
                      status: prev.status === 'Promo Aktif' ? 'Terjadwal' : prev.status
                    }))
                  }
                  className={`p-3 rounded-xl border text-left transition ${
                    scheduleForm.type === 'Video'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div
                    className={`text-xs font-semibold flex items-center gap-1.5 ${
                      scheduleForm.type === 'Video' ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    <Video className="w-4 h-4" />
                    🎬 Post Video
                  </div>
                  <p
                    className={`text-[10px] mt-0.5 ${
                      scheduleForm.type === 'Video' ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    Upload VT / Reels / Shorts
                  </p>
                </button>

                <button
                  type="button"
                  disabled={scheduleForm.source === 'sow'}
                  onClick={() =>
                    setScheduleForm((prev) => ({
                      ...prev,
                      type: 'Live',
                      creatorId:
                        prev.creatorId === 'ALL_CREATORS'
                          ? creators[0]?.id || 'MANUAL'
                          : prev.creatorId,
                      platform:
                        prev.platform === 'Semua Platform'
                          ? creators[0]?.platform || 'TikTok'
                          : prev.platform,
                      time: prev.time === '00:00' ? '19:00' : prev.time,
                      status: prev.status === 'Promo Aktif' ? 'Terjadwal' : prev.status
                    }))
                  }
                  className={`p-3 rounded-xl border text-left transition ${
                    scheduleForm.type === 'Live'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div
                    className={`text-xs font-semibold flex items-center gap-1.5 ${
                      scheduleForm.type === 'Live' ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    <Radio className="w-4 h-4" />
                    📡 Live
                  </div>
                  <p
                    className={`text-[10px] mt-0.5 ${
                      scheduleForm.type === 'Live' ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    Live Exclusive / Campuran
                  </p>
                </button>

                {isSuperAdmin && scheduleForm.source !== 'sow' && (
                  <button
                    type="button"
                    onClick={() =>
                      setScheduleForm((prev) => ({
                        ...prev,
                        type: 'Promo',
                        creatorId: 'ALL_CREATORS',
                        platform: 'Semua Platform',
                        endDate:
                          prev.endDate && prev.endDate >= prev.date
                            ? prev.endDate
                            : addDaysToDateKey(prev.date, 2),
                        time: '00:00',
                        status: 'Promo Aktif'
                      }))
                    }
                    className={`p-3 rounded-xl border text-left transition ${
                      scheduleForm.type === 'Promo'
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50'
                    }`}
                  >
                    <div
                      className={`text-xs font-semibold flex items-center gap-1.5 ${
                        scheduleForm.type === 'Promo' ? 'text-white' : 'text-indigo-900'
                      }`}
                    >
                      <Tag className="w-4 h-4" />
                      🏷️ Promo Kreator
                    </div>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        scheduleForm.type === 'Promo' ? 'text-indigo-100' : 'text-indigo-700'
                      }`}
                    >
                      Berjalan 1 atau multiple hari
                    </p>
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {scheduleForm.type === 'Promo'
                    ? 'Target Kreator Peserta Promo *'
                    : 'Pilih Kreator Affiliate / KOL *'}
                </label>
                <select
                  value={scheduleForm.creatorId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    const found = creators.find((c) => c.id === nextId);
                    setScheduleForm({
                      ...scheduleForm,
                      creatorId: nextId,
                      platform:
                        nextId === 'ALL_CREATORS'
                          ? 'Semua Platform'
                          : found
                          ? found.platform
                          : scheduleForm.platform === 'Semua Platform'
                          ? 'TikTok'
                          : scheduleForm.platform
                    });
                  }}
                  disabled={scheduleForm.source === 'sow'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs font-medium outline-none"
                >
                  {scheduleForm.type === 'Promo' && (
                    <option value="ALL_CREATORS">
                      🌐 Semua Kreator Affiliate & KOL (Berlaku Umum)
                    </option>
                  )}
                  {creators.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.username} — {c.fullName} ({c.platform})
                    </option>
                  ))}
                  <option value="MANUAL">+ Ketik Username Manual (Belum Ada di List)</option>
                </select>
              </div>

              {scheduleForm.type === 'Promo' && scheduleForm.creatorId === 'ALL_CREATORS' && (
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Platform Promo Berlangsung
                  </label>
                  <select
                    value={scheduleForm.platform}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, platform: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                  >
                    <option value="Semua Platform">Semua Platform (TikTok, IG, Shopee, dll)</option>
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        Khusus {p}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {scheduleForm.creatorId === 'MANUAL' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Username Kreator *
                    </label>
                    <input
                      type="text"
                      required
                      value={scheduleForm.customUsername}
                      onChange={(e) =>
                        setScheduleForm({ ...scheduleForm, customUsername: e.target.value })
                      }
                      placeholder="@usernamekreator"
                      className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Platform
                    </label>
                    <select
                      value={scheduleForm.platform}
                      onChange={(e) =>
                        setScheduleForm({ ...scheduleForm, platform: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                    >
                      {PLATFORMS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {scheduleForm.type === 'Promo' ? (
              <div className="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-indigo-950">
                    Periode Tanggal Promo (Bisa Multiple Hari)
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-indigo-200 text-indigo-700 font-semibold text-[10px]">
                    Durasi:{' '}
                    {
                      getDaysBetweenDates(
                        scheduleForm.date,
                        scheduleForm.endDate || scheduleForm.date
                      ).length
                    }{' '}
                    Hari
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                      Tanggal Mulai Promo *
                    </label>
                    <input
                      type="date"
                      required
                      value={scheduleForm.date}
                      onChange={(e) => {
                        const nextStart = e.target.value;
                        setScheduleForm((prev) => ({
                          ...prev,
                          date: nextStart,
                          endDate:
                            !prev.endDate || prev.endDate < nextStart
                              ? nextStart
                              : prev.endDate
                        }));
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-indigo-400 text-xs font-medium outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                      Tanggal Berakhir Promo *
                    </label>
                    <input
                      type="date"
                      required
                      min={scheduleForm.date}
                      value={scheduleForm.endDate || scheduleForm.date}
                      onChange={(e) =>
                        setScheduleForm({ ...scheduleForm, endDate: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-indigo-400 text-xs font-medium outline-none"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] font-medium text-slate-600 mb-1.5">
                    Pilih Cepat Durasi Promo:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: '1 Hari', add: 0 },
                      { label: '3 Hari', add: 2 },
                      { label: '5 Hari', add: 4 },
                      { label: '7 Hari', add: 6 },
                      { label: '14 Hari', add: 13 },
                      { label: '30 Hari', add: 29 }
                    ].map((dur) => {
                      const targetEnd = addDaysToDateKey(scheduleForm.date, dur.add);
                      const isPicked = (scheduleForm.endDate || scheduleForm.date) === targetEnd;
                      return (
                        <button
                          key={dur.label}
                          type="button"
                          onClick={() =>
                            setScheduleForm({ ...scheduleForm, endDate: targetEnd })
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                            isPicked
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white hover:bg-indigo-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          {dur.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pemilih Warna Label Promo (Khusus Super Admin) */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="block text-[11px] font-medium text-slate-700">
                      Warna Label Promo di Kalender:
                    </span>
                    <span className="text-[10px] font-medium text-slate-500">
                      Membedakan tiap promo yang berjalan
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {PROMO_COLOR_OPTIONS.map((opt) => {
                      const activeColor = (scheduleForm.promoColor || 'indigo') === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setScheduleForm({ ...scheduleForm, promoColor: opt.id })
                          }
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border flex items-center justify-between transition ${
                            activeColor
                              ? `${opt.badge} ring-1 ring-slate-900 font-semibold`
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <span className={`w-3 h-3 rounded-full ${opt.swatch} shrink-0`} />
                            <span>{opt.label}</span>
                          </span>
                          {activeColor && <Check className="w-3 h-3 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Tanggal Tayang *
                    </label>
                    <input
                      type="date"
                      required
                      value={scheduleForm.date}
                      onChange={(e) =>
                        setScheduleForm({
                          ...scheduleForm,
                          date: e.target.value,
                          endDate: e.target.value
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs font-medium outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Jam Tayang (WIB) *
                    </label>
                    <input
                      type="time"
                      required
                      value={scheduleForm.time}
                      onChange={(e) =>
                        setScheduleForm({ ...scheduleForm, time: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs font-medium outline-none"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] font-medium text-slate-500 mb-1.5">
                    Pilih Cepat Jam Prime Time:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {['09:00', '12:00', '15:00', '18:30', '19:30', '20:00', '21:00'].map(
                      (preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setScheduleForm({ ...scheduleForm, time: preset })}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                            scheduleForm.time === preset
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          ⏰ {preset}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </>
            )}

            {scheduleForm.type === 'Live' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Kategori Sesi Live
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['Exclusive', 'Campuran'].map((exc) => (
                    <button
                      key={exc}
                      type="button"
                      onClick={() => setScheduleForm({ ...scheduleForm, exclusivity: exc })}
                      className={`py-2 px-3 rounded-lg text-xs font-medium border transition ${
                        scheduleForm.exclusivity === exc
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {exc === 'Exclusive' ? '⭐ Exclusive (1 Brand)' : '🛍️ Etalase Campuran'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {scheduleForm.type === 'Promo'
                    ? 'Nama Post Promo / Campaign yang Berlangsung *'
                    : 'Judul Konten / Produk Fokus / Keterangan'}
                </label>
                <input
                  type="text"
                  required={scheduleForm.type === 'Promo'}
                  value={scheduleForm.title}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, title: e.target.value })
                  }
                  placeholder={
                    scheduleForm.type === 'Promo'
                      ? 'Contoh: Promo Payday Diskon 45% + Extra Komisi Kreator 18%'
                      : scheduleForm.type === 'Live'
                      ? 'Contoh: Live Flash Sale Bundle Serum Malam'
                      : 'Contoh: Video Review Before-After Pemakaian 7 Hari'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs outline-none"
                />
              </div>

              {scheduleForm.type === 'Promo' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Brief Promo / Benefit / Ketentuan Post untuk Kreator
                  </label>
                  <textarea
                    rows={3}
                    value={scheduleForm.promoDetail}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, promoDetail: e.target.value })
                    }
                    placeholder="Contoh: Kreator wajib mention voucher potongan Rp25.000, bundling Buy 1 Get 1, dan sematkan produk etalase #1 selama periode promo..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {scheduleForm.type === 'Promo'
                      ? 'Link Materi / Brief Promo (Opsional)'
                      : 'Link Video / Room Live (Opsional)'}
                  </label>
                  <input
                    type="url"
                    value={scheduleForm.videoLink}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, videoLink: e.target.value })
                    }
                    placeholder={
                      scheduleForm.type === 'Promo'
                        ? 'https://drive.google.com/...'
                        : 'https://vt.tiktok.com/...'
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {scheduleForm.type === 'Promo' ? 'Status Promo' : 'Status Penayangan'}
                  </label>
                  {scheduleForm.type === 'Promo' ? (
                    <select
                      value={scheduleForm.status}
                      onChange={(e) =>
                        setScheduleForm({ ...scheduleForm, status: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                    >
                      <option value="Promo Aktif">🏷️ Promo Aktif</option>
                      <option value="Selesai">✅ Selesai</option>
                    </select>
                  ) : (
                    <select
                      value={scheduleForm.status}
                      onChange={(e) =>
                        setScheduleForm({ ...scheduleForm, status: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                    >
                      <option value="Terjadwal">⏰ Terjadwal</option>
                      <option value="Sudah Tayang">✅ Sudah Tayang</option>
                    </select>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200/80">
              <button
                type="button"
                onClick={() => setScheduleModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs"
              >
                {scheduleForm.id
                  ? 'Simpan Perubahan'
                  : scheduleForm.type === 'Promo'
                  ? 'Simpan Promo Multi-Hari'
                  : 'Simpan ke Kalender'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================================================================
          WARNING POPUP OTOMATIS: KOL BERBAYAR ≥ 14 HARI BELUM INPUT VIDEO / LIVE
          (Otomatis muncul begitu data terhubung dengan Google Spreadsheet)
      ====================================================================== */}
      {paidKolWarningOpen && overduePaidKolReminders.length > 0 && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border-2 border-rose-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <span className="px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 font-semibold text-[10px]">
                    PERINGATAN PRIORITAS • DATA GOOGLE SPREADSHEET TERHUBUNG
                  </span>
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900 mt-1">
                    {overduePaidKolReminders.length} KOL Berbayar Melewati 14 Hari Belum Input Link Video / Jadwal Live!
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    KOL Berbayar berikut memiliki biaya kerjasama aktif dengan total nilai{' '}
                    <strong className="text-rose-700">
                      {formatRupiah(
                        overduePaidKolReminders.reduce(
                          (sum, r) => sum + (Number(r.creator.rateCard) || 0),
                          0
                        )
                      )}
                    </strong>{' '}
                    namun SOW belum dilengkapi selama ≥ 14 hari sejak diinput.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPaidKolWarningOpen(false)}
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              {overduePaidKolReminders.map((item) => {
                const c = item.creator;
                const waUrl = buildFollowUpWaUrl(c, item.summaryText, item.daysElapsed);
                return (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl bg-rose-50/40 border border-rose-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white font-semibold text-[10px]">
                          ⏰ {item.daysElapsed} Hari Sejak Input
                        </span>
                        <span className="text-sm font-semibold text-slate-900">
                          {c.username}
                        </span>
                        <span className="text-xs text-slate-500">
                          ({c.fullName} • {c.platform})
                        </span>
                      </div>

                      <p className="text-xs font-medium text-rose-800">
                        Belum dilengkapi: <strong>{item.summaryText}</strong>
                      </p>

                      <p className="text-[11px] text-slate-500">
                        Rate Card: <strong className="text-slate-800">{formatRupiah(c.rateCard)}</strong> • Status:{' '}
                        <strong>{c.status}</strong> • PIC: {c.createdByName}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium text-xs inline-flex items-center gap-1"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Chat WA
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setPaidKolWarningOpen(false);
                          setEditingCreator(prepareCreatorForEdit(c));
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Lengkapi SOW
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {overdueAffiliateReminders.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-2">
                <span>
                  💡 Terdapat juga <strong>{overdueAffiliateReminders.length} Affiliate non-berbayar</strong> yang sudah ≥ 14 hari belum input Link Video / Jadwal Live.
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setPaidKolWarningOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs"
              >
                Tutup Sementara
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaidKolWarningOpen(false);
                  setReminderFilter('PAID_KOL');
                  setActiveTab('reminders');
                }}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs inline-flex items-center gap-1.5"
              >
                Buka Menu Reminder 14 Hari →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}