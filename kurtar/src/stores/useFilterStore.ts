import { create } from 'zustand';

import { DEFAULT_RADIUS_KM } from '@/constants/config';

export type ViewMode = 'list' | 'map';

interface FilterState {
  category: string | null; // null = all categories
  radiusKm: number;
  viewMode: ViewMode;
  setCategory: (category: string | null) => void;
  setRadiusKm: (radiusKm: number) => void;
  setViewMode: (viewMode: ViewMode) => void;
  toggleViewMode: () => void;
}

// Local UI state for the customer home (category chips, radius, list/map toggle).
export const useFilterStore = create<FilterState>((set) => ({
  category: null,
  radiusKm: DEFAULT_RADIUS_KM,
  viewMode: 'list',
  setCategory: (category) => set({ category }),
  setRadiusKm: (radiusKm) => set({ radiusKm }),
  setViewMode: (viewMode) => set({ viewMode }),
  toggleViewMode: () => set((s) => ({ viewMode: s.viewMode === 'list' ? 'map' : 'list' })),
}));
