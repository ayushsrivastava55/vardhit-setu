import { create } from 'zustand';
import { HeritageSite, SiteStory, SiteArtifact, HeritageExploration } from '@/shared/types';

interface HeritageStore {
  // Current state
  currentSite: HeritageSite | null;
  allSites: HeritageSite[];
  currentExploration: HeritageExploration | null;
  
  // UI state
  isLoading: boolean;
  selectedStory: SiteStory | null;
  selectedArtifact: SiteArtifact | null;
  isVRMode: boolean;
  cameraPosition: [number, number, number];
  
  // Actions
  setCurrentSite: (site: HeritageSite) => void;
  setAllSites: (sites: HeritageSite[]) => void;
  setCurrentExploration: (exploration: HeritageExploration) => void;
  setLoading: (loading: boolean) => void;
  setSelectedStory: (story: SiteStory | null) => void;
  setSelectedArtifact: (artifact: SiteArtifact | null) => void;
  toggleVRMode: () => void;
  setCameraPosition: (position: [number, number, number]) => void;
  
  // API methods
  loadSites: () => Promise<void>;
  loadSiteExploration: (siteId: number) => Promise<void>;
}

export const useHeritageStore = create<HeritageStore>((set) => ({
  // Initial state
  currentSite: null,
  allSites: [],
  currentExploration: null,
  isLoading: false,
  selectedStory: null,
  selectedArtifact: null,
  isVRMode: false,
  cameraPosition: [0, 5, 10],
  
  // Actions
  setCurrentSite: (site) => set({ currentSite: site }),
  setAllSites: (sites) => set({ allSites: sites }),
  setCurrentExploration: (exploration) => set({ currentExploration: exploration }),
  setLoading: (loading) => set({ isLoading: loading }),
  setSelectedStory: (story) => set({ selectedStory: story }),
  setSelectedArtifact: (artifact) => set({ selectedArtifact: artifact }),
  toggleVRMode: () => set(state => ({ isVRMode: !state.isVRMode })),
  setCameraPosition: (position) => set({ cameraPosition: position }),
  
  // API methods
  loadSites: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch('/api/heritage-sites');
      const sites = await response.json();
      set({ allSites: sites });
    } catch (error) {
      console.error('Failed to load heritage sites:', error);
    } finally {
      set({ isLoading: false });
    }
  },
  
  loadSiteExploration: async (siteId: number) => {
    set({ isLoading: true });
    try {
      const response = await fetch(`/api/heritage-sites/${siteId}/exploration`);
      const exploration = await response.json();
      set({ 
        currentExploration: exploration,
        currentSite: exploration.site 
      });
    } catch (error) {
      console.error('Failed to load site exploration:', error);
    } finally {
      set({ isLoading: false });
    }
  },
}));
