import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { registerProfile, fetchProfile, fetchUserPredictions } from '../lib/firebase';
import { UserProfile } from '../types';

interface OnboardingProps {
  onProfileCreated: (
    profile: UserProfile,
    groupMatches?: { [matchId: string]: { homeScore: number; awayScore: number } },
    knockoutWinners?: { [roundId: string]: string }
  ) => void;
}

export default function Onboarding({ onProfileCreated }: OnboardingProps) {
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_\-]/g, '');

    if (mode === 'register' && (!cleanName || cleanName.length < 2)) {
      setError('Please enter a display name (at least 2 characters).');
      return;
    }
    if (!cleanUsername || cleanUsername.length < 3) {
      setError('Username must be at least 3 alphanumeric characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        // Check if username already exists in Firestore users collection
        const existingUser = await fetchProfile(cleanUsername);
        if (existingUser) {
          setError(`The username "@${cleanUsername}" is already taken. Try another.`);
          setLoading(false);
          return;
        }

        const activeProfile: UserProfile = {
          name: cleanName,
          username: cleanUsername,
          createdAt: new Date().toISOString(),
          points: 0,
        };

        await registerProfile(activeProfile);
        localStorage.setItem('fifa_2026_username', cleanUsername);
        onProfileCreated(activeProfile);
      } else {
        // Login mode
        const existingUser = await fetchProfile(cleanUsername);
        if (!existingUser) {
          setError(`Profile "@${cleanUsername}" could not be found. Please check spelling or register first.`);
          setLoading(false);
          return;
        }

        // Fetch user predictions too
        const preds = await fetchUserPredictions(cleanUsername);
        localStorage.setItem('fifa_2026_username', cleanUsername);
        onProfileCreated(existingUser, preds?.groupMatches || {}, preds?.knockoutWinners || {});
      }
    } catch (err) {
      console.error(err);
      if (mode === 'register') {
        setError('Could not establish connection to the database. Trying local session.');
        // Local session fallback if network issues
        const activeProfile: UserProfile = {
          name: cleanName,
          username: cleanUsername,
          createdAt: new Date().toISOString(),
          points: 0,
        };
        localStorage.setItem('fifa_2026_username', cleanUsername);
        onProfileCreated(activeProfile);
      } else {
        setError('Connection failed. Returning user lookups require active database connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="onboarding_container" className="flex items-center justify-center min-h-[85vh] px-4 font-sans bg-[#050B14] text-slate-100">
      <motion.div 
        id="onboarding_card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-md p-8 md:p-10 bento-glass-card shadow-2xl shadow-black/80"
      >
        <div className="flex flex-col items-center mb-6 text-center">
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
            className="text-5xl mb-3"
          >
            🏆
          </motion.div>
          <h1 className="text-3xl font-black tracking-tighter text-white mb-2 uppercase italic">
            FIFA 26 <span className="text-[#00E676]">Predictor</span>
          </h1>
          <p className="text-xs text-white/50 tracking-wide">
            Predict the tournament matches, stage brackets, climb local and global leaderboards.
          </p>
        </div>

        {/* Tab Selection */}
        <div id="onboarding_tab_selector" className="flex bg-white/5 p-1 rounded-2xl border border-white/5 mb-6 justify-start items-center gap-1.5">
          <button
            id="tab_mode_register"
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`flex-1 py-2.5 text-xs font-black uppercase tracking-wider rounded-xl transition text-center focus:outline-none cursor-pointer ${
              mode === 'register'
                ? 'bg-[#00E676] text-[#050B14] font-black'
                : 'text-white/40 hover:text-white'
            }`}
          >
            Sign Up
          </button>
          <button
            id="tab_mode_login"
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`flex-1 py-2.5 text-xs font-black uppercase tracking-wider rounded-xl transition text-center focus:outline-none cursor-pointer ${
              mode === 'login'
                ? 'bg-[#00E676] text-[#050B14] font-black'
                : 'text-white/40 hover:text-white'
            }`}
          >
            Sign In
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {mode === 'register' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.2 }}
            >
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#00E676] mb-2 font-mono">
                Display Name
              </label>
              <input
                id="input_display_name"
                type="text"
                required={mode === 'register'}
                placeholder="e.g. Cristiano"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/10 focus:border-[#00E676] focus:ring-2 focus:ring-[#00E676]/20 text-white placeholder-white/30 outline-none transition font-sans font-medium text-sm"
              />
            </motion.div>
          )}

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#00E676] mb-2 font-mono">
              Unique Username
            </label>
            <div className="relative">
              <span className="absolute left-4 top-4 text-white/30 font-mono">@</span>
              <input
                id="input_username"
                type="text"
                required
                placeholder="cristiano7"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                className="w-full pl-8 pr-4 py-3.5 rounded-xl bg-white/5 border border-white/10 focus:border-[#00E676] focus:ring-2 focus:ring-[#00E676]/20 text-white placeholder-white/30 outline-none font-mono text-sm transition"
              />
            </div>
            {mode === 'register' && (
              <p className="text-[10px] text-white/40 mt-1.5 pl-1 leading-relaxed">
                Note: Name and username cannot be changed after registration.
              </p>
            )}
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          <button
            id="register_profile_btn"
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center py-4 bento-neon-button text-sm font-black italic tracking-tighter disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin mr-2" />
                {mode === 'register' ? 'Setting up bracket...' : 'Opening vault...'}
              </>
            ) : (
              mode === 'register' ? 'Create Profile & Enter 🏆' : 'Sign In & Restore 🏆'
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
