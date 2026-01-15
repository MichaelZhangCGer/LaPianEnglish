
import { GlobalStats, VideoStats } from '../types';

const GLOBAL_STATS_KEY = 'lapian_global_stats';
const VIDEO_STATS_KEY = 'lapian_video_stats';

export const getGlobalStats = (): GlobalStats => {
  const stored = localStorage.getItem(GLOBAL_STATS_KEY);
  return stored ? JSON.parse(stored) : { totalStudyTime: 0, appLaunchCount: 0 };
};

export const updateGlobalStats = (updates: Partial<GlobalStats>) => {
  const current = getGlobalStats();
  localStorage.setItem(GLOBAL_STATS_KEY, JSON.stringify({ ...current, ...updates }));
};

export const incrementLaunchCount = () => {
  const current = getGlobalStats();
  updateGlobalStats({ appLaunchCount: current.appLaunchCount + 1 });
};

export const addStudyTime = (ms: number) => {
  const current = getGlobalStats();
  updateGlobalStats({ totalStudyTime: current.totalStudyTime + ms });
};

export const getVideoStats = (): VideoStats[] => {
  const stored = localStorage.getItem(VIDEO_STATS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const recordVideoPlay = (videoName: string) => {
  const stats = getVideoStats();
  const existingIndex = stats.findIndex(s => s.name === videoName);
  
  if (existingIndex > -1) {
    stats[existingIndex].playCount += 1;
    stats[existingIndex].lastPlayed = Date.now();
  } else {
    stats.push({
      id: Math.random().toString(36).substr(2, 9),
      name: videoName,
      playCount: 1,
      lastPlayed: Date.now()
    });
  }
  localStorage.setItem(VIDEO_STATS_KEY, JSON.stringify(stats));
};
