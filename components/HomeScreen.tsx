
import React, { useState, useEffect } from 'react';
import { FileVideo, FileText, Play, Info, Smartphone, X, Copy, Check, Camera, AlertCircle, Globe, Wifi } from 'lucide-react';

interface Props {
  onStart: (video: File, srt: File) => void;
}

const HomeScreen: React.FC<Props> = ({ onStart }) => {
  const [video, setVideo] = useState<File | null>(null);
  const [srt, setSrt] = useState<File | null>(null);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) setVideo(e.target.files[0]);
  };

  const handleSrtChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) setSrt(e.target.files[0]);
  };

  const currentUrl = window.location.href;
  const isLocalhost = currentUrl.includes('localhost') || currentUrl.includes('127.0.0.1');
  const isSandbox = currentUrl.includes('webcontainer') || currentUrl.includes('stackblitz') || currentUrl.includes('bolt.new');

  // 生成二维码的 URL
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(currentUrl)}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-4 md:p-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black overflow-y-auto relative">
      
      {/* 手机同步按钮 */}
      <button 
        onClick={() => setShowSyncModal(true)}
        className="absolute top-4 right-4 md:top-8 md:right-8 flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 hover:bg-slate-700 text-slate-300 text-xs md:text-sm border border-slate-700 transition-all z-20 shadow-lg"
      >
        <Smartphone size={16} />
        <span>手机端运行/安装</span>
      </button>

      <div className="max-w-4xl w-full">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-black mb-3 md:mb-4 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 bg-clip-text text-transparent leading-tight">
            Master English <br className="md:hidden" /> Frame by Frame
          </h2>
          <p className="text-slate-400 text-sm md:text-lg max-w-2xl mx-auto px-4">
            Study videos with AI-powered interactive subtitles. Your personal language immersion lab.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 mb-8 md:mb-12">
          <div className={`p-6 md:p-8 rounded-2xl md:rounded-3xl border-2 border-dashed transition-all cursor-pointer group active:scale-98 ${video ? 'border-red-500/50 bg-red-500/5 shadow-[0_0_30px_rgba(239,68,68,0.1)]' : 'border-slate-800 hover:border-slate-700 bg-slate-900/30'}`}>
            <label className="flex flex-col items-center gap-3 md:gap-4 cursor-pointer">
              <input type="file" accept="video/*" onChange={handleVideoChange} className="hidden" />
              <div className={`w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${video ? 'bg-red-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                <FileVideo size={24} className="md:w-8 md:h-8" />
              </div>
              <div className="text-center overflow-hidden w-full">
                <span className="block text-sm md:text-lg font-bold text-white truncate px-2">
                  {video ? video.name : 'Choose Video'}
                </span>
                <span className="text-[10px] md:text-sm text-slate-500 uppercase tracking-widest">Local File</span>
              </div>
            </label>
          </div>

          <div className={`p-6 md:p-8 rounded-2xl md:rounded-3xl border-2 border-dashed transition-all cursor-pointer group active:scale-98 ${srt ? 'border-blue-500/50 bg-blue-500/5 shadow-[0_0_30px_rgba(59,130,246,0.1)]' : 'border-slate-800 hover:border-slate-700 bg-slate-900/30'}`}>
            <label className="flex flex-col items-center gap-3 md:gap-4 cursor-pointer">
              <input type="file" accept=".srt" onChange={handleSrtChange} className="hidden" />
              <div className={`w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${srt ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                <FileText size={24} className="md:w-8 md:h-8" />
              </div>
              <div className="text-center overflow-hidden w-full">
                <span className="block text-sm md:text-lg font-bold text-white truncate px-2">
                  {srt ? srt.name : 'Choose Subtitles'}
                </span>
                <span className="text-[10px] md:text-sm text-slate-500 uppercase tracking-widest">SRT File</span>
              </div>
            </label>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 md:gap-6">
          <button 
            disabled={!video || !srt}
            onClick={() => video && srt && onStart(video, srt)}
            className={`w-full md:w-auto flex items-center justify-center gap-3 px-10 py-4 md:py-5 rounded-full text-lg md:text-xl font-black transition-all shadow-xl active:scale-95 ${
              video && srt 
                ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-900/40' 
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            }`}
          >
            <Play fill="currentColor" size={20} className="md:w-6 md:h-6" /> Start Immersion
          </button>
        </div>
      </div>

      {/* 增强型同步弹窗 */}
      {showSyncModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-2xl" onClick={() => setShowSyncModal(false)} />
          <div className="relative bg-slate-900 border border-slate-800 p-6 md:p-10 rounded-[2.5rem] max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-300">
            <button 
              onClick={() => setShowSyncModal(false)}
              className="absolute top-6 right-6 text-slate-500 hover:text-white p-2 rounded-full hover:bg-slate-800 transition-all"
            >
              <X size={24} />
            </button>
            
            <div className="text-center space-y-6">
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-white">手机端扫码访问</h3>
                <p className="text-slate-400 text-sm">将您的电脑练习环境同步到手机</p>
              </div>
              
              <div className="relative group">
                <div className="absolute -inset-4 bg-red-600/20 rounded-[2rem] blur-2xl group-hover:bg-red-600/30 transition-all"></div>
                <div className="relative bg-white p-4 rounded-3xl inline-block shadow-2xl">
                  <img src={qrCodeUrl} alt="QR Code" className="w-52 h-52" />
                </div>
              </div>

              {/* 诊断信息面板 */}
              <div className="space-y-4 pt-4">
                <div className="bg-slate-950/50 rounded-2xl p-4 border border-slate-800/50 text-left">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <AlertCircle size={14} className="text-orange-500" /> 
                    打不开链接？请尝试：
                  </h4>
                  
                  <div className="space-y-3">
                    {isLocalhost && (
                      <div className="flex items-start gap-2">
                        <div className="mt-1"><Wifi size={14} className="text-red-500" /></div>
                        <p className="text-[11px] text-slate-400">
                          <strong className="text-slate-200">当前是 Localhost：</strong>
                          必须确保手机和电脑连接<span className="text-red-400 font-bold underline">同一个 Wi-Fi</span>，且您需要手动将链接中的 localhost 替换为您电脑的 <span className="text-red-400 font-bold">局域网 IP</span>。
                        </p>
                      </div>
                    )}
                    {isSandbox && (
                      <div className="flex items-start gap-2">
                        <div className="mt-1"><Globe size={14} className="text-blue-500" /></div>
                        <p className="text-[11px] text-slate-400">
                          <strong className="text-slate-200">在线预览链接：</strong>
                          部分沙箱环境限制外部访问。如果扫码打不开，请在电脑预览窗右上角寻找<span className="text-blue-400 font-bold">“在新窗口打开” (Open in New Tab)</span>图标，点击后复制新页面的 URL。
                        </p>
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <div className="mt-1"><Check size={14} className="text-green-500" /></div>
                      <p className="text-[11px] text-slate-400">
                        <strong className="text-slate-200">微信屏蔽：</strong>
                        如果使用微信扫码，请点击右上角三个点，选择<span className="text-green-400 font-bold underline">“在浏览器中打开”</span>。
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <div className="flex-1 flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800">
                    <input 
                      readOnly 
                      value={currentUrl} 
                      className="bg-transparent text-[10px] text-slate-500 flex-1 outline-none truncate"
                    />
                    <button 
                      onClick={copyToClipboard}
                      className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                    >
                      {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-slate-600 font-medium">
                Tip: 成功打开后，在菜单中选择“添加到主屏幕”即可安装 App。
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-12 md:mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-12 max-w-4xl text-center px-6 pb-8">
        <div className="p-4 md:p-0">
          <h4 className="text-white font-bold mb-1 text-base">Instant Sync</h4>
          <p className="text-slate-500 text-xs md:text-sm">Subtitle highlighting tracks exactly with spoken audio.</p>
        </div>
        <div className="p-4 md:p-0">
          <h4 className="text-white font-bold mb-1 text-base">Smart Navigation</h4>
          <p className="text-slate-500 text-xs md:text-sm">Tap lines to seek. Move at the speed of your learning.</p>
        </div>
        <div className="p-4 md:p-0">
          <h4 className="text-white font-bold mb-1 text-base">Deep Insights</h4>
          <p className="text-slate-500 text-xs md:text-sm">Powered by Gemini for advanced linguistic breakdowns.</p>
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;
