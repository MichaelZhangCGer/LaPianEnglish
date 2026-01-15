
export interface SubtitleItem {
  id: number;
  startTime: number; // In milliseconds
  endTime: number;   // In milliseconds
  text: string;
}

export interface VideoStats {
  id: string;
  name: string;
  playCount: number;
  lastPlayed: number;
}

export interface GlobalStats {
  totalStudyTime: number; // milliseconds
  appLaunchCount: number;
}

export type ViewState = 'home' | 'player' | 'stats';

export interface AppState {
  currentView: ViewState;
  selectedVideo: File | null;
  selectedSrt: File | null;
  subtitles: SubtitleItem[];
  isSearching: boolean;
}
