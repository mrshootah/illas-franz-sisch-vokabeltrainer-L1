import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, X, RotateCcw, Volume2, ArrowLeftRight } from "lucide-react";
import { VocabularyItem } from "../types";
import { getNextVocabItems, updateMastery } from "../lib/srs";
import { VOCABULARY_DATA } from "../data/vocabulary";

type Direction = 'fr-de' | 'de-fr';

export default function TrainingSession({ onComplete }: { onComplete: () => void }) {
  const [items, setItems] = useState<VocabularyItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<Direction>('fr-de');
  const [options, setOptions] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [sessionResults, setSessionResults] = useState<{ id: string; correct: boolean }[]>([]);

  useEffect(() => {
    const nextItems = getNextVocabItems(10);
    setItems(nextItems);
  }, []);

  useEffect(() => {
    if (items.length > 0 && currentIndex < items.length) {
      generateOptions();
    }
  }, [items, currentIndex, direction]);

  const generateOptions = () => {
    const currentItem = items[currentIndex];
    const correct = direction === 'fr-de' ? currentItem.german : currentItem.french;
    
    // Get 3 random distractors
    const distractors = VOCABULARY_DATA
      .filter(item => item.id !== currentItem.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(item => direction === 'fr-de' ? item.german : item.french);

    const allOptions = [correct, ...distractors].sort(() => Math.random() - 0.5);
    setOptions(allOptions);
    setSelectedOption(null);
    setIsCorrect(null);
  };

  const handleOptionSelect = (option: string) => {
    if (selectedOption !== null) return;

    const currentItem = items[currentIndex];
    const correct = direction === 'fr-de' ? currentItem.german : currentItem.french;
    const isRight = option === correct;

    setSelectedOption(option);
    setIsCorrect(isRight);
    updateMastery(currentItem.id, isRight);
    setSessionResults(prev => [...prev, { id: currentItem.id, correct: isRight }]);

    // Move to next after a delay
    setTimeout(() => {
      if (currentIndex < items.length - 1) {
        setCurrentIndex(currentIndex + 1);
        // Randomly flip direction to keep things interesting
        setDirection(Math.random() > 0.5 ? 'fr-de' : 'de-fr');
      } else {
        onComplete();
      }
    }, 1200);
  };

  if (items.length === 0) return null;

  const currentItem = items[currentIndex];
  const question = direction === 'fr-de' ? currentItem.french : currentItem.german;
  const correctOption = direction === 'fr-de' ? currentItem.german : currentItem.french;

  return (
    <div className="p-4 h-full flex flex-col pt-4">
      <div className="flex justify-between items-center mb-6">
        <div className="flex flex-col gap-0.5">
          <span className="text-[9px] uppercase tracking-widest font-bold text-voyage-ink/40">
            Phase {currentIndex + 1} / {items.length}
          </span>
          <div className="flex items-center gap-1.5 text-[9px] text-voyage-olive font-bold uppercase tracking-wider">
            <ArrowLeftRight size={8} />
            {direction === 'fr-de' ? 'FR → DE' : 'DE → FR'}
          </div>
        </div>
        <div className="h-1 flex-1 ml-4 bg-voyage-sand/20 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-voyage-olive"
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / items.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-4">
        {/* Question Card */}
        <div className="bg-voyage-white rounded-[20px] p-6 text-center shadow-[0_4px_12px_rgba(90,90,64,0.06)] border border-voyage-olive/5 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-0.5 bg-voyage-sand/10" />
          <span className="text-[9px] uppercase tracking-widest font-bold text-voyage-olive mb-2 block">
            {direction === 'fr-de' ? 'Übersetzen Sie' : 'Traduisez'}
          </span>
          <h3 className="text-2xl font-serif font-bold text-voyage-ink leading-tight italic">
            {question}
          </h3>
          {direction === 'fr-de' && currentItem.pronunciation && (
            <p className="text-xs text-voyage-ink/40 mt-2 font-mono">{currentItem.pronunciation}</p>
          )}
        </div>

        {/* Multiple Choice Options */}
        <div className="flex-1 grid grid-cols-1 gap-2.5 content-start">
          {options.map((option, idx) => {
            const isSelected = selectedOption === option;
            const isThisCorrect = option === correctOption;
            
            let buttonClass = "bg-voyage-white text-voyage-ink border border-voyage-olive/10 shadow-sm";
            if (selectedOption !== null) {
              if (isSelected) {
                buttonClass = isCorrect ? "bg-voyage-olive text-white border-voyage-olive" : "bg-voyage-earth text-white border-voyage-earth";
              } else if (isThisCorrect) {
                buttonClass = "bg-voyage-olive/20 text-voyage-olive border-voyage-olive/30";
              } else {
                buttonClass = "bg-voyage-white opacity-40 text-voyage-ink border-voyage-olive/5";
              }
            }

            return (
              <motion.button
                key={`${currentIndex}-${idx}`}
                initial={{ opacity: 0, y: 5, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: idx * 0.04 }}
                onClick={() => handleOptionSelect(option)}
                disabled={selectedOption !== null}
                className={`${buttonClass} p-4 rounded-[14px] text-left transition-all duration-200 active:scale-95 flex items-center justify-between group`}
              >
                <span className="font-medium text-[14px] leading-tight">{option}</span>
                {selectedOption !== null && isSelected && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    {isCorrect ? <Check size={16} /> : <X size={16} />}
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="py-4 text-center">
        <p className="text-[10px] text-voyage-earth italic opacity-60">
          Wählen Sie die richtige Antwort aus.
        </p>
      </div>
    </div>
  );
}


