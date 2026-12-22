import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import {
  LayoutDashboard,
  Users,
  FileEdit,
  Printer,
  User,
  BookOpen,
  Award,
  Trophy,
  MessageSquare,
  Save,
  FileText,
  Search,
  Plus,
  Trash2,
  Edit3,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowLeft,
  Loader2,
  Calendar,
  GraduationCap,
  Filter,
  TrendingUp,
  UserCheck,
  ClipboardCheck,
  Percent,
} from 'lucide-react';

// --- Firebase Initialization for Vite / Vercel ---
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
const missingFirebaseConfig = Object.entries(firebaseConfig)
  .filter(([, value]) => !value)
  .map(([key]) => key);
if (missingFirebaseConfig.length) {
  console.warn('Firebase configuration is incomplete. Set the VITE_FIREBASE_* variables in your .env file and Vercel project settings. Missing:', missingFirebaseConfig.join(', '));
}
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = import.meta.env.VITE_FIREBASE_APP_ID || 'student-development-app';

// --- Constants & Static Form Definitions ---
const ACADEMIC_YEARS = ['2025/2026', '2026/2027', '2027/2028'];

const SEMESTERS = ['Semester 1 (Ganjil)', 'Semester 2 (Genap)'];

const MONTHS_LIST = [
  'July 2026',
  'August 2026',
  'September 2026',
  'October 2026',
  'November 2026',
  'December 2026',
  'January 2027',
  'February 2027',
  'March 2027',
  'April 2027',
  'May 2027',
  'June 2027',
];

const SUBJECTS = [
  'Bahasa Indonesia',
  'Education of Islamic Religion & Character',
  'Pancasila & Civic Education',
  'English',
  'Mathematics',
  'Social Studies',
  'Physics',
  'Biology',
  'Chemistry',
  'Arts & Cultural Studies',
  'PE',
  'ICT',
  'CEQ',
  'Mandarin',
  'Basa Sunda',
  'Basa Cirebon',
];

const CHARACTER_SECTIONS = [
  {
    category: '5S',
    items: [{ key: '5s_general', label: '5S (Senyum, Salam, Sapa, Sopan, Santun)' }],
  },
  {
    category: 'Integrity',
    items: [
      { key: 'integrity_honesty', label: 'Honesty' },
      { key: 'integrity_obedience', label: 'Obedience' },
      { key: 'integrity_no_cheating', label: 'No cheating' },
    ],
  },
  {
    category: 'Responsibility (Tanggung Jawab)',
    items: [
      { key: 'resp_attendance', label: 'Attendance' },
      { key: 'resp_punctuality', label: 'Punctuality' },
      { key: 'resp_task', label: 'Task accomplishment' },
      { key: 'resp_mistakes', label: 'Own-up mistakes' },
    ],
  },
  {
    category: 'Knowledgeable (Berwawasan Luas)',
    items: [
      { key: 'know_curiosity', label: 'Curiosity' },
      { key: 'know_global', label: 'General and global knowledge' },
      { key: 'know_critical', label: 'Critical thinking skills' },
    ],
  },
  {
    category: 'Communication (Komunikasi)',
    items: [
      { key: 'comm_verbal', label: 'Verbal communication' },
      { key: 'comm_listening', label: 'Active listening' },
      { key: 'comm_collab', label: 'Collaboration' },
    ],
  },
  {
    category: 'Resilience (Pantang Menyerah)',
    items: [
      { key: 'res_challenges', label: 'Facing Challenges' },
      { key: 'res_adaptation', label: 'Adaptation to change' },
      { key: 'res_emotional', label: 'Emotional management' },
    ],
  },
];

const CHARACTER_OPTIONS = ['Excellent', 'Good', 'Developing', 'Needs Support'];

const TALENT_DEV_ITEMS = [
  { key: 'club_participation', label: 'Club Participation & Commitment' },
  { key: 'competition_participation', label: 'Competition Participation' },
  { key: 'org_participation', label: 'Organization Participation' },
  { key: 'events_participation', label: 'Events Participation' },
];

const TALENT_DEV_OPTIONS = ['Excellent', 'Good', 'Developing', 'Needs Improvement'];

const TALENT_ACHIEVEMENT_ITEMS = [
  { key: 'tech_skills', label: 'Improved technical skills' },
  { key: 'confidence', label: 'Increased confidence' },
  { key: 'active_part', label: 'Active participation' },
  { key: 'personal_growth', label: 'Demonstrated personal growth' },
];

const TALENT_ACHIEVEMENT_STATUS = ['Achieved', 'In Progress', 'Needs Improvement'];

const ACTIVITIES_LIST = [
  { key: 'best_student', label: 'Best Student' },
  { key: 'best_english', label: 'Best English Speaker' },
  { key: 'competitions', label: 'Competitions' },
  { key: 'organization', label: 'Organization' },
  { key: 'seminar', label: 'Seminar/Workshop' },
  { key: 'other', label: 'Other' },
];

const COMM_METHODS = [
  'WhatsApp / Pesan',
  'Telepon',
  'Tatap Muka (Sekolah)',
  'Email',
  'Surat Resmi',
  'Home Visit',
];

const FORM_STEPS = [
  { id: 0, title: 'Student Profile', shortTitle: 'Profil', icon: User },
  { id: 1, title: 'Academic Progress', shortTitle: 'Akademik', icon: BookOpen },
  { id: 2, title: 'Character & Talent', shortTitle: 'Karakter', icon: Award },
  { id: 3, title: 'Activities & Observations', shortTitle: 'Observasi', icon: Trophy },
  { id: 4, title: 'Parent Comm & Plan', shortTitle: 'Komunikasi', icon: MessageSquare },
];

// --- Helper: Create Empty Initial Form State ---
const createInitialReportForm = () => ({
  academicYear: '2026/2027',
  semester: 'Semester 1 (Ganjil)',
  reportMonth: 'July 2026',
  studentClass: '',
  teacherId: '',
  teacherName: '',
  studentId: '',
  studentName: '',
  studentNis: '',

  // Step 1: Student Profile
  profile: {
    learningStrengths: '',
    areasForDevelopment: '',
    learningPreferences: '',
    additionalSupport: '',
  },

  // Step 2: Academic Progress
  careerAspiration: '',
  academicProgress: SUBJECTS.reduce((acc, subject) => {
    acc[subject] = { performance: '', remarks: '' };
    return acc;
  }, {}),

  // Step 3: Character Building & Talent Development
  characterBuilding: CHARACTER_SECTIONS.reduce((acc, sec) => {
    sec.items.forEach((item) => {
      acc[item.key] = '';
    });
    return acc;
  }, {}),
  talentDevelopment: TALENT_DEV_ITEMS.reduce((acc, item) => {
    acc[item.key] = '';
    return acc;
  }, {}),
  talentAchievements: TALENT_ACHIEVEMENT_ITEMS.reduce((acc, item) => {
    acc[item.key] = { status: '', comments: '' };
    return acc;
  }, {}),

  // Step 4: Activities & Observations
  activities: ACTIVITIES_LIST.reduce((acc, item) => {
    acc[item.key] = '';
    return acc;
  }, {}),
  teacherObservations: '',
  strengthsDemonstrated: [
    { checked: false, text: '' },
    { checked: false, text: '' },
    { checked: false, text: '' },
  ],
  areasRequiringImprovement: [
    { checked: false, text: '' },
    { checked: false, text: '' },
    { checked: false, text: '' },
  ],
  interventions: '',

  // Step 5: Parent Communication & Action Plan
  parentCommunications: [
    { date: '', method: 'WhatsApp / Pesan', summary: '', teacherInitial: '' },
  ],
  actionPlan: '',
});

const calculateProgress = (data) => {
  let filled = 0;
  let total = 0;

  total += 4;
  if (data.studentName?.trim()) filled++;
  if (data.studentClass?.trim()) filled++;
  if (data.teacherName?.trim()) filled++;
  if (data.reportMonth?.trim()) filled++;

  total += 4;
  Object.values(data.profile || {}).forEach((val) => {
    if (val?.trim()) filled++;
  });

  total += 1;
  if (data.careerAspiration?.trim()) filled++;

  total += SUBJECTS.length;
  SUBJECTS.forEach((sub) => {
    if (data.academicProgress?.[sub]?.performance?.trim()) filled++;
  });

  const allCharKeys = CHARACTER_SECTIONS.flatMap((s) => s.items.map((i) => i.key));
  total += allCharKeys.length;
  allCharKeys.forEach((k) => {
    if (data.characterBuilding?.[k]) filled++;
  });

  total += TALENT_DEV_ITEMS.length;
  TALENT_DEV_ITEMS.forEach((i) => {
    if (data.talentDevelopment?.[i.key]) filled++;
  });

  total += TALENT_ACHIEVEMENT_ITEMS.length;
  TALENT_ACHIEVEMENT_ITEMS.forEach((i) => {
    if (data.talentAchievements?.[i.key]?.status) filled++;
  });

  total += 3;
  if (data.teacherObservations?.trim()) filled++;
  if (data.interventions?.trim()) filled++;
  if (data.actionPlan?.trim()) filled++;

  return Math.round((filled / total) * 100);
};

const getCharacterSummaryBadge = (report) => {
  const vals = [
    ...Object.values(report.characterBuilding || {}),
    ...Object.values(report.talentDevelopment || {}),
  ].filter(Boolean);

  if (vals.length === 0) return { label: 'Belum Dinilai', color: 'bg-slate-100 text-slate-600' };

  const scores = {
    Excellent: 4,
    Good: 3,
    Developing: 2,
    'Needs Support': 1,
    'Needs Improvement': 1,
  };
  const total = vals.reduce((acc, v) => acc + (scores[v] || 0), 0);
  const avg = total / vals.length;

  if (avg >= 3.5) return { label: 'Excellent', color: 'bg-emerald-100 text-emerald-800' };
  if (avg >= 2.5) return { label: 'Good', color: 'bg-blue-100 text-blue-800' };
  if (avg >= 1.75) return { label: 'Developing', color: 'bg-amber-100 text-amber-800' };
  return { label: 'Needs Support', color: 'bg-rose-100 text-rose-800' };
};

// --- Main Application ---
export default function App() {
  const [user, setUser] = useState(null);

  // Firestore Collections State
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Navigation State: 'dashboard' | 'database' | 'form' | 'print'
  const [activeNav, setActiveNav] = useState('dashboard');
  const [dbTab, setDbTab] = useState('teachers'); // 'teachers' | 'students'

  // Toast & Delete Modal
  const [toast, setToast] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'teacher'|'student'|'report', id, label }

  // Dashboard Filters
  const [filterYear, setFilterYear] = useState('Semua');
  const [filterPeriodType, setFilterPeriodType] = useState('Semua'); // 'Semua' | 'Bulan' | 'Semester'
  const [filterPeriodValue, setFilterPeriodValue] = useState('Semua');
  const [filterClass, setFilterClass] = useState('Semua');
  const [searchTerm, setSearchTerm] = useState('');

  // Teacher Form State
  const [teacherForm, setTeacherForm] = useState({
    name: '',
    nip: '',
    contact: '',
    className: '',
    academicYear: '2026/2027',
  });
  const [editingTeacherId, setEditingTeacherId] = useState(null);

  // Student Form State
  const [studentForm, setStudentForm] = useState({
    name: '',
    nis: '',
    className: '',
    teacherId: '',
    teacherName: '',
    academicYear: '2026/2027',
    gender: 'Laki-laki',
  });
  const [editingStudentId, setEditingStudentId] = useState(null);

  // Report Form State
  const [activeStep, setActiveStep] = useState(0);
  const [reportForm, setReportForm] = useState(createInitialReportForm());
  const [editingReportId, setEditingReportId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // --- 1. Auth Initialization ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        console.error('Auth error:', err);
        showToast('Gagal menginisialisasi autentikasi.', 'error');
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // --- 2. Firestore Realtime Listeners ---
  useEffect(() => {
    if (!user) return;
    setLoading(true);

    const teachersCol = collection(db, 'artifacts', appId, 'public', 'data', 'teachers');
    const studentsCol = collection(db, 'artifacts', appId, 'public', 'data', 'students');
    const reportsCol = collection(db, 'artifacts', appId, 'public', 'data', 'reports');

    const unsubTeachers = onSnapshot(
      teachersCol,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        setTeachers(list);
      },
      (err) => {
        console.error('Teachers listener error:', err);
        showToast('Gagal memuat data guru.', 'error');
      }
    );

    const unsubStudents = onSnapshot(
      studentsCol,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        setStudents(list);
      },
      (err) => {
        console.error('Students listener error:', err);
        showToast('Gagal memuat data siswa.', 'error');
      }
    );

    const unsubReports = onSnapshot(
      reportsCol,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        setReports(list);
        setLoading(false);
      },
      (err) => {
        console.error('Reports listener error:', err);
        showToast('Gagal memuat data laporan.', 'error');
        setLoading(false);
      }
    );

    return () => {
      unsubTeachers();
      unsubStudents();
      unsubReports();
    };
  }, [user]);

  // Unique Class List from teachers, students, and reports
  const availableClasses = useMemo(() => {
    const set = new Set();
    teachers.forEach((t) => t.className && set.add(t.className));
    students.forEach((s) => s.className && set.add(s.className));
    reports.forEach((r) => r.studentClass && set.add(r.studentClass));
    return Array.from(set).sort();
  }, [teachers, students, reports]);

  // --- Filtered Reports for Dashboard ---
  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (filterYear !== 'Semua' && r.academicYear !== filterYear) return false;
      if (filterClass !== 'Semua' && r.studentClass !== filterClass) return false;
      if (filterPeriodType === 'Bulan' && filterPeriodValue !== 'Semua') {
        if (r.reportMonth !== filterPeriodValue) return false;
      }
      if (filterPeriodType === 'Semester' && filterPeriodValue !== 'Semua') {
        if (r.semester !== filterPeriodValue) return false;
      }
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const match =
          r.studentName?.toLowerCase().includes(q) ||
          r.studentNis?.toLowerCase().includes(q) ||
          r.studentClass?.toLowerCase().includes(q) ||
          r.teacherName?.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [reports, filterYear, filterPeriodType, filterPeriodValue, filterClass, searchTerm]);

  // KPI Metrics
  const kpiStats = useMemo(() => {
    const totalStudents = students.length;
    const totalTeachers = teachers.length;
    const totalReports = filteredReports.length;
    const avgProgress =
      totalReports > 0
        ? Math.round(
            filteredReports.reduce((acc, r) => acc + (r.progress || 0), 0) / totalReports
          )
        : 0;
    return { totalStudents, totalTeachers, totalReports, avgProgress };
  }, [students, teachers, filteredReports]);

  // Chart 1: Character Building & Talent Development Distribution
  const characterChartData = useMemo(() => {
    const counts = {
      Excellent: 0,
      Good: 0,
      Developing: 0,
      'Needs Support / Imp.': 0,
    };

    filteredReports.forEach((r) => {
      const charVals = Object.values(r.characterBuilding || {});
      const talentVals = Object.values(r.talentDevelopment || {});
      [...charVals, ...talentVals].forEach((val) => {
        if (val === 'Excellent') counts.Excellent++;
        else if (val === 'Good') counts.Good++;
        else if (val === 'Developing') counts.Developing++;
        else if (val === 'Needs Support' || val === 'Needs Improvement')
          counts['Needs Support / Imp.']++;
      });
    });

    return [
      { name: 'Excellent', Jumlah: counts.Excellent, fill: '#10b981' },
      { name: 'Good', Jumlah: counts.Good, fill: '#3b82f6' },
      { name: 'Developing', Jumlah: counts.Developing, fill: '#f59e0b' },
      { name: 'Needs Support', Jumlah: counts['Needs Support / Imp.'], fill: '#ef4444' },
    ];
  }, [filteredReports]);

  // Chart 2: Reports Trend by Month or Semester
  const trendChartData = useMemo(() => {
    if (filterPeriodType === 'Semester') {
      const semMap = { 'Semester 1 (Ganjil)': 0, 'Semester 2 (Genap)': 0 };
      filteredReports.forEach((r) => {
        if (semMap[r.semester] !== undefined) semMap[r.semester]++;
      });
      return Object.entries(semMap).map(([name, jumlah]) => ({ name, Laporan: jumlah }));
    }

    const monthMap = {};
    MONTHS_LIST.forEach((m) => {
      monthMap[m] = 0;
    });
    filteredReports.forEach((r) => {
      if (monthMap[r.reportMonth] !== undefined) monthMap[r.reportMonth]++;
      else if (r.reportMonth) monthMap[r.reportMonth] = (monthMap[r.reportMonth] || 0) + 1;
    });
    return Object.entries(monthMap).map(([name, jumlah]) => ({
      name: name.split(' ')[0].slice(0, 3) + ' ' + (name.split(' ')[1]?.slice(2) || ''),
      Laporan: jumlah,
    }));
  }, [filteredReports, filterPeriodType]);

  // --- CRUD: Teachers ---
  const handleSaveTeacher = async (e) => {
    e.preventDefault();
    if (!user || !teacherForm.name.trim()) {
      showToast('Nama Guru wajib diisi.', 'error');
      return;
    }
    try {
      const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'teachers');
      const payload = { ...teacherForm, updatedAt: Date.now() };
      if (editingTeacherId) {
        await updateDoc(doc(colRef, editingTeacherId), payload);
        showToast('Data guru wali kelas berhasil diperbarui.');
      } else {
        await addDoc(colRef, { ...payload, createdAt: Date.now() });
        showToast('Guru wali kelas berhasil ditambahkan.');
      }
      setTeacherForm({
        name: '',
        nip: '',
        contact: '',
        className: '',
        academicYear: '2026/2027',
      });
      setEditingTeacherId(null);
    } catch (err) {
      console.error('Save teacher error:', err);
      showToast('Gagal menyimpan data guru.', 'error');
    }
  };

  // --- CRUD: Students ---
  const handleSaveStudent = async (e) => {
    e.preventDefault();
    if (!user || !studentForm.name.trim()) {
      showToast('Nama Siswa wajib diisi.', 'error');
      return;
    }
    try {
      const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'students');
      const selectedTeacher = teachers.find((t) => t.id === studentForm.teacherId);
      const payload = {
        ...studentForm,
        teacherName: selectedTeacher ? selectedTeacher.name : studentForm.teacherName,
        updatedAt: Date.now(),
      };
      if (editingStudentId) {
        await updateDoc(doc(colRef, editingStudentId), payload);
        showToast('Data siswa berhasil diperbarui.');
      } else {
        await addDoc(colRef, { ...payload, createdAt: Date.now() });
        showToast('Data siswa berhasil ditambahkan.');
      }
      setStudentForm({
        name: '',
        nis: '',
        className: '',
        teacherId: '',
        teacherName: '',
        academicYear: '2026/2027',
        gender: 'Laki-laki',
      });
      setEditingStudentId(null);
    } catch (err) {
      console.error('Save student error:', err);
      showToast('Gagal menyimpan data siswa.', 'error');
    }
  };

  // --- CRUD: Reports ---
  const reportProgress = useMemo(() => calculateProgress(reportForm), [reportForm]);

  const handleSaveReport = async (status = 'submitted') => {
    if (!user) {
      showToast('Koneksi database belum siap.', 'error');
      return;
    }
    if (!reportForm.studentName.trim()) {
      showToast('Nama Siswa wajib diisi atau dipilih sebelum menyimpan.', 'error');
      return;
    }
    setIsSaving(true);
    try {
      const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'reports');
      const payload = {
        ...reportForm,
        status,
        progress: reportProgress,
        updatedAt: Date.now(),
        updatedBy: user.uid,
      };

      if (editingReportId) {
        await updateDoc(doc(colRef, editingReportId), payload);
        showToast('Laporan siswa berhasil diperbarui!');
      } else {
        const docRef = await addDoc(colRef, { ...payload, createdAt: Date.now() });
        setEditingReportId(docRef.id);
        showToast(
          status === 'draft'
            ? 'Draft laporan berhasil disimpan!'
            : 'Laporan siswa berhasil disimpan ke database!'
        );
      }
    } catch (err) {
      console.error('Save report error:', err);
      showToast('Gagal menyimpan laporan siswa.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // --- Universal Delete Handler ---
  const handleConfirmDelete = async () => {
    if (!deleteTarget || !user) return;
    try {
      const colName =
        deleteTarget.type === 'teacher'
          ? 'teachers'
          : deleteTarget.type === 'student'
          ? 'students'
          : 'reports';
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', colName, deleteTarget.id));
      showToast(`Data ${deleteTarget.label} berhasil dihapus.`);
      if (deleteTarget.type === 'report' && editingReportId === deleteTarget.id) {
        setEditingReportId(null);
        setReportForm(createInitialReportForm());
      }
    } catch (err) {
      console.error('Delete error:', err);
      showToast('Gagal menghapus data.', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  // --- Form Updaters ---
  const updateReportField = (field, value) => {
    setReportForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateReportNested = (section, key, value) => {
    setReportForm((prev) => ({
      ...prev,
      [section]: { ...prev[section], [key]: value },
    }));
  };

  const updateAcademic = (subject, field, value) => {
    setReportForm((prev) => ({
      ...prev,
      academicProgress: {
        ...prev.academicProgress,
        [subject]: { ...prev.academicProgress[subject], [field]: value },
      },
    }));
  };

  const updateTalentAchievement = (key, field, value) => {
    setReportForm((prev) => ({
      ...prev,
      talentAchievements: {
        ...prev.talentAchievements,
        [key]: { ...prev.talentAchievements[key], [field]: value },
      },
    }));
  };

  const updateChecklist = (section, index, field, value) => {
    setReportForm((prev) => {
      const updated = [...prev[section]];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, [section]: updated };
    });
  };

  const addParentCommRow = () => {
    setReportForm((prev) => ({
      ...prev,
      parentCommunications: [
        ...prev.parentCommunications,
        { date: '', method: 'WhatsApp / Pesan', summary: '', teacherInitial: '' },
      ],
    }));
  };

  const removeParentCommRow = (idx) => {
    setReportForm((prev) => {
      const filtered = prev.parentCommunications.filter((_, i) => i !== idx);
      return {
        ...prev,
        parentCommunications: filtered.length
          ? filtered
          : [{ date: '', method: 'WhatsApp / Pesan', summary: '', teacherInitial: '' }],
      };
    });
  };

  const updateParentCommRow = (idx, field, value) => {
    setReportForm((prev) => {
      const updated = [...prev.parentCommunications];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, parentCommunications: updated };
    });
  };

  const handleOpenEditReport = (report) => {
    const base = createInitialReportForm();
    setReportForm({
      ...base,
      ...report,
      profile: { ...base.profile, ...(report.profile || {}) },
      academicProgress: { ...base.academicProgress, ...(report.academicProgress || {}) },
      characterBuilding: { ...base.characterBuilding, ...(report.characterBuilding || {}) },
      talentDevelopment: { ...base.talentDevelopment, ...(report.talentDevelopment || {}) },
      talentAchievements: { ...base.talentAchievements, ...(report.talentAchievements || {}) },
      activities: { ...base.activities, ...(report.activities || {}) },
      parentCommunications:
        report.parentCommunications?.length > 0
          ? report.parentCommunications
          : base.parentCommunications,
    });
    setEditingReportId(report.id);
    setActiveStep(0);
    setActiveNav('form');
  };

  const handleOpenPrint = (report) => {
    if (report) {
      const base = createInitialReportForm();
      setReportForm({ ...base, ...report });
    }
    setActiveNav('print');
    setTimeout(() => window.print(), 300);
  };

  // --- Print View ---
  if (activeNav === 'print') {
    return (
      <div className="min-h-screen bg-white text-slate-900 p-4 sm:p-8">
        <style>{`
          @media print {
            .no-print { display: none !important; }
            body { background: white !important; }
            .page-break { page-break-before: always; }
          }
        `}</style>
        <div className="no-print max-w-4xl mx-auto mb-6 flex items-center justify-between bg-slate-100 p-4 rounded-xl border border-slate-200">
          <button
            onClick={() => setActiveNav('dashboard')}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition shadow-sm"
          >
            <Printer className="w-4 h-4" /> Cetak / Simpan PDF
          </button>
        </div>

        <div className="max-w-4xl mx-auto border border-slate-300 p-6 sm:p-10 rounded-lg print:border-0 print:p-0">
          <div className="text-center border-b-2 border-slate-800 pb-4 mb-6">
            <h1 className="text-2xl font-bold uppercase tracking-tight">
              Student Development Record
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Tahun Ajaran {reportForm.academicYear} • {reportForm.semester} •{' '}
              {reportForm.reportMonth}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm mb-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
            <div>
              <span className="font-semibold text-slate-600">Nama Siswa:</span>{' '}
              <span className="font-bold">{reportForm.studentName || '-'}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-600">NIS/NISN:</span>{' '}
              <span className="font-bold">{reportForm.studentNis || '-'}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-600">Kelas:</span>{' '}
              <span className="font-bold">{reportForm.studentClass || '-'}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-600">Guru Wali Kelas:</span>{' '}
              <span className="font-bold">{reportForm.teacherName || '-'}</span>
            </div>
          </div>

          {/* 1. Student Profile */}
          <div className="mb-6">
            <h2 className="text-sm font-bold bg-slate-800 text-white px-3 py-1.5 rounded-t">
              1. Student Profile (Completed Once)
            </h2>
            <table className="w-full text-xs border-collapse border border-slate-300">
              <tbody>
                {[
                  ['Learning Strengths', reportForm.profile?.learningStrengths],
                  ['Areas for Development', reportForm.profile?.areasForDevelopment],
                  ['Learning Preferences', reportForm.profile?.learningPreferences],
                  ['Additional Support Required', reportForm.profile?.additionalSupport],
                ].map(([label, val]) => (
                  <tr key={label}>
                    <td className="border border-slate-300 p-2 font-semibold w-1/3 bg-slate-50">
                      {label}
                    </td>
                    <td className="border border-slate-300 p-2 whitespace-pre-wrap">
                      {val || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 2. Academic Progress */}
          <div className="mb-6">
            <h2 className="text-sm font-bold bg-slate-800 text-white px-3 py-1.5 rounded-t">
              2. Monthly Development Record & Academic Progress
            </h2>
            <div className="border-x border-slate-300 p-2 text-xs bg-slate-50">
              <span className="font-semibold">Student&apos;s Career Aspiration:</span>{' '}
              {reportForm.careerAspiration || '-'}
            </div>
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-200">
                  <th className="border border-slate-300 p-1.5 text-left">Subject</th>
                  <th className="border border-slate-300 p-1.5 text-center w-24">Performance</th>
                  <th className="border border-slate-300 p-1.5 text-left">Teacher Remarks</th>
                </tr>
              </thead>
              <tbody>
                {SUBJECTS.map((sub) => (
                  <tr key={sub}>
                    <td className="border border-slate-300 p-1.5 font-medium">{sub}</td>
                    <td className="border border-slate-300 p-1.5 text-center font-semibold">
                      {reportForm.academicProgress?.[sub]?.performance || '-'}
                    </td>
                    <td className="border border-slate-300 p-1.5">
                      {reportForm.academicProgress?.[sub]?.remarks || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 3. Character & Talent */}
          <div className="mb-6 page-break">
            <h2 className="text-sm font-bold bg-slate-800 text-white px-3 py-1.5 rounded-t">
              3. Character Building & Talent Development
            </h2>
            <table className="w-full text-xs border-collapse border border-slate-300 mb-3">
              <thead>
                <tr className="bg-slate-200">
                  <th className="border border-slate-300 p-1.5 text-left w-1/3">Character</th>
                  <th className="border border-slate-300 p-1.5 text-left">Area</th>
                  <th className="border border-slate-300 p-1.5 text-center w-32">Rating</th>
                </tr>
              </thead>
              <tbody>
                {CHARACTER_SECTIONS.map((sec) =>
                  sec.items.map((item, idx) => (
                    <tr key={item.key}>
                      {idx === 0 && (
                        <td
                          rowSpan={sec.items.length}
                          className="border border-slate-300 p-1.5 font-semibold bg-slate-50 align-middle"
                        >
                          {sec.category}
                        </td>
                      )}
                      <td className="border border-slate-300 p-1.5">{item.label}</td>
                      <td className="border border-slate-300 p-1.5 text-center font-semibold">
                        {reportForm.characterBuilding?.[item.key] || '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            <table className="w-full text-xs border-collapse border border-slate-300 mb-3">
              <thead>
                <tr className="bg-slate-200">
                  <th className="border border-slate-300 p-1.5 text-left">
                    Talent Development Area
                  </th>
                  <th className="border border-slate-300 p-1.5 text-center w-32">Rating</th>
                </tr>
              </thead>
              <tbody>
                {TALENT_DEV_ITEMS.map((item) => (
                  <tr key={item.key}>
                    <td className="border border-slate-300 p-1.5">{item.label}</td>
                    <td className="border border-slate-300 p-1.5 text-center font-semibold">
                      {reportForm.talentDevelopment?.[item.key] || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-200">
                  <th className="border border-slate-300 p-1.5 text-left">
                    Talent Achievement Goal
                  </th>
                  <th className="border border-slate-300 p-1.5 text-center w-32">Status</th>
                  <th className="border border-slate-300 p-1.5 text-left">Comments</th>
                </tr>
              </thead>
              <tbody>
                {TALENT_ACHIEVEMENT_ITEMS.map((item) => (
                  <tr key={item.key}>
                    <td className="border border-slate-300 p-1.5">{item.label}</td>
                    <td className="border border-slate-300 p-1.5 text-center font-semibold">
                      {reportForm.talentAchievements?.[item.key]?.status || '-'}
                    </td>
                    <td className="border border-slate-300 p-1.5">
                      {reportForm.talentAchievements?.[item.key]?.comments || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 4 & 5. Activities, Observations, Comm & Plan */}
          <div className="mb-6">
            <h2 className="text-sm font-bold bg-slate-800 text-white px-3 py-1.5 rounded-t">
              4. Activities, Observations & Parent Communication
            </h2>
            <table className="w-full text-xs border-collapse border border-slate-300 mb-3">
              <thead>
                <tr className="bg-slate-200">
                  <th className="border border-slate-300 p-1.5 text-left w-1/3">Activity</th>
                  <th className="border border-slate-300 p-1.5 text-left">Achievement</th>
                </tr>
              </thead>
              <tbody>
                {ACTIVITIES_LIST.map((item) => (
                  <tr key={item.key}>
                    <td className="border border-slate-300 p-1.5 font-medium">{item.label}</td>
                    <td className="border border-slate-300 p-1.5">
                      {reportForm.activities?.[item.key] || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="border border-slate-300 p-3 space-y-2.5 text-xs">
              <div>
                <p className="font-bold">Teacher&apos;s Observations:</p>
                <p className="whitespace-pre-wrap">{reportForm.teacherObservations || '-'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-bold">Strengths Demonstrated:</p>
                  <ul className="space-y-0.5 mt-1">
                    {(reportForm.strengthsDemonstrated || []).map((s, i) => (
                      <li key={i}>
                        {s.checked ? '☑' : '☐'} {s.text || '-'}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-bold">Areas Requiring Improvement:</p>
                  <ul className="space-y-0.5 mt-1">
                    {(reportForm.areasRequiringImprovement || []).map((a, i) => (
                      <li key={i}>
                        {a.checked ? '☑' : '☐'} {a.text || '-'}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div>
                <p className="font-bold">Interventions / Support Provided:</p>
                <p className="whitespace-pre-wrap">{reportForm.interventions || '-'}</p>
              </div>
              <div>
                <p className="font-bold mb-1">Parent Communication:</p>
                <table className="w-full text-xs border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-300 p-1 w-24">Date</th>
                      <th className="border border-slate-300 p-1 w-32">Method</th>
                      <th className="border border-slate-300 p-1 text-left">Summary</th>
                      <th className="border border-slate-300 p-1 w-16">Initial</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(reportForm.parentCommunications || []).map((row, idx) => (
                      <tr key={idx}>
                        <td className="border border-slate-300 p-1">{row.date || '-'}</td>
                        <td className="border border-slate-300 p-1">{row.method || '-'}</td>
                        <td className="border border-slate-300 p-1">{row.summary || '-'}</td>
                        <td className="border border-slate-300 p-1 text-center">
                          {row.teacherInitial || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div>
                <p className="font-bold">Action Plan for Next Month:</p>
                <p className="whitespace-pre-wrap">{reportForm.actionPlan || '-'}</p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex justify-end text-xs">
            <div className="text-center w-56">
              <p className="mb-14">Guru Wali Kelas,</p>
              <p className="font-bold border-b border-slate-800 pb-1">
                {reportForm.teacherName || '_______________________'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row">
      {/* --- Toast Notification --- */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
            toast.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          )}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-1 hover:opacity-70">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* --- Delete Confirmation Modal --- */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center gap-3 text-red-600 mb-3">
              <div className="p-2 bg-red-100 rounded-full">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Konfirmasi Hapus Data</h3>
            </div>
            <p className="text-sm text-slate-600 mb-6">
              Anda yakin ingin menghapus <span className="font-semibold">{deleteTarget.label}</span>
              ? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition shadow-sm"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- Desktop Sidebar Navigation --- */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-200 shrink-0 sticky top-0 h-screen">
        <div className="p-5 flex items-center gap-3 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">Student Development</h1>
            <p className="text-[11px] text-slate-400">Homeroom Dashboard</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          <button
            onClick={() => setActiveNav('dashboard')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
              activeNav === 'dashboard'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> Dashboard & Rekap
          </button>
          <button
            onClick={() => setActiveNav('database')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
              activeNav === 'database'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" /> Database Guru & Siswa
          </button>
          <button
            onClick={() => {
              if (!editingReportId) setReportForm(createInitialReportForm());
              setActiveNav('form');
            }}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
              activeNav === 'form'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <FileEdit className="w-4 h-4" /> Isi Laporan (5 Step)
          </button>
          <button
            onClick={() => handleOpenPrint(null)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            <Printer className="w-4 h-4" /> Pratinjau Cetak PDF
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800 text-[11px] text-slate-500">
          <p className="text-slate-400 font-semibold">Status Database</p>
          <p className="flex items-center gap-1.5 mt-1 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Firebase Terhubung
          </p>
        </div>
      </aside>

      {/* --- Mobile Top Navbar --- */}
      <header className="md:hidden bg-slate-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="font-bold text-sm">Student Development</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveNav('dashboard')}
            className={`p-2 rounded-lg ${activeNav === 'dashboard' ? 'bg-indigo-600' : ''}`}
          >
            <LayoutDashboard className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveNav('database')}
            className={`p-2 rounded-lg ${activeNav === 'database' ? 'bg-indigo-600' : ''}`}
          >
            <Users className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveNav('form')}
            className={`p-2 rounded-lg ${activeNav === 'form' ? 'bg-indigo-600' : ''}`}
          >
            <FileEdit className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* --- MAIN WORKSPACE --- */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto overflow-x-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-28 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
            <p className="text-sm font-medium">Menghubungkan ke Firebase Firestore...</p>
          </div>
        ) : activeNav === 'dashboard' ? (
          /* ===================== 1. DASHBOARD & REKAPITULASI ===================== */
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Dashboard & Rekapitulasi</h2>
                <p className="text-sm text-slate-500">
                  Pantau ringkasan perkembangan siswa, grafik karakter, dan riwayat laporan.
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingReportId(null);
                  setReportForm(createInitialReportForm());
                  setActiveStep(0);
                  setActiveNav('form');
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition shadow-sm"
              >
                <Plus className="w-4 h-4" /> Buat Laporan Baru
              </button>
            </div>

            {/* Interactive Filters */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600 uppercase tracking-wider">
                <Filter className="w-3.5 h-3.5 text-indigo-600" /> Filter Interaktif
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <select
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="Semua">Semua Tahun Ajaran</option>
                  {ACADEMIC_YEARS.map((y) => (
                    <option key={y} value={y}>
                      TA {y}
                    </option>
                  ))}
                </select>

                <select
                  value={filterPeriodType}
                  onChange={(e) => {
                    setFilterPeriodType(e.target.value);
                    setFilterPeriodValue('Semua');
                  }}
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="Semua">Semua Periode</option>
                  <option value="Bulan">Filter Per Bulan</option>
                  <option value="Semester">Filter Per Semester</option>
                </select>

                <select
                  disabled={filterPeriodType === 'Semua'}
                  value={filterPeriodValue}
                  onChange={(e) => setFilterPeriodValue(e.target.value)}
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none disabled:opacity-50"
                >
                  <option value="Semua">
                    {filterPeriodType === 'Bulan'
                      ? 'Pilih Bulan'
                      : filterPeriodType === 'Semester'
                      ? 'Pilih Semester'
                      : '-'}
                  </option>
                  {filterPeriodType === 'Bulan' &&
                    MONTHS_LIST.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  {filterPeriodType === 'Semester' &&
                    SEMESTERS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                </select>

                <select
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="Semua">Semua Kelas</option>
                  {availableClasses.map((c) => (
                    <option key={c} value={c}>
                      Kelas {c}
                    </option>
                  ))}
                </select>

                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari nama siswa..."
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Total Siswa</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{kpiStats.totalStudents}</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Guru Wali Kelas</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{kpiStats.totalTeachers}</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <UserCheck className="w-6 h-6" />
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Laporan Masuk</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{kpiStats.totalReports}</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <ClipboardCheck className="w-6 h-6" />
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">
                    Rata-rata Kelengkapan
                  </p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{kpiStats.avgProgress}%</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Percent className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Award className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-bold text-slate-900 text-sm">
                    Distribusi Character Building & Talent Development
                  </h3>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={characterChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="Jumlah" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-bold text-slate-900 text-sm">
                    Tren Jumlah Laporan ({filterPeriodType === 'Semester' ? 'Per Semester' : 'Per Bulan'})
                  </h3>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="Laporan"
                        stroke="#4f46e5"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Tabel Rekapitulasi */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-900">Tabel Rekapitulasi Laporan Siswa</h3>
                <span className="text-xs font-medium text-slate-500">
                  Menampilkan {filteredReports.length} data
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Nama Siswa / NIS</th>
                      <th className="px-4 py-3">Kelas</th>
                      <th className="px-4 py-3">Guru Wali Kelas</th>
                      <th className="px-4 py-3">Periode</th>
                      <th className="px-4 py-3 text-center">Ringkasan Karakter</th>
                      <th className="px-4 py-3 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredReports.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                          Belum ada laporan yang sesuai dengan filter.
                        </td>
                      </tr>
                    ) : (
                      filteredReports.map((r) => {
                        const badge = getCharacterSummaryBadge(r);
                        return (
                          <tr key={r.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                              <p className="font-semibold text-slate-900">{r.studentName}</p>
                              <p className="text-xs text-slate-500">NIS: {r.studentNis || '-'}</p>
                            </td>
                            <td className="px-4 py-3 font-medium text-slate-700">
                              {r.studentClass || '-'}
                            </td>
                            <td className="px-4 py-3 text-slate-600">{r.teacherName || '-'}</td>
                            <td className="px-4 py-3 text-xs text-slate-600">
                              <p className="font-semibold text-slate-800">{r.reportMonth}</p>
                              <p>
                                {r.academicYear} • {r.semester}
                              </p>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span
                                className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${badge.color}`}
                              >
                                {badge.label}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  onClick={() => handleOpenEditReport(r)}
                                  className="p-1.5 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition"
                                  title="Lihat / Edit"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleOpenPrint(r)}
                                  className="p-1.5 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                                  title="Cetak PDF"
                                >
                                  <Printer className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() =>
                                    setDeleteTarget({
                                      type: 'report',
                                      id: r.id,
                                      label: `Laporan ${r.studentName} (${r.reportMonth})`,
                                    })
                                  }
                                  className="p-1.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition"
                                  title="Hapus"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : activeNav === 'database' ? (
          /* ===================== 2. DATABASE GURU KELAS & SISWA ===================== */
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Database Guru Kelas & Siswa</h2>
              <p className="text-sm text-slate-500">
                Kelola master data guru wali kelas dan siswa yang terhubung langsung ke formulir.
              </p>
            </div>

            <div className="flex gap-2 border-b border-slate-200">
              <button
                onClick={() => setDbTab('teachers')}
                className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition ${
                  dbTab === 'teachers'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Data Guru Wali Kelas ({teachers.length})
              </button>
              <button
                onClick={() => setDbTab('students')}
                className={`px-5 py-2.5 text-sm font-semibold border-b-2 transition ${
                  dbTab === 'students'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Data Siswa ({students.length})
              </button>
            </div>

            {dbTab === 'teachers' ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={handleSaveTeacher}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 h-fit"
                >
                  <h3 className="font-bold text-slate-900">
                    {editingTeacherId ? 'Edit Guru Wali Kelas' : 'Tambah Guru Wali Kelas'}
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Nama Guru *
                      </label>
                      <input
                        type="text"
                        required
                        value={teacherForm.name}
                        onChange={(e) =>
                          setTeacherForm((p) => ({ ...p, name: e.target.value }))
                        }
                        placeholder="Nama lengkap beserta gelar"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">NIP / ID</label>
                      <input
                        type="text"
                        value={teacherForm.nip}
                        onChange={(e) => setTeacherForm((p) => ({ ...p, nip: e.target.value }))}
                        placeholder="Contoh: 19880101..."
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Email / Kontak
                      </label>
                      <input
                        type="text"
                        value={teacherForm.contact}
                        onChange={(e) =>
                          setTeacherForm((p) => ({ ...p, contact: e.target.value }))
                        }
                        placeholder="No. WA atau email"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Kelas Binaan
                        </label>
                        <input
                          type="text"
                          value={teacherForm.className}
                          onChange={(e) =>
                            setTeacherForm((p) => ({ ...p, className: e.target.value }))
                          }
                          placeholder="VII-A"
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Tahun Ajaran
                        </label>
                        <select
                          value={teacherForm.academicYear}
                          onChange={(e) =>
                            setTeacherForm((p) => ({ ...p, academicYear: e.target.value }))
                          }
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        >
                          {ACADEMIC_YEARS.map((y) => (
                            <option key={y} value={y}>
                              {y}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition"
                    >
                      {editingTeacherId ? 'Simpan Perubahan' : 'Tambah Guru'}
                    </button>
                    {editingTeacherId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTeacherId(null);
                          setTeacherForm({
                            name: '',
                            nip: '',
                            contact: '',
                            className: '',
                            academicYear: '2026/2027',
                          });
                        }}
                        className="px-3 py-2.5 bg-slate-100 text-slate-700 text-sm font-medium rounded-xl hover:bg-slate-200"
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </form>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3">Nama Guru & NIP</th>
                          <th className="px-4 py-3">Kelas</th>
                          <th className="px-4 py-3">TA</th>
                          <th className="px-4 py-3 text-center">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {teachers.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                              Belum ada data guru wali kelas.
                            </td>
                          </tr>
                        ) : (
                          teachers.map((t) => (
                            <tr key={t.id} className="hover:bg-slate-50/70">
                              <td className="px-4 py-3">
                                <p className="font-semibold text-slate-900">{t.name}</p>
                                <p className="text-xs text-slate-500">
                                  NIP: {t.nip || '-'} • {t.contact || '-'}
                                </p>
                              </td>
                              <td className="px-4 py-3 font-medium">{t.className || '-'}</td>
                              <td className="px-4 py-3 text-slate-600">{t.academicYear}</td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    onClick={() => {
                                      setTeacherForm({
                                        name: t.name || '',
                                        nip: t.nip || '',
                                        contact: t.contact || '',
                                        className: t.className || '',
                                        academicYear: t.academicYear || '2026/2027',
                                      });
                                      setEditingTeacherId(t.id);
                                    }}
                                    className="p-1.5 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() =>
                                      setDeleteTarget({
                                        type: 'teacher',
                                        id: t.id,
                                        label: `Guru ${t.name}`,
                                      })
                                    }
                                    className="p-1.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={handleSaveStudent}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 h-fit"
                >
                  <h3 className="font-bold text-slate-900">
                    {editingStudentId ? 'Edit Data Siswa' : 'Tambah Data Siswa'}
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Nama Lengkap *
                      </label>
                      <input
                        type="text"
                        required
                        value={studentForm.name}
                        onChange={(e) =>
                          setStudentForm((p) => ({ ...p, name: e.target.value }))
                        }
                        placeholder="Nama lengkap siswa"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          NIS / NISN
                        </label>
                        <input
                          type="text"
                          value={studentForm.nis}
                          onChange={(e) =>
                            setStudentForm((p) => ({ ...p, nis: e.target.value }))
                          }
                          placeholder="0098123..."
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Kelas</label>
                        <input
                          type="text"
                          value={studentForm.className}
                          onChange={(e) =>
                            setStudentForm((p) => ({ ...p, className: e.target.value }))
                          }
                          placeholder="VII-A"
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Guru Wali Kelas
                      </label>
                      <select
                        value={studentForm.teacherId}
                        onChange={(e) =>
                          setStudentForm((p) => ({ ...p, teacherId: e.target.value }))
                        }
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      >
                        <option value="">- Pilih Guru Wali Kelas -</option>
                        {teachers.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.className || 'Tanpa Kelas'})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Tahun Ajaran
                        </label>
                        <select
                          value={studentForm.academicYear}
                          onChange={(e) =>
                            setStudentForm((p) => ({ ...p, academicYear: e.target.value }))
                          }
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        >
                          {ACADEMIC_YEARS.map((y) => (
                            <option key={y} value={y}>
                              {y}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Jenis Kelamin
                        </label>
                        <select
                          value={studentForm.gender}
                          onChange={(e) =>
                            setStudentForm((p) => ({ ...p, gender: e.target.value }))
                          }
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        >
                          <option value="Laki-laki">Laki-laki</option>
                          <option value="Perempuan">Perempuan</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition"
                    >
                      {editingStudentId ? 'Simpan Perubahan' : 'Tambah Siswa'}
                    </button>
                    {editingStudentId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingStudentId(null);
                          setStudentForm({
                            name: '',
                            nis: '',
                            className: '',
                            teacherId: '',
                            teacherName: '',
                            academicYear: '2026/2027',
                            gender: 'Laki-laki',
                          });
                        }}
                        className="px-3 py-2.5 bg-slate-100 text-slate-700 text-sm font-medium rounded-xl hover:bg-slate-200"
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </form>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3">Nama Siswa & NIS</th>
                          <th className="px-4 py-3">Kelas</th>
                          <th className="px-4 py-3">Wali Kelas</th>
                          <th className="px-4 py-3 text-center">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {students.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                              Belum ada data siswa terdaftar.
                            </td>
                          </tr>
                        ) : (
                          students.map((s) => (
                            <tr key={s.id} className="hover:bg-slate-50/70">
                              <td className="px-4 py-3">
                                <p className="font-semibold text-slate-900">{s.name}</p>
                                <p className="text-xs text-slate-500">
                                  NIS: {s.nis || '-'} • {s.gender}
                                </p>
                              </td>
                              <td className="px-4 py-3 font-medium">
                                {s.className || '-'}{' '}
                                <span className="text-xs text-slate-400">({s.academicYear})</span>
                              </td>
                              <td className="px-4 py-3 text-slate-600">{s.teacherName || '-'}</td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    onClick={() => {
                                      setStudentForm({
                                        name: s.name || '',
                                        nis: s.nis || '',
                                        className: s.className || '',
                                        teacherId: s.teacherId || '',
                                        teacherName: s.teacherName || '',
                                        academicYear: s.academicYear || '2026/2027',
                                        gender: s.gender || 'Laki-laki',
                                      });
                                      setEditingStudentId(s.id);
                                    }}
                                    className="p-1.5 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() =>
                                      setDeleteTarget({
                                        type: 'student',
                                        id: s.id,
                                        label: `Siswa ${s.name}`,
                                      })
                                    }
                                    className="p-1.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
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
          </div>
        ) : (
          /* ===================== 3. ISI LAPORAN (5 LANGKAH) ===================== */
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Isi Laporan Siswa (5 Langkah)
                </h2>
                <p className="text-sm text-slate-500">
                  {editingReportId
                    ? 'Mode Edit Laporan tersimpan.'
                    : 'Pilih siswa dari database atau isi manual identitas siswa.'}
                </p>
              </div>
              <div className="flex items-center gap-3 bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-100">
                <div className="text-right">
                  <p className="text-[11px] font-medium text-indigo-700">Kelengkapan</p>
                  <p className="text-sm font-bold text-indigo-900">{reportProgress}%</p>
                </div>
                <div className="w-20 h-2 bg-indigo-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all"
                    style={{ width: `${reportProgress}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Header Identity Selection */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tahun Ajaran
                </label>
                <select
                  value={reportForm.academicYear}
                  onChange={(e) => updateReportField('academicYear', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  {ACADEMIC_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Semester</label>
                <select
                  value={reportForm.semester}
                  onChange={(e) => updateReportField('semester', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Bulan Laporan
                </label>
                <select
                  value={reportForm.reportMonth}
                  onChange={(e) => updateReportField('reportMonth', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  {MONTHS_LIST.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Pilih Siswa (Database)
                </label>
                <select
                  value={reportForm.studentId}
                  onChange={(e) => {
                    const st = students.find((x) => x.id === e.target.value);
                    if (st) {
                      setReportForm((p) => ({
                        ...p,
                        studentId: st.id,
                        studentName: st.name,
                        studentNis: st.nis || '',
                        studentClass: st.className || '',
                        teacherId: st.teacherId || p.teacherId,
                        teacherName: st.teacherName || p.teacherName,
                      }));
                    } else {
                      updateReportField('studentId', '');
                    }
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="">-- Pilih dari Database atau isi manual --</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.className})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Siswa * (Manual/Otomatis)
                </label>
                <input
                  type="text"
                  value={reportForm.studentName}
                  onChange={(e) => updateReportField('studentName', e.target.value)}
                  placeholder="Nama lengkap siswa"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Guru Wali Kelas
                </label>
                <select
                  value={reportForm.teacherId}
                  onChange={(e) => {
                    const tc = teachers.find((x) => x.id === e.target.value);
                    setReportForm((p) => ({
                      ...p,
                      teacherId: tc ? tc.id : '',
                      teacherName: tc ? tc.name : p.teacherName,
                    }));
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="">-- Pilih Guru Wali Kelas --</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Stepper */}
            <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-sm overflow-x-auto">
              <div className="flex items-center min-w-max gap-1">
                {FORM_STEPS.map((st) => {
                  const Icon = st.icon;
                  return (
                    <button
                      key={st.id}
                      onClick={() => setActiveStep(st.id)}
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
                        activeStep === st.id
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>
                        {st.id + 1}. {st.shortTitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step Content */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-sm">
              {activeStep === 0 && (
                <div className="space-y-5">
                  <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                    Step 1: Student Profile (Completed Once)
                  </h3>
                  {[
                    ['learningStrengths', 'Learning Strengths (Kekuatan Belajar)'],
                    ['areasForDevelopment', 'Areas for Development (Area Pengembangan)'],
                    ['learningPreferences', 'Learning Preferences (Preferensi Belajar)'],
                    ['additionalSupport', 'Additional Support Required (Dukungan Tambahan)'],
                  ].map(([key, label]) => (
                    <div key={key}>
                      <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                        {label}
                      </label>
                      <textarea
                        rows={3}
                        value={reportForm.profile[key]}
                        onChange={(e) => updateReportNested('profile', key, e.target.value)}
                        className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeStep === 1 && (
                <div className="space-y-5">
                  <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                    Step 2: Monthly Development Record (Academic Progress)
                  </h3>
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Student&apos;s Career Aspiration
                    </label>
                    <input
                      type="text"
                      value={reportForm.careerAspiration}
                      onChange={(e) => updateReportField('careerAspiration', e.target.value)}
                      placeholder="Contoh: Dokter, Software Engineer, Arsitek..."
                      className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3 text-left w-1/3">Subject</th>
                          <th className="px-4 py-3 text-left w-44">Performance</th>
                          <th className="px-4 py-3 text-left">Teacher Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {SUBJECTS.map((sub) => (
                          <tr key={sub}>
                            <td className="px-4 py-2 font-medium">{sub}</td>
                            <td className="px-4 py-2">
                              <select
                                value={reportForm.academicProgress[sub]?.performance || ''}
                                onChange={(e) =>
                                  updateAcademic(sub, 'performance', e.target.value)
                                }
                                className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg"
                              >
                                <option value="">- Pilih -</option>
                                <option value="A">A (Sangat Baik)</option>
                                <option value="B">B (Baik)</option>
                                <option value="C">C (Cukup)</option>
                                <option value="D">D (Perlu Bimbingan)</option>
                              </select>
                            </td>
                            <td className="px-4 py-2">
                              <input
                                type="text"
                                value={reportForm.academicProgress[sub]?.remarks || ''}
                                onChange={(e) => updateAcademic(sub, 'remarks', e.target.value)}
                                placeholder="Catatan..."
                                className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeStep === 2 && (
                <div className="space-y-8">
                  <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                    Step 3: Character Building & Talent Development
                  </h3>
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-100 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3 text-left w-48">Character</th>
                          <th className="px-4 py-3 text-left">Area</th>
                          {CHARACTER_OPTIONS.map((o) => (
                            <th key={o} className="px-2 py-3 text-center text-xs w-28">
                              {o}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {CHARACTER_SECTIONS.map((sec) =>
                          sec.items.map((item, idx) => (
                            <tr key={item.key}>
                              {idx === 0 && (
                                <td
                                  rowSpan={sec.items.length}
                                  className="px-4 py-2.5 font-semibold bg-slate-50 border-r border-slate-100 align-middle"
                                >
                                  {sec.category}
                                </td>
                              )}
                              <td className="px-4 py-2.5">{item.label}</td>
                              {CHARACTER_OPTIONS.map((o) => (
                                <td key={o} className="px-2 py-2.5 text-center">
                                  <input
                                    type="radio"
                                    name={`c_${item.key}`}
                                    checked={reportForm.characterBuilding[item.key] === o}
                                    onChange={() =>
                                      updateReportNested('characterBuilding', item.key, o)
                                    }
                                    className="w-4 h-4 text-indigo-600 cursor-pointer"
                                  />
                                </td>
                              ))}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-100 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3 text-left">Talent Development</th>
                          {TALENT_DEV_OPTIONS.map((o) => (
                            <th key={o} className="px-2 py-3 text-center text-xs w-32">
                              {o}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {TALENT_DEV_ITEMS.map((item) => (
                          <tr key={item.key}>
                            <td className="px-4 py-2.5 font-medium">{item.label}</td>
                            {TALENT_DEV_OPTIONS.map((o) => (
                              <td key={o} className="px-2 py-2.5 text-center">
                                <input
                                  type="radio"
                                  name={`td_${item.key}`}
                                  checked={reportForm.talentDevelopment[item.key] === o}
                                  onChange={() =>
                                    updateReportNested('talentDevelopment', item.key, o)
                                  }
                                  className="w-4 h-4 text-indigo-600 cursor-pointer"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-100 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3 text-left w-64">Talent Achievements Goal</th>
                          <th className="px-4 py-3 text-left w-48">Status</th>
                          <th className="px-4 py-3 text-left">Comments</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {TALENT_ACHIEVEMENT_ITEMS.map((item) => (
                          <tr key={item.key}>
                            <td className="px-4 py-2.5 font-medium">{item.label}</td>
                            <td className="px-4 py-2">
                              <select
                                value={reportForm.talentAchievements[item.key]?.status || ''}
                                onChange={(e) =>
                                  updateTalentAchievement(item.key, 'status', e.target.value)
                                }
                                className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg"
                              >
                                <option value="">- Pilih Status -</option>
                                {TALENT_ACHIEVEMENT_STATUS.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-4 py-2">
                              <input
                                type="text"
                                value={reportForm.talentAchievements[item.key]?.comments || ''}
                                onChange={(e) =>
                                  updateTalentAchievement(item.key, 'comments', e.target.value)
                                }
                                placeholder="Komentar..."
                                className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeStep === 3 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                    Step 4: Activities & Observations
                  </h3>
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-100 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3 text-left w-1/3">Activity</th>
                          <th className="px-4 py-3 text-left">Achievement</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {ACTIVITIES_LIST.map((item) => (
                          <tr key={item.key}>
                            <td className="px-4 py-2.5 font-medium">{item.label}</td>
                            <td className="px-4 py-2">
                              <input
                                type="text"
                                value={reportForm.activities[item.key] || ''}
                                onChange={(e) =>
                                  updateReportNested('activities', item.key, e.target.value)
                                }
                                placeholder="Tuliskan pencapaian..."
                                className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-1.5">
                      Teacher&apos;s Observations
                    </label>
                    <textarea
                      rows={3}
                      value={reportForm.teacherObservations}
                      onChange={(e) => updateReportField('teacherObservations', e.target.value)}
                      className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
                      <h4 className="text-sm font-bold">Strengths Demonstrated</h4>
                      {reportForm.strengthsDemonstrated.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={(e) =>
                              updateChecklist(
                                'strengthsDemonstrated',
                                idx,
                                'checked',
                                e.target.checked
                              )
                            }
                            className="w-4 h-4 text-indigo-600 rounded"
                          />
                          <input
                            type="text"
                            value={item.text}
                            onChange={(e) =>
                              updateChecklist('strengthsDemonstrated', idx, 'text', e.target.value)
                            }
                            placeholder={`Poin ${idx + 1}...`}
                            className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
                      <h4 className="text-sm font-bold">Areas Requiring Improvement</h4>
                      {reportForm.areasRequiringImprovement.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={(e) =>
                              updateChecklist(
                                'areasRequiringImprovement',
                                idx,
                                'checked',
                                e.target.checked
                              )
                            }
                            className="w-4 h-4 text-indigo-600 rounded"
                          />
                          <input
                            type="text"
                            value={item.text}
                            onChange={(e) =>
                              updateChecklist(
                                'areasRequiringImprovement',
                                idx,
                                'text',
                                e.target.value
                              )
                            }
                            placeholder={`Poin ${idx + 1}...`}
                            className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-1.5">
                      Interventions / Support Provided
                    </label>
                    <textarea
                      rows={3}
                      value={reportForm.interventions}
                      onChange={(e) => updateReportField('interventions', e.target.value)}
                      className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
              )}

              {activeStep === 4 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                    Step 5: Parent Communication & Action Plan
                  </h3>
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-bold">Parent Communication</h4>
                      <button
                        type="button"
                        onClick={addParentCommRow}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 rounded-lg border border-indigo-200"
                      >
                        <Plus className="w-3.5 h-3.5" /> Tambah Baris
                      </button>
                    </div>
                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-sm">
                        <thead className="bg-slate-100 font-semibold border-b border-slate-200">
                          <tr>
                            <th className="px-3 py-2 text-left w-36">Date</th>
                            <th className="px-3 py-2 text-left w-44">Method</th>
                            <th className="px-3 py-2 text-left">Summary</th>
                            <th className="px-3 py-2 text-center w-24">Initial</th>
                            <th className="px-2 py-2 w-10"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {reportForm.parentCommunications.map((row, idx) => (
                            <tr key={idx}>
                              <td className="p-2">
                                <input
                                  type="date"
                                  value={row.date}
                                  onChange={(e) =>
                                    updateParentCommRow(idx, 'date', e.target.value)
                                  }
                                  className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                                />
                              </td>
                              <td className="p-2">
                                <select
                                  value={row.method}
                                  onChange={(e) =>
                                    updateParentCommRow(idx, 'method', e.target.value)
                                  }
                                  className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                                >
                                  {COMM_METHODS.map((m) => (
                                    <option key={m} value={m}>
                                      {m}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="p-2">
                                <input
                                  type="text"
                                  value={row.summary}
                                  onChange={(e) =>
                                    updateParentCommRow(idx, 'summary', e.target.value)
                                  }
                                  placeholder="Ringkasan..."
                                  className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                                />
                              </td>
                              <td className="p-2">
                                <input
                                  type="text"
                                  value={row.teacherInitial}
                                  onChange={(e) =>
                                    updateParentCommRow(idx, 'teacherInitial', e.target.value)
                                  }
                                  placeholder="Inisial"
                                  className="w-full px-2 py-1.5 text-xs text-center bg-white border border-slate-200 rounded-lg"
                                />
                              </td>
                              <td className="p-2 text-center">
                                <button
                                  type="button"
                                  onClick={() => removeParentCommRow(idx)}
                                  className="p-1 text-slate-400 hover:text-red-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5">
                      Action Plan for Next Month
                    </label>
                    <textarea
                      rows={4}
                      value={reportForm.actionPlan}
                      onChange={(e) => updateReportField('actionPlan', e.target.value)}
                      placeholder="Rencana tindak lanjut bulan berikutnya..."
                      className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
              )}

              {/* Navigation & Save Actions */}
              <div className="mt-8 pt-5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    disabled={activeStep === 0}
                    onClick={() => setActiveStep((p) => Math.max(0, p - 1))}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-xl"
                  >
                    <ChevronLeft className="w-4 h-4" /> Sebelumnya
                  </button>
                  {activeStep < FORM_STEPS.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setActiveStep((p) => Math.min(FORM_STEPS.length - 1, p + 1))}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl"
                    >
                      Selanjutnya <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleSaveReport('draft')}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold bg-white border border-slate-300 hover:bg-slate-50 rounded-xl"
                  >
                    <FileText className="w-4 h-4" /> Draft
                  </button>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleSaveReport('submitted')}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
                  >
                    {isSaving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {editingReportId ? 'Perbarui Laporan' : 'Simpan ke Firestore'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}