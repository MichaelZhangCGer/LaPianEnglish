
import React, { useState, useEffect } from 'react';
import HomeScreen from './components/HomeScreen';
import PlayerScreen from './components/PlayerScreen';
import StatsDashboard from './components/StatsDashboard';
import { ViewState, SubtitleItem } from './types';
import { incrementLaunchCount, recordVideoPlay } from './services/statsService';
import { parseSrt } from './services/srtParser';
import { PlayCircle, BarChart3, Home } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [srtFile, setSrtFile] = useState<File | null>(null);
  const [subtitles, setSubtitles] = useState<SubtitleItem[]>([]);

  useEffect(() => {
    incrementLaunchCount();
  }, []);

  const handleStartStudy = async (v: File, s: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const parsed = parseSrt(content);
      setSubtitles(parsed);
      setVideoFile(v);
      setSrtFile(s);
      recordVideoPlay(v.name);
      setCurrentView('player');
    };
    reader.readAsText(s);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Responsive Top Nav */}
      {currentView !== 'player' && (
        <nav className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4 bg-slate-900/50 border-b border-slate-800 backdrop-blur-md z-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-red-900/20">
              <PlayCircle className="text-white" size={20} />
            </div>
            <h1 className="text-lg md:text-xl font-bold tracking-tight">Lapian <span className="hidden xs:inline text-slate-500 font-normal ml-1">拉片英语</span></h1>
          </div>
          <div className="flex gap-2 md:gap-4">
            <button 
              onClick={() => setCurrentView('home')}
              className={`flex items-center gap-2 px-3 py-2 rounded-full transition-all text-sm md:text-base ${currentView === 'home' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              <Home size={18} /> <span className="hidden md:inline">Home</span>
            </button>
            <button 
              onClick={() => setCurrentView('stats')}
              className={`flex items-center gap-2 px-3 py-2 rounded-full transition-all text-sm md:text-base ${currentView === 'stats' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              <BarChart3 size={18} /> <span className="hidden md:inline">Stats</span>
            </button>
          </div>
        </nav>
      )}

      <main className="flex-1 overflow-hidden relative">
        {currentView === 'home' && (
          <HomeScreen onStart={handleStartStudy} />
        )}
        {currentView === 'player' && videoFile && srtFile && (
          <PlayerScreen 
            videoFile={videoFile} 
            subtitles={subtitles} 
            onBack={() => setCurrentView('home')} 
          />
        )}
        {currentView === 'stats' && (
          <StatsDashboard />
        )}
      </main>
    </div>
  );
};

export default App;
