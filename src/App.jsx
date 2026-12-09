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
  Tag
} from 'lucide-react';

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

  if ((!endDate || !promoDetail) && typeof ev.exclusivity === 'string' && ev.exclusivity.includes('||')) {
    const [packedEnd, ...restDetail] = ev.exclusivity.split('||');
    if (!endDate && /^\d{4}-\d{2}-\d{2}$/.test(packedEnd)) {
      endDate = packedEnd;
    }
    if (!promoDetail && restDetail.length > 0) {
      promoDetail = restDetail.join('||');
    }
  } else if (!endDate && typeof ev.exclusivity === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ev.exclusivity)) {
    endDate = ev.exclusivity;
  }

  const validEnd = endDate && endDate >= ev.date ? endDate : ev.date;
  const spanDays = getDaysBetweenDates(ev.date, validEnd);

  return {
    ...ev,
    endDate: validEnd,
    promoDetail,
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
      if (err.retryable === false) throw err;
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
    rateCard: Number(creator?.rateCard) || 0,
    status: creator?.status || 'Approved',
    reviewNote: creator?.reviewNote || '',
    sampleProduct: creator?.sampleProduct || '',
    sampleStatus: SAMPLE_PIPELINE.includes(creator?.sampleStatus)
      ? creator.sampleStatus
      : 'Baru Terdaftar',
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
        city: baseObj.city || "",
        email: baseObj.email || "",
        secondaryPlatform: baseObj.secondaryPlatform || "",
        commissionRate: Number(baseObj.commissionRate) || 10,
        reviewNote: baseObj.reviewNote || "",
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

  // State Modal Profil 360°, Edit Kreator & Hapus Kreator
  const [selectedCreatorId, setSelectedCreatorId] = useState(null);
  const [editingCreator, setEditingCreator] = useState(null);
  const [confirmDeleteCreator, setConfirmDeleteCreator] = useState(null);

  // State Form Input Kreator Baru
  const createEmptyCreatorForm = (defaultTag = 'Baru Kerjasama') => ({
    username: '',
    fullName: '',
    gender: 'Wanita',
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
    rateCard: '',
    sampleProduct: '',
    sampleStatus: 'Baru Terdaftar',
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
      'Status Approval',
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
      return [
        c.username,
        c.fullName,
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
        c.status,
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

    const includeVideo =
      creatorForm.sowType === 'Video' || creatorForm.sowType === 'Video & Live';
    const includeLive =
      creatorForm.sowType === 'Live' || creatorForm.sowType === 'Video & Live';

    const finalVideoCount = includeVideo ? Math.max(1, Number(creatorForm.videoCount) || 1) : 0;
    const finalLiveCount = includeLive ? Math.max(1, Number(creatorForm.liveCount) || 1) : 0;

    const finalVideoItems = includeVideo
      ? syncSowListLength(creatorForm.videoItems, finalVideoCount, () => ({
          videoLink: '',
          boostCode: '',
          isBoosted: false,
          boostedAt: null,
          postDate: '',
          postTime: ''
        })).map((v) => ({
          videoLink: (v.videoLink || '').trim(),
          boostCode: (v.boostCode || '').trim(),
          isBoosted: isSuperAdmin ? Boolean(v.isBoosted) : false,
          boostedAt: isSuperAdmin && v.isBoosted ? v.boostedAt || Date.now() : null,
          postDate: v.postDate || '',
          postTime: v.postTime || ''
        }))
      : [];

    const finalLiveItems = includeLive
      ? syncSowListLength(creatorForm.liveItems, finalLiveCount, () => ({
          liveDate: '',
          liveTime: '',
          exclusivity: 'Exclusive',
          status: ''
        })).map((l) => ({
          liveDate: l.liveDate || '',
          liveTime: l.liveTime || '',
          exclusivity: l.exclusivity === 'Campuran' ? 'Campuran' : 'Exclusive',
          status: l.status || 'Terjadwal'
        }))
      : [];

    const isPaidKol = creatorForm.type === 'KOL Berbayar';
    const initialStatus = isPaidKol && !isSuperAdmin ? 'Pending Review' : 'Approved';

    const newRecord = normalizeCreatorRecord({
      ...creatorForm,
      id: `cr-${Date.now()}`,
      username: formatUsernameDisplay(creatorForm.username),
      followers: Number(creatorForm.followers) || 0,
      avgViews: Number(creatorForm.avgViews) || 0,
      engagementRate: Number(creatorForm.engagementRate) || 0,
      commissionRate: Number(creatorForm.commissionRate) || 0,
      estMonthlyGmv: Number(creatorForm.estMonthlyGmv) || 0,
      rateCard: isPaidKol ? Number(creatorForm.rateCard) || 0 : 0,
      status: initialStatus,
      videoCount: finalVideoCount,
      videoItems: finalVideoItems,
      liveCount: finalLiveCount,
      liveItems: finalLiveItems,
      createdBy: currentUser.username,
      createdByName: currentUser.name,
      createdAt: Date.now()
    });

    setCreators((prev) => [newRecord, ...prev]);
    setCreatorForm(createEmptyCreatorForm());
    setAiScanState({
      isScanning: false,
      previewUrl: '',
      extractedSummary: null,
      error: ''
    });

    if (sheetConfig.webhookUrl) {
      pushToGoogleSheet(newRecord, true);
    }

    if (initialStatus === 'Pending Review') {
      showToast(
        `Pengajuan KOL Berbayar ${newRecord.username} berhasil dikirim ke Super Admin untuk direview!`,
        'success'
      );
    } else {
      showToast(`Data ${newRecord.username} berhasil disimpan ke Database Wahyu AI!`, 'success');
    }
    setActiveTab('database');
  };

  // --- UPDATE CEPAT & SIMPAN EDIT PROFIL KREATOR ---
  const handleQuickUpdateCreator = (targetCreator, patch, toastMsg) => {
    const updatedRecord = normalizeCreatorRecord({ ...targetCreator, ...patch });
    setCreators((prev) => prev.map((c) => (c.id === targetCreator.id ? updatedRecord : c)));
    if (sheetConfig.webhookUrl) {
      pushToGoogleSheet(updatedRecord, true);
    }
    if (toastMsg) showToast(toastMsg, 'success');
  };

  const handleToggleVideoBoostSuperAdmin = (creator, videoIndex) => {
    if (!isSuperAdmin) {
      showToast('Hanya Super Admin yang dapat menandai status Boost Ads video!', 'warning');
      return;
    }
    const nextVideos = (creator.videoItems || []).map((v, idx) => {
      if (idx !== videoIndex) return v;
      const nextBoost = !v.isBoosted;
      return {
        ...v,
        isBoosted: nextBoost,
        boostedAt: nextBoost ? Date.now() : null
      };
    });
    const becameBoosted = nextVideos[videoIndex]?.isBoosted;
    handleQuickUpdateCreator(
      creator,
      { videoItems: nextVideos },
      becameBoosted
        ? `⚡ Video #${videoIndex + 1} (${creator.username}) ditandai SUDAH BOOST ADS!`
        : `Status Boost Ads Video #${videoIndex + 1} (${creator.username}) dibatalkan.`
    );
  };

  const handleSaveEditedCreator = (e) => {
    e.preventDefault();
    if (!editingCreator) return;
    if (editDuplicateMatch) {
      showToast(`Username ${editDuplicateMatch.username} sudah dipakai kreator lain!`, 'warning');
      return;
    }

    const original = creators.find((c) => c.id === editingCreator.id);
    const originalVideos = original?.videoItems || [];

    const includeVideo =
      editingCreator.sowType === 'Video' || editingCreator.sowType === 'Video & Live';
    const includeLive =
      editingCreator.sowType === 'Live' || editingCreator.sowType === 'Video & Live';

    const finalVideoCount = includeVideo ? Math.max(1, Number(editingCreator.videoCount) || 1) : 0;
    const finalLiveCount = includeLive ? Math.max(1, Number(editingCreator.liveCount) || 1) : 0;

    const finalVideoItems = includeVideo
      ? syncSowListLength(editingCreator.videoItems, finalVideoCount, () => ({
          videoLink: '',
          boostCode: '',
          isBoosted: false,
          boostedAt: null,
          postDate: '',
          postTime: ''
        })).map((v, idx) => {
          const prevBoosted = Boolean(originalVideos[idx]?.isBoosted);
          const prevBoostedAt = originalVideos[idx]?.boostedAt || null;
          const nextIsBoosted = isSuperAdmin ? Boolean(v.isBoosted) : prevBoosted;
          return {
            videoLink: (v.videoLink || '').trim(),
            boostCode: (v.boostCode || '').trim(),
            isBoosted: nextIsBoosted,
            boostedAt: nextIsBoosted ? v.boostedAt || prevBoostedAt || Date.now() : null,
            postDate: v.postDate || '',
            postTime: v.postTime || ''
          };
        })
      : [];

    const finalLiveItems = includeLive
      ? syncSowListLength(editingCreator.liveItems, finalLiveCount, () => ({
          liveDate: '',
          liveTime: '',
          exclusivity: 'Exclusive',
          status: ''
        }))
      : [];

    const updated = normalizeCreatorRecord({
      ...editingCreator,
      username: formatUsernameDisplay(editingCreator.username),
      videoCount: finalVideoCount,
      videoItems: finalVideoItems,
      liveCount: finalLiveCount,
      liveItems: finalLiveItems
    });

    setCreators((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    if (sheetConfig.webhookUrl) {
      pushToGoogleSheet(updated, true);
    }
    setEditingCreator(null);
    showToast(`Profil & SOW ${updated.username} berhasil diperbarui ke Google Spreadsheet!`, 'success');
  };

  // --- PERSETUJUAN KOL BERBAYAR (SUPER ADMIN) ---
  const handleReviewDecision = (creator, decision, note = '') => {
    if (!isSuperAdmin) return;
    handleQuickUpdateCreator(
      creator,
      { status: decision, reviewNote: note },
      decision === 'Approved'
        ? `KOL Berbayar ${creator.username} telah DISETUJUI!`
        : `Pengajuan KOL ${creator.username} DITOLAK.`
    );
  };

  // --- MANAJEMEN STAFF & TARGET BULANAN (SUPER ADMIN) ---
  const handleSaveStaff = (e) => {
    e.preventDefault();
    const builtinMatch = BUILTIN_STAFF.find(
      (b) =>
        b.id === staffForm.id ||
        b.username === staffForm.username.trim().toLowerCase()
    );

    const cleanUname = builtinMatch
      ? builtinMatch.username
      : staffForm.username.trim().toLowerCase();
    const finalPassword = builtinMatch ? builtinMatch.password : staffForm.password;
    const trimmedName = staffForm.name.trim();

    if (!cleanUname || !trimmedName || !finalPassword.trim()) {
      showToast('Nama profil, username, dan password staff wajib diisi!', 'warning');
      return;
    }
    if (cleanUname === 'admin') {
      showToast('Username "admin" dikhususkan untuk Super Admin.', 'warning');
      return;
    }
    const exists = staffList.some(
      (s) => s.id !== staffForm.id && s.username.toLowerCase() === cleanUname
    );
    if (exists) {
      showToast(`Username staff "${cleanUname}" sudah terdaftar!`, 'warning');
      return;
    }

    if (staffForm.id) {
      setStaffList((prev) =>
        prev.map((s) =>
          s.id === staffForm.id
            ? {
                ...s,
                name: trimmedName,
                username: cleanUname,
                password: finalPassword,
                monthlyTarget: Math.max(1, Number(staffForm.monthlyTarget) || 1500),
                isBuiltIn: Boolean(builtinMatch || s.isBuiltIn)
              }
            : s
        )
      );

      // Sinkronkan nama profil terbaru ke riwayat data kreator & jadwal kalender staff tersebut
      setCreators((prev) =>
        prev.map((c) =>
          String(c.createdBy || '').toLowerCase() === cleanUname
            ? { ...c, createdByName: trimmedName }
            : c
        )
      );
      setCalendarEvents((prev) =>
        prev.map((ev) =>
          String(ev.createdBy || '').toLowerCase() === cleanUname
            ? { ...ev, createdByName: trimmedName }
            : ev
        )
      );

      showToast(`Nama profil & target bulanan ${trimmedName} (@${cleanUname}) berhasil diperbarui!`, 'success');
    } else {
      const newStaff = {
        id: `stf-${Date.now()}`,
        name: trimmedName,
        username: cleanUname,
        password: finalPassword,
        monthlyTarget: Math.max(1, Number(staffForm.monthlyTarget) || 1500),
        isBuiltIn: false
      };
      setStaffList((prev) => [...prev, newStaff]);
      showToast(`Akun staff tambahan ${newStaff.name} berhasil ditambahkan!`, 'success');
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

  const openAddScheduleModal = (targetDateKey, presetType = 'Video') => {
    const isPromoMode = presetType === 'Promo' && isSuperAdmin;
    const defaultCreator = creators[0] || null;
    const useDate = targetDateKey || selectedCalendarDate || todayDateKey;
    setScheduleForm({
      id: null,
      source: 'calendar',
      sowIndex: null,
      creatorId: isPromoMode
        ? 'ALL_CREATORS'
        : defaultCreator
        ? defaultCreator.id
        : 'MANUAL',
      customUsername: '',
      platform: isPromoMode
        ? 'Semua Platform'
        : defaultCreator
        ? defaultCreator.platform
        : 'TikTok',
      type: isPromoMode ? 'Promo' : presetType,
      date: useDate,
      endDate: isPromoMode ? addDaysToDateKey(useDate, 2) : useDate,
      time: isPromoMode ? '00:00' : '19:00',
      title: '',
      promoDetail: '',
      exclusivity: 'Exclusive',
      videoLink: '',
      status: isPromoMode ? 'Promo Aktif' : 'Terjadwal'
    });
    setScheduleModalOpen(true);
  };

  const openEditScheduleModal = (ev) => {
    if (ev.type === 'Promo' && !isSuperAdmin) {
      showToast('Hanya Super Admin yang dapat mengubah jadwal Promo Kreator.', 'warning');
      return;
    }
    const parsedEv = parsePromoEventMeta(ev);
    const isAllCreators =
      parsedEv.creatorId === 'ALL_CREATORS' || parsedEv.username === 'Semua Kreator';
    const matchedCreator = creators.find((c) => c.id === parsedEv.creatorId);

    setScheduleForm({
      id: parsedEv.id,
      source: parsedEv.source || 'calendar',
      sowIndex: parsedEv.sowIndex ?? null,
      creatorId: isAllCreators
        ? 'ALL_CREATORS'
        : matchedCreator
        ? matchedCreator.id
        : 'MANUAL',
      customUsername: isAllCreators || matchedCreator ? '' : parsedEv.username || '',
      platform:
        parsedEv.platform ||
        matchedCreator?.platform ||
        (parsedEv.type === 'Promo' ? 'Semua Platform' : 'TikTok'),
      type: parsedEv.type || 'Video',
      date: parsedEv.date || todayDateKey,
      endDate: parsedEv.endDate || parsedEv.date || todayDateKey,
      time: parsedEv.time || (parsedEv.type === 'Promo' ? '00:00' : '19:00'),
      title: parsedEv.title || '',
      promoDetail: parsedEv.promoDetail || '',
      exclusivity:
        parsedEv.type === 'Promo' ? 'Exclusive' : parsedEv.exclusivity || 'Exclusive',
      videoLink: parsedEv.videoLink || '',
      status: parsedEv.status || (parsedEv.type === 'Promo' ? 'Promo Aktif' : 'Terjadwal')
    });
    setScheduleModalOpen(true);
  };

  const handleSaveSchedule = (e) => {
    e.preventDefault();
    if (!sheetConfig.webhookUrl) {
      showToast(
        'Hubungkan Google Spreadsheet terlebih dahulu agar jadwal kalender tersimpan ke Spreadsheet!',
        'warning'
      );
      setScheduleModalOpen(false);
      setActiveTab('sheets');
      return;
    }

    const isPromo = scheduleForm.type === 'Promo';
    if (isPromo && !isSuperAdmin) {
      showToast('Hanya Super Admin yang dapat menginput atau mengubah Promo Kreator!', 'warning');
      return;
    }

    if (!scheduleForm.date || (!isPromo && !scheduleForm.time)) {
      showToast('Tanggal dan jam tayang wajib diisi!', 'warning');
      return;
    }

    const effectiveEndDate = isPromo
      ? scheduleForm.endDate || scheduleForm.date
      : scheduleForm.date;

    if (isPromo && effectiveEndDate < scheduleForm.date) {
      showToast('Tanggal berakhir promo tidak boleh lebih awal dari tanggal mulai!', 'warning');
      return;
    }

    if (isPromo && !scheduleForm.title.trim()) {
      showToast('Nama campaign / post promo yang berlangsung wajib diisi!', 'warning');
      return;
    }

    const isAllCreators = isPromo && scheduleForm.creatorId === 'ALL_CREATORS';
    const pickedCreator =
      !isAllCreators && scheduleForm.creatorId !== 'MANUAL'
        ? creators.find((c) => c.id === scheduleForm.creatorId)
        : null;

    const finalUsername = isAllCreators
      ? 'Semua Kreator'
      : pickedCreator
      ? pickedCreator.username
      : formatUsernameDisplay(scheduleForm.customUsername);

    if (!finalUsername) {
      showToast('Pilih kreator atau ketik username kreator terlebih dahulu!', 'warning');
      return;
    }

    const finalFullName = isAllCreators
      ? 'Seluruh Affiliate & KOL'
      : pickedCreator
      ? pickedCreator.fullName
      : finalUsername;
    const finalPlatform = pickedCreator
      ? pickedCreator.platform
      : scheduleForm.platform || (isPromo ? 'Semua Platform' : 'TikTok');
    const defaultTitle = isPromo
      ? 'Campaign Promo Kreator'
      : scheduleForm.type === 'Live'
      ? `Live Streaming ${scheduleForm.exclusivity}`
      : 'Post Konten Video Affiliate';

    const packedExclusivity = isPromo
      ? `${effectiveEndDate}||${scheduleForm.promoDetail.trim()}`
      : scheduleForm.exclusivity;

    if (
      scheduleForm.id &&
      scheduleForm.source === 'sow' &&
      pickedCreator &&
      scheduleForm.sowIndex !== null
    ) {
      if (scheduleForm.type === 'Live') {
        const nextLives = (pickedCreator.liveItems || []).map((lv, idx) =>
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
          pickedCreator,
          { liveItems: nextLives },
          `Jadwal Live ${finalUsername} berhasil diperbarui!`
        );
      } else {
        const nextVideos = (pickedCreator.videoItems || []).map((vd, idx) =>
          idx === scheduleForm.sowIndex
            ? {
                ...vd,
                postDate: scheduleForm.date,
                postTime: scheduleForm.time,
                videoLink: scheduleForm.videoLink || vd.videoLink
              }
            : vd
        );
        handleQuickUpdateCreator(
          pickedCreator,
          { videoItems: nextVideos },
          `Jadwal Post Video ${finalUsername} berhasil diperbarui!`
        );
      }
    } else if (scheduleForm.id) {
      const updatedSchedule = {
        id: scheduleForm.id,
        creatorId: isAllCreators ? 'ALL_CREATORS' : pickedCreator ? pickedCreator.id : '',
        username: finalUsername,
        fullName: finalFullName,
        platform: finalPlatform,
        type: scheduleForm.type,
        date: scheduleForm.date,
        endDate: effectiveEndDate,
        time: isPromo ? scheduleForm.time || '00:00' : scheduleForm.time,
        title: scheduleForm.title.trim() || defaultTitle,
        promoDetail: isPromo ? scheduleForm.promoDetail.trim() : '',
        exclusivity: packedExclusivity,
        videoLink: scheduleForm.videoLink.trim(),
        status: scheduleForm.status,
        createdBy: currentUser.username,
        createdByName: currentUser.name
      };
      setCalendarEvents((prev) =>
        prev.map((item) => (item.id === scheduleForm.id ? updatedSchedule : item))
      );
      pushCalendarToGoogleSheet(updatedSchedule);
      showToast(
        isPromo
          ? `Promo "${updatedSchedule.title}" (${formatDateIndoShort(updatedSchedule.date)} - ${formatDateIndoShort(updatedSchedule.endDate)}) berhasil diperbarui!`
          : `Jadwal ${finalUsername} berhasil diperbarui ke Spreadsheet!`,
        'success'
      );
    } else {
      const newSchedule = {
        id: `cal-${Date.now()}`,
        creatorId: isAllCreators ? 'ALL_CREATORS' : pickedCreator ? pickedCreator.id : '',
        username: finalUsername,
        fullName: finalFullName,
        platform: finalPlatform,
        type: scheduleForm.type,
        date: scheduleForm.date,
        endDate: effectiveEndDate,
        time: isPromo ? scheduleForm.time || '00:00' : scheduleForm.time,
        title: scheduleForm.title.trim() || defaultTitle,
        promoDetail: isPromo ? scheduleForm.promoDetail.trim() : '',
        exclusivity: packedExclusivity,
        videoLink: scheduleForm.videoLink.trim(),
        status: scheduleForm.status,
        createdBy: currentUser.username,
        createdByName: currentUser.name
      };
      setCalendarEvents((prev) => [...prev, newSchedule]);
      pushCalendarToGoogleSheet(newSchedule);
      const promoDaysCount = getDaysBetweenDates(newSchedule.date, newSchedule.endDate).length;
      showToast(
        isPromo
          ? `Promo "${newSchedule.title}" (${promoDaysCount} hari) berhasil dijadwalkan ke Kalender & Spreadsheet!`
          : `Jadwal ${newSchedule.type} ${finalUsername} (${newSchedule.date} • ${newSchedule.time}) berhasil disimpan ke Spreadsheet!`,
        'success'
      );
    }

    const [yy, mm] = scheduleForm.date.split('-').map(Number);
    if (yy && mm) {
      setCalendarMonthDate(new Date(yy, mm - 1, 1));
    }
    setSelectedCalendarDate(scheduleForm.date);
    setScheduleModalOpen(false);
  };

  const handleToggleScheduleStatus = (ev) => {
    if (ev.type === 'Promo') {
      if (!isSuperAdmin) {
        showToast('Hanya Super Admin yang dapat mengubah status Promo Kreator.', 'warning');
        return;
      }
      const nextPromoStatus = ev.status === 'Selesai' ? 'Promo Aktif' : 'Selesai';
      setCalendarEvents((prev) =>
        prev.map((item) => (item.id === ev.id ? { ...item, status: nextPromoStatus } : item))
      );
      pushCalendarToGoogleSheet({ ...ev, status: nextPromoStatus });
      showToast(`Status promo "${ev.title}" diubah menjadi ${nextPromoStatus}!`, 'success');
      return;
    }

    const nextStatus = ev.status === 'Sudah Tayang' ? 'Terjadwal' : 'Sudah Tayang';
    if (ev.source === 'sow') {
      const targetCreator = creators.find((c) => c.id === ev.creatorId);
      if (targetCreator && ev.type === 'Live' && Array.isArray(targetCreator.liveItems)) {
        const nextLives = targetCreator.liveItems.map((lv, idx) =>
          idx === ev.sowIndex ? { ...lv, status: nextStatus } : lv
        );
        handleQuickUpdateCreator(
          targetCreator,
          { liveItems: nextLives },
          `Status jadwal ${ev.username} diubah menjadi ${nextStatus}`
        );
      } else {
        showToast(
          'Untuk jadwal SOW Video, status otomatis "Sudah Tayang" saat Link Video diisi.',
          'warning'
        );
      }
      return;
    }

    setCalendarEvents((prev) =>
      prev.map((item) => (item.id === ev.id ? { ...item, status: nextStatus } : item))
    );
    pushCalendarToGoogleSheet({ ...ev, status: nextStatus });
    showToast(`Status jadwal ${ev.username} diubah menjadi ${nextStatus}!`, 'success');
  };

  const handleDeleteSchedule = (ev) => {
    if (ev.type === 'Promo' && !isSuperAdmin) {
      showToast('Hanya Super Admin yang dapat menghapus Promo Kreator.', 'warning');
      setConfirmDeleteScheduleId(null);
      return;
    }
    if (ev.source === 'sow') {
      const targetCreator = creators.find((c) => c.id === ev.creatorId);
      if (targetCreator) {
        if (ev.type === 'Live' && Array.isArray(targetCreator.liveItems)) {
          const nextLives = targetCreator.liveItems.map((lv, idx) =>
            idx === ev.sowIndex ? { ...lv, liveDate: '', liveTime: '' } : lv
          );
          handleQuickUpdateCreator(
            targetCreator,
            { liveItems: nextLives },
            `Tanggal Live SOW ${ev.username} dikosongkan dari kalender.`
          );
        } else if (ev.type === 'Video' && Array.isArray(targetCreator.videoItems)) {
          const nextVideos = targetCreator.videoItems.map((vd, idx) =>
            idx === ev.sowIndex ? { ...vd, postDate: '', postTime: '' } : vd
          );
          handleQuickUpdateCreator(
            targetCreator,
            { videoItems: nextVideos },
            `Tanggal Post Video SOW ${ev.username} dikosongkan dari kalender.`
          );
        }
      }
    } else {
      setCalendarEvents((prev) => prev.filter((item) => item.id !== ev.id));
      deleteCalendarFromGoogleSheet(ev.id);
      showToast(`Jadwal ${ev.username} dihapus dari kalender & Spreadsheet.`, 'warning');
    }
    setConfirmDeleteScheduleId(null);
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
            TAB 1: RINGKASAN DASHBOARD & TARGET BULANAN STAFF
        ==================================================================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-5">
            {/* Header Filter Waktu: Per Hari, Per Minggu, Per Bulan, Per Tahun */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-slate-900">
                  Ringkasan Eksekutif Affiliate & KOL
                </h2>
                <p className="text-xs text-slate-500">
                  Filter ringkasan performa database per hari, minggu, bulan, atau tahun
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {[
                  { id: 'day', label: 'Per Hari' },
                  { id: 'week', label: 'Per Minggu' },
                  { id: 'month', label: 'Per Bulan' },
                  { id: 'year', label: 'Per Tahun' }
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

            {/* Kartu KPI Minimalist SaaS */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <p className="text-[11px] font-medium text-slate-500">Total Kreator</p>
                <p className="text-2xl font-semibold text-slate-900 mt-1">
                  {dashboardStats.total}
                </p>
                <p className="text-[10px] text-slate-400 mt-1">Sesuai periode terpilih</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <p className="text-[11px] font-medium text-slate-500">Affiliate Komisi</p>
                <p className="text-2xl font-semibold text-slate-900 mt-1">
                  {dashboardStats.affiliates}
                </p>
                <p className="text-[10px] text-emerald-600 mt-1">Langsung aktif</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <p className="text-[11px] font-medium text-slate-500">KOL Approved</p>
                <p className="text-2xl font-semibold text-slate-900 mt-1">
                  {dashboardStats.paidApproved}
                </p>
                <p className="text-[10px] text-amber-600 mt-1">
                  {dashboardStats.pendingReview} menunggu review
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <p className="text-[11px] font-medium text-slate-500">Potensi Reach</p>
                <p className="text-2xl font-semibold text-slate-900 mt-1">
                  {formatCompactNumber(dashboardStats.totalReach)}
                </p>
                <p className="text-[10px] text-slate-400 mt-1">
                  Rata-rata ER {dashboardStats.avgEr}%
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <p className="text-[11px] font-medium text-slate-500">Estimasi GMV</p>
                <p className="text-lg font-semibold text-slate-900 mt-1.5 truncate">
                  {formatRupiah(dashboardStats.totalEstGmv)}
                </p>
                <p className="text-[10px] text-slate-400 mt-1">Akumulasi potensi</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <p className="text-[11px] font-medium text-slate-500">⚡ Video Boost Ads</p>
                <p className="text-2xl font-semibold text-slate-900 mt-1">
                  {dashboardStats.boostedVideos}
                  <span className="text-xs font-normal text-slate-400">
                    /{dashboardStats.totalVideos}
                  </span>
                </p>
                <p className="text-[10px] text-slate-400 mt-1">Ditandai Super Admin</p>
              </div>
            </div>

            {/* Funnel Pipeline Sample + Leaderboard Target Bulanan Staff */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Funnel Pipeline */}
              <div className="lg:col-span-6 bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                      <Package className="w-4 h-4 text-slate-500" />
                      Funnel Tahap Sample & Konten
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Progres pengiriman produk sampel hingga konten tayang
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDbViewMode('kanban');
                      setActiveTab('database');
                    }}
                    className="text-[11px] font-medium text-slate-700 hover:text-slate-900 hover:underline"
                  >
                    Buka Kanban →
                  </button>
                </div>

                <div className="space-y-3">
                  {SAMPLE_PIPELINE.map((stage) => {
                    const count = creators.filter((c) => c.sampleStatus === stage).length;
                    const pct =
                      creators.length > 0 ? Math.round((count / creators.length) * 100) : 0;
                    return (
                      <div key={stage} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">{stage}</span>
                          <span className="font-semibold text-slate-900">
                            {count} kreator ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-slate-800 transition-all"
                            style={{ width: `${Math.max(pct, count > 0 ? 6 : 0)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Target Bulanan Staff */}
              <div className="lg:col-span-6 bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                      <Target className="w-4 h-4 text-slate-500" />
                      Pencapaian Target Bulanan Staff ({BULAN_INDO[new Date().getMonth()]})
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Dihitung dari jumlah kreator valid yang diinput bulan ini
                    </p>
                  </div>
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('settings')}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-[11px]"
                    >
                      Set Target
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {staffMonthlyProgress.map((st, idx) => {
                    const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '•';
                    return (
                      <div
                        key={st.id}
                        className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">{medal}</span>
                            <div>
                              <p className="text-xs font-semibold text-slate-900">
                                {st.name}{' '}
                                <span className="text-[10px] font-normal text-slate-400">
                                  (@{st.username})
                                </span>
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-slate-700">
                            {st.achieved} / {st.target} Kreator ({st.pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-200/70 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-slate-900 transition-all"
                            style={{ width: `${Math.max(st.pct, st.achieved > 0 ? 6 : 0)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 2: FORMULIR INPUT AFFILIATE & PENGAJUAN KOL BERBAYAR
        ==================================================================== */}
        {activeTab === 'input' && (
          <div className="max-w-4xl mx-auto bg-white rounded-2xl p-5 sm:p-7 border border-slate-200">
            <div className="pb-4 mb-5 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[10px]">
                    SISTEM ANTI-DOUBLE AKTIF
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[10px] inline-flex items-center gap-1">
                    <Wand2 className="w-3 h-3 text-slate-500" />
                    AI SMART PASTE SCREENSHOT
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-semibold text-slate-900 mt-1.5">
                  Input Data Profil Affiliate & KOL
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Cukup <strong>Paste (Ctrl + V)</strong> gambar screenshot profil kreator di halaman ini untuk isi otomatis dengan AI, atau lengkapi manual.
                </p>
              </div>
            </div>

            {/* AREA AI SMART PASTE SCREENSHOT PROFIL */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingImage(true);
              }}
              onDragLeave={() => setIsDraggingImage(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingImage(false);
                const droppedFile = e.dataTransfer?.files?.[0];
                if (droppedFile) processPastedProfileImage(droppedFile);
              }}
              className={`mb-6 p-4 sm:p-5 rounded-xl border border-dashed transition ${
                isDraggingImage
                  ? 'border-slate-900 bg-slate-100'
                  : aiScanState.isScanning
                  ? 'border-slate-400 bg-slate-50'
                  : 'border-slate-300 bg-slate-50/70 hover:border-slate-400'
              }`}
            >
              <input
                ref={screenshotInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) processPastedProfileImage(file);
                  e.target.value = '';
                }}
                className="hidden"
              />

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                    {aiScanState.isScanning ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Camera className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        Auto-Fill dari Screenshot Profil (Tinggal Paste)
                      </h3>
                      <span className="px-2 py-0.5 rounded-md bg-white text-slate-600 border border-slate-200 font-medium text-[10px]">
                        Ctrl + V / Cmd + V
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Screenshot tampilan profil TikTok / Instagram / YouTube / Shopee kreator (seperti nama, username, followers, likes & bio), lalu langsung tekan <strong>Ctrl + V</strong> di mana saja pada halaman ini.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    disabled={aiScanState.isScanning}
                    onClick={handleReadClipboardButton}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-medium text-xs inline-flex items-center gap-1.5 transition disabled:opacity-50"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-slate-500" />
                    Paste Clipboard
                  </button>
                  <button
                    type="button"
                    disabled={aiScanState.isScanning}
                    onClick={() => screenshotInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs inline-flex items-center gap-1.5 transition disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Pilih Gambar
                  </button>
                </div>
              </div>

              {/* Preview & Hasil Ekstraksi AI */}
              {(aiScanState.previewUrl || aiScanState.isScanning || aiScanState.error) && (
                <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-start gap-4">
                  {aiScanState.previewUrl && (
                    <div className="relative group shrink-0">
                      <img
                        src={aiScanState.previewUrl}
                        alt="Preview Screenshot Profil"
                        className="w-full sm:w-48 h-28 object-cover object-left-top rounded-xl border border-slate-200 bg-white"
                      />
                      {!aiScanState.isScanning && (
                        <button
                          type="button"
                          onClick={() =>
                            setAiScanState({
                              isScanning: false,
                              previewUrl: '',
                              extractedSummary: null,
                              error: ''
                            })
                          }
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-sm hover:bg-slate-700"
                          title="Hapus gambar screenshot"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex-1 space-y-2">
                    {aiScanState.isScanning && (
                      <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center gap-2.5 text-xs font-medium text-slate-700">
                        <Loader2 className="w-4 h-4 text-slate-600 animate-spin shrink-0" />
                        <span>
                          Wahyu AI sedang memindai username, nama, followers, platform, niche & bio dari gambar...
                        </span>
                      </div>
                    )}

                    {aiScanState.error && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{aiScanState.error}</span>
                      </div>
                    )}

                    {!aiScanState.isScanning && aiScanState.extractedSummary && (
                      <div className="p-3.5 rounded-xl bg-white border border-emerald-200 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Data Berhasil Diekstrak & Diisi Otomatis ke Kolom di Bawah:</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {aiScanState.extractedSummary.fields.map((item, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-medium"
                            >
                              ✓ {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmitCreator} className="space-y-6">
              {/* BAGIAN 1: IDENTITAS & DETEKSI ANTI-DOUBLE USERNAME */}
              <div className="p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200 space-y-4">
                <h3 className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
                  1. Identitas Utama & Kontak Pengiriman Sample
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Username Akun (@) *
                    </label>
                    <input
                      type="text"
                      required
                      value={creatorForm.username}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, username: e.target.value })
                      }
                      placeholder="Contoh: @nabilaskincare"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-medium outline-none transition ${
                        duplicateCreatorMatch
                          ? 'bg-rose-50 border-rose-400 text-rose-800'
                          : 'bg-white border-slate-200 focus:border-slate-400'
                      }`}
                    />
                    {duplicateCreatorMatch ? (
                      <div className="mt-1.5 space-y-1">
                        <p className="text-[11px] font-medium text-rose-600 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          Username {duplicateCreatorMatch.username} sudah terdaftar ({duplicateCreatorMatch.fullName})! Sistem mengunci tombol simpan.
                        </p>
                        {(duplicateCreatorMatch.tags || []).includes('Blacklist') && (
                          <p className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-semibold inline-flex items-center gap-1">
                            🚫 PERINGATAN: Kreator ini berada di daftar BLACKLIST!
                          </p>
                        )}
                      </div>
                    ) : creatorForm.username.trim() ? (
                      <p className="text-[11px] font-medium text-emerald-600 mt-1.5 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        Username belum ada di database (Aman diinput)
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nama Lengkap Kreator *
                    </label>
                    <input
                      type="text"
                      required
                      value={creatorForm.fullName}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, fullName: e.target.value })
                      }
                      placeholder="Nama asli kreator / PIC"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-slate-400 text-xs font-medium outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Platform Utama
                    </label>
                    <select
                      value={creatorForm.platform}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, platform: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium outline-none"
                    >
                      {PLATFORMS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Niche Konten
                    </label>
                    <select
                      value={creatorForm.niche}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, niche: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium outline-none"
                    >
                      {NICHES.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Gender / Akun
                    </label>
                    <select
                      value={creatorForm.gender}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, gender: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium outline-none"
                    >
                      <option value="Wanita">Wanita</option>
                      <option value="Pria">Pria</option>
                      <option value="Pasangan / Family">Pasangan / Family</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Kota / Domisili
                    </label>
                    <input
                      type="text"
                      value={creatorForm.city}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, city: e.target.value })
                      }
                      placeholder="Jakarta / Bandung..."
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Nomor WhatsApp Aktif
                    </label>
                    <input
                      type="text"
                      value={creatorForm.whatsapp}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, whatsapp: e.target.value })
                      }
                      placeholder="0812xxxxxxxx"
                      className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Email Kolaborasi (Opsional)
                    </label>
                    <input
                      type="email"
                      value={creatorForm.email}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, email: e.target.value })
                      }
                      placeholder="kreator@email.com"
                      className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Alamat Lengkap Pengiriman Sample Produk
                  </label>
                  <textarea
                    rows={2}
                    value={creatorForm.shippingAddress}
                    onChange={(e) =>
                      setCreatorForm({ ...creatorForm, shippingAddress: e.target.value })
                    }
                    placeholder="Jalan, nomor rumah, kelurahan, kecamatan, kota, kode pos..."
                    className="w-full px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs outline-none"
                  />
                </div>
              </div>

              {/* BAGIAN 2: METRIK PERFORMA & TIER OTOMATIS */}
              <div className="p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
                    2. Metrik Performa Akun
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-semibold border ${
                      getCreatorTier(creatorForm.followers).badge
                    }`}
                  >
                    Auto-Tier: {getCreatorTier(creatorForm.followers).label}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Jumlah Followers *
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={creatorForm.followers}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, followers: e.target.value })
                      }
                      placeholder="50000"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Rata-rata Views
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={creatorForm.avgViews}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, avgViews: e.target.value })
                      }
                      placeholder="15000"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Engagement Rate (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min={0}
                      value={creatorForm.engagementRate}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, engagementRate: e.target.value })
                      }
                      placeholder="4.5"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Est. GMV Bulanan (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={creatorForm.estMonthlyGmv}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, estMonthlyGmv: e.target.value })
                      }
                      placeholder="25000000"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* BAGIAN 3: SKEMA KERJASAMA (AFFILIATE VS KOL BERBAYAR) */}
              <div className="p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200 space-y-4">
                <h3 className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
                  3. Skema Kerjasama (Affiliate Gratis / KOL Berbayar)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCreatorForm({ ...creatorForm, type: 'Affiliate' })}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      creatorForm.type === 'Affiliate'
                        ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <p className={`text-xs font-semibold ${creatorForm.type === 'Affiliate' ? 'text-white' : 'text-slate-900'}`}>
                      🤝 Affiliate (Komisi / Free Sample)
                    </p>
                    <p className={`text-[10px] mt-0.5 ${creatorForm.type === 'Affiliate' ? 'text-slate-300' : 'text-slate-500'}`}>
                      Langsung masuk database aktif tanpa perlu menunggu approval biaya
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCreatorForm({ ...creatorForm, type: 'KOL Berbayar' })}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      creatorForm.type === 'KOL Berbayar'
                        ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <p className={`text-xs font-semibold ${creatorForm.type === 'KOL Berbayar' ? 'text-white' : 'text-slate-900'}`}>
                      💎 KOL Berbayar (Paid Endorse / Fee)
                    </p>
                    <p className={`text-[10px] mt-0.5 ${creatorForm.type === 'KOL Berbayar' ? 'text-slate-300' : 'text-slate-500'}`}>
                      {isSuperAdmin
                        ? 'Sebagai Super Admin, input KOL Berbayar langsung disetujui'
                        : 'Diajukan ke Super Admin untuk review persetujuan budget'}
                    </p>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Komisi Affiliate (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={creatorForm.commissionRate}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, commissionRate: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium outline-none"
                    />
                  </div>

                  {creatorForm.type === 'KOL Berbayar' && (
                    <div>
                      <label className="block text-[11px] font-medium text-slate-700 mb-1">
                        Biaya / Rate Card KOL (Rp) *
                      </label>
                      <input
                        type="number"
                        required
                        min={1000}
                        value={creatorForm.rateCard}
                        onChange={(e) =>
                          setCreatorForm({ ...creatorForm, rateCard: e.target.value })
                        }
                        placeholder="Contoh: 1500000"
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold outline-none"
                      />
                      {Number(creatorForm.rateCard) > 0 && Number(creatorForm.avgViews) > 0 && (
                        <p className="text-[10px] font-medium text-slate-600 mt-1">
                          Estimasi CPM: {formatRupiah(calculateCPM(creatorForm.rateCard, creatorForm.avgViews))} / 1.000 views
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Produk Sample & Tahap
                    </label>
                    <input
                      type="text"
                      value={creatorForm.sampleProduct}
                      onChange={(e) =>
                        setCreatorForm({ ...creatorForm, sampleProduct: e.target.value })
                      }
                      placeholder="Nama produk yang dikirim..."
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* BAGIAN 4: SCOPE OF WORK (VIDEO / LIVE / VIDEO & LIVE) */}
              <div className="p-4 sm:p-5 rounded-xl bg-slate-50/70 border border-slate-200 space-y-3">
                <h3 className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
                  4. Scope of Work (Video, Live, atau Video & Live)
                </h3>
                <ScopeOfWorkEditor
                  value={creatorForm}
                  onChange={setCreatorForm}
                  isSuperAdmin={isSuperAdmin}
                />
              </div>

              {/* BAGIAN 5: TAG STATUS KERJASAMA KREATOR & CATATAN */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    5. Tag Status Kreator *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {CREATOR_TAG_CONFIG.map((item) => {
                      const picked = (creatorForm.tags || []).includes(item.tag);
                      return (
                        <button
                          key={item.tag}
                          type="button"
                          onClick={() =>
                            setCreatorForm((prev) => ({
                              ...prev,
                              tags: [item.tag]
                            }))
                          }
                          className={`p-3 rounded-xl border text-left transition ${
                            picked
                              ? item.activeBtnClass
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <p className="text-xs font-semibold flex items-center gap-1.5">
                            <span>{item.emoji}</span>
                            <span>{item.tag}</span>
                          </p>
                          <p
                            className={`text-[10px] mt-0.5 line-clamp-2 ${
                              picked ? 'text-white/80' : 'text-slate-500'
                            }`}
                          >
                            {item.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Catatan Internal / Alasan Tag / Pengajuan KOL
                  </label>
                  <textarea
                    rows={2}
                    value={creatorForm.notes}
                    onChange={(e) =>
                      setCreatorForm({ ...creatorForm, notes: e.target.value })
                    }
                    placeholder="Tulis catatan performa, alasan butuh perhatian/blacklist, atau rekomendasi..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200/80">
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
                  Reset Form
                </button>
                <button
                  type="submit"
                  disabled={Boolean(duplicateCreatorMatch)}
                  className={`px-6 py-2.5 rounded-xl font-semibold text-xs text-white transition ${
                    duplicateCreatorMatch
                      ? 'bg-slate-300 cursor-not-allowed'
                      : 'bg-slate-900 hover:bg-slate-800'
                  }`}
                >
                  {creatorForm.type === 'KOL Berbayar' && !isSuperAdmin
                    ? 'Ajukan Review KOL Berbayar ke Admin'
                    : 'Simpan ke Database Wahyu AI'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ====================================================================
            TAB BARU: KALENDER AFFILIATE BULANAN (SEMUA ROLE BISA LIHAT & ISI)
        ==================================================================== */}
        {activeTab === 'calendar' && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold text-[10px]">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    SEMUA ROLE (ADMIN & STAFF) BISA LIHAT & ISI JADWAL
                  </div>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 mt-1.5">
                    Kalender Tayang Post Video & Live Affiliate
                  </h2>
                  <p className="text-xs text-slate-500">
                    Klik tanggal mana saja pada kalender untuk melihat detail jam tayang atau mengisi jadwal baru
                  </p>
                </div>

                {/* Navigasi Bulan Sebelumnya / Hari Ini / Bulan Sesudahnya */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs inline-flex items-center gap-1 shadow-xs transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span className="hidden sm:inline">Bulan Lalu</span>
                    </button>

                    <div className="px-3 sm:px-4 py-1 text-center min-w-[140px]">
                      <p className="text-sm font-semibold text-slate-900">
                        {BULAN_INDO[calendarMonthDate.getMonth()]}{' '}
                        {calendarMonthDate.getFullYear()}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextMonth}
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs inline-flex items-center gap-1 shadow-xs transition"
                    >
                      <span className="hidden sm:inline">Bulan Depan</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleGoToToday}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs border border-slate-200 transition"
                  >
                    Hari Ini
                  </button>

                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => openAddScheduleModal(selectedCalendarDate, 'Promo')}
                      className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold text-xs inline-flex items-center gap-1.5 transition"
                    >
                      <Tag className="w-3.5 h-3.5" />
                      Input Promo Multi-Hari
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openAddScheduleModal(selectedCalendarDate, 'Video')}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition"
                  >
                    <Plus className="w-4 h-4" />
                    Isi Jadwal Video / Live
                  </button>
                </div>
              </div>

              {/* Ringkasan Statistik Jadwal & Promo Bulan Ini */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
                <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">Total Bulan Ini</p>
                    <p className="text-xl font-semibold text-slate-900">
                      {currentMonthSchedules.length}{' '}
                      <span className="text-xs font-normal text-slate-500">Agenda</span>
                    </p>
                  </div>
                  <Calendar className="w-5 h-5 text-slate-400" />
                </div>

                <div className="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-200/80 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-medium text-indigo-700">🏷️ Promo Kreator</p>
                    <p className="text-xl font-semibold text-slate-900">
                      {currentMonthPromos.length}{' '}
                      <span className="text-xs font-normal text-indigo-700">Campaign</span>
                    </p>
                  </div>
                  <Tag className="w-5 h-5 text-indigo-500" />
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">🎬 Post Video</p>
                    <p className="text-xl font-semibold text-slate-900">
                      {currentMonthSchedules.filter((e) => e.type === 'Video').length}{' '}
                      <span className="text-xs font-normal text-slate-500">Konten</span>
                    </p>
                  </div>
                  <Video className="w-5 h-5 text-slate-400" />
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">📡 Sesi Live</p>
                    <p className="text-xl font-semibold text-slate-900">
                      {currentMonthSchedules.filter((e) => e.type === 'Live').length}{' '}
                      <span className="text-xs font-normal text-slate-500">Live</span>
                    </p>
                  </div>
                  <Radio className="w-5 h-5 text-slate-400" />
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200 flex items-center justify-between col-span-2 sm:col-span-1">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">✅ Sudah Tayang</p>
                    <p className="text-xl font-semibold text-slate-900">
                      {currentMonthSchedules.filter((e) => e.status === 'Sudah Tayang').length}{' '}
                      <span className="text-xs font-normal text-emerald-600">Selesai</span>
                    </p>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                </div>
              </div>

              {/* Strip Daftar Campaign Promo Multi-Hari Bulan Ini */}
              {currentMonthPromos.length > 0 && (
                <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Tag className="w-3.5 h-3.5 text-indigo-600" />
                      <span className="text-xs font-semibold text-slate-900">
                        Promo Kreator Berlangsung di {BULAN_INDO[calendarMonthDate.getMonth()]}{' '}
                        {calendarMonthDate.getFullYear()}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      Klik kartu promo untuk melompat ke tanggal mulai
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {currentMonthPromos.map((pr) => {
                      const daysLen = getDaysBetweenDates(pr.date, pr.endDate || pr.date).length;
                      return (
                        <div
                          key={pr.id}
                          onClick={() => setSelectedCalendarDate(pr.date)}
                          className="p-3 rounded-xl bg-white border border-indigo-200/80 hover:border-indigo-400 cursor-pointer transition flex flex-col justify-between gap-2"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-semibold">
                                🏷️ {daysLen} Hari ({formatDateIndoShort(pr.date)} –{' '}
                                {formatDateIndoShort(pr.endDate || pr.date)})
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${
                                  pr.status === 'Selesai'
                                    ? 'bg-slate-100 text-slate-500'
                                    : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                {pr.status || 'Promo Aktif'}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-slate-900 mt-1.5 line-clamp-1">
                              {pr.title}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                              Untuk: <strong>{pr.username}</strong> ({pr.platform})
                              {pr.promoDetail ? ` • ${pr.promoDetail}` : ''}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Filter Jenis Tayang & Pencarian */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl">
                  {[
                    { id: 'ALL', label: 'Semua Agenda' },
                    { id: 'Promo', label: '🏷️ Promo Kreator' },
                    { id: 'Video', label: '🎬 Post Video' },
                    { id: 'Live', label: '📡 Live Streaming' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setCalendarTypeFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        calendarTypeFilter === f.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={calendarSearch}
                    onChange={(e) => setCalendarSearch(e.target.value)}
                    placeholder="Cari kreator, judul post, atau platform..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-slate-400 text-xs outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Grid Kalender 1 Bulan + Panel Detail Harian */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8 bg-white rounded-2xl p-3 sm:p-5 border border-slate-200">
                <div className="grid grid-cols-7 gap-1.5 mb-2">
                  {HARI_SINGKAT.map((hari, idx) => (
                    <div
                      key={hari}
                      className={`py-2 text-center text-[11px] font-semibold rounded-lg ${
                        idx >= 5
                          ? 'bg-slate-100/80 text-slate-500'
                          : 'bg-slate-50 text-slate-700'
                      }`}
                    >
                      {hari}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {calendarGridDays.map((cell) => {
                    const dayEvents = schedulesByDateMap[cell.dateKey] || [];
                    const isToday = cell.dateKey === todayDateKey;
                    const isSelected = cell.dateKey === selectedCalendarDate;

                    return (
                      <div
                        key={cell.dateKey}
                        onClick={() => setSelectedCalendarDate(cell.dateKey)}
                        className={`group min-h-[88px] sm:min-h-[112px] p-1.5 sm:p-2 rounded-xl border text-left cursor-pointer transition flex flex-col justify-between ${
                          isSelected
                            ? 'bg-slate-50 border-slate-900 ring-1 ring-slate-900'
                            : isToday
                            ? 'bg-slate-50/70 border-slate-400 hover:border-slate-500'
                            : cell.isCurrentMonth
                            ? 'bg-white hover:bg-slate-50/60 border-slate-200/80'
                            : 'bg-slate-50/40 border-slate-100 opacity-50 hover:opacity-85'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center text-xs font-semibold ${
                              isToday
                                ? 'bg-slate-900 text-white'
                                : isSelected
                                ? 'bg-slate-200 text-slate-900'
                                : 'text-slate-700'
                            }`}
                          >
                            {cell.dayNumber}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCalendarDate(cell.dateKey);
                              openAddScheduleModal(cell.dateKey);
                            }}
                            title={`Tambah jadwal di ${cell.dateKey}`}
                            className="opacity-0 group-hover:opacity-100 focus:opacity-100 w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-slate-100 hover:bg-slate-900 text-slate-600 hover:text-white flex items-center justify-center transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="space-y-1 mt-1 overflow-hidden">
                          {dayEvents.slice(0, 3).map((ev) => {
                            const isPromo = ev.type === 'Promo';
                            const isLive = ev.type === 'Live';
                            return (
                              <div
                                key={`${ev.id}-${cell.dateKey}`}
                                className={`px-1.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-medium truncate border ${
                                  isPromo
                                    ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                    : isLive
                                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                                    : 'bg-slate-100 text-slate-800 border-slate-200'
                                }`}
                                title={
                                  isPromo
                                    ? `[PROMO H${ev.promoDayIndex}/${ev.promoTotalDays}] ${ev.title} (${ev.username})`
                                    : `${ev.time} - ${ev.username}: ${ev.title}`
                                }
                              >
                                {isPromo ? (
                                  <>
                                    <span>🏷️</span>{' '}
                                    <span className="font-semibold">{ev.title}</span>{' '}
                                    {ev.promoTotalDays > 1 && (
                                      <span className="opacity-75">
                                        ({ev.promoDayIndex}/{ev.promoTotalDays})
                                      </span>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    <span>{isLive ? '📡' : '🎬'}</span>{' '}
                                    <span className="font-semibold">{ev.time}</span>{' '}
                                    <span className="hidden sm:inline">{ev.username}</span>
                                  </>
                                )}
                              </div>
                            );
                          })}
                          {dayEvents.length > 3 && (
                            <div className="text-[9px] sm:text-[10px] font-semibold text-slate-500 pl-1">
                              +{dayEvents.length - 3} agenda lagi
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-xs bg-indigo-100 border border-indigo-300 inline-block" />
                      🏷️ Promo Multi-Hari
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-xs bg-slate-200 border border-slate-300 inline-block" />
                      🎬 Post Video
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-xs bg-rose-100 border border-rose-200 inline-block" />
                      📡 Live Streaming
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-xs bg-slate-900 inline-block" />
                      Hari Ini
                    </span>
                  </div>
                  <span>💡 Klik ikon (+) pada kotak tanggal untuk isi cepat</span>
                </div>
              </div>

              {/* Panel Kanan Detail Jadwal Harian */}
              <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold text-[10px]">
                      DETAIL JADWAL & PROMO HARIAN
                    </span>
                    <h3 className="text-base font-semibold text-slate-900 mt-1">
                      {formatDateIndoLong(selectedCalendarDate)}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {selectedDateSchedules.length} agenda & promo terdaftar
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openAddScheduleModal(selectedCalendarDate, 'Video')}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Isi Jadwal
                    </button>
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => openAddScheduleModal(selectedCalendarDate, 'Promo')}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-medium text-[11px] inline-flex items-center gap-1"
                      >
                        <Tag className="w-3 h-3" /> + Promo
                      </button>
                    )}
                  </div>
                </div>

                {selectedDateSchedules.length === 0 ? (
                  <div className="py-8 px-4 text-center rounded-xl bg-slate-50/70 border border-dashed border-slate-200 space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-white text-slate-500 border border-slate-200 flex items-center justify-center mx-auto">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-800">
                        Belum Ada Jadwal atau Promo di Tanggal Ini
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Tim dapat mengisi jadwal Post Video/Live, dan Super Admin dapat menambahkan Promo Multi-Hari untuk kreator.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => openAddScheduleModal(selectedCalendarDate, 'Video')}
                        className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-800 font-medium text-xs border border-slate-200 inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Tambah Jadwal Tayang
                      </button>
                      {isSuperAdmin && (
                        <button
                          type="button"
                          onClick={() => openAddScheduleModal(selectedCalendarDate, 'Promo')}
                          className="px-3.5 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium text-xs border border-indigo-200 inline-flex items-center gap-1.5"
                        >
                          <Tag className="w-3.5 h-3.5" />
                          Input Promo Kreator
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                    {selectedDateSchedules.map((ev) => {
                      const isPromo = ev.type === 'Promo';
                      const isLive = ev.type === 'Live';
                      const isDone =
                        ev.status === 'Sudah Tayang' || ev.status === 'Selesai';
                      const canMutateItem = !isPromo || isSuperAdmin;

                      return (
                        <div
                          key={`${ev.id}-${ev.displayDate || ev.date}`}
                          className={`p-3.5 rounded-xl border space-y-2.5 ${
                            isPromo
                              ? 'border-indigo-200 bg-indigo-50/40'
                              : 'border-slate-200 bg-slate-50/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            {isPromo ? (
                              <span className="px-2.5 py-1 rounded-lg font-semibold text-[11px] inline-flex items-center gap-1 bg-indigo-600 text-white">
                                <Tag className="w-3 h-3" />
                                PROMO HARI KE-{ev.promoDayIndex || 1}/{ev.promoTotalDays || 1}
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-lg font-semibold text-xs inline-flex items-center gap-1 bg-slate-900 text-white">
                                <Clock className="w-3 h-3" />
                                {ev.time || '19:00'} WIB
                              </span>
                            )}

                            <div className="flex items-center gap-1">
                              {!isPromo && (
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                                    isLive
                                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                                      : 'bg-slate-100 text-slate-700 border-slate-200'
                                  }`}
                                >
                                  {isLive
                                    ? `📡 Live (${ev.exclusivity || 'Exclusive'})`
                                    : '🎬 Post Video'}
                                </span>
                              )}
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                                  isPromo
                                    ? isDone
                                      ? 'bg-slate-100 text-slate-600 border-slate-200'
                                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : isDone
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border-amber-200'
                                }`}
                              >
                                {ev.status || (isPromo ? 'Promo Aktif' : 'Terjadwal')}
                              </span>
                            </div>
                          </div>

                          <div>
                            {isPromo ? (
                              <>
                                <p className="text-sm font-semibold text-slate-900">
                                  🏷️ {ev.title}
                                </p>
                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                  <span className="px-2 py-0.5 rounded-md bg-white text-indigo-700 border border-indigo-200 text-[10px] font-semibold">
                                    Berlaku: {ev.username}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-white text-slate-600 border border-slate-200 text-[10px] font-medium">
                                    {ev.platform}
                                  </span>
                                </div>
                                <p className="text-[11px] font-medium text-slate-600 mt-1.5">
                                  📅 Periode: <strong>{formatDateIndoShort(ev.date)}</strong> s/d{' '}
                                  <strong>{formatDateIndoShort(ev.endDate || ev.date)}</strong> (
                                  {ev.promoTotalDays || 1} Hari)
                                </p>
                                {ev.promoDetail && (
                                  <div className="mt-2 p-2.5 rounded-lg bg-white border border-indigo-100 text-[11px] text-slate-700 leading-relaxed">
                                    <span className="font-semibold text-slate-900">
                                      Brief / Ketentuan Promo:{' '}
                                    </span>
                                    {ev.promoDetail}
                                  </div>
                                )}
                                <p className="text-[10px] text-slate-500 mt-1.5">
                                  Dijadwalkan Admin: <strong>{ev.createdByName || 'Super Admin'}</strong>
                                </p>
                              </>
                            ) : (
                              <>
                                <div className="flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (ev.creatorId) setSelectedCreatorId(ev.creatorId);
                                    }}
                                    className={`text-sm font-semibold text-left ${
                                      ev.creatorId
                                        ? 'text-slate-900 hover:underline'
                                        : 'text-slate-800'
                                    }`}
                                  >
                                    {ev.username}
                                  </button>
                                  <span className="px-2 py-0.5 rounded-md bg-white text-slate-600 font-medium text-[10px] border border-slate-200">
                                    {ev.platform}
                                  </span>
                                </div>
                                <p className="text-xs font-medium text-slate-700 mt-1">
                                  {ev.title}
                                </p>
                                <p className="text-[10px] text-slate-500 mt-0.5">
                                  Diisi oleh: <strong>{ev.createdByName || 'Tim'}</strong>
                                  {ev.source === 'sow' ? ' • Terhubung dari SOW' : ''}
                                </p>
                              </>
                            )}
                          </div>

                          {ev.videoLink && (
                            <a
                              href={ev.videoLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700 hover:text-indigo-900 hover:underline"
                            >
                              <ExternalLink className="w-3 h-3" />{' '}
                              {isPromo
                                ? 'Buka Link Materi / Brief Promo'
                                : 'Buka Link Konten / Live'}
                            </a>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-slate-200/70">
                            {isPromo && !isSuperAdmin ? (
                              <button
                                type="button"
                                onClick={() =>
                                  copyTextToClipboard(
                                    `Promo: ${ev.title} (${formatDateIndoShort(ev.date)} - ${formatDateIndoShort(ev.endDate || ev.date)}) | Untuk: ${ev.username}${ev.promoDetail ? ` | Brief: ${ev.promoDetail}` : ''}`,
                                    'Info Promo Kreator'
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-medium text-[11px] inline-flex items-center gap-1"
                              >
                                <Copy className="w-3 h-3" /> Salin Brief Promo
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleToggleScheduleStatus(ev)}
                                className={`px-2.5 py-1.5 rounded-lg font-medium text-[11px] inline-flex items-center gap-1 transition ${
                                  isDone
                                    ? 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                                }`}
                              >
                                <Check className="w-3 h-3" />
                                {isPromo
                                  ? isDone
                                    ? 'Aktifkan Promo Lagi'
                                    : 'Tandai Promo Selesai'
                                  : isDone
                                  ? 'Ubah ke Terjadwal'
                                  : 'Tandai Sudah Tayang'}
                              </button>
                            )}

                            {canMutateItem && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditScheduleModal(ev)}
                                  className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"
                                  title={isPromo ? 'Edit Periode & Brief Promo' : 'Edit Tanggal & Jam'}
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>

                                {confirmDeleteScheduleId === ev.id ? (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteSchedule(ev)}
                                      className="px-2 py-1 rounded-md bg-rose-600 text-white font-semibold text-[10px]"
                                    >
                                      Hapus
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteScheduleId(null)}
                                      className="px-2 py-1 rounded-md bg-slate-200 text-slate-700 font-medium text-[10px]"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteScheduleId(ev.id)}
                                    className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-slate-200"
                                    title={isPromo ? 'Hapus Promo' : 'Hapus Jadwal'}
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
            TAB 3: DATABASE KREATOR MULTI-MODE (TABEL, KARTU, KANBAN)
        ==================================================================== */}
        {activeTab === 'database' && (
          <div className="space-y-4">
            {/* Bar Kontrol Pencarian, Filter Boost Ads & Mode Tampilan */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-semibold text-slate-900">
                    Database Master Affiliate & KOL ({filteredDatabaseCreators.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Klik baris/kartu kreator untuk membuka Profil 360°, detail SOW Video/Live, dan penanda Boost Ads
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center bg-slate-100 p-1 rounded-xl">
                    {[
                      { id: 'table', label: 'Tabel', icon: List },
                      { id: 'grid', label: 'Kartu', icon: LayoutGrid },
                      { id: 'kanban', label: 'Kanban', icon: Columns }
                    ].map((vm) => {
                      const VIcon = vm.icon;
                      return (
                        <button
                          key={vm.id}
                          type="button"
                          onClick={() => setDbViewMode(vm.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition ${
                            dbViewMode === vm.id
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <VIcon className="w-3.5 h-3.5" />
                          <span>{vm.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-medium text-xs inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Unduh CSV
                  </button>
                </div>
              </div>

              {/* Bar Filter Lengkap */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={dbSearch}
                    onChange={(e) => setDbSearch(e.target.value)}
                    placeholder="Cari @username, nama, kota, produk..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white text-xs outline-none"
                  />
                </div>

                <select
                  value={dbTypeFilter}
                  onChange={(e) => setDbTypeFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                >
                  <option value="ALL">Semua Skema (Affiliate & KOL)</option>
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
                  value={dbStatusFilter}
                  onChange={(e) => setDbStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                >
                  <option value="ALL">Semua Status Approval</option>
                  <option value="Approved">✅ Approved</option>
                  <option value="Pending Review">⏳ Pending Review</option>
                  <option value="Rejected">❌ Rejected</option>
                </select>

                <select
                  value={dbBoostFilter}
                  onChange={(e) => setDbBoostFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium outline-none"
                >
                  <option value="ALL">⚡ Semua Status Boost Ads</option>
                  <option value="BOOSTED">⚡ Sudah di-Boost Ads</option>
                  <option value="READY">🔑 Siap Boost (Ada Kode)</option>
                  <option value="UNBOOSTED">⏳ Belum di-Boost Ads</option>
                </select>
              </div>
            </div>

            {/* MODE 1: TABEL DETAIL */}
            {dbViewMode === 'table' && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 text-[11px] font-semibold border-b border-slate-200">
                        <th className="py-3 px-4">Kreator & Tier</th>
                        <th className="py-3 px-3">Metrik & ER</th>
                        <th className="py-3 px-3">Skema & Rate</th>
                        <th className="py-3 px-3">SOW & Boost Ads</th>
                        <th className="py-3 px-3">Tahap Sample</th>
                        <th className="py-3 px-3">Approval</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredDatabaseCreators.length === 0 && (
                        <tr>
                          <td colSpan={7} className="py-12 px-4 text-center">
                            <div className="max-w-md mx-auto space-y-2.5">
                              <Database className="w-7 h-7 text-slate-300 mx-auto" />
                              <p className="text-sm font-semibold text-slate-800">
                                {sheetConfig.webhookUrl
                                  ? 'Belum Ada Data Kreator di Google Spreadsheet'
                                  : 'Google Spreadsheet Belum Terhubung'}
                              </p>
                              <p className="text-xs text-slate-500">
                                {sheetConfig.webhookUrl
                                  ? 'Tambahkan data pertama Anda lewat menu Input Affiliate / KOL atau klik Refresh Sheet untuk menarik baris terbaru dari Google Spreadsheet.'
                                  : 'Hubungkan URL Web App Google Spreadsheet terlebih dahulu untuk menampilkan data real Anda.'}
                              </p>
                              <div className="pt-1 flex items-center justify-center gap-2">
                                {sheetConfig.webhookUrl ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => fetchFromGoogleSheet(false)}
                                      className="px-3.5 py-2 rounded-xl bg-white text-slate-700 border border-slate-200 font-medium text-xs inline-flex items-center gap-1.5"
                                    >
                                      <RefreshCw className="w-3.5 h-3.5" /> Tarik dari Sheet
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setActiveTab('input')}
                                      className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-medium text-xs"
                                    >
                                      + Input Data Baru
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setActiveTab('sheets')}
                                    className="px-4 py-2 rounded-xl bg-slate-900 text-white font-medium text-xs"
                                  >
                                    Hubungkan Google Spreadsheet
                                  </button>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                      {filteredDatabaseCreators.map((c) => {
                        const tier = getCreatorTier(c.followers);
                        const boostedCount = (c.videoItems || []).filter((v) => v.isBoosted).length;
                        const totalVid = (c.videoItems || []).length;
                        return (
                          <tr
                            key={c.id}
                            className="hover:bg-slate-50/80 transition cursor-pointer"
                            onClick={() => setSelectedCreatorId(c.id)}
                          >
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleQuickUpdateCreator(c, { isFavorite: !c.isFavorite });
                                  }}
                                  className="text-slate-300 hover:text-amber-400"
                                >
                                  <Star
                                    className={`w-4 h-4 ${
                                      c.isFavorite ? 'fill-amber-400 text-amber-400' : ''
                                    }`}
                                  />
                                </button>
                                <div>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-semibold text-slate-900">
                                      {c.username}
                                    </span>
                                    <span
                                      className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${tier.badge}`}
                                    >
                                      {tier.label}
                                    </span>
                                    {(c.tags || []).map((tg) => {
                                      const meta = getCreatorTagMeta(tg);
                                      return (
                                        <span
                                          key={tg}
                                          className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${meta.badgeClass}`}
                                        >
                                          {meta.emoji} {tg}
                                        </span>
                                      );
                                    })}
                                  </div>
                                  <p className="text-[11px] text-slate-500">
                                    {c.fullName} • {c.platform} • {c.niche}
                                  </p>
                                </div>
                              </div>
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
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[10px]">
                                {c.sowType}
                              </span>
                              <div className="mt-1 flex flex-wrap items-center gap-1">
                                {totalVid > 0 && (
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-medium inline-flex items-center gap-0.5 ${
                                      boostedCount > 0
                                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                        : 'bg-slate-100 text-slate-500'
                                    }`}
                                  >
                                    <Zap className="w-2.5 h-2.5" />
                                    Boost {boostedCount}/{totalVid}
                                  </span>
                                )}
                                {c.liveCount > 0 && (
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-rose-50 text-rose-700 border border-rose-200">
                                    📡 {c.liveCount} Live
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-3.5 px-3" onClick={(e) => e.stopPropagation()}>
                              <select
                                value={c.sampleStatus}
                                onChange={(e) =>
                                  handleQuickUpdateCreator(
                                    c,
                                    { sampleStatus: e.target.value },
                                    `Tahap sample ${c.username} diubah ke ${e.target.value}`
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-700 outline-none"
                              >
                                {SAMPLE_PIPELINE.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="py-3.5 px-3">
                              <span
                                className={`px-2.5 py-0.5 rounded-md text-[10px] font-medium border ${
                                  c.status === 'Approved'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : c.status === 'Pending Review'
                                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                }`}
                              >
                                {c.status}
                              </span>
                            </td>

                            <td
                              className="py-3.5 px-4 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setSelectedCreatorId(c.id)}
                                  className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/70"
                                  title="Profil 360° & Boost Ads"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingCreator({ ...c })}
                                  className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/70"
                                  title="Edit Profil & SOW"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                {isSuperAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteCreator(c)}
                                    className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200/70"
                                    title="Hapus Kreator"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* MODE 2: KATALOG KARTU (GRID) */}
            {dbViewMode === 'grid' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredDatabaseCreators.map((c) => {
                  const tier = getCreatorTier(c.followers);
                  const boostedCount = (c.videoItems || []).filter((v) => v.isBoosted).length;
                  const cleanWa = String(c.whatsapp || '').replace(/\D/g, '').replace(/^0/, '62');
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
                              {c.fullName} • {c.platform}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                              c.type === 'KOL Berbayar'
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {c.type}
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

                        <div className="flex flex-wrap gap-1.5">
                          {(c.tags || []).map((tg) => {
                            const meta = getCreatorTagMeta(tg);
                            return (
                              <span
                                key={tg}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${meta.badgeClass}`}
                              >
                                {meta.emoji} {tg}
                              </span>
                            );
                          })}
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[10px]">
                            SOW: {c.sowType}
                          </span>
                          {(c.videoItems || []).length > 0 && (
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${
                                boostedCount > 0
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              ⚡ Boost {boostedCount}/{c.videoItems.length}
                            </span>
                          )}
                        </div>
                      </div>

                      <div
                        className="flex items-center justify-between pt-3 border-t border-slate-100"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {cleanWa ? (
                          <a
                            href={`https://wa.me/${cleanWa}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-medium text-[11px] inline-flex items-center gap-1"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> Chat WA
                          </a>
                        ) : (
                          <span className="text-[11px] text-slate-400">Tanpa WA</span>
                        )}

                        <button
                          type="button"
                          onClick={() => setSelectedCreatorId(c.id)}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-[11px]"
                        >
                          Buka Profil 360°
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* MODE 3: PAPAN KANBAN PIPELINE SAMPLE */}
            {dbViewMode === 'kanban' && (
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5 overflow-x-auto">
                {SAMPLE_PIPELINE.map((stage, stageIdx) => {
                  const stageCreators = filteredDatabaseCreators.filter(
                    (c) => c.sampleStatus === stage
                  );
                  return (
                    <div
                      key={stage}
                      className="bg-white rounded-2xl p-3.5 border border-slate-200 space-y-3 min-w-[230px]"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <h3 className="text-xs font-semibold text-slate-800">{stage}</h3>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[10px]">
                          {stageCreators.length}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {stageCreators.map((c) => (
                          <div
                            key={c.id}
                            onClick={() => setSelectedCreatorId(c.id)}
                            className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 hover:border-slate-300 cursor-pointer space-y-2 transition"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-slate-900">
                                {c.username}
                              </span>
                              <span className="text-[10px] font-medium text-slate-500">
                                {c.platform}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 truncate">
                              {c.sampleProduct || c.niche}
                            </p>
                            <div
                              className="flex items-center justify-between pt-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                disabled={stageIdx === 0}
                                onClick={() =>
                                  handleQuickUpdateCreator(c, {
                                    sampleStatus: SAMPLE_PIPELINE[stageIdx - 1]
                                  })
                                }
                                className="px-2 py-1 rounded-md bg-white text-slate-600 text-[10px] font-medium disabled:opacity-30 border border-slate-200"
                              >
                                ← Mundur
                              </button>
                              <button
                                type="button"
                                disabled={stageIdx === SAMPLE_PIPELINE.length - 1}
                                onClick={() =>
                                  handleQuickUpdateCreator(c, {
                                    sampleStatus: SAMPLE_PIPELINE[stageIdx + 1]
                                  })
                                }
                                className="px-2 py-1 rounded-md bg-slate-900 text-white text-[10px] font-medium disabled:opacity-30"
                              >
                                Lanjut →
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
            MENU KHUSUS LIST KREATOR BERDASARKAN TAG:
            - Baru Kerjasama
            - Lanjutkan Kerjasama
            - Butuh Perhatian
            - Blacklist
        ==================================================================== */}
        {activeTagMenuConfig && (
          <div className="space-y-4">
            {/* Banner Header Kategori Tag */}
            <div
              className={`bg-gradient-to-r ${activeTagMenuConfig.cardBg} rounded-2xl p-5 sm:p-6 border space-y-4`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span
                    className={`px-2.5 py-1 rounded-md text-[10px] font-semibold border inline-flex items-center gap-1.5 ${activeTagMenuConfig.badgeClass}`}
                  >
                    <span>{activeTagMenuConfig.emoji}</span>
                    <span>LIST KATEGORI KREATOR</span>
                  </span>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 mt-1.5">
                    {activeTagMenuConfig.emoji} Daftar Kreator: {activeTagMenuConfig.tag} (
                    {filteredTagMenuCreators.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{activeTagMenuConfig.desc}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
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
              </div>

              {/* Ringkasan KPI Khusus Kategori Tag Ini */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                  <p className="text-[11px] font-medium text-slate-500">Total di List Ini</p>
                  <p className="text-xl font-semibold text-slate-900 mt-0.5">
                    {filteredTagMenuCreators.length}{' '}
                    <span className="text-xs font-normal text-slate-500">Kreator</span>
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                  <p className="text-[11px] font-medium text-slate-500">Total Followers</p>
                  <p className="text-xl font-semibold text-slate-900 mt-0.5">
                    {formatCompactNumber(
                      filteredTagMenuCreators.reduce(
                        (sum, c) => sum + (Number(c.followers) || 0),
                        0
                      )
                    )}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                  <p className="text-[11px] font-medium text-slate-500">Komposisi Skema</p>
                  <p className="text-xs font-semibold text-slate-800 mt-1.5">
                    {filteredTagMenuCreators.filter((c) => c.type === 'Affiliate').length} Affiliate •{' '}
                    {filteredTagMenuCreators.filter((c) => c.type === 'KOL Berbayar').length} KOL
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                  <p className="text-[11px] font-medium text-slate-500">Rata-rata ER</p>
                  <p className="text-xl font-semibold text-slate-900 mt-0.5">
                    {filteredTagMenuCreators.length > 0
                      ? (
                          filteredTagMenuCreators.reduce(
                            (sum, c) => sum + (Number(c.engagementRate) || 0),
                            0
                          ) / filteredTagMenuCreators.length
                        ).toFixed(1)
                      : '0.0'}
                    %
                  </p>
                </div>
              </div>

              {/* Filter & Pencarian dalam Menu Tag */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={tagListSearch}
                      onChange={(e) => setTagListSearch(e.target.value)}
                      placeholder={`Cari kreator di list ${activeTagMenuConfig.tag}...`}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs outline-none"
                    />
                  </div>

                  <select
                    value={tagListType}
                    onChange={(e) => setTagListType(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium outline-none"
                  >
                    <option value="ALL">Semua Skema (Affiliate & KOL)</option>
                    <option value="Affiliate">🤝 Affiliate</option>
                    <option value="KOL Berbayar">💎 KOL Berbayar</option>
                  </select>

                  <select
                    value={tagListPlatform}
                    onChange={(e) => setTagListPlatform(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium outline-none"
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

            {/* Konten Daftar Kreator Sesuai Tag */}
            {filteredTagMenuCreators.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 space-y-3">
                <div className="text-3xl">{activeTagMenuConfig.emoji}</div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Belum Ada Kreator di Daftar "{activeTagMenuConfig.tag}"
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Anda dapat menambahkan kreator baru ke kategori ini atau mengubah tag kreator yang sudah ada dari menu Database Kreator.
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
                      setCreatorForm(createEmptyCreatorForm(activeTagMenuConfig.tag));
                      setActiveTab('input');
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs"
                  >
                    + Input Kreator Baru
                  </button>
                </div>
              </div>
            ) : tagListViewMode === 'table' ? (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 text-[11px] font-semibold border-b border-slate-200">
                        <th className="py-3 px-4">Kreator & Platform</th>
                        <th className="py-3 px-3">Metrik & ER</th>
                        <th className="py-3 px-3">Skema & SOW</th>
                        <th className="py-3 px-3">Catatan / Evaluasi</th>
                        <th className="py-3 px-3">Pindahkan Tag Status</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredTagMenuCreators.map((c) => {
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
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-slate-900">
                                  {c.username}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${tier.badge}`}
                                >
                                  {tier.label}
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
                              <p className="text-[11px] text-slate-600 line-clamp-2">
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
                                    `Tag ${c.username} dipindahkan ke "${e.target.value}"`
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
                                  onClick={() => setEditingCreator({ ...c })}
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
                {filteredTagMenuCreators.map((c) => {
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
                            className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${activeTagMenuConfig.badgeClass}`}
                          >
                            {activeTagMenuConfig.emoji} {activeTagMenuConfig.tag}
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

                        {c.notes && (
                          <p className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-600 line-clamp-2">
                            “{c.notes}”
                          </p>
                        )}
                      </div>

                      <div
                        className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          value={(c.tags || [])[0] || activeTagMenuConfig.tag}
                          onChange={(e) =>
                            handleQuickUpdateCreator(
                              c,
                              { tags: [e.target.value] },
                              `Tag ${c.username} dipindahkan ke "${e.target.value}"`
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-700 outline-none"
                        >
                          {AVAILABLE_TAGS.map((tg) => (
                            <option key={tg} value={tg}>
                              Pindah: {tg}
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
                  return (
                    <div
                      key={c.id}
                      className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-semibold text-[10px]">
                            DIAJUKAN OLEH: {c.createdByName}
                          </span>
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
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs"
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

                      <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <strong>Paket SOW:</strong> {c.sowType} ({c.videoCount} Video, {c.liveCount} Live)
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
                    type="number"
                    min={1}
                    required
                    value={staffForm.monthlyTarget}
                    onChange={(e) =>
                      setStaffForm({ ...staffForm, monthlyTarget: e.target.value })
                    }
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
                        <strong className="text-slate-900">{st.monthlyTarget} Kreator/bulan</strong>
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
                    setEditingCreator({ ...selectedCreator });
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
                  <Package className="w-3.5 h-3.5" /> Sample: {selectedCreator.sampleProduct || '-'} ({selectedCreator.sampleStatus})
                </span>
              </div>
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
                  type="number"
                  value={editingCreator.followers}
                  onChange={(e) =>
                    setEditingCreator({ ...editingCreator, followers: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Avg Views
                </label>
                <input
                  type="number"
                  value={editingCreator.avgViews}
                  onChange={(e) =>
                    setEditingCreator({ ...editingCreator, avgViews: e.target.value })
                  }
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
    </div>
  );
}