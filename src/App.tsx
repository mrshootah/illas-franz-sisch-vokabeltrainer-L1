import { useState, useEffect, ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, BarChart2, GraduationCap, Home, Book } from "lucide-react";
import { AppView } from "./types";
import { getProgress } from "./lib/srs";
import TrainingSession from "./components/TrainingSession";
import ProgressDashboard from "./components/ProgressDashboard";

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [sessionCount, setSessionCount] = useState(0);

  // Re-read progress when returning to home/progress
  useEffect(() => {
    if (view === 'home' || view === 'progress') {
      const p = getProgress();
      setSessionCount(Object.keys(p).length);
    }
  }, [view]);

  const renderView = () => {
    switch (view) {
      case 'home':
        return <HomeView onStart={() => setView('train')} />;
      case 'train':
        return <TrainingSession onComplete={() => setView('progress')} />;
      case 'progress':
        return <ProgressDashboard />;
      case 'grammar':
        return <GrammarView />;
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto relative bg-voyage-cream shadow-2xl overflow-hidden">
      {/* Top Header */}
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-voyage-cream z-50 flex flex-col items-center pt-4 pb-2">
        <div className="flex items-center gap-3">
          <div className="w-6 h-4 flex shadow-sm rounded-sm overflow-hidden">
            <div className="flex-1 bg-[#002395]"></div>
            <div className="flex-1 bg-white"></div>
            <div className="flex-1 bg-[#ED2939]"></div>
          </div>
          <span className="text-[10px] uppercase tracking-[3px] font-bold text-voyage-olive/60">Lecon 1</span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pt-14 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-voyage-white border-t border-voyage-olive/5 h-20 flex items-center justify-around px-4 z-50">
        <NavButton active={view === 'home'} onClick={() => setView('home')} icon={<Home size={22} />} label="Lernen" />
        <NavButton active={view === 'progress'} onClick={() => setView('progress')} icon={<BarChart2 size={22} />} label="Erfolge" />
        <NavButton active={view === 'grammar'} onClick={() => setView('grammar')} icon={<GraduationCap size={22} />} label="Grammatik" />
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-colors ${active ? 'text-voyage-olive' : 'text-voyage-sand'}`}
    >
      {icon}
      <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>
    </button>
  );
}

function HomeView({ onStart }: { onStart: () => void }) {
  return (
    <div className="p-6 flex flex-col items-start h-full gap-6">
      <div className="space-y-3 pt-2">
        <motion.div 
          className="text-[10px] uppercase tracking-[2px] font-bold text-voyage-olive"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          Bonjour, Sophie
        </motion.div>
        <motion.h1 
          className="text-2xl font-serif font-bold italic text-voyage-ink"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          L'Atelier de Langue
        </motion.h1>
      </div>

      <div className="w-full bg-voyage-white p-6 rounded-[24px] shadow-[0_8px_20px_rgba(90,90,64,0.1)] flex flex-col items-center text-center gap-4">
        <div className="bg-[#FFEBEB] text-[#A34D4D] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
          Fokus: Wiederholung
        </div>
        
        <div className="space-y-1">
          <h3 className="text-3xl font-serif text-voyage-ink">néanmoins</h3>
          <p className="text-voyage-olive/80 text-sm italic">nichtsdestotrotz / dennoch</p>
        </div>

        <div className="relative w-24 aspect-square flex items-center justify-center">
          <svg width="60" height="60" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="var(--color-voyage-sand)" strokeWidth="2" />
            <path d="M20 50 Q50 20 80 50" fill="none" stroke="var(--color-voyage-olive)" strokeWidth="4" />
            <circle cx="50" cy="50" r="15" fill="var(--color-voyage-olive)" opacity="0.1" />
          </svg>
        </div>

        <div className="flex justify-center gap-1.5">
          {[1, 1, 1, 0, 0].map((active, i) => (
            <div key={i} className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-voyage-olive' : 'bg-voyage-sand'}`} />
          ))}
        </div>

        <p className="text-[10px] text-voyage-earth">
          Gelernt vor: 2 Tagen • Schwierigkeitsgrad: Hoch
        </p>
      </div>

      <button
        onClick={onStart}
        className="w-full bg-voyage-olive text-white py-3.5 rounded-[16px] font-bold shadow-md active:scale-95 transition-transform"
      >
        Nächste Vokabel
      </button>

      <div className="w-full px-2 space-y-2">
        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-voyage-olive">
          <span>Lernfortschritt</span>
          <span>74%</span>
        </div>
        <div className="h-[40px] w-full bg-voyage-white/50 rounded-[12px] relative overflow-hidden">
          <svg width="100%" height="40" viewBox="0 0 327 60" preserveAspectRatio="none" className="w-full h-full">
            <polyline
              fill="none"
              stroke="var(--color-voyage-olive)"
              strokeWidth="3"
              points="0,50 40,45 80,48 120,30 160,35 200,15 240,20 280,10 327,5"
            />
            <path d="M0,50 40,45 80,48 120,30 160,35 200,15 240,20 280,10 327,5 L327,60 L0,60 Z" fill="var(--color-voyage-olive)" opacity="0.05" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function GrammarView() {
  return (
    <div className="p-8 h-full flex flex-col gap-6">
      <h2 className="text-3xl font-serif font-bold italic">Grammatik</h2>
      <p className="text-voyage-ink/60">Hier finden Sie bald Ihre Übungen zur Auffrischung der französischen Grammatik.</p>
      
      <div className="space-y-4">
        {['Passé Composé', 'L\'Imparfait', 'Les Adjectifs', 'Le Futur Simple'].map((topic, i) => (
          <div key={topic} className="p-6 bg-voyage-white rounded-[24px] border border-voyage-olive/5 shadow-sm opacity-60 flex items-center justify-between">
            <span className="font-serif font-medium text-lg italic text-voyage-ink">{topic}</span>
            <span className="text-[10px] uppercase tracking-widest font-bold text-voyage-sand">In Kürze</span>
          </div>
        ))}
      </div>
    </div>
  );
}

