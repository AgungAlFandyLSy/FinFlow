'use client';

import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import type { User } from '@supabase/supabase-js';
import { Footer } from '../components/Footer';
import { InstallAppButton } from '../components/InstallAppButton';
import {
  PasswordStrengthFields,
  checkPasswordRules,
} from '../components/PasswordStrengthFields';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  Target,
  PieChart,
  LogOut,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  BarChart3,
  CreditCard,
  HandCoins,
  CheckCircle2,
  Circle,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  KeyRound,
} from 'lucide-react';

type Transaction = {
  id: string;
  type: 'income' | 'expense';
  category: string;
  description: string | null;
  amount: number;
  date: string;
};

type Budget = {
  id: string;
  category: string;
  limit_amount: number;
};

type Goal = {
  id: string;
  title: string;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
};

type WalletItem = {
  id: string;
  name: string;
  type: string;
  balance: number;
};

type DebtItem = {
  id: string;
  type: 'debt' | 'receivable';
  person_name: string;
  description: string | null;
  amount: number;
  due_date: string | null;
  is_paid: boolean;
};

const EXPENSE_CATEGORIES = [
  'Makan & Minum',
  'Transportasi',
  'Belanja',
  'Tagihan & Kost',
  'Hiburan',
  'Kesehatan',
  'Pendidikan',
  'Lainnya',
];
const INCOME_CATEGORIES = ['Gaji', 'Freelance / Ngajar', 'Bonus', 'Investasi', 'Lainnya'];
const WALLET_TYPES = ['Bank', 'E-Wallet', 'Tunai', 'Investasi'];

const CHART_COLORS = [
  '#0d9488',
  '#f43f5e',
  '#3b82f6',
  '#f59e0b',
  '#8b5cf6',
  '#10b981',
  '#ec4899',
  '#64748b',
];

const formatRp = (num: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [publicScreen, setPublicScreen] = useState<'landing' | 'auth'>('landing');
  const [activeTab, setActiveTab] = useState<
    'overview' | 'transactions' | 'budget' | 'goals' | 'wallets' | 'debts'
  >('overview');

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [wallets, setWallets] = useState<WalletItem[]>([]);
  const [debts, setDebts] = useState<DebtItem[]>([]);

  // Auth states (Email & Password + OTP Gmail)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [awaitingOtp, setAwaitingOtp] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const passwordRules = useMemo(
    () => checkPasswordRules(authPassword, authConfirmPassword),
    [authPassword, authConfirmPassword]
  );

  // Form states
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txCategory, setTxCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [txCustomCategory, setTxCustomCategory] = useState('');
  const [txDesc, setTxDesc] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txDate, setTxDate] = useState('');
  const [currentMonth, setCurrentMonth] = useState('');

  const [budgetCategory, setBudgetCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [budgetCustomCategory, setBudgetCustomCategory] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');

  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');

  const [walletName, setWalletName] = useState('');
  const [walletType, setWalletType] = useState(WALLET_TYPES[0]);
  const [walletBalance, setWalletBalance] = useState('');

  const [debtType, setDebtType] = useState<'debt' | 'receivable'>('debt');
  const [debtPerson, setDebtPerson] = useState('');
  const [debtDesc, setDebtDesc] = useState('');
  const [debtAmount, setDebtAmount] = useState('');
  const [debtDueDate, setDebtDueDate] = useState('');

  const fetchAllData = async () => {
    const [txRes, bgRes, glRes, wlRes, dbRes] = await Promise.all([
      supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase.from('budgets').select('*').order('category', { ascending: true }),
      supabase.from('goals').select('*').order('created_at', { ascending: false }),
      supabase.from('wallets').select('*').order('created_at', { ascending: false }),
      supabase
        .from('debts')
        .select('*')
        .order('is_paid', { ascending: true })
        .order('created_at', { ascending: false }),
    ]);

    if (txRes.data) setTransactions(txRes.data);
    if (bgRes.data) setBudgets(bgRes.data);
    if (glRes.data) setGoals(glRes.data);
    if (wlRes.data) setWallets(wlRes.data);
    if (dbRes.data) setDebts(dbRes.data);
  };

  useEffect(() => {
    const today = new Date().toISOString();
    setTxDate(today.split('T')[0]);
    setCurrentMonth(today.slice(0, 7));

    const initAuth = async () => {
      const hash = window.location.hash;
      if (hash && hash.includes('access_token=')) {
        const params = new URLSearchParams(hash.substring(1));
        const access_token = params.get('access_token');
        const refresh_token = params.get('refresh_token');
        if (access_token && refresh_token) {
          const { data } = await supabase.auth.setSession({ access_token, refresh_token });
          if (data.session?.user) {
            setUser(data.session.user);
            window.history.replaceState(null, '', window.location.pathname);
            setLoading(false);
            return;
          }
        }
      }
      const { data } = await supabase.auth.getSession();
      setUser(data.session?.user ?? null);
      setLoading(false);
    };

    initAuth();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) fetchAllData();
  }, [user]);

  useEffect(() => {
    setTxCategory(txType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
    setTxCustomCategory('');
  }, [txType]);

  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');
    setAuthLoading(true);

    try {
      if (authMode === 'register') {
        if (!passwordRules.isValid) {
          setAuthError('Kata sandi belum memenuhi semua syarat keamanan atau belum sama.');
          return;
        }
        const normalizedEmail = authEmail.trim().toLowerCase();
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password: authPassword,
          options: {
            data: {
              full_name: authName.trim() || normalizedEmail.split('@')[0],
            },
          },
        });
        if (error) {
          setAuthError(error.message);
        } else if (data.session) {
          setUser(data.session.user);
        } else {
          setAwaitingOtp(true);
          setOtpCode('');
          setAuthMessage(
            `Kode verifikasi 6 digit telah dikirim ke ${normalizedEmail}. Cek Inbox atau folder Spam Gmail Anda.`
          );
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: authEmail.trim().toLowerCase(),
          password: authPassword,
        });
        if (error) {
          setAuthError('Email atau password salah. Pastikan akun sudah diverifikasi.');
        } else if (data.session?.user) {
          setUser(data.session.user);
        }
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifySignupOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');
    setAuthLoading(true);

    try {
      const normalizedEmail = authEmail.trim().toLowerCase();
      const { data, error } = await supabase.auth.verifyOtp({
        email: normalizedEmail,
        token: otpCode.trim(),
        type: 'signup',
      });
      if (error) {
        setAuthError('Kode verifikasi salah atau kedaluwarsa: ' + error.message);
        return;
      }
      setAwaitingOtp(false);
      setOtpCode('');
      setAuthPassword('');
      setAuthConfirmPassword('');
      if (data.session?.user) {
        setUser(data.session.user);
      } else {
        setAuthMessage('Verifikasi berhasil! Silakan masuk dengan email dan kata sandi Anda.');
        setAuthMode('login');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setAuthError('');
    setAuthMessage('');
    setAuthLoading(true);
    try {
      const normalizedEmail = authEmail.trim().toLowerCase();
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: normalizedEmail,
      });
      if (error) {
        setAuthError('Gagal mengirim ulang kode: ' + error.message);
      } else {
        setAuthMessage(`Kode verifikasi baru telah dikirim ke ${normalizedEmail}.`);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setPublicScreen('landing');
    setAwaitingOtp(false);
    setOtpCode('');
    setTransactions([]);
    setBudgets([]);
    setGoals([]);
    setWallets([]);
    setDebts([]);
  };

  // Calculations
  const monthlyTx = useMemo(
    () => (currentMonth ? transactions.filter((t) => t.date.startsWith(currentMonth)) : []),
    [transactions, currentMonth]
  );

  const totalIncome = useMemo(
    () => monthlyTx.filter((t) => t.type === 'income').reduce((acc, t) => acc + Number(t.amount), 0),
    [monthlyTx]
  );
  const totalExpense = useMemo(
    () => monthlyTx.filter((t) => t.type === 'expense').reduce((acc, t) => acc + Number(t.amount), 0),
    [monthlyTx]
  );
  const allTimeBalance = useMemo(
    () =>
      transactions.reduce(
        (acc, t) => (t.type === 'income' ? acc + Number(t.amount) : acc - Number(t.amount)),
        0
      ),
    [transactions]
  );

  const totalWalletBalance = useMemo(
    () => wallets.reduce((acc, w) => acc + Number(w.balance), 0),
    [wallets]
  );

  const totalUnpaidDebt = useMemo(
    () =>
      debts
        .filter((d) => d.type === 'debt' && !d.is_paid)
        .reduce((acc, d) => acc + Number(d.amount), 0),
    [debts]
  );
  const totalUnpaidReceivable = useMemo(
    () =>
      debts
        .filter((d) => d.type === 'receivable' && !d.is_paid)
        .reduce((acc, d) => acc + Number(d.amount), 0),
    [debts]
  );

  const expenseByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    monthlyTx
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + Number(t.amount);
      });
    return map;
  }, [monthlyTx]);

  const donutData = useMemo(() => {
    const entries = Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1]);
    if (entries.length === 0 || totalExpense === 0) return [];
    let cumulativePercent = 0;
    return entries.map(([category, amount], idx) => {
      const percent = (amount / totalExpense) * 100;
      const startPercent = cumulativePercent;
      cumulativePercent += percent;
      return {
        category,
        amount,
        percent,
        startPercent,
        color: CHART_COLORS[idx % CHART_COLORS.length],
      };
    });
  }, [expenseByCategory, totalExpense]);

  const donutGradient = useMemo(() => {
    if (donutData.length === 0) return '#e2e8f0';
    return `conic-gradient(${donutData
      .map((d) => `${d.color} ${d.startPercent}% ${d.startPercent + d.percent}%`)
      .join(', ')})`;
  }, [donutData]);

  const maxCashflow = Math.max(totalIncome, totalExpense, 1);
  const incomeBarPct = Math.round((totalIncome / maxCashflow) * 100);
  const expenseBarPct = Math.round((totalExpense / maxCashflow) * 100);

  // Actions
  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !txAmount || !txDate) return;
    const finalCategory =
      txCategory === 'Lainnya' ? txCustomCategory.trim() || 'Lainnya' : txCategory;

    const { error } = await supabase.from('transactions').insert({
      user_id: user.id,
      type: txType,
      category: finalCategory,
      description: txDesc.trim() || finalCategory,
      amount: Number(txAmount),
      date: txDate,
    });
    if (!error) {
      setTxDesc('');
      setTxAmount('');
      setTxCustomCategory('');
      fetchAllData();
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    await supabase.from('transactions').delete().eq('id', id);
    fetchAllData();
  };

  const exportToCSV = () => {
    if (transactions.length === 0) return;
    const headers = ['Tanggal', 'Tipe', 'Kategori', 'Keterangan', 'Nominal'];
    const rows = transactions.map((t) => [
      t.date,
      t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      `"${t.category}"`,
      `"${(t.description || '-').replace(/"/g, '""')}"`,
      t.amount,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `FinFlow-Pro-Transaksi-${currentMonth || 'all'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !budgetLimit) return;
    const finalCategory =
      budgetCategory === 'Lainnya' ? budgetCustomCategory.trim() || 'Lainnya' : budgetCategory;

    const { error } = await supabase
      .from('budgets')
      .upsert(
        { user_id: user.id, category: finalCategory, limit_amount: Number(budgetLimit) },
        { onConflict: 'user_id,category' }
      );
    if (!error) {
      setBudgetLimit('');
      setBudgetCustomCategory('');
      fetchAllData();
    }
  };

  const handleDeleteBudget = async (id: string) => {
    await supabase.from('budgets').delete().eq('id', id);
    fetchAllData();
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !goalTitle || !goalTarget) return;
    const { error } = await supabase.from('goals').insert({
      user_id: user.id,
      title: goalTitle.trim(),
      target_amount: Number(goalTarget),
      current_amount: 0,
      deadline: goalDeadline || null,
    });
    if (!error) {
      setGoalTitle('');
      setGoalTarget('');
      setGoalDeadline('');
      fetchAllData();
    }
  };

  const handleUpdateGoal = async (goal: Goal, addAmount: number) => {
    const newAmount = Math.max(0, Number(goal.current_amount) + addAmount);
    await supabase.from('goals').update({ current_amount: newAmount }).eq('id', goal.id);
    fetchAllData();
  };

  const handleDeleteGoal = async (id: string) => {
    await supabase.from('goals').delete().eq('id', id);
    fetchAllData();
  };

  const handleAddWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !walletName) return;
    const { error } = await supabase.from('wallets').insert({
      user_id: user.id,
      name: walletName.trim(),
      type: walletType,
      balance: Number(walletBalance) || 0,
    });
    if (!error) {
      setWalletName('');
      setWalletBalance('');
      fetchAllData();
    }
  };

  const handleDeleteWallet = async (id: string) => {
    await supabase.from('wallets').delete().eq('id', id);
    fetchAllData();
  };

  const handleAddDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !debtPerson || !debtAmount) return;
    const { error } = await supabase.from('debts').insert({
      user_id: user.id,
      type: debtType,
      person_name: debtPerson.trim(),
      description: debtDesc.trim() || null,
      amount: Number(debtAmount),
      due_date: debtDueDate || null,
      is_paid: false,
    });
    if (!error) {
      setDebtPerson('');
      setDebtDesc('');
      setDebtAmount('');
      setDebtDueDate('');
      fetchAllData();
    }
  };

  const handleToggleDebtPaid = async (debt: DebtItem) => {
    await supabase.from('debts').update({ is_paid: !debt.is_paid }).eq('id', debt.id);
    fetchAllData();
  };

  const handleDeleteDebt = async (id: string) => {
    await supabase.from('debts').delete().eq('id', id);
    fetchAllData();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white font-semibold">
        Memuat FinFlow Pro...
      </div>
    );
  }

  // PUBLIC LANDING & DEDICATED AUTH VIEW
  if (!user) {
    if (publicScreen === 'landing') {
      return (
        <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-emerald-900 text-white flex flex-col">
          <div className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-teal-400/20 blur-3xl" />
          <div className="pointer-events-none absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-amber-300/10 blur-3xl" />

          <header className="relative z-10 max-w-6xl w-full mx-auto px-5 py-5 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setPublicScreen('landing')}
              className="flex items-center gap-3 cursor-pointer text-left"
            >
              <img
                src="/logo.jpeg"
                alt="FinFlow Pro Logo"
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-emerald-300/40 shadow-md"
              />
              <div>
                <span className="text-lg font-extrabold tracking-tight block leading-none">
                  FinFlow Pro
                </span>
                <span className="text-[11px] text-emerald-200/80">Personal Financial Planner</span>
              </div>
            </button>

            <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-200/90">
              <a href="#fitur" className="hover:text-emerald-300 transition">
                Fitur Utama
              </a>
              <a href="#alur" className="hover:text-emerald-300 transition">
                Alur Kerja
              </a>
              <a href="#keamanan" className="hover:text-emerald-300 transition">
                Privasi Data
              </a>
            </nav>

            <div className="flex items-center gap-2.5">
              <InstallAppButton />
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAwaitingOtp(false);
                  setAuthError('');
                  setAuthMessage('');
                  setPublicScreen('auth');
                }}
                className="px-4 py-2 rounded-xl border border-white/25 bg-white/5 hover:bg-white/15 text-xs font-bold transition cursor-pointer"
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAwaitingOtp(false);
                  setAuthError('');
                  setAuthMessage('');
                  setPublicScreen('auth');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-extrabold shadow-lg shadow-emerald-950/40 transition cursor-pointer"
              >
                Daftar Gratis
              </button>
            </div>
          </header>

          <main className="relative z-10 max-w-6xl w-full mx-auto px-5 pt-10 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center flex-1">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-400/15 border border-emerald-300/30 text-emerald-200 text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                Budgeting, Multi-Dompet & Export CSV Terintegrasi
              </div>

              <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.08]">
                Khawatir soal arus kas? <span className="text-emerald-300">Atur sebelum habis.</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-200/90 max-w-xl leading-relaxed">
                Pantau pengeluaran bulanan, tetapkan batas kategori kustom, kejar target tabungan,
                dan catat utang-piutang dalam satu ruang kerja yang tenang dan terukur.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAwaitingOtp(false);
                    setAuthError('');
                    setAuthMessage('');
                    setPublicScreen('auth');
                  }}
                  className="px-6 py-3.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-sm font-extrabold shadow-xl shadow-emerald-950/50 transition cursor-pointer"
                >
                  Mulai Kelola Keuangan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAwaitingOtp(false);
                    setAuthError('');
                    setAuthMessage('');
                    setPublicScreen('auth');
                  }}
                  className="px-5 py-3.5 rounded-2xl border border-white/20 hover:bg-white/10 text-sm font-bold transition cursor-pointer"
                >
                  Sudah Punya Akun
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-emerald-100/80 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Gratis digunakan • Data terpisah per akun dengan Supabase Auth & RLS</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-slate-900/85 border border-white/15 p-5 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3.5 mb-4">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/logo.jpeg"
                      alt="FinFlow Pro"
                      className="w-7 h-7 rounded-lg object-cover"
                    />
                    <span className="text-xs font-bold text-white">Ringkasan Periode Aktif</span>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-400/15 text-emerald-300">
                    Read-Only Overview
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-2xl bg-gradient-to-r from-teal-600/30 to-emerald-500/20 border border-emerald-400/25 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-emerald-200">Alokasi Siap Pantau</p>
                      <p className="text-lg font-extrabold text-white">Saldo & Arus Kas Real-Time</p>
                    </div>
                    <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-400 text-slate-950">
                      Ringkasan
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-left">
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                      <p className="text-[10px] text-slate-300">Tagihan & Kost</p>
                      <p className="text-xs font-extrabold text-emerald-300 mt-1">Terkontrol</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                      <p className="text-[10px] text-slate-300">Kategori Kustom</p>
                      <p className="text-xs font-extrabold text-amber-300 mt-1">Fleksibel</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                      <p className="text-[10px] text-slate-300">Riwayat CSV</p>
                      <p className="text-xs font-extrabold text-sky-300 mt-1">Siap Export</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>

          <svg
            viewBox="0 0 1440 160"
            className="relative z-0 w-full h-24 sm:h-32 -mb-1"
            preserveAspectRatio="none"
          >
            <path
              fill="#0f766e"
              fillOpacity="0.55"
              d="M0,96L60,85.3C120,75,240,53,360,64C480,75,600,117,720,122.7C840,128,960,96,1080,74.7C1200,53,1320,43,1380,37.3L1440,32L1440,160L0,160Z"
            />
            <path
              fill="#f1f5f9"
              d="M0,128L80,122.7C160,117,320,107,480,112C640,117,800,139,960,133.3C1120,128,1280,96,1360,80L1440,64L1440,160L0,160Z"
            />
          </svg>

          <section id="fitur" className="bg-slate-100 text-slate-800 py-10 px-5">
            <div
              id="alur"
              className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 text-xs"
            >
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <p className="font-extrabold text-slate-900">1. Ringkasan Fokus Baca</p>
                <p className="text-slate-500 mt-1">
                  Donut kategori, arus kas bulanan, dan transaksi terbaru tanpa distraksi form.
                </p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <p className="font-extrabold text-slate-900">2. Pencatatan & Kategori Kustom</p>
                <p className="text-slate-500 mt-1">
                  Kelola transaksi di tab khusus dengan opsi isi kategori sendiri saat memilih Lainnya.
                </p>
              </div>
              <div id="keamanan" className="bg-white p-4 rounded-2xl border border-slate-200">
                <p className="font-extrabold text-slate-900">3. Dompet, Target & Utang</p>
                <p className="text-slate-500 mt-1">
                  Satu dashboard untuk batas budget, progres tabungan, rekening, dan catatan utang.
                </p>
              </div>
            </div>
          </section>

          <Footer variant="light" brandName="FinFlow Pro" />
        </div>
      );
    }

    // DEDICATED LOGIN / REGISTER VIEW
    return (
      <main className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-emerald-900 text-white flex flex-col justify-between">
        <svg
          viewBox="0 0 1440 900"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
          preserveAspectRatio="none"
        >
          <path
            fill="#0d9488"
            fillOpacity="0.28"
            d="M0,220 C320,80 540,420 900,260 C1150,150 1310,210 1440,140 L1440,900 L0,900 Z"
          />
          <path
            fill="#042f2e"
            fillOpacity="0.55"
            d="M0,560 C360,440 660,760 1060,590 C1240,515 1350,560 1440,520 L1440,900 L0,900 Z"
          />
        </svg>

        <header className="relative z-10 max-w-6xl w-full mx-auto px-5 py-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setPublicScreen('landing')}
            className="flex items-center gap-3 cursor-pointer text-left"
          >
            <img
              src="/logo.jpeg"
              alt="FinFlow Pro Logo"
              className="w-10 h-10 rounded-xl object-cover ring-2 ring-emerald-300/40 shadow-md"
            />
            <div>
              <span className="text-lg font-extrabold tracking-tight block leading-none">
                FinFlow Pro
              </span>
              <span className="text-[11px] text-emerald-200/80">Financial Planner</span>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <InstallAppButton />
            <button
              type="button"
              onClick={() => setPublicScreen('landing')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Beranda
            </button>
          </div>
        </header>

        <div className="relative z-10 max-w-5xl w-full mx-auto px-5 py-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <img
              src="/logo.jpeg"
              alt="FinFlow Pro Emblem"
              className="w-14 h-14 rounded-2xl object-cover ring-2 ring-emerald-300/50 shadow-xl"
            />
            <h1 className="text-3xl sm:text-4xl font-black leading-tight">
              Tidak perlu lagi stres memikirkan uang.
            </h1>
            <p className="text-sm text-emerald-100/85 max-w-md leading-relaxed">
              Masuk untuk melanjutkan catatan transaksi, budgeting bulanan, target tabungan, dan
              saldo dompet pribadi Anda.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full max-w-md mx-auto bg-white text-slate-800 rounded-3xl p-7 sm:p-8 shadow-2xl">
              <h2 className="text-2xl font-extrabold text-center text-slate-900">
                {awaitingOtp
                  ? 'Verifikasi Gmail'
                  : authMode === 'login'
                  ? 'Log In'
                  : 'Daftar Akun'}
              </h2>
              <p className="text-xs text-center text-slate-500 mt-1.5 mb-5">
                {awaitingOtp ? (
                  <>
                    Kode dikirim ke <span className="font-bold text-slate-700">{authEmail}</span>
                  </>
                ) : authMode === 'login' ? (
                  <>
                    Belum punya akun?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('register');
                        setAwaitingOtp(false);
                        setAuthError('');
                        setAuthMessage('');
                      }}
                      className="text-teal-700 font-bold hover:underline cursor-pointer"
                    >
                      Daftar sekarang.
                    </button>
                  </>
                ) : (
                  <>
                    Sudah punya akun?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setAwaitingOtp(false);
                        setAuthError('');
                        setAuthMessage('');
                      }}
                      className="text-teal-700 font-bold hover:underline cursor-pointer"
                    >
                      Masuk di sini.
                    </button>
                  </>
                )}
              </p>

              {authError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-600">
                  {authError}
                </div>
              )}

              {authMessage && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
                  {authMessage}
                </div>
              )}

              {awaitingOtp ? (
                <form onSubmit={handleVerifySignupOtp} className="space-y-3">
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-teal-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={8}
                      placeholder="Masukkan kode verifikasi (6 digit)"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-300 text-sm font-bold tracking-[0.25em] text-center bg-slate-50 focus:outline-none focus:border-teal-600"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading || otpCode.trim().length < 6}
                    className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white text-xs font-extrabold shadow-md transition cursor-pointer"
                  >
                    {authLoading ? 'Memverifikasi...' : 'Verifikasi & Aktifkan Akun'}
                  </button>

                  <div className="flex items-center justify-between pt-1 text-[11px]">
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={handleResendOtp}
                      className="text-teal-700 font-bold hover:underline cursor-pointer disabled:opacity-50"
                    >
                      Kirim ulang kode
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAwaitingOtp(false);
                        setOtpCode('');
                        setAuthError('');
                      }}
                      className="text-slate-500 font-semibold hover:underline cursor-pointer"
                    >
                      Ubah email / daftar ulang
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleEmailAuth} className="space-y-3">
                  {authMode === 'register' && (
                    <input
                      type="text"
                      placeholder="Nama Lengkap"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-slate-50 focus:outline-none focus:border-teal-600"
                      required
                    />
                  )}

                  <input
                    type="email"
                    placeholder="Email address (Gmail)"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-slate-50 focus:outline-none focus:border-teal-600"
                    required
                  />

                  {authMode === 'register' ? (
                    <PasswordStrengthFields
                      password={authPassword}
                      confirmPassword={authConfirmPassword}
                      onPasswordChange={setAuthPassword}
                      onConfirmPasswordChange={setAuthConfirmPassword}
                    />
                  ) : (
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Password"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-xs bg-slate-50 focus:outline-none focus:border-teal-600"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        title={showPassword ? 'Sembunyikan' : 'Tampilkan'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading || (authMode === 'register' && !passwordRules.isValid)}
                    className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 disabled:text-slate-500 text-white text-xs font-extrabold shadow-md transition cursor-pointer mt-1"
                  >
                    {authLoading
                      ? 'Memproses...'
                      : authMode === 'login'
                      ? 'Log In'
                      : 'Daftar & Kirim Kode Verifikasi'}
                  </button>
                </form>
              )}

              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-[11px] font-semibold text-slate-400">atau</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <button
                type="button"
                onClick={signInWithGoogle}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition cursor-pointer"
              >
                Lanjutkan dengan Google
              </button>
            </div>
          </div>
        </div>

        <Footer variant="dark" brandName="FinFlow Pro" showSecurityNote />
      </main>
    );
  }

  const avatarUrl =
    user.user_metadata?.avatar_url || user.user_metadata?.picture || '';
  const displayName =
    user.user_metadata?.full_name || user.email || 'Pengguna';

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/logo.jpeg"
              alt="FinFlow Pro Logo"
              className="w-9 h-9 rounded-xl object-cover shadow-sm"
            />
            <div>
              <h1 className="text-base font-extrabold text-slate-900 leading-tight">FinFlow Pro</h1>
              <p className="text-xs text-slate-500">Financial Planner</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <InstallAppButton />
            <div className="flex items-center gap-2 rounded-full bg-slate-100 py-1 pl-1 pr-3 border border-slate-200">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover border border-white shadow-sm"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-teal-600 flex items-center justify-center text-xs font-bold text-white">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="hidden sm:inline text-xs font-bold text-slate-700">
                {displayName}
              </span>
            </div>

            <button
              onClick={signOut}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-5xl mx-auto px-4 flex gap-2 overflow-x-auto pb-2.5">
          {[
            { id: 'overview', label: 'Ringkasan', icon: Wallet },
            { id: 'transactions', label: 'Transaksi', icon: Plus },
            { id: 'budget', label: 'Budgeting', icon: PieChart },
            { id: 'goals', label: 'Target', icon: Target },
            { id: 'wallets', label: 'Dompet', icon: CreditCard },
            { id: 'debts', label: 'Utang', icon: HandCoins },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 pt-6 flex-1 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl p-5 text-white bg-gradient-to-br from-teal-700 via-sky-600 to-indigo-600 shadow-md">
            <div className="flex items-center justify-between opacity-90">
              <span className="text-xs font-semibold">Total Saldo</span>
              <Wallet className="w-4 h-4" />
            </div>
            <p className="text-2xl font-extrabold mt-2">{formatRp(allTimeBalance)}</p>
            <p className="text-[11px] opacity-80 mt-1">Akumulasi semua transaksi</p>
          </div>

          <div className="rounded-2xl p-5 bg-white shadow-sm border border-slate-200">
            <div className="flex items-center justify-between text-emerald-600">
              <span className="text-xs font-semibold text-slate-500">Pemasukan Bulan Ini</span>
              <TrendingUp className="w-4 h-4" />
            </div>
            <p className="text-2xl font-extrabold text-emerald-600 mt-2">{formatRp(totalIncome)}</p>
            <p className="text-[11px] text-slate-400 mt-1">Periode {currentMonth || '-'}</p>
          </div>

          <div className="rounded-2xl p-5 bg-white shadow-sm border border-slate-200">
            <div className="flex items-center justify-between text-rose-500">
              <span className="text-xs font-semibold text-slate-500">Pengeluaran Bulan Ini</span>
              <TrendingDown className="w-4 h-4" />
            </div>
            <p className="text-2xl font-extrabold text-rose-500 mt-2">{formatRp(totalExpense)}</p>
            <p className="text-[11px] text-slate-400 mt-1">Periode {currentMonth || '-'}</p>
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
                <div className="flex items-center gap-2 mb-4">
                  <PieChart className="w-4 h-4 text-teal-600" />
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Pengeluaran per Kategori ({currentMonth || '-'})
                  </h2>
                </div>
                {donutData.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
                    Belum ada pengeluaran bulan ini untuk ditampilkan.
                  </p>
                ) : (
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div
                      className="w-36 h-36 rounded-full shrink-0 flex items-center justify-center shadow-inner"
                      style={{ background: donutGradient }}
                    >
                      <div className="w-20 h-20 rounded-full bg-white flex flex-col items-center justify-center shadow-sm">
                        <span className="text-[10px] text-slate-400 font-semibold">Total</span>
                        <span className="text-[11px] font-extrabold text-slate-800 text-center px-1">
                          {formatRp(totalExpense).replace('Rp', '').trim()}
                        </span>
                      </div>
                    </div>
                    <div className="w-full space-y-2">
                      {donutData.map((d) => (
                        <div key={d.category} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-3 h-3 rounded-sm shrink-0"
                              style={{ backgroundColor: d.color }}
                            />
                            <span className="text-slate-700 font-medium">{d.category}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-slate-900">{Math.round(d.percent)}%</span>
                            <span className="text-[11px] text-slate-400 ml-1.5">
                              {formatRp(d.amount)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <BarChart3 className="w-4 h-4 text-teal-600" />
                    <h2 className="text-sm font-extrabold text-slate-900">
                      Arus Kas Bulan Ini ({currentMonth || '-'})
                    </h2>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span className="text-emerald-700">Pemasukan</span>
                        <span className="text-emerald-600">{formatRp(totalIncome)}</span>
                      </div>
                      <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${incomeBarPct}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span className="text-rose-600">Pengeluaran</span>
                        <span className="text-rose-500">{formatRp(totalExpense)}</span>
                      </div>
                      <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-rose-500 rounded-full transition-all duration-500"
                          style={{ width: `${expenseBarPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-semibold">Selisih Bersih Bulan Ini</span>
                  <span
                    className={`font-extrabold ${
                      totalIncome - totalExpense >= 0 ? 'text-emerald-600' : 'text-rose-500'
                    }`}
                  >
                    {formatRp(totalIncome - totalExpense)}
                  </span>
                </div>
              </section>
            </div>

            <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-extrabold text-slate-900">Transaksi Terbaru</h2>
                <button
                  onClick={() => setActiveTab('transactions')}
                  className="text-xs font-bold text-teal-600 hover:underline cursor-pointer"
                >
                  Lihat / Catat Transaksi →
                </button>
              </div>
              {transactions.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">
                  Belum ada transaksi. Buka tab <strong>Transaksi</strong> untuk mulai mencatat!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {transactions.slice(0, 5).map((t) => (
                    <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            t.type === 'income'
                              ? 'bg-emerald-100 text-emerald-600'
                              : 'bg-rose-100 text-rose-500'
                          }`}
                        >
                          {t.type === 'income' ? (
                            <ArrowDownRight className="w-4 h-4" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">{t.description || t.category}</p>
                          <p className="text-[11px] text-slate-400">
                            {t.category} • {t.date}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-extrabold ${
                          t.type === 'income' ? 'text-emerald-600' : 'text-rose-500'
                        }`}
                      >
                        {t.type === 'income' ? '+' : '-'}
                        {formatRp(Number(t.amount))}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TRANSACTIONS TAB */}
        {activeTab === 'transactions' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 h-fit">
              <h2 className="text-sm font-extrabold text-slate-900 mb-4">Catat Transaksi Baru</h2>
              <form onSubmit={handleAddTransaction} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTxType('expense')}
                    className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      txType === 'expense' ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Pengeluaran
                  </button>
                  <button
                    type="button"
                    onClick={() => setTxType('income')}
                    className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      txType === 'income' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Pemasukan
                  </button>
                </div>

                <select
                  value={txCategory}
                  onChange={(e) => {
                    setTxCategory(e.target.value);
                    if (e.target.value !== 'Lainnya') setTxCustomCategory('');
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                >
                  {(txType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                {txCategory === 'Lainnya' && (
                  <input
                    type="text"
                    placeholder="Tulis kategori kustom (mis: Laundry, Zakat)"
                    value={txCustomCategory}
                    onChange={(e) => setTxCustomCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-teal-300 text-xs bg-teal-50/40 focus:outline-none focus:border-teal-500"
                    required
                  />
                )}

                <input
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                  required
                />

                <input
                  type="text"
                  placeholder="Keterangan (mis: Makan siang / Gaji)"
                  value={txDesc}
                  onChange={(e) => setTxDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                />

                <input
                  type="number"
                  placeholder="Nominal (Rp)"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                  required
                  min={1}
                />

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  Simpan Transaksi
                </button>
              </form>
            </section>

            <section className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-extrabold text-slate-900">Semua Riwayat Transaksi</h2>
                {transactions.length > 0 && (
                  <button
                    onClick={exportToCSV}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 text-teal-700 hover:bg-teal-100 text-xs font-bold transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV / Excel
                  </button>
                )}
              </div>
              {transactions.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">Belum ada transaksi tercatat.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] text-slate-500">
                        <th className="py-2 pr-3">Tanggal</th>
                        <th className="py-2 pr-3">Kategori</th>
                        <th className="py-2 pr-3">Keterangan</th>
                        <th className="py-2 pr-3 text-right">Nominal</th>
                        <th className="py-2 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {transactions.map((t) => (
                        <tr key={t.id}>
                          <td className="py-3 pr-3 whitespace-nowrap text-slate-500">{t.date}</td>
                          <td className="py-3 pr-3 font-medium">{t.category}</td>
                          <td className="py-3 pr-3 text-slate-600">{t.description || '-'}</td>
                          <td
                            className={`py-3 pr-3 text-right font-bold whitespace-nowrap ${
                              t.type === 'income' ? 'text-emerald-600' : 'text-rose-500'
                            }`}
                          >
                            {t.type === 'income' ? '+' : '-'}
                            {formatRp(Number(t.amount))}
                          </td>
                          <td className="py-3 text-right">
                            <button
                              onClick={() => handleDeleteTransaction(t.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 cursor-pointer"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        {/* BUDGET TAB */}
        {activeTab === 'budget' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 h-fit">
              <h2 className="text-sm font-extrabold text-slate-900 mb-4">Atur Batas Budget Bulanan</h2>
              <form onSubmit={handleSaveBudget} className="space-y-3">
                <select
                  value={budgetCategory}
                  onChange={(e) => {
                    setBudgetCategory(e.target.value);
                    if (e.target.value !== 'Lainnya') setBudgetCustomCategory('');
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                {budgetCategory === 'Lainnya' && (
                  <input
                    type="text"
                    placeholder="Tulis kategori budget kustom"
                    value={budgetCustomCategory}
                    onChange={(e) => setBudgetCustomCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-teal-300 text-xs bg-teal-50/40 focus:outline-none focus:border-teal-500"
                    required
                  />
                )}

                <input
                  type="number"
                  placeholder="Batas Maksimal (Rp)"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                  required
                  min={1}
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
                >
                  Simpan Budget
                </button>
              </form>
            </section>

            <section className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
              <h2 className="text-sm font-extrabold text-slate-900 mb-4">
                Progres Budget ({currentMonth || '-'})
              </h2>
              {budgets.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">Belum ada budget yang diatur.</p>
              ) : (
                <div className="space-y-4">
                  {budgets.map((b) => {
                    const spent = expenseByCategory[b.category] || 0;
                    const limit = Number(b.limit_amount);
                    const pct = Math.min(100, Math.round((spent / limit) * 100));
                    const isOver = spent > limit;
                    return (
                      <div key={b.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-bold text-slate-800">{b.category}</span>
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs font-bold ${isOver ? 'text-rose-600' : 'text-slate-600'}`}
                            >
                              {formatRp(spent)} / {formatRp(limit)}
                            </span>
                            <button
                              onClick={() => handleDeleteBudget(b.id)}
                              className="text-slate-400 hover:text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isOver ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-teal-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* GOALS TAB */}
        {activeTab === 'goals' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 h-fit">
              <h2 className="text-sm font-extrabold text-slate-900 mb-4">Buat Target Tabungan Baru</h2>
              <form onSubmit={handleAddGoal} className="space-y-3">
                <input
                  type="text"
                  placeholder="Nama Target (mis: Dana Darurat / Liburan)"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                  required
                />
                <input
                  type="number"
                  placeholder="Target Nominal (Rp)"
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                  required
                  min={1}
                />
                <input
                  type="date"
                  value={goalDeadline}
                  onChange={(e) => setGoalDeadline(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
                >
                  Tambah Target
                </button>
              </form>
            </section>

            <section className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
              <h2 className="text-sm font-extrabold text-slate-900 mb-4">Daftar Target Tabungan</h2>
              {goals.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">Belum ada target tabungan.</p>
              ) : (
                <div className="space-y-4">
                  {goals.map((g) => {
                    const current = Number(g.current_amount);
                    const target = Number(g.target_amount);
                    const pct = Math.min(100, Math.round((current / target) * 100));
                    return (
                      <div key={g.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-xs font-extrabold text-slate-900">{g.title}</h3>
                            {g.deadline && (
                              <p className="text-[11px] text-slate-400">Target: {g.deadline}</p>
                            )}
                          </div>
                          <button
                            onClick={() => handleDeleteGoal(g.id)}
                            className="text-slate-400 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex justify-between text-xs font-bold text-slate-600 mb-1.5">
                          <span>{formatRp(current)}</span>
                          <span>
                            {pct}% dari {formatRp(target)}
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden mb-3">
                          <div
                            className="h-full bg-indigo-500 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdateGoal(g, 50000)}
                            className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-700 text-[11px] font-bold hover:bg-emerald-200 cursor-pointer"
                          >
                            +Rp50.000
                          </button>
                          <button
                            onClick={() => handleUpdateGoal(g, 100000)}
                            className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-700 text-[11px] font-bold hover:bg-emerald-200 cursor-pointer"
                          >
                            +Rp100.000
                          </button>
                          <button
                            onClick={() => handleUpdateGoal(g, 500000)}
                            className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-700 text-[11px] font-bold hover:bg-emerald-200 cursor-pointer"
                          >
                            +Rp500.000
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* WALLETS TAB */}
        {activeTab === 'wallets' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 h-fit">
              <h2 className="text-sm font-extrabold text-slate-900 mb-4">Tambah Dompet / Akun</h2>
              <form onSubmit={handleAddWallet} className="space-y-3">
                <input
                  type="text"
                  placeholder="Nama (mis: BCA / GoPay / Tunai)"
                  value={walletName}
                  onChange={(e) => setWalletName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                  required
                />
                <select
                  value={walletType}
                  onChange={(e) => setWalletType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                >
                  {WALLET_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Saldo Saat Ini (Rp)"
                  value={walletBalance}
                  onChange={(e) => setWalletBalance(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                  required
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
                >
                  Simpan Dompet
                </button>
              </form>
            </section>

            <section className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-extrabold text-slate-900">Daftar Dompet & Rekening</h2>
                <span className="text-xs font-extrabold text-teal-700 bg-teal-50 px-3 py-1 rounded-xl">
                  Total: {formatRp(totalWalletBalance)}
                </span>
              </div>
              {wallets.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">Belum ada dompet tercatat.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {wallets.map((w) => (
                    <div
                      key={w.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md">
                          {w.type}
                        </span>
                        <h3 className="text-sm font-extrabold text-slate-900 mt-1.5">{w.name}</h3>
                        <p className="text-xs font-bold text-slate-600 mt-0.5">{formatRp(Number(w.balance))}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteWallet(w.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* DEBTS TAB */}
        {activeTab === 'debts' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 h-fit">
              <h2 className="text-sm font-extrabold text-slate-900 mb-4">Catat Utang / Piutang</h2>
              <form onSubmit={handleAddDebt} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDebtType('debt')}
                    className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      debtType === 'debt' ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Utang Saya
                  </button>
                  <button
                    type="button"
                    onClick={() => setDebtType('receivable')}
                    className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      debtType === 'receivable' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Piutang
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Nama Orang / Pihak"
                  value={debtPerson}
                  onChange={(e) => setDebtPerson(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                  required
                />
                <input
                  type="text"
                  placeholder="Catatan (mis: Pinjam untuk makan)"
                  value={debtDesc}
                  onChange={(e) => setDebtDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                />
                <input
                  type="number"
                  placeholder="Nominal (Rp)"
                  value={debtAmount}
                  onChange={(e) => setDebtAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                  required
                  min={1}
                />
                <input
                  type="date"
                  value={debtDueDate}
                  onChange={(e) => setDebtDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
                >
                  Simpan Catatan
                </button>
              </form>
            </section>

            <section className="lg:col-span-2 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">Utang Belum Lunas</p>
                  <p className="text-lg font-extrabold text-rose-500 mt-1">{formatRp(totalUnpaidDebt)}</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">Piutang Belum Dibayar</p>
                  <p className="text-lg font-extrabold text-emerald-600 mt-1">
                    {formatRp(totalUnpaidReceivable)}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
                <h2 className="text-sm font-extrabold text-slate-900 mb-4">Daftar Utang & Piutang</h2>
                {debts.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">Belum ada catatan utang/piutang.</p>
                ) : (
                  <div className="space-y-2.5">
                    {debts.map((d) => (
                      <div
                        key={d.id}
                        className={`p-3.5 rounded-xl border flex items-center justify-between ${
                          d.is_paid ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleToggleDebtPaid(d)}
                            className="cursor-pointer text-teal-600 hover:scale-110 transition"
                            title={d.is_paid ? 'Tandai Belum Lunas' : 'Tandai Lunas'}
                          >
                            {d.is_paid ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate-300" />
                            )}
                          </button>
                          <div>
                            <p
                              className={`text-xs font-bold ${
                                d.is_paid ? 'line-through text-slate-400' : 'text-slate-900'
                              }`}
                            >
                              {d.person_name}{' '}
                              <span
                                className={`ml-1 text-[10px] px-1.5 py-0.5 rounded font-bold ${
                                  d.type === 'debt'
                                    ? 'bg-rose-50 text-rose-600'
                                    : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                {d.type === 'debt' ? 'Utang' : 'Piutang'}
                              </span>
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {d.description || 'Tanpa catatan'}
                              {d.due_date ? ` • Jatuh tempo: ${d.due_date}` : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-extrabold ${
                              d.type === 'debt' ? 'text-rose-500' : 'text-emerald-600'
                            }`}
                          >
                            {formatRp(Number(d.amount))}
                          </span>
                          <button
                            onClick={() => handleDeleteDebt(d.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
      <Footer variant="light" brandName="FinFlow Pro" showSecurityNote />
    </div>
  );
}