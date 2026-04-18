/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VocabularyItem {
  id: string;
  french: string;
  german: string;
  pronunciation?: string;
  category?: string;
  example?: string;
}

export interface LearningState {
  vocabId: string;
  masteryLevel: number; // 0 (new) to 5 (mastered)
  lastReviewed: number | null; // timestamp
  nextReview: number | null; // timestamp
}

export type AppView = 'home' | 'train' | 'progress' | 'grammar';
