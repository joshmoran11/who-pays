
import React, { useState, useEffect } from 'react';
import { UserState, ThemeMode } from '../types';
import { Modal } from '../components/Modal';

const Toggle: React.FC<{ active: boolean, onToggle: () => void }> = ({ active, onToggle }) => (
  <button 
    onClick={onToggle}
    className={`w-11 h-6 rounded-full relative transition-colors duration-300 ${active ? 'bg-indigo-600' : 'bg-slate-800'}`}
  >
    <div className={`absolute top-1 left-1 h-4 w-4 bg-white rounded-full transition-transform duration-300 ${active ? 'translate-x-5' : 'translate-x-0'}`}></div>
  </button>
);

interface SettingsProps {
  user: UserState;
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
}

const Settings: React.FC<SettingsProps> = ({ user, themeMode, onThemeChange }) => {
  const [activeScreen, setActiveScreen] = useState<'main' | 'payment' | 'security'>('main');
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<ThemeMode>(themeMode);

  const sections = [
    {
      title: 'Account',
      items: [
        { icon: 'fa-user-circle', label: 'Profile Information', onClick: () => {} },
        { icon: 'fa-palette', label: 'Change Layout', onClick: () => { setSelectedTheme(themeMode); setShowThemeModal(true); } },
        { icon: 'fa-credit-card', label: 'Payment Methods', onClick: () => setActiveScreen('payment') },
        { icon: 'fa-lock', label: 'Security & Privacy', onClick: () => setActiveScreen('security') },
      ]
    },
    {
      title: 'Support',
      items: [
        { icon: 'fa-question-circle', label: 'Help Center', onClick: () => {} },
        { icon: 'fa-envelope', label: 'Contact Support', onClick: () => {} },
        { icon: 'fa-file-alt', label: 'Official Rules', onClick: () => {} },
      ]
    },
    {
      title: 'Legal',
      items: [
        { icon: 'fa-shield-alt', label: 'Legal', onClick: () => {} },
        { icon: 'fa-info-circle', label: 'Helpful Information', onClick: () => {} },
        { icon: 'fa-microchip', label: 'Technical Info', onClick: () => {} },
        { icon: 'fa-user-shield', label: 'Privacy Policy', onClick: () => {} },
      ]
    }
  ];

  if (activeScreen === 'payment') {
    return (
      <div className="px-6 pt-4 space-y-8 animate-in slide-in-from-right-4 duration-500 pb-20">
        <div className="flex items-center space-x-4">
          <button onClick={() => setActiveScreen('main')} className="h-10 w-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
            <i className="fas fa-arrow-left text-xs"></i>
          </button>
          <h1 className="text-2xl font-black text-white italic uppercase tracking-tight">Payment Methods</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 space-y-8 animate-in fade-in duration-500 pb-20">
      <div>
        <h1 className="text-3xl font-black text-white tracking-tighter italic uppercase">More</h1>
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Account & Settings</p>
      </div>

      <div className="bg-slate-900 p-6 rounded-[2.5rem] border border-slate-800 flex items-center space-x-6 shadow-2xl relative overflow-hidden">
        <div className="h-16 w-16 rounded-3xl bg-indigo-600 flex items-center justify-center text-2xl font-black text-white shadow-xl relative z-10">JD</div>
        <div className="relative z-10">
          <h2 className="text-xl font-black text-white tracking-tight">John Doe</h2>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Member since Oct 2023</p>
          <span className="bg-amber-500/10 text-amber-500 text-[8px] font-black uppercase px-2 py-1 rounded-lg border border-amber-500/20">VIP Tier 1</span>
        </div>
      </div>

      <div className="space-y-6">
        {sections.map((section, idx) => (
          <div key={idx}>
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4 ml-2">{section.title}</h3>
            <div className="bg-slate-900/50 rounded-3xl border border-slate-800 shadow-sm overflow-hidden backdrop-blur-sm">
              {section.items.map((item, iIdx) => (
                <button key={iIdx} onClick={item.onClick} className={`w-full flex items-center justify-between p-5 hover:bg-slate-800 transition-colors ${iIdx !== section.items.length - 1 ? 'border-b border-slate-800/50' : ''}`}>
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-indigo-400 border border-slate-700"><i className={`fas ${item.icon} text-xs`}></i></div>
                    <span className="font-bold text-slate-200 text-sm">{item.label}</span>
                  </div>
                  <i className="fas fa-chevron-right text-slate-600 text-[10px]"></i>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={showThemeModal} onClose={() => setShowThemeModal(false)} position="bottom">
        <div className="p-8 bg-slate-900">
          <div className="mb-8 text-center">
            <h2 className="text-xl font-black text-white italic uppercase">Change Layout</h2>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">App Appearance</p>
          </div>
          <div className="space-y-3 mb-8">
            {(['light', 'dark', 'vibrant'] as ThemeMode[]).map((mode) => (
              <button 
                key={mode} 
                onClick={() => setSelectedTheme(mode)} 
                className={`w-full flex items-center justify-between p-5 rounded-2xl border transition-all ${
                  selectedTheme === mode ? 'bg-indigo-600/10 border-indigo-600/50' : 'bg-slate-800/50 border-slate-800'
                }`}
              >
                <span className={`font-black text-xs uppercase tracking-widest ${selectedTheme === mode ? 'text-indigo-400' : 'text-slate-400'}`}>
                  {mode} Mode
                </span>
                <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  selectedTheme === mode ? 'border-indigo-500 bg-indigo-500' : 'border-slate-700'
                }`}>
                  {selectedTheme === mode && <i className="fas fa-check text-[10px] text-white"></i>}
                </div>
              </button>
            ))}
          </div>
          <div className="flex space-x-3">
            <button onClick={() => setShowThemeModal(false)} className="flex-1 py-4 bg-slate-800 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest">Cancel</button>
            <button onClick={() => { onThemeChange(selectedTheme); setShowThemeModal(false); }} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-600/20">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Settings;
