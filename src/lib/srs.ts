import { LearningState, VocabularyItem } from "../types";
import { VOCABULARY_DATA } from "../data/vocabulary";

const STORAGE_KEY = 'voyage_francais_progress';

export function getProgress(): Record<string, LearningState> {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Failed to parse progress", e);
    }
  }
  return {};
}

export function saveProgress(progress: Record<string, LearningState>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

const INTERVALS = [0, 4, 24, 72, 168, 720]; // in hours

export function updateMastery(vocabId: string, correct: boolean): Record<string, LearningState> {
  const progress = getProgress();
  const state = progress[vocabId] || {
    vocabId,
    masteryLevel: 0,
    lastReviewed: null,
    nextReview: null
  };

  const now = Date.now();
  
  if (correct) {
    state.masteryLevel = Math.min(state.masteryLevel + 1, 5);
  } else {
    // Adult learners have higher frustration threshold, but we still want to repeat.
    // We drop the level by 1 or reset if it was very high.
    state.masteryLevel = Math.max(0, state.masteryLevel - 1);
  }

  state.lastReviewed = now;
  state.nextReview = now + (INTERVALS[state.masteryLevel] * 60 * 60 * 1000);

  progress[vocabId] = state;
  saveProgress(progress);
  return progress;
}

export function getNextVocabItems(count: number = 10): VocabularyItem[] {
  const progress = getProgress();
  const now = Date.now();

  // 1. Get items that are due
  const dueItems = VOCABULARY_DATA.filter(item => {
    const state = progress[item.id];
    return state && state.nextReview !== null && state.nextReview <= now;
  });

  // 2. Get new items (level 0 or never seen)
  const newItems = VOCABULARY_DATA.filter(item => {
    const state = progress[item.id];
    return !state || (state.masteryLevel === 0 && (state.nextReview === null || state.nextReview <= now));
  });

  // Sort due items by priority (lowest level first, then oldest nextReview)
  dueItems.sort((a, b) => {
    const stateA = progress[a.id];
    const stateB = progress[b.id];
    if (stateA.masteryLevel !== stateB.masteryLevel) {
      return stateA.masteryLevel - stateB.masteryLevel;
    }
    return (stateA.nextReview || 0) - (stateB.nextReview || 0);
  });

  // Combine: 70% due, 30% new
  const result: VocabularyItem[] = [];
  const dueCount = Math.floor(count * 0.7);
  
  result.push(...dueItems.slice(0, dueCount));
  
  const remainingCount = count - result.length;
  result.push(...newItems.slice(0, remainingCount));

  // If we still need more, take from dueItems that were left over
  if (result.length < count) {
    const extraDue = dueItems.slice(dueCount);
    result.push(...extraDue.slice(0, count - result.length));
  }
  
  // If still need more, just take any
  if (result.length < count) {
    const usedIds = new Set(result.map(i => i.id));
    const extra = VOCABULARY_DATA.filter(i => !usedIds.has(i.id));
    result.push(...extra.slice(0, count - result.length));
  }

  return result.sort(() => Math.random() - 0.5); // Shuffle
}

export function getLearningStats() {
  const progress = getProgress();
  const total = VOCABULARY_DATA.length;
  const started = Object.keys(progress).length;
  const mastered = Object.values(progress).filter(s => s.masteryLevel === 5).length;
  
  const levelDistribution = [0, 0, 0, 0, 0, 0];
  Object.values(progress).forEach(s => {
    levelDistribution[s.masteryLevel]++;
  });
  
  return {
    total,
    started,
    mastered,
    learning: started - mastered,
    levelDistribution,
    notStarted: total - started
  };
}
