
import React, { useState, useEffect } from 'react';
import { getGlobalStats, getVideoStats } from '../services/statsService';
import { GlobalStats, VideoStats } from '../types';
import { Clock, MousePointer2, Film, TrendingUp, Calendar, Trash2, ChevronRight } from 'lucide-react';

const StatsDashboard: React.FC = () => {
  const [global, setGlobal] = useState<GlobalStats>({ totalStudyTime: 0, appLaunchCount: 0 });
  const [videos, setVideos] = useState<VideoStats[]>([]);

  useEffect(() => {
    setGlobal(getGlobalStats());
    setVideos(getVideoStats().sort((a, b) => b.lastPlayed - a.lastPlayed));
  }, []);

  const formatTime = (ms: number) => {
    const totalSecs = Math.floor(ms / 1000);
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    return `${hrs}h ${mins}m`;
  };

  const clearStats = () => {
    if (confirm("Reset all study data? This cannot be undone.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-950 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8 md:y-12 pb-10">
        <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold mb-1">Study Dashboard</h2>
            <p className="text-slate-500 text-sm md:text-base">Visualize your English immersion progress.</p>
          </div>
          <button 
            onClick={clearStats}
            className="self-start md:self-auto flex items-center gap-2 text-slate-600 hover:text-red-500 transition-colors text-xs"
          >
            <Trash2 size={14} /> Clear History
          </button>
        </header>

        {/* Stats Grid - 1 Col on Mobile, 3 on Desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
              <Clock size={24} />
            </div>
            <div>
              <span className="block text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-wider">Immersion Time</span>
              <span className="text-xl md:text-2xl font-black text-white">{formatTime(global.totalStudyTime)}</span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <MousePointer2 size={24} />
            </div>
            <div>
              <span className="block text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-wider">Practice Days</span>
              <span className="text-xl md:text-2xl font-black text-white">{global.appLaunchCount}</span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4 sm:col-span-2 md:col-span-1">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center">
              <Film size={24} />
            </div>
            <div>
              <span className="block text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-wider">Files Mastered</span>
              <span className="text-xl md:text-2xl font-black text-white">{videos.length}</span>
            </div>
          </div>
        </div>

        {/* History Section */}
        <div className="bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-800 overflow-hidden">
          <div className="px-6 py-4 md:px-8 md:py-6 border-b border-slate-800 flex items-center gap-2">
            <TrendingUp className="text-red-500" size={18} />
            <h3 className="font-bold text-base md:text-lg">Recent Library</h3>
          </div>
          
          {/* Card View for Mobile */}
          <div className="block md:hidden divide-y divide-slate-800">
            {videos.length > 0 ? videos.map(video => (
              <div key={video.id} className="p-4 active:bg-slate-800/50 flex items-center justify-between group">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-slate-500">
                    <Film size={18} />
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="font-bold text-slate-200 text-sm truncate">{video.name}</h4>
                    <p className="text-[10px] text-slate-500">{new Date(video.lastPlayed).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-300">{video.playCount}x</p>
                    <p className="text-[10px] text-slate-600 uppercase">Plays</p>
                  </div>
                  <ChevronRight size={16} className="text-slate-700" />
                </div>
              </div>
            )) : (
              <div className="p-12 text-center text-slate-600 italic text-sm">No practice history yet.</div>
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-950/50 text-slate-500 text-[10px] uppercase tracking-widest font-semibold">
                  <th className="px-8 py-4">Video Source</th>
                  <th className="px-8 py-4 text-center">Engagement</th>
                  <th className="px-8 py-4 text-right">Last Interaction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {videos.map(video => (
                  <tr key={video.id} className="hover:bg-slate-800/20 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-800 group-hover:bg-slate-700 rounded-lg text-slate-400 transition-colors">
                          <Film size={18} />
                        </div>
                        <span className="font-semibold text-slate-200">{video.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-center">
                      <span className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-mono">{video.playCount} plays</span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-sm text-slate-300">{new Date(video.lastPlayed).toLocaleDateString()}</span>
                        <span className="text-[10px] text-slate-600">{new Date(video.lastPlayed).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsDashboard;
