
import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { translations } from './translations';
import { scenarios } from './scenarios';
import { Item, Language, AgeGroup, Scenario, PriorityCategory, AIFeedbackStructured, SessionMode, HistorySession, ChoiceReason, AccountSection } from './types';
import { getAIFeedback } from './services/gemini';
import { 
  Plus, Trash2, ChevronRight, Sparkles, Heart, Star, Music, Sun, Moon, Leaf, Crown, Flower2,
  BookOpen, CheckCircle2,
  Globe, Info, ArrowRight, ArrowLeft, Zap, BrainCircuit, MessageSquareQuote, Home,
  ArrowUpCircle, Coins, PlayCircle, History, Edit2, Check,
  Squirrel, Banknote, Wallet, Cloud, MoreVertical, BarChart3, X,
  Mail, Lock, LogOut, Shield, Settings, HelpCircle,
  Smile, Cat, Bird, Dog, Baby, GraduationCap, Briefcase, User,
  ShoppingBag, ShoppingCart, CreditCard, Receipt, Tag, Store, Package, PiggyBank, CircleDollarSign, HandCoins, WalletCards, BadgeDollarSign, Landmark, Calculator
} from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import Markdown from 'react-markdown';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('id');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const t = translations[lang];
  const [step, setStep] = useState(0);
  const [sessionMode, setSessionMode] = useState<SessionMode>('full');
  const [ageGroup, setAgeGroup] = useState<AgeGroup | null>(null);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [customBudget, setCustomBudget] = useState<number>(0);
  const [items, setItems] = useState<Item[]>([]);
  const [feedback, setFeedback] = useState<AIFeedbackStructured | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [history, setHistory] = useState<HistorySession[]>(() => {
    const saved = localStorage.getItem('choicely_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure all history items have a timestamp
        return parsed.map((h: any) => ({
          ...h,
          timestamp: h.timestamp || Date.now() // Fallback for old data
        }));
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [selectedHistory, setSelectedHistory] = useState<HistorySession | null>(null);
  const [showStats, setShowStats] = useState(false);
  
  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [activeAccountSection, setActiveAccountSection] = useState<AccountSection | null>(null);

  const avatars = [
    { id: 0, bg: '#FFD1DC', text: '#D63384', label: 'Rose', decoration: 'heart' },
    { id: 1, bg: '#A2D2FF', text: '#0D6EFD', label: 'Sky', decoration: 'cloud' },
    { id: 2, bg: '#B2F2BB', text: '#198754', label: 'Mint', decoration: 'leaf' },
    { id: 3, bg: '#FFF9C4', text: '#997404', label: 'Lemon', decoration: 'sun' },
    { id: 4, bg: '#E0C3FC', text: '#6610F2', label: 'Lavender', decoration: 'moon' },
    { id: 5, bg: '#FFD8B1', text: '#FD7E14', label: 'Peach', decoration: 'flower' },
    { id: 6, bg: '#D8B4FE', text: '#8B5CF6', label: 'Lilac', decoration: 'music' },
    { id: 7, bg: '#AFEEEE', text: '#0891B2', label: 'Turquoise', decoration: 'star' },
    { id: 8, bg: '#FFE4E1', text: '#E11D48', label: 'Misty', decoration: 'sparkles' },
    { id: 9, bg: '#F0FFF0', text: '#166534', label: 'Honeydew', decoration: 'smile' },
    { id: 10, bg: '#B0E0E6', text: '#0369A1', label: 'Powder', decoration: 'crown' },
    { id: 11, bg: '#FFDAB9', text: '#C2410C', label: 'Apricot', decoration: 'acorn' },
  ];

  const CuteSquirrel = ({ color, size = 24, decoration = 'heart' }: { color: string, size?: number, decoration?: string }) => (
    <div className="relative flex items-center justify-center">
      <Squirrel size={size} color={color} strokeWidth={2.5} />
      
      {/* Adorable Blush */}
      <motion.div 
        animate={{ opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute w-[20%] h-[10%] bg-pink-400/40 blur-[2px] rounded-full top-[45%] left-[25%]" 
      />
      <motion.div 
        animate={{ opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 2, repeat: Infinity, delay: 1 }}
        className="absolute w-[20%] h-[10%] bg-pink-400/40 blur-[2px] rounded-full top-[45%] right-[25%]" 
      />

      {/* Unique Decoration */}
      <motion.div
        animate={
          decoration === 'music' ? { rotate: [0, 15, -15, 0] } :
          decoration === 'sun' ? { rotate: [0, 360] } :
          { y: [0, -size * 0.2, 0], opacity: [0.6, 1, 0.6], scale: [0.8, 1.1, 0.8] }
        }
        transition={{ 
          duration: decoration === 'sun' ? 10 : 3, 
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute -top-[25%] -right-[15%]"
      >
        {decoration === 'heart' && <Heart size={size * 0.45} fill="#FF69B4" color="#FF69B4" />}
        {decoration === 'cloud' && <Cloud size={size * 0.45} fill="#FFFFFF" color="#A2D2FF" />}
        {decoration === 'leaf' && <Leaf size={size * 0.45} fill="#4ADE80" color="#166534" />}
        {decoration === 'sun' && <Sun size={size * 0.45} color="#FACC15" />}
        {decoration === 'moon' && <Moon size={size * 0.45} fill="#FEF08A" color="#CA8A04" />}
        {decoration === 'flower' && <Flower2 size={size * 0.45} color="#FB7185" />}
        {decoration === 'music' && <Music size={size * 0.45} color="#8B5CF6" />}
        {decoration === 'star' && <Star size={size * 0.45} fill="#FDE047" color="#EAB308" />}
        {decoration === 'sparkles' && <Sparkles size={size * 0.45} color="#F472B6" />}
        {decoration === 'smile' && <Smile size={size * 0.45} color="#10B981" />}
        {decoration === 'crown' && <Crown size={size * 0.45} color="#F59E0B" />}
        {decoration === 'acorn' && (
          <div className="flex flex-col items-center">
            <div className="bg-[#8B4513] rounded-t-full" style={{ width: size * 0.2, height: size * 0.1 }} />
            <div className="bg-[#CD853F] rounded-b-full shadow-sm" style={{ width: size * 0.25, height: size * 0.25 }} />
          </div>
        )}
      </motion.div>

      {/* Secondary Sparkle for everyone */}
      <motion.div
        animate={{ scale: [0, 1, 0], opacity: [0, 0.8, 0] }}
        transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
        className="absolute -bottom-[15%] -left-[10%]"
      >
        <Sparkles size={size * 0.25} color="#FFD700" />
      </motion.div>
    </div>
  );

  const stats = useMemo(() => {
    if (history.length === 0) return { safe: 0, risky: 0, total: 0, insights: [] };
    
    let safe = 0;
    let risky = 0;
    const reasonCounts: Record<string, number> = {};
    const hourCounts: Record<string, number> = { morning: 0, afternoon: 0, evening: 0 };
    
    const now = Date.now();
    const sevenDaysAgo = now - (7 * 24 * 60 * 60 * 1000);
    let recentSafe = 0;
    let recentRisky = 0;

    history.forEach(session => {
      const totalPrice = session.items.reduce((sum, item) => sum + item.price, 0);
      const needsCount = session.items.filter(i => i.priority === 'I' || i.priority === 'II').length;
      const wantsCount = session.items.filter(i => i.priority === 'III' || i.priority === 'IV').length;
      
      const isOverBudget = totalPrice > session.scenario.initialBudget;
      const isMostlyNeeds = needsCount > wantsCount;

      const isSafe = !isOverBudget && isMostlyNeeds;
      if (isSafe) safe++; else risky++;

      // Trend tracking
      if (session.timestamp > sevenDaysAgo) {
        if (isSafe) recentSafe++; else recentRisky++;
      }

      // Reason tracking
      session.items.forEach(item => {
        if (item.reason) {
          reasonCounts[item.reason] = (reasonCounts[item.reason] || 0) + 1;
        }
      });

      // Time tracking
      const date = new Date(session.timestamp);
      const hour = date.getHours();
      if (hour >= 5 && hour < 12) hourCounts.morning++;
      else if (hour >= 12 && hour < 18) hourCounts.afternoon++;
      else hourCounts.evening++;
    });

    const insights: string[] = [];

    // 1. Reason Insight
    const topReason = Object.entries(reasonCounts).sort((a, b) => b[1] - a[1])[0];
    if (topReason) {
      const reasonKey = topReason[0];
      const reasonLabel = 
        reasonKey === 'important' ? t.statsReasonImportant :
        reasonKey === 'urgent' ? t.statsReasonUrgent :
        reasonKey === 'emotional' ? t.statsReasonEmotional :
        reasonKey === 'suggested' ? t.statsReasonSuggested : t.reasonOther;
      insights.push(t.statsInsightReason.replace('{reason}', reasonLabel));
    }

    // 2. Time Insight
    const topTime = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0];
    if (topTime && topTime[1] > 0) {
      const timeLabel = 
        topTime[0] === 'morning' ? t.statsTimeMorning :
        topTime[0] === 'afternoon' ? t.statsTimeAfternoon : t.statsTimeEvening;
      insights.push(t.statsInsightTime.replace('{time}', timeLabel));
    }

    // 3. Trend Insight
    if (history.some(h => h.timestamp > sevenDaysAgo)) {
      let trend = t.statsTrendStable;
      if (recentSafe > recentRisky + 1) trend = t.statsTrendSafe;
      else if (recentRisky > recentSafe + 1) trend = t.statsTrendRisky;
      
      insights.push(t.statsInsightTrend.replace('{days}', '7').replace('{trend}', trend));
    }

    return { safe, risky, total: history.length, insights, reasonCounts, hourCounts };
  }, [history, t, lang]);

  useEffect(() => {
    localStorage.setItem('choicely_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  // Form State
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState<number>(0);
  const [newItemBenefit, setNewItemBenefit] = useState("");
  const [newItemCategory, setNewItemCategory] = useState<'need' | 'want'>('need');
  const [newItemUrgency, setNewItemUrgency] = useState<'urgent' | 'not_urgent'>('urgent');
  const [newItemReason, setNewItemReason] = useState<ChoiceReason>('important');
  const [newItemCustomReason, setNewItemCustomReason] = useState("");
  
  // Custom Scenario State
  const [customScenarioTitle, setCustomScenarioTitle] = useState("");
  const [customScenarioDesc, setCustomScenarioDesc] = useState("");
  const [customScenarioBudget, setCustomScenarioBudget] = useState<number>(1000000);

  const addItem = useCallback(() => {
    if (!newItemName.trim()) return;
    const price = isNaN(newItemPrice) ? 0 : Math.max(0, newItemPrice);
    const item: Item = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      name: newItemName.trim(),
      price: price,
      benefit: newItemBenefit.trim(),
      category: newItemCategory,
      urgency: newItemUrgency,
      reason: newItemReason,
      customReason: newItemReason === 'other' ? newItemCustomReason.trim() : undefined,
      priority: (newItemCategory === 'need' && newItemUrgency === 'urgent') ? 'I' :
                (newItemCategory === 'need' && newItemUrgency === 'not_urgent') ? 'II' :
                (newItemCategory === 'want' && newItemUrgency === 'urgent') ? 'III' : 'IV'
    };
    setItems(prev => [...prev, item]);
    setNewItemName("");
    setNewItemPrice(0);
    setNewItemBenefit("");
    setNewItemReason('important');
    setNewItemCustomReason("");
    
    // Trigger money pop effect (visual only via state if needed, but we'll use a simple motion trigger)
  }, [newItemName, newItemPrice, newItemBenefit, newItemCategory, newItemUrgency, newItemReason, newItemCustomReason]);

  const removeItem = (id: string) => setItems(prev => prev.filter(i => i.id !== id));

  const updateItemPriority = (id: string, priority: PriorityCategory) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, priority } : i));
  };

  const handleBack = () => {
    if (step === 2 || step === 1 || step === 10 || step === 12) {
      setStep(0);
    } else if (step === 3) {
      setStep(1);
    } else if (step > 0) {
      setStep(step - 1);
    }
  };

  useEffect(() => {
    // Hide initial loader
    const loader = document.getElementById('loading-screen');
    if (loader) {
      loader.style.opacity = '0';
      setTimeout(() => loader.remove(), 500);
    }
  }, []);

  const resetApp = () => {
    setStep(0);
    setAgeGroup(null);
    setScenario(null);
    setItems([]);
    setFeedback(null);
    setCustomBudget(0);
    setCustomScenarioTitle("");
    setCustomScenarioDesc("");
    setCustomScenarioBudget(1000000);
  };

  const startModule = (mode: SessionMode) => {
    setSessionMode(mode);
    if (mode === 'history') {
      if (!isLoggedIn) {
        setStep(12); // Go to account/login page
        return;
      }
      setStep(10);
    } else if (mode === 'learn') {
      // "Belajar Dulu" bypasses age selection for instant access to material
      setStep(2);
    } else {
      // "Mulai Sesi" starts with Age Selection as requested
      setStep(1);
    }
  };

  const handleSelectScenario = (s: Scenario) => {
    setScenario(s);
    setCustomBudget(s.initialBudget);
    setStep(4);
  };

  const handleSelectCustomScenario = () => {
    const budget = isNaN(customScenarioBudget) ? 1000000 : Math.max(0, customScenarioBudget);
    const title = customScenarioTitle.trim() || t.otherScenario;
    const custom: Scenario = {
      id: 'custom',
      title: { id: title, en: title },
      description: { id: customScenarioDesc.trim(), en: customScenarioDesc.trim() },
      initialBudget: budget,
      icon: "✨"
    };
    setScenario(custom);
    setCustomBudget(budget);
    setStep(4);
  };

  const handleAnalyze = async () => {
    if (!ageGroup || !scenario) return;
    setIsAnalyzing(true);
    setAnalysisError(null);
    setStep(6);
    
    try {
      const result = await getAIFeedback(items, ageGroup, lang, scenario.id, customBudget);
      
      if (!result) {
        throw new Error(lang === 'id' ? "Gagal mendapatkan analisis dari AI." : "Failed to get AI analysis.");
      }

      setFeedback(result);
      
      const newHistory: HistorySession = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
        date: new Date().toLocaleString(lang === 'id' ? 'id-ID' : 'en-US'),
        timestamp: Date.now(),
        ageGroup: ageGroup,
        scenario: scenario,
        items: [...items],
        feedback: result,
        totalSpent: items.reduce((acc, curr) => acc + curr.price, 0),
        budget: customBudget
      };
      setHistory(prev => [newHistory, ...prev]);
    } catch (error) {
      console.error("Analysis error:", error);
      setAnalysisError(lang === 'id' ? "Maaf, terjadi kesalahan saat menganalisis. Silakan coba lagi." : "Sorry, an error occurred during analysis. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const deleteHistory = (id: string) => {
    setHistory(prev => prev.filter(h => h.id !== id));
    if (selectedHistory?.id === id) setSelectedHistory(null);
  };

  const editHistory = (session: HistorySession) => {
    setAgeGroup(session.ageGroup);
    setScenario(session.scenario);
    setItems([...session.items]);
    setCustomBudget(session.budget);
    setSessionMode('full');
    setStep(4);
    setSelectedHistory(null);
  };

  const currentBudgetLeft = useMemo(() => 
    customBudget - items.reduce((acc, curr) => acc + curr.price, 0),
    [customBudget, items]
  );

  const ProgressBar = () => {
    // Show progress only for the Interactive Session
    if (sessionMode !== 'full') return null;
    
    // Relevant steps for 'full' session are 1, 3, 4, 5, 6 (skipping 2)
    const activeSteps = [1, 3, 4, 5, 6];
    return (
      <div className="relative mb-8 px-2">
        <div className="flex justify-between items-center">
          {activeSteps.map((s) => (
            <div 
              key={s} 
              className={`h-1.5 flex-1 mx-1 rounded-full transition-all duration-500 ${step >= s ? 'bg-indigo-600 shadow-[0_0_8px_rgba(79,70,229,0.4)]' : 'bg-gray-200'}`} 
            />
          ))}
        </div>
        <motion.div 
          animate={{ 
            left: `${(activeSteps.indexOf(step) / (activeSteps.length - 1)) * 100}%`,
            x: step === 6 ? '-100%' : '0%'
          }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className="absolute -top-6 transition-all duration-500"
          style={{ left: '0%' }}
        >
          <Squirrel className="w-6 h-6 text-orange-500" />
        </motion.div>
      </div>
    );
  };

  const NavigationButtons = () => (
    <div className="flex items-center gap-3 mb-6">
      <button 
        onClick={handleBack}
        className="p-3 bg-white border border-gray-100 rounded-2xl text-gray-500 hover:text-indigo-600 hover:border-indigo-100 transition-all flex items-center gap-2 text-sm font-bold shadow-sm"
      >
        <ArrowLeft className="w-4 h-4" /> {t.back}
      </button>
      <div className="h-px flex-1 bg-gray-100" />
    </div>
  );

  const transition = { type: "spring", stiffness: 300, damping: 30 };

  return (
    <div className={`min-h-screen relative overflow-hidden transition-colors duration-500 ${theme === 'dark' ? 'dark bg-[#0f1117]' : 'bg-gradient-to-b from-sky-200 via-white to-white'}`}>
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Simple Clouds */}
        <motion.div 
          animate={{ x: [-100, 100], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute top-10 left-[10%] text-white"
        >
          <Cloud className="w-24 h-24 fill-current" />
        </motion.div>
        <motion.div 
          animate={{ x: [100, -100], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute top-40 right-[20%] text-white"
        >
          <Cloud className="w-32 h-32 fill-current" />
        </motion.div>
        <motion.div 
          animate={{ x: [-50, 50], opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-20 left-[30%] text-white"
        >
          <Cloud className="w-20 h-20 fill-current" />
        </motion.div>
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            x: [0, 50, 0],
            y: [0, 30, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-200/30 blur-[100px]"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            rotate: [0, -120, 0],
            x: [0, -40, 0],
            y: [0, 60, 0]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-purple-200/30 blur-[120px]"
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            x: [0, 30, 0],
            y: [0, -50, 0]
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[10%] left-[20%] w-[40%] h-[40%] rounded-full bg-pink-200/20 blur-[100px]"
        />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#4f46e5 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }} />
      </div>

      <div className="relative z-10 pb-32 max-w-2xl mx-auto px-4 pt-6 sm:pt-10">
      {/* Global Header */}
      {step > 0 && (
        <motion.div layout className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-2 cursor-pointer" onClick={resetApp}>
            <div className="bg-indigo-600 p-2 rounded-xl shadow-lg relative">
              <Squirrel className="text-white w-5 h-5" />
              <motion.div 
                animate={{ y: [-2, 2, -2] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -top-1 -right-1"
              >
                <Coins className="w-3 h-3 text-yellow-300 fill-yellow-300" />
              </motion.div>
            </div>
            <h1 className="text-xl font-black text-indigo-950 tracking-tighter flex items-center gap-1">
              CHOICELY
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Squirrel className="w-4 h-4 text-orange-500" />
              </motion.div>
            </h1>
          </div>
          <button 
            onClick={() => setLang(lang === 'id' ? 'en' : 'id')}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl border border-gray-200 bg-white text-xs font-bold hover:shadow-md transition-all active:scale-95"
          >
            <Globe className="w-3.5 h-3.5 text-indigo-500" /> {lang.toUpperCase()}
          </button>
        </motion.div>
      )}

      <AnimatePresence mode="popLayout">
        {step === 0 && (
          <motion.div 
            key="intro"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.05 }}
            className="flex flex-col items-center justify-start min-h-[85vh] text-center pt-12 sm:pt-20"
          >
            <div className="space-y-6 flex flex-col items-center w-full px-4 mb-16 relative">
              {/* Mascot Squirrel */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mb-4 relative"
              >
                <div className="bg-orange-100 p-6 rounded-full shadow-inner relative">
                  <Squirrel className="w-20 h-20 text-orange-600" />
                  <motion.div
                    animate={{ 
                      scale: [1, 1.2, 1],
                      rotate: [0, 15, -15, 0]
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="absolute -top-2 -right-2 bg-yellow-400 p-2 rounded-full shadow-lg"
                  >
                    <Banknote className="w-6 h-6 text-green-700" />
                  </motion.div>
                </div>
                <motion.div
                  animate={{ opacity: [0, 1, 0], y: [-10, -30, -40] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute top-0 left-1/2 -translate-x-1/2 pointer-events-none"
                >
                  <Coins className="w-5 h-5 text-yellow-500" />
                </motion.div>
              </motion.div>

              {/* Floating Money/Shopping Icons */}
              <motion.div 
                animate={{ scale: [1, 1.3, 1], rotate: [0, 10, 0] }}
                transition={{ duration: 6, repeat: Infinity }}
                className="absolute -bottom-16 left-16 text-indigo-400 opacity-20"
              >
                <Tag className="w-14 h-14" />
              </motion.div>
              <motion.div 
                animate={{ x: [0, 10, 0], y: [0, -10, 0] }}
                transition={{ duration: 4.5, repeat: Infinity }}
                className="absolute top-0 right-1/4 text-green-400 opacity-10"
              >
                <Wallet className="w-12 h-12" />
              </motion.div>
              <motion.div 
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 8, repeat: Infinity }}
                className="absolute top-1/2 -right-10 text-blue-400 opacity-10"
              >
                <CreditCard className="w-12 h-12" />
              </motion.div>

              <motion.h1 
                initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                className="text-5xl sm:text-7xl md:text-8xl font-black tracking-[0.15em] uppercase drop-shadow-sm bg-gradient-to-br from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent leading-tight"
              >
                {t.welcome}
              </motion.h1>
              <motion.div className="h-1.5 bg-gradient-to-r from-pink-200 via-purple-200 to-indigo-200 rounded-full shadow-sm w-32" />
              <motion.p className="text-lg sm:text-2xl md:text-3xl font-bold text-gray-400 tracking-wider">{t.subtitle}</motion.p>
            </div>

            <div className="flex flex-col gap-4 w-full px-4">
              <button onClick={() => startModule('full')} className="group p-5 bg-white border border-indigo-100 rounded-2xl text-left hover:border-indigo-400 hover:shadow-xl transition-all flex items-center gap-5 relative overflow-hidden w-full">
                <div className="bg-indigo-500 p-3.5 rounded-xl shrink-0 group-hover:scale-110 group-hover:rotate-12 transition-transform relative">
                  <ShoppingCart className="w-7 h-7 text-white" />
                  <motion.div 
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="absolute -top-1 -right-1"
                  >
                    <Coins className="w-4 h-4 text-yellow-300" />
                  </motion.div>
                </div>
                <div>
                  <h3 className="text-lg font-black text-gray-900 leading-tight flex items-center gap-2">
                    {t.menuStartSession}
                    <BadgeDollarSign className="w-4 h-4 text-pink-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                  <p className="text-xs text-gray-500 font-medium mt-0.5">{t.menuStartSessionDesc}</p>
                </div>
              </button>

              <button onClick={() => startModule('learn')} className="group p-5 bg-white border border-green-100 rounded-2xl text-left hover:border-green-400 hover:shadow-xl transition-all flex items-center gap-5 relative overflow-hidden w-full">
                <div className="bg-green-500 p-3.5 rounded-xl shrink-0 group-hover:scale-110 group-hover:rotate-6 transition-transform relative">
                  <Landmark className="w-7 h-7 text-white" />
                  <Coins className="absolute -top-1 -left-1 w-4 h-4 text-yellow-300 fill-yellow-300" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-gray-900 leading-tight flex items-center gap-2">
                    {t.menuLearnFirst}
                    <HandCoins className="w-4 h-4 text-green-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                  <p className="text-xs text-gray-500 font-medium mt-0.5">{t.menuLearnFirstDesc}</p>
                </div>
              </button>
            </div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div key="age" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.05 }}>
            <ProgressBar />
            <NavigationButtons />
            <div className="text-center space-y-4 mb-10">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center space-y-2 mb-6"
              >
                <div className="bg-indigo-50 p-4 rounded-3xl mb-2">
                  <Squirrel className="w-12 h-12 text-indigo-600" />
                </div>
                <motion.h2 className="text-4xl sm:text-5xl font-black text-indigo-500">{t.greeting}</motion.h2>
                <motion.p className="text-sm sm:text-base font-bold text-gray-400 uppercase tracking-widest">{t.readyPrompt}</motion.p>
              </motion.div>
              <h2 className={`text-3xl font-black tracking-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{t.selectAge}</h2>
            </div>
            <div className="grid gap-3">
              {[
                { id: 'child', label: t.age811, icon: <Baby className="w-8 h-8 text-pink-400" /> },
                { id: 'teen', label: t.age1215, icon: <User className="w-8 h-8 text-purple-400" /> },
                { id: 'young_adult', label: t.age1618, icon: <GraduationCap className="w-8 h-8 text-indigo-400" /> },
                { id: 'adult', label: t.ageAdult, icon: <Briefcase className="w-8 h-8 text-orange-400" /> }
              ].map((age) => (
                <button 
                  key={age.id} 
                  onClick={() => { 
                    setAgeGroup(age.id as AgeGroup); 
                    setStep(3); // Interactive path goes to scenarios
                  }} 
                  className="flex items-center gap-4 p-5 text-left bg-white border border-gray-100 rounded-2xl hover:border-indigo-400 hover:shadow-lg transition-all group"
                >
                  <span className="p-3 bg-gray-50 rounded-xl group-hover:scale-110 transition-transform">{age.icon}</span>
                  <span className="text-lg font-bold text-gray-800 flex-1">{age.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="edu" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.05 }}>
            <NavigationButtons />
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-xl overflow-hidden relative">
              <motion.div 
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute -right-10 -bottom-10 opacity-5"
              >
                <CircleDollarSign className="w-40 h-40 text-green-600 fill-current" />
              </motion.div>
              <div className="flex items-center gap-4 mb-8 relative z-10">
                <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center shrink-0">
                  <BookOpen className="w-8 h-8 text-green-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-gray-900 leading-tight">{t.eduTitle}</h2>
                  <p className="text-sm text-gray-500 mt-1">{t.eduContent}</p>
                </div>
              </div>
              <div className="space-y-6 relative z-10">
                <div className="p-6 bg-green-50 rounded-2xl border border-green-100 relative overflow-hidden">
                  <div className="flex items-start gap-4">
                    <CheckCircle2 className="w-6 h-6 text-green-700 shrink-0 mt-1" />
                    <div><h3 className="font-black text-green-800 text-lg mb-1">{t.eduNeedsTitle}</h3><p className="text-green-700 text-sm">{t.eduNeedsDesc}</p></div>
                  </div>
                </div>
                <div className="p-6 bg-purple-50 rounded-2xl border border-purple-100 relative overflow-hidden">
                  <div className="flex items-start gap-4">
                    <ShoppingCart className="w-6 h-6 text-purple-700 shrink-0 mt-1" />
                    <div><h3 className="font-black text-purple-800 text-lg mb-1">{t.eduWantsTitle}</h3><p className="text-purple-700 text-sm">{t.eduWantsDesc}</p></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-8">
              <button onClick={() => setStep(0)} className="py-5 bg-white border border-indigo-100 text-indigo-600 rounded-xl font-bold shadow-sm flex items-center justify-center gap-2 transition-all hover:bg-indigo-50"><Home className="w-5 h-5" /> {t.backToHome}</button>
              <button onClick={() => startModule('full')} className="py-5 bg-indigo-600 text-white rounded-xl font-bold shadow-xl flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-95">{t.menuStartSession} <ArrowRight className="w-5 h-5" /></button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="scenarios" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.05 }}>
            <ProgressBar />
            <NavigationButtons />
            <div className="flex items-center gap-4 mb-6 relative">
              <h2 className="text-2xl font-black text-gray-900">{t.scenarioTitle}</h2>
              <motion.div 
                animate={{ rotate: [0, 20, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -right-2 -top-4"
              >
                <Store className="w-8 h-8 text-pink-300" />
              </motion.div>
            </div>
            <div className="grid gap-4">
              {scenarios.map((s) => (
                <button key={s.id} onClick={() => handleSelectScenario(s)} className={`p-5 text-left rounded-2xl border transition-all flex items-center gap-5 group ${scenario?.id === s.id ? 'border-indigo-600 bg-indigo-50' : 'border-gray-100 bg-white hover:border-indigo-300'}`}>
                  <span className="text-3xl p-3 bg-gray-50 rounded-xl group-hover:bg-indigo-50">{s.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-black text-lg text-gray-900 mb-0.5">{s.title[lang]}</h3>
                    <p className="text-gray-500 text-xs">{s.description[lang]}</p>
                  </div>
                </button>
              ))}
              
              {/* Custom Scenario Option */}
              <div className={`p-5 rounded-2xl border shadow-sm space-y-4 ${theme === 'dark' ? 'bg-[#1c2128] border-gray-700' : 'bg-white border-gray-100'}`}>
                <div className="flex items-center gap-4 mb-2">
                  <span className="text-2xl p-2.5 bg-indigo-50 rounded-xl">✨</span>
                  <h3 className={`font-black text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{t.otherScenario}</h3>
                </div>
                <div className="space-y-3">
                  <input 
                    placeholder={t.scenarioCustomTitle} 
                    value={customScenarioTitle} 
                    onChange={(e) => setCustomScenarioTitle(e.target.value)}
                    className={`w-full p-3 rounded-xl border border-transparent focus:border-indigo-500 outline-none font-bold text-sm ${theme === 'dark' ? 'bg-[#0d1117] text-white' : 'bg-gray-50 text-gray-700'}`}
                  />
                  <input 
                    placeholder={t.scenarioCustomDesc} 
                    value={customScenarioDesc} 
                    onChange={(e) => setCustomScenarioDesc(e.target.value)}
                    className={`w-full p-3 rounded-xl border border-transparent focus:border-indigo-500 outline-none font-bold text-sm ${theme === 'dark' ? 'bg-[#0d1117] text-white' : 'bg-gray-50 text-gray-700'}`}
                  />
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2 mb-1 block">{t.scenarioCustomBudget}</label>
                      <input 
                        type="number" 
                        value={customScenarioBudget} 
                        onChange={(e) => setCustomScenarioBudget(Number(e.target.value))}
                        className={`w-full p-3 rounded-xl border border-transparent focus:border-indigo-500 outline-none font-bold text-sm ${theme === 'dark' ? 'bg-[#0d1117] text-white' : 'bg-gray-50 text-gray-700'}`}
                      />
                    </div>
                    <button 
                      onClick={handleSelectCustomScenario}
                      className="mt-5 p-3 bg-indigo-600 text-white rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all"
                    >
                      <ArrowRight className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </div>
              
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div key="items" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.05 }} className="pb-32">
            <ProgressBar />
            <NavigationButtons />
            <div className="sticky top-4 z-20 mb-8">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <div className={`flex items-center justify-between p-4 rounded-3xl border shadow-xl ${theme === 'dark' ? 'bg-[#1c2128]/90 backdrop-blur-md border-gray-700' : 'bg-white/80 backdrop-blur-md border-gray-100'}`}>
                    <div className="flex flex-col flex-1 mr-4 relative">
                      <motion.div 
                        animate={{ y: [-2, 2, -2] }}
                        transition={{ duration: 2.5, repeat: Infinity }}
                        className="absolute -right-2 -top-2 opacity-20"
                      >
                        <Coins className="w-8 h-8 text-yellow-500" />
                      </motion.div>
                      <span className={`text-[10px] font-black uppercase tracking-[0.2em] relative z-10 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-400'}`}>{t.budgetLeft}</span>
                      <div className="flex items-center gap-2">
                        {isEditingBudget ? (
                          <div className="flex items-center gap-2 w-full">
                            <input 
                              type="number" 
                              value={customBudget} 
                              onChange={(e) => setCustomBudget(Number(e.target.value))}
                              className={`text-xl font-black outline-none w-full px-2 py-1 rounded-lg ${theme === 'dark' ? 'bg-[#0d1117] text-indigo-400 border-b-2 border-indigo-500' : 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600'}`}
                              autoFocus
                              onBlur={() => setIsEditingBudget(false)}
                              onKeyDown={(e) => e.key === 'Enter' && setIsEditingBudget(false)}
                            />
                            <button onClick={() => setIsEditingBudget(false)} className="p-2 bg-indigo-600 text-white rounded-xl shadow-md">
                              <Check className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className={`text-2xl font-black ${currentBudgetLeft < 0 ? 'text-red-500' : (theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600')}`}>
                              {new Intl.NumberFormat(lang === 'id' ? 'id-ID' : 'en-US', { style: 'currency', currency: lang === 'id' ? 'IDR' : 'USD', maximumFractionDigits: 0 }).format(currentBudgetLeft)}
                            </div>
                            <button onClick={() => setIsEditingBudget(true)} className={`p-1.5 rounded-lg transition-all ${theme === 'dark' ? 'text-gray-500 hover:text-indigo-400 hover:bg-gray-800' : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50'}`}>
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className={`p-6 rounded-[2rem] border shadow-sm mb-8 relative overflow-hidden ${theme === 'dark' ? 'bg-[#1c2128] border-gray-700' : 'bg-white border-gray-100'}`}>
              <AnimatePresence>
                {items.length > 0 && (
                  <motion.div
                    key={items.length}
                    initial={{ y: 20, opacity: 0, scale: 0.5 }}
                    animate={{ y: -40, opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute right-10 top-10 pointer-events-none z-50"
                  >
                    <Banknote className="w-10 h-10 text-green-500" />
                  </motion.div>
                )}
              </AnimatePresence>
              <motion.div 
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -right-2 -top-2 opacity-10"
              >
                <ShoppingBag className="w-16 h-16 text-indigo-600" />
              </motion.div>
              <div className="flex items-center justify-between mb-6">
                <h3 className={`text-sm font-black uppercase tracking-widest flex items-center gap-2 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-400'}`}><Plus className="w-4 h-4" /> {t.addItem}</h3>
              </div>
              <div className="space-y-4">
                <input placeholder={t.itemName} value={newItemName} onChange={(e) => setNewItemName(e.target.value)} className={`w-full p-3 rounded-xl border border-transparent focus:border-indigo-500 outline-none font-bold text-sm ${theme === 'dark' ? 'bg-[#0d1117] text-white' : 'bg-gray-50 text-gray-700'}`} />
                <div className="grid grid-cols-2 gap-4">
                  <input type="number" placeholder={t.itemPrice} value={newItemPrice || ""} onChange={(e) => setNewItemPrice(Number(e.target.value))} className={`w-full p-3 rounded-xl border border-transparent focus:border-indigo-500 outline-none font-bold text-sm ${theme === 'dark' ? 'bg-[#0d1117] text-white' : 'bg-gray-50 text-gray-700'}`} />
                  <input placeholder={t.itemBenefit} value={newItemBenefit} onChange={(e) => setNewItemBenefit(e.target.value)} className={`w-full p-3 rounded-xl border border-transparent focus:border-indigo-500 outline-none font-bold text-sm ${theme === 'dark' ? 'bg-[#0d1117] text-white' : 'bg-gray-50 text-gray-700'}`} />
                </div>
                <div className="flex gap-3">
                   <button onClick={() => setNewItemCategory('need')} className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${newItemCategory === 'need' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-400'}`}>{t.isNeed}</button>
                   <button onClick={() => setNewItemCategory('want')} className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${newItemCategory === 'want' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-400'}`}>{t.isWant}</button>
                </div>
                <div className="flex gap-3">
                   <button onClick={() => setNewItemUrgency('urgent')} className={`flex-1 py-3 rounded-xl text-[10px] font-black transition-all ${newItemUrgency === 'urgent' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-400'}`}>{t.isUrgent}</button>
                   <button onClick={() => setNewItemUrgency('not_urgent')} className={`flex-1 py-3 rounded-xl text-[10px] font-black transition-all ${newItemUrgency === 'not_urgent' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}>{t.isNotUrgent}</button>
                </div>

                {/* Choice Reason Section - Now in its own card-like container */}
                <div className={`p-6 rounded-[2rem] border ${theme === 'dark' ? 'bg-[#0d1117] border-gray-800' : 'bg-gray-50 border-gray-100'} space-y-3`}>
                  <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-400'}`}>{t.choiceReasonTitle}</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'important', label: t.reasonImportant },
                      { id: 'urgent', label: t.reasonUrgent },
                      { id: 'emotional', label: t.reasonEmotional },
                      { id: 'suggested', label: t.reasonSuggested },
                      { id: 'other', label: t.reasonOther }
                    ].map((r) => (
                      <button 
                        key={r.id} 
                        onClick={() => setNewItemReason(r.id as ChoiceReason)}
                        className={`p-2.5 rounded-xl text-[10px] font-bold border transition-all ${newItemReason === r.id ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : (theme === 'dark' ? 'bg-[#1c2128] text-gray-100 border-gray-700 hover:border-indigo-500' : 'bg-white text-gray-500 border-gray-100 hover:border-indigo-200')}`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                  {newItemReason === 'other' && (
                    <motion.input 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      placeholder={t.customReasonPlaceholder}
                      value={newItemCustomReason}
                      onChange={(e) => setNewItemCustomReason(e.target.value)}
                      className={`w-full p-3 rounded-xl border border-transparent focus:border-indigo-500 outline-none font-bold text-sm ${theme === 'dark' ? 'bg-[#1c2128] text-white' : 'bg-white text-gray-700'}`}
                    />
                  )}
                </div>

                <button onClick={addItem} disabled={!newItemName} className={`w-full py-4 rounded-xl font-black transition-all ${theme === 'dark' ? 'bg-indigo-900/30 text-indigo-400 hover:bg-indigo-600 hover:text-white' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white'}`}>{t.addBtn}</button>
              </div>
            </div>
            <div className="grid gap-3">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div 
                    layout 
                    key={item.id} 
                    initial={{ opacity: 0, scale: 0.95 }} 
                    animate={{ opacity: 1, scale: 1 }} 
                    exit={{ opacity: 0, scale: 0.95 }} 
                    transition={{ duration: 0.05 }}
                    className={`p-5 rounded-3xl border flex items-center justify-between ${theme === 'dark' ? 'bg-[#1c2128] border-gray-700' : 'bg-white border-gray-100'}`}
                  >
                    <div className="flex-1">
                      <h4 className={`font-black ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>{item.name}</h4>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className={`text-[8px] font-black px-2 py-1 rounded-lg uppercase ${item.category === 'need' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'}`}>{item.category === 'need' ? t.isNeed : t.isWant}</span>
                        {item.reason && (
                          <span className="text-[8px] font-black px-2 py-1 rounded-lg uppercase bg-indigo-100 text-indigo-700">
                            {item.reason === 'important' ? t.reasonImportant :
                             item.reason === 'urgent' ? t.reasonUrgent :
                             item.reason === 'emotional' ? t.reasonEmotional :
                             item.reason === 'suggested' ? t.reasonSuggested :
                             item.customReason || t.reasonOther}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4"><span className={`font-black text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{new Intl.NumberFormat().format(item.price)}</span><button onClick={() => removeItem(item.id)} className="p-2.5 bg-red-50 text-red-400 rounded-xl hover:bg-red-500 hover:text-white"><Trash2 className="w-4 h-4" /></button></div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            
            {/* Next Button - Moved to bottom and made more strategic */}
            <motion.button 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              disabled={items.length === 0} 
              onClick={() => setStep(5)} 
              className={`w-full py-6 rounded-[2rem] font-black text-lg transition-all shadow-2xl flex items-center justify-center gap-3 ${items.length > 0 ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-[1.02]' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
            >
              {lang === 'id' ? 'Lanjut ke Kuadran' : 'Continue to Quadrant'}
              <ArrowRight className="w-6 h-6" />
            </motion.button>
          </motion.div>
        )}

        {step === 5 && (
          <motion.div key="matrix" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.05 }} className="pb-10">
            <ProgressBar />
            <div className="flex flex-col mb-8">
                <h2 className="text-2xl font-black text-gray-900">{t.matrixTitle}</h2>
                <p className="text-xs text-gray-500 font-bold mt-1 uppercase tracking-wider">Tinjau kembali prioritas belanjamu</p>
            </div>
            <div className="flex items-center justify-between mb-4">
                <div className={`px-4 py-2 rounded-xl text-xs font-black ${currentBudgetLeft < 0 ? 'bg-red-50 text-red-600' : 'bg-indigo-50 text-indigo-600'}`}>
                   {lang === 'id' ? 'Sisa:' : 'Left:'} {new Intl.NumberFormat().format(currentBudgetLeft)}
                </div>
            </div>
            <LayoutGroup>
              <div className="grid grid-cols-2 gap-4 h-[600px]">
                {[
                  { id: 'I', title: t.quadrant1, desc: t.quadrant1Desc, color: 'border-red-200 bg-red-50/50', accent: 'bg-red-500' },
                  { id: 'II', title: t.quadrant2, desc: t.quadrant2Desc, color: 'border-blue-200 bg-blue-50/50', accent: 'bg-blue-500' },
                  { id: 'III', title: t.quadrant3, desc: t.quadrant3Desc, color: 'border-orange-200 bg-orange-50/50', accent: 'bg-orange-500' },
                  { id: 'IV', title: t.quadrant4, desc: t.quadrant4Desc, color: 'border-gray-200 bg-gray-50/50', accent: 'bg-gray-400' }
                ].map((quad) => (
                  <div key={quad.id} className={`p-4 rounded-[2rem] border-2 ${quad.color} flex flex-col transition-all hover:bg-white relative overflow-hidden`}>
                    <div className="flex flex-col gap-1 mb-4 relative z-10">
                      <div className="flex items-center gap-2">
                        <span className={`w-5 h-5 flex items-center justify-center rounded-lg ${quad.accent} text-[10px] text-white font-black`}>{quad.id}</span>
                        <h3 className="font-black text-[10px] sm:text-[11px] uppercase text-gray-900 tracking-tighter">{quad.title}</h3>
                      </div>
                      <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">{quad.desc}</p>
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar">
                      <AnimatePresence mode="popLayout">
                        {items.filter(i => i.priority === quad.id).map(item => (
                          <motion.div layoutId={item.id} key={item.id} transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-2">
                            <span className="text-[11px] font-black text-gray-800 truncate">{item.name}</span>
                            <div className="flex justify-between items-center">
                              <span className="text-[9px] text-gray-400 font-bold">{new Intl.NumberFormat().format(item.price)}</span>
                              <select value={item.priority} onChange={(e) => updateItemPriority(item.id, e.target.value as PriorityCategory)} className="bg-gray-100 p-1 rounded-lg text-[9px] outline-none">
                                <option value="I">Q1</option><option value="II">Q2</option><option value="III">Q3</option><option value="IV">Q4</option>
                              </select>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                ))}
              </div>
            </LayoutGroup>
            <button onClick={handleAnalyze} className="w-full mt-10 py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-xl flex items-center justify-center gap-2 group">
              {t.analyze} 
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <Calculator className="w-5 h-5 text-pink-300" />
              </motion.div>
            </button>
          </motion.div>
        )}

        {step === 6 && (
          <motion.div key="feedback" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.05 }} className="space-y-6 pb-12">
            <ProgressBar />
            <NavigationButtons />
            {isAnalyzing ? (
              <div className={`p-24 rounded-[2.5rem] border flex flex-col items-center justify-center space-y-8 relative overflow-hidden min-h-[400px] ${theme === 'dark' ? 'bg-[#161b22] border-gray-800' : 'bg-white border-gray-100 shadow-xl'}`}>
                <motion.div 
                  animate={{ 
                    y: [0, -20, 0],
                    rotate: [0, 5, -5, 0],
                    scale: [1, 1.05, 1]
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="relative"
                >
                  <div className="absolute inset-0 bg-orange-400/20 blur-3xl rounded-full" />
                  <Squirrel className="w-48 h-48 text-orange-500 relative z-10" />
                </motion.div>
                <div className="flex flex-col items-center gap-4 relative z-10">
                  <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin shadow-lg" />
                  <div className="flex items-center gap-2">
                    <Banknote className="w-5 h-5 text-green-500 animate-bounce" />
                    <p className={`font-black uppercase text-sm tracking-[0.2em] ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>
                      {lang === 'id' ? 'Si Tupai sedang menghitung...' : 'Squirrel is calculating...'}
                    </p>
                  </div>
                </div>
              </div>
            ) : analysisError ? (
              <div className="bg-white p-12 rounded-2xl text-center border border-red-100 space-y-6">
                <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                  <Zap className="w-10 h-10 text-red-500" />
                </div>
                <p className="text-red-600 font-bold">{analysisError}</p>
                <button 
                  onClick={handleAnalyze} 
                  className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-black shadow-lg"
                >
                  {lang === 'id' ? 'Coba Lagi' : 'Try Again'}
                </button>
              </div>
            ) : feedback && (
              <div className="space-y-6">
                <div className="flex items-center gap-4 bg-indigo-600 p-6 rounded-2xl text-white shadow-xl relative overflow-hidden">
                  <motion.div 
                    animate={{ 
                      scale: [1, 1.1, 1],
                      y: [0, -10, 0]
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20 pointer-events-none"
                  >
                    <Squirrel className="w-32 h-32" />
                  </motion.div>
                  <motion.div
                    animate={{ y: [0, -100], opacity: [0, 1, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute left-10 top-0 opacity-30"
                  >
                    <Banknote className="w-8 h-8" />
                  </motion.div>
                  <div className="relative z-10 w-full text-center">
                    <h3 className="text-xl font-black">Hasil Analisis Si Tupai</h3>
                    <p className="text-indigo-100 text-sm">Tupai sudah mengecek semua pilihanmu!</p>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xl relative overflow-hidden">
                  <motion.div className="absolute -right-2 -top-2 opacity-5">
                    <Zap className="w-20 h-20" />
                  </motion.div>
                  <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center gap-2 relative z-10"><Zap className="text-red-500" /> {t.consequencesTitle}</h3>
                  <div className="text-gray-600 font-medium leading-relaxed relative z-10 prose prose-sm max-w-none">
                    <Markdown>{feedback.consequences}</Markdown>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xl relative overflow-hidden">
                  <motion.div className="absolute -right-2 -top-2 opacity-5">
                    <BrainCircuit className="w-20 h-20" />
                  </motion.div>
                  <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center gap-2 relative z-10"><BrainCircuit className="text-indigo-500" /> {t.suggestionsTitle}</h3>
                  <div className="text-gray-600 font-medium leading-relaxed relative z-10 prose prose-sm max-w-none">
                    <Markdown>{feedback.suggestions}</Markdown>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xl relative overflow-hidden">
                  <motion.div className="absolute -right-2 -top-2 opacity-5">
                    <MessageSquareQuote className="w-20 h-20" />
                  </motion.div>
                  <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center gap-2 relative z-10"><MessageSquareQuote className="text-orange-500" /> {t.reflectionTitle}</h3>
                  <div className="space-y-4 relative z-10">
                    {feedback.reflectionQuestions.map((q, idx) => (
                      <div key={idx} className="p-4 bg-orange-50 rounded-xl border border-orange-100 text-orange-900 font-bold text-sm italic">
                        "{q}"
                      </div>
                    ))}
                  </div>
                </div>
                <button onClick={resetApp} className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-xl flex items-center justify-center gap-2"><Home className="w-5 h-5" /> {t.backToHome}</button>
              </div>
            )}
          </motion.div>
        )}

        {(step === 10 || step === 11) && (
          <motion.div key="account-hub" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.05 }} className="pb-12">
            {activeAccountSection ? (
              <div className="space-y-6">
                <div className="flex items-center gap-4 mb-4">
                  <button 
                    onClick={() => {
                      if (selectedHistory) setSelectedHistory(null);
                      else setActiveAccountSection(null);
                    }} 
                    className={`p-3 rounded-2xl shadow-sm border transition-all ${theme === 'dark' ? 'bg-[#161b22] border-gray-800 text-white' : 'bg-white border-gray-100 text-gray-900'}`}
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <h2 className={`text-xl font-black uppercase tracking-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {activeAccountSection === 'profile' && t.profile}
                    {activeAccountSection === 'history' && t.menuHistory}
                    {activeAccountSection === 'stats' && t.choiceStats}
                    {activeAccountSection === 'login' && t.loginMenu}
                  </h2>
                </div>

                {/* Login Section */}
                {activeAccountSection === 'login' && (
                  <div className={`${theme === 'dark' ? 'bg-[#161b22] border-gray-800' : 'bg-white border-gray-100'} p-8 rounded-[2.5rem] border shadow-2xl relative overflow-hidden`}>
                    <div className="text-center mb-8">
                      <h3 className={`text-xl font-black mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{authMode === 'login' ? t.welcomeBack : t.createAccount}</h3>
                      <p className="text-gray-400 text-xs font-bold px-4 leading-relaxed">{t.loginDesc}</p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{t.email}</label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                          <input 
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="sandra@example.com"
                            className={`w-full pl-12 pr-4 py-4 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none transition-all font-bold ${theme === 'dark' ? 'bg-[#0d1117] text-white focus:bg-[#1c2128]' : 'bg-gray-50 text-gray-700 focus:bg-white'}`}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{t.password}</label>
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                          <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className={`w-full pl-12 pr-4 py-4 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none transition-all font-bold ${theme === 'dark' ? 'bg-[#0d1117] text-white focus:bg-[#1c2128]' : 'bg-gray-50 text-gray-700 focus:bg-white'}`}
                          />
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          if (email && password) {
                            setIsLoggedIn(true);
                            setActiveAccountSection('profile');
                          }
                        }}
                        className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-xl hover:bg-indigo-700 transition-all active:scale-95 mt-4"
                      >
                        {authMode === 'login' ? t.login : t.register}
                      </button>

                      <p className="text-center text-sm font-bold text-gray-400 mt-6">
                        {authMode === 'login' ? t.noAccount : t.haveAccount}{' '}
                        <button 
                          onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                          className="text-indigo-600 hover:underline"
                        >
                          {authMode === 'login' ? t.register : t.login}
                        </button>
                      </p>
                    </div>
                  </div>
                )}

                {/* Profile Section */}
                {activeAccountSection === 'profile' && (
                  <div className="space-y-6">
                    {/* Profile Editor (Always Visible) */}
                    <div className={`${theme === 'dark' ? 'bg-[#161b22] border-gray-800' : 'bg-white border-gray-100'} p-8 rounded-[2.5rem] border shadow-2xl relative overflow-hidden`}>
                      <div className="absolute -right-10 -top-10 opacity-5">
                        <User className="w-40 h-40 text-indigo-600" />
                      </div>
                      
                      <div className="flex flex-col items-center text-center relative z-10 mb-8">
                        <div 
                          className={`w-32 h-32 rounded-full flex items-center justify-center text-5xl shadow-2xl mb-6 border-4 ${theme === 'dark' ? 'border-gray-800' : 'border-white'}`}
                          style={{ backgroundColor: avatars[selectedAvatar].bg, color: avatars[selectedAvatar].text }}
                        >
                          <CuteSquirrel color={avatars[selectedAvatar].text} size={64} decoration={avatars[selectedAvatar].decoration} />
                        </div>
                        
                        <div className="w-full max-w-xs space-y-2">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{t.nicknameLabel}</label>
                          <input 
                            type="text" 
                            value={nickname}
                            onChange={(e) => setNickname(e.target.value)}
                            placeholder={t.nicknamePlaceholder}
                            className={`w-full px-4 py-3 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none transition-all font-bold text-center ${theme === 'dark' ? 'bg-[#0d1117] text-white' : 'bg-gray-50 text-gray-700'}`}
                          />
                        </div>
                      </div>

                      <div className="space-y-4 relative z-10">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{t.selectAvatar}</label>
                        <div className="grid grid-cols-6 gap-2">
                          {avatars.map((av) => (
                            <button
                              key={av.id}
                              onClick={() => setSelectedAvatar(av.id)}
                              style={{ backgroundColor: av.bg }}
                              className={`w-full aspect-square rounded-2xl flex items-center justify-center transition-all ${selectedAvatar === av.id ? 'ring-4 ring-indigo-500 scale-110 shadow-xl z-10' : 'opacity-70 hover:opacity-100 hover:scale-105'}`}
                            >
                              <CuteSquirrel color={av.text} size={28} decoration={av.decoration} />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* History Section */}
                {activeAccountSection === 'history' && (
                  selectedHistory ? (
                    <div className="space-y-6">
                      <div className="flex gap-3">
                        <button 
                          onClick={() => editHistory(selectedHistory)}
                          className="flex-1 py-4 bg-indigo-600 text-white rounded-xl font-black flex items-center justify-center gap-2 shadow-lg hover:bg-indigo-700 transition-all active:scale-95"
                        >
                          <Edit2 className="w-5 h-5" /> {t.edit}
                        </button>
                        <button 
                          onClick={() => deleteHistory(selectedHistory.id)}
                          className="flex-1 py-4 bg-red-600 text-white rounded-xl font-black flex items-center justify-center gap-2 shadow-lg hover:bg-red-700 transition-all active:scale-95"
                        >
                          <Trash2 className="w-5 h-5" /> {t.delete}
                        </button>
                      </div>
                      <div className={`${theme === 'dark' ? 'bg-[#161b22] border-gray-800' : 'bg-white border-gray-100'} p-8 rounded-2xl border shadow-xl`}>
                        <div className="flex items-center justify-between mb-6">
                          <h3 className={`text-xl font-black flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{selectedHistory.scenario.icon} {selectedHistory.scenario.title[lang]}</h3>
                          <span className="text-xs font-bold text-gray-400">{selectedHistory.date}</span>
                        </div>
                        <div className="space-y-3">
                          {selectedHistory.items.map(item => (
                            <div key={item.id} className={`flex flex-col p-3 rounded-xl space-y-1 ${theme === 'dark' ? 'bg-[#0d1117]' : 'bg-gray-50'}`}>
                              <div className="flex justify-between items-center">
                                <span className={`font-bold text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'}`}>{item.name}</span>
                                <span className="text-xs font-black text-indigo-600">{new Intl.NumberFormat().format(item.price)}</span>
                              </div>
                              {item.reason && (
                                <span className="text-[9px] font-bold text-gray-400 italic">
                                  {lang === 'id' ? 'Alasan: ' : 'Reason: '}
                                  {item.reason === 'important' ? t.reasonImportant :
                                   item.reason === 'urgent' ? t.reasonUrgent :
                                   item.reason === 'emotional' ? t.reasonEmotional :
                                   item.reason === 'suggested' ? t.reasonSuggested :
                                   item.customReason || t.reasonOther}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className={`${theme === 'dark' ? 'bg-[#161b22] border-gray-800' : 'bg-white border-gray-100'} p-8 rounded-2xl border shadow-xl relative overflow-hidden`}>
                        <motion.div className="absolute -right-2 -top-2 opacity-5">
                          <Zap className={`w-20 h-20 ${theme === 'dark' ? 'text-white' : 'text-black'}`} />
                        </motion.div>
                        <h3 className={`text-lg font-black mb-4 flex items-center gap-2 relative z-10 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}><Zap className="text-red-500 w-5 h-5" /> {t.consequencesTitle}</h3>
                        <p className={`text-sm font-medium leading-relaxed relative z-10 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{selectedHistory.feedback.consequences}</p>
                      </div>
                      <div className={`${theme === 'dark' ? 'bg-[#161b22] border-gray-800' : 'bg-white border-gray-100'} p-8 rounded-2xl border shadow-xl relative overflow-hidden`}>
                        <motion.div className="absolute -right-2 -top-2 opacity-5">
                          <BrainCircuit className={`w-20 h-20 ${theme === 'dark' ? 'text-white' : 'text-black'}`} />
                        </motion.div>
                        <h3 className={`text-lg font-black mb-4 flex items-center gap-2 relative z-10 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}><BrainCircuit className="text-indigo-500 w-5 h-5" /> {t.suggestionsTitle}</h3>
                        <p className={`text-sm font-medium leading-relaxed relative z-10 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{selectedHistory.feedback.suggestions}</p>
                      </div>
                      <button onClick={() => setSelectedHistory(null)} className={`w-full py-5 rounded-2xl font-black transition-all ${theme === 'dark' ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}>{t.back}</button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {history.length === 0 ? (
                        <div className={`${theme === 'dark' ? 'bg-[#161b22] border-gray-800' : 'bg-white border-gray-100'} p-12 rounded-2xl text-center border shadow-sm relative overflow-hidden`}>
                          <motion.div 
                            animate={{ rotate: [0, 10, -10, 0] }}
                            transition={{ duration: 5, repeat: Infinity }}
                            className="absolute -left-4 -bottom-4 opacity-5"
                          >
                            <PiggyBank className={`w-32 h-32 ${theme === 'dark' ? 'text-white' : 'text-black'}`} />
                          </motion.div>
                          <div className="relative z-10">
                            <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
                              <History className={`w-12 h-12 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-200'}`} />
                            </div>
                            <p className="text-gray-400 font-black uppercase text-xs tracking-widest">{t.emptyHistory}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="grid gap-4">
                          {history.map((session) => (
                            <motion.button 
                              key={session.id} 
                              onClick={() => setSelectedHistory(session)}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              className={`p-6 rounded-3xl border shadow-sm flex items-center justify-between text-left transition-all hover:shadow-md group ${theme === 'dark' ? 'bg-[#161b22] border-gray-800' : 'bg-white border-gray-100'}`}
                            >
                              <div className="flex items-center gap-4">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl transition-all ${theme === 'dark' ? 'bg-gray-800 group-hover:bg-indigo-600 group-hover:text-white' : 'bg-indigo-50 group-hover:bg-indigo-600 group-hover:text-white'}`}>
                                  {session.scenario.icon}
                                </div>
                                <div>
                                  <h4 className={`font-black transition-colors ${theme === 'dark' ? 'text-gray-200 group-hover:text-indigo-400' : 'text-gray-900 group-hover:text-indigo-600'}`}>{session.scenario.title[lang]}</h4>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{session.date}</p>
                                </div>
                              </div>
                              <ChevronRight className={`w-5 h-5 transition-all ${theme === 'dark' ? 'text-gray-700 group-hover:text-indigo-400' : 'text-gray-300 group-hover:text-indigo-600'}`} />
                            </motion.button>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                )}

                {/* Statistics Section */}
                {activeAccountSection === 'stats' && (
                  !isLoggedIn ? (
                    <div className={`${theme === 'dark' ? 'bg-[#161b22] border-gray-800' : 'bg-white border-gray-100'} p-12 rounded-[2.5rem] border shadow-2xl text-center space-y-6`}>
                      <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto">
                        <Lock className="w-10 h-10 text-indigo-600" />
                      </div>
                      <div className="space-y-2">
                        <h3 className={`text-xl font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{t.loginRequired}</h3>
                        <p className="text-gray-400 text-sm font-bold leading-relaxed">{t.loginToSeeHistory}</p>
                      </div>
                      <button 
                        onClick={() => setActiveAccountSection('login')}
                        className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl hover:bg-indigo-700 transition-all active:scale-95"
                      >
                        {t.login}
                      </button>
                    </div>
                  ) : (
                    <div className={`${theme === 'dark' ? 'bg-[#161b22] border-gray-800' : 'bg-white border-gray-100'} p-8 rounded-[2.5rem] border shadow-2xl relative overflow-hidden`}>
                      <div className="absolute -right-10 -top-10 opacity-5">
                        <BarChart3 className="w-40 h-40 text-indigo-600" />
                      </div>
                      
                      <div className="relative z-10 text-center mb-10">
                        <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                          <Sparkles className="w-10 h-10 text-indigo-600" />
                        </div>
                        <h3 className={`text-2xl font-black mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{t.statsTitle}</h3>
                        <p className="text-gray-500 text-sm font-medium leading-relaxed">{t.statsDesc}</p>
                      </div>

                      <div className="space-y-8 relative z-10">
                        {stats.total > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                            {/* Pie Chart: Safe vs Risky */}
                            <div className={`p-6 rounded-3xl border ${theme === 'dark' ? 'bg-[#0d1117] border-gray-800' : 'bg-gray-50 border-gray-100'}`}>
                              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">{lang === 'id' ? 'Distribusi Keputusan' : 'Decision Distribution'}</h4>
                              <div className="h-[180px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                  <PieChart>
                                    <Pie
                                      data={[
                                        { name: t.safeChoice, value: stats.safe },
                                        { name: t.riskyChoice, value: stats.risky }
                                      ]}
                                      cx="50%"
                                      cy="50%"
                                      innerRadius={50}
                                      outerRadius={70}
                                      paddingAngle={5}
                                      dataKey="value"
                                    >
                                      <Cell fill="#22c55e" />
                                      <Cell fill="#ef4444" />
                                    </Pie>
                                    <Tooltip 
                                      contentStyle={{ 
                                        borderRadius: '12px', 
                                        border: 'none', 
                                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                        fontSize: '10px',
                                        fontWeight: 'bold'
                                      }} 
                                    />
                                  </PieChart>
                                </ResponsiveContainer>
                              </div>
                              <div className="flex justify-center gap-4 mt-2">
                                <div className="flex items-center gap-1.5">
                                  <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                                  <span className="text-[9px] font-black text-gray-500 uppercase">{t.safeChoice}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                                  <span className="text-[9px] font-black text-gray-500 uppercase">{t.riskyChoice}</span>
                                </div>
                              </div>
                            </div>

                            {/* Bar Chart: Reasons */}
                            <div className={`p-6 rounded-3xl border ${theme === 'dark' ? 'bg-[#0d1117] border-gray-800' : 'bg-gray-50 border-gray-100'}`}>
                              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">{lang === 'id' ? 'Alasan Memilih' : 'Choice Reasons'}</h4>
                              <div className="h-[180px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                  <BarChart
                                    data={Object.entries(stats.reasonCounts).map(([key, value]) => ({
                                      name: key === 'important' ? t.reasonImportant :
                                            key === 'urgent' ? t.reasonUrgent :
                                            key === 'emotional' ? t.reasonEmotional :
                                            key === 'suggested' ? t.reasonSuggested : t.reasonOther,
                                      count: value
                                    }))}
                                    layout="vertical"
                                    margin={{ left: -10, right: 20 }}
                                  >
                                    <XAxis type="number" hide />
                                    <YAxis 
                                      dataKey="name" 
                                      type="category" 
                                      width={70} 
                                      tick={{ fontSize: 8, fontWeight: 'bold', fill: theme === 'dark' ? '#9ca3af' : '#4b5563' }}
                                    />
                                    <Tooltip 
                                      cursor={{ fill: 'transparent' }}
                                      contentStyle={{ 
                                        borderRadius: '12px', 
                                        border: 'none', 
                                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                        fontSize: '10px',
                                        fontWeight: 'bold'
                                      }}
                                    />
                                    <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={15} />
                                  </BarChart>
                                </ResponsiveContainer>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="space-y-3">
                          <div className="flex justify-between items-end mb-1">
                            <span className="text-sm font-black text-green-600 uppercase tracking-wider">{t.safeChoice}</span>
                            <span className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{stats.total > 0 ? Math.round((stats.safe / stats.total) * 100) : 0}%</span>
                          </div>
                          <div className={`h-4 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: stats.total > 0 ? `${(stats.safe / stats.total) * 100}%` : 0 }}
                              transition={{ duration: 1, ease: "easeOut" }}
                              className="h-full bg-green-500"
                            />
                          </div>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{stats.safe} {lang === 'id' ? 'Sesi' : 'Sessions'}</p>
                        </div>

                        <div className="space-y-3">
                          <div className="flex justify-between items-end mb-1">
                            <span className="text-sm font-black text-red-600 uppercase tracking-wider">{t.riskyChoice}</span>
                            <span className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{stats.total > 0 ? Math.round((stats.risky / stats.total) * 100) : 0}%</span>
                          </div>
                          <div className={`h-4 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: stats.total > 0 ? `${(stats.risky / stats.total) * 100}%` : 0 }}
                              transition={{ duration: 1, ease: "easeOut" }}
                              className="h-full bg-red-500"
                            />
                          </div>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{stats.risky} {lang === 'id' ? 'Sesi' : 'Sessions'}</p>
                        </div>

                        <div className={`pt-6 border-t mt-8 space-y-4 ${theme === 'dark' ? 'border-gray-800' : 'border-gray-50'}`}>
                          <div className={`p-5 rounded-2xl border ${theme === 'dark' ? 'bg-indigo-900/20 border-indigo-800/50' : 'bg-indigo-50 border-indigo-100'}`}>
                            <div className="flex items-center gap-3 mb-2">
                              <BrainCircuit className="w-5 h-5 text-indigo-600" />
                              <h4 className={`font-black text-sm uppercase tracking-tight ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-900'}`}>Kesimpulan Si Tupai</h4>
                            </div>
                            <p className={`text-xs font-medium leading-relaxed ${theme === 'dark' ? 'text-indigo-200' : 'text-indigo-700'}`}>
                              {stats.total === 0 
                                ? (lang === 'id' ? "Belum ada data untuk dianalisis. Ayo mulai simulasi pertamamu!" : "No data to analyze yet. Let's start your first simulation!")
                                : stats.safe > stats.risky 
                                  ? (lang === 'id' ? "Kamu cenderung sangat bijak! Kamu selalu mendahulukan kebutuhan dan menjaga anggaranmu tetap aman. Pertahankan ya!" : "You tend to be very wise! You always prioritize needs and keep your budget safe. Keep it up!")
                                  : (lang === 'id' ? "Kamu tipe pengambil risiko! Kadang keinginanmu mengalahkan kebutuhan, atau anggaranmu terlampaui. Yuk, coba lebih teliti lagi!" : "You are a risk-taker! Sometimes your wants outweigh your needs, or your budget is exceeded. Let's try to be more careful!")
                              }
                            </p>
                          </div>

                          {stats.insights.length > 0 && (
                            <div className="space-y-3">
                              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Wawasan Si Tupai</h4>
                              <div className="grid gap-3">
                                {stats.insights.map((insight, idx) => (
                                  <motion.div 
                                    key={idx}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className={`p-4 rounded-2xl border shadow-sm flex items-start gap-3 ${theme === 'dark' ? 'bg-[#0d1117] border-gray-800' : 'bg-white border-gray-100'}`}
                                  >
                                    <div className="p-2 bg-pink-50 rounded-lg">
                                      <Sparkles className="w-3 h-3 text-pink-500" />
                                    </div>
                                    <p className={`text-xs font-bold leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{insight}</p>
                                  </motion.div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                )}

              </div>
            ) : (
              <div className="space-y-8">
                <div className="grid gap-3">
                  <h3 className={`text-[10px] font-black uppercase tracking-[0.2em] ml-2 mb-2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>{t.accountMenuTitle}</h3>
                  {[
                    ...(!isLoggedIn ? [{ id: 'login', label: t.loginMenu, icon: LogOut, color: 'text-indigo-500', bg: 'bg-indigo-50' }] : []),
                    { id: 'profile', label: t.profile, icon: User, color: 'text-blue-500', bg: 'bg-blue-50' },
                    { id: 'history', label: t.menuHistory, icon: History, color: 'text-indigo-500', bg: 'bg-indigo-50' },
                    { id: 'stats', label: t.choiceStats, icon: BarChart3, color: 'text-green-500', bg: 'bg-green-50' }
                  ].map((item) => (
                    <motion.button
                      key={item.id}
                      onClick={() => setActiveAccountSection(item.id as AccountSection)}
                      whileHover={{ x: 5 }}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full p-5 rounded-3xl border shadow-sm flex items-center justify-between group transition-all hover:shadow-md ${theme === 'dark' ? 'bg-[#161b22] border-gray-800' : 'bg-white border-gray-100'}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-3 ${item.bg} rounded-2xl group-hover:scale-110 transition-transform`}>
                          <item.icon className={`w-5 h-5 ${item.color}`} />
                        </div>
                        <span className={`font-black uppercase tracking-tight text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{item.label}</span>
                      </div>
                      <ChevronRight className={`w-5 h-5 transition-all ${theme === 'dark' ? 'text-gray-700 group-hover:text-indigo-400' : 'text-gray-300 group-hover:text-indigo-600'}`} />
                    </motion.button>
                  ))}
                  
                  {isLoggedIn && (
                    <motion.button
                      onClick={() => {
                        setIsLoggedIn(false);
                        setStep(0);
                        setActiveAccountSection(null);
                      }}
                      whileHover={{ x: 5 }}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full p-5 rounded-3xl border flex items-center justify-between group mt-4 ${theme === 'dark' ? 'bg-red-950/30 border-red-900/50' : 'bg-red-50 border-red-100'}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-red-100 rounded-2xl group-hover:scale-110 transition-transform">
                          <LogOut className="w-5 h-5 text-red-600" />
                        </div>
                        <span className="font-black text-red-700 uppercase tracking-tight text-sm">{t.logout}</span>
                      </div>
                    </motion.button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 p-4 z-[60]">
        <div className={`max-w-md mx-auto backdrop-blur-xl border shadow-2xl rounded-[2rem] p-2 flex items-center justify-around transition-all ${theme === 'dark' ? 'bg-[#161b22]/80 border-gray-800' : 'bg-white/80 border-white/20'}`}>
          <button 
            onClick={() => {
              resetApp();
            }}
            className={`flex-1 py-3 flex flex-col items-center gap-1 rounded-2xl transition-all ${step === 0 ? 'text-indigo-600 bg-indigo-50' : (theme === 'dark' ? 'text-gray-500 hover:bg-gray-800' : 'text-gray-400 hover:bg-gray-50')}`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-black uppercase tracking-tighter">{t.home}</span>
          </button>
          <button 
            onClick={() => {
              setStep(10);
              setActiveAccountSection(null);
            }}
            className={`flex-1 py-3 flex flex-col items-center gap-1 rounded-2xl transition-all ${step === 10 || step === 11 ? 'text-indigo-600 bg-indigo-50' : (theme === 'dark' ? 'text-gray-500 hover:bg-gray-800' : 'text-gray-400 hover:bg-gray-50')}`}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] font-black uppercase tracking-tighter">{t.account}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
