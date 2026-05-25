/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Calendar, 
  Share2, 
  Award, 
  User, 
  Activity, 
  Shield, 
  ChevronRight, 
  Loader2 
} from 'lucide-react';

import { Team, Match, UserProfile, PredictionState } from './types';
import { generateGroupMatches } from './data/tournamentData';
import { fetchProfile, fetchUserPredictions, saveUserPredictions, registerProfile } from './lib/firebase';

import Onboarding from './components/Onboarding';
import GroupStage from './components/GroupStage';
import KnockoutStage from './components/KnockoutStage';
import Leaderboard from './components/Leaderboard';
import MyProfile from './components/MyProfile';
import LiveMatchCenter from './components/LiveMatchCenter';

export default function App() {
  // --- Core Client States ---
  const [currentUser, setCurrentUser] = useState<UserProfile | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab ] = useState<'groups' | 'bracket' | 'live-center' | 'leaderboard' | 'profile'>('groups');

  const [matches, setMatches] = useState<Match[]>([]);
  const [predictions, setPredictions] = useState<{ [matchId: string]: { homeScore: number; awayScore: number } }>({});
  const [knockoutPredictions, setKnockoutPredictions] = useState<{ [roundId: string]: string }>({});

  // --- Initialize data on startup ---
  useEffect(() => {
    // Generate fixtures
    const groupMatches = generateGroupMatches();
    setMatches(groupMatches);

    const initializeSession = async () => {
      const savedUsername = localStorage.getItem('fifa_2026_username');
      if (savedUsername) {
        try {
          const profile = await fetchProfile(savedUsername);
          if (profile) {
            setCurrentUser(profile);

            // Fetch predictions too
            const preds = await fetchUserPredictions(savedUsername);
            if (preds) {
              setPredictions(preds.groupMatches || {});
              setKnockoutPredictions(preds.knockoutWinners || {});
            }
          } else {
            // Profile deleted or offline fallback
            localStorage.removeItem('fifa_2026_username');
          }
        } catch (err) {
          console.error("Session initialize failed, operating locally:", err);
        }
      }
      setLoading(false);
    };

    initializeSession();
  }, []);

  // --- Action Handlers ---
  const handleProfileCreated = (
    profile: UserProfile,
    groupMatches?: { [matchId: string]: { homeScore: number; awayScore: number } },
    knockoutWinners?: { [roundId: string]: string }
  ) => {
    setCurrentUser(profile);
    if (groupMatches) {
      setPredictions(groupMatches);
    }
    if (knockoutWinners) {
      setKnockoutPredictions(knockoutWinners);
    }
  };

  const handleChangePrediction = (
    matchId: string, 
    homeScore: number | undefined, 
    awayScore: number | undefined
  ) => {
    const nextGroupScores = { ...predictions };
    if (homeScore === undefined || awayScore === undefined) {
      delete nextGroupScores[matchId];
    } else {
      nextGroupScores[matchId] = { homeScore, awayScore };
    }
    setPredictions(nextGroupScores);

    // Sync in background to firestore
    if (currentUser) {
      const updatedState: PredictionState = {
        userId: currentUser.username,
        groupMatches: nextGroupScores,
        knockoutWinners: knockoutPredictions,
        updatedAt: new Date().toISOString()
      };
      saveUserPredictions(updatedState).catch(err => console.error("Firestore sync error:", err));
    }
  };

  const handleAutoSimulateGroup = (groupLetter: string) => {
    const groupM = matches.filter(m => m.group === groupLetter);
    const nextGroupScores = { ...predictions };

    groupM.forEach(m => {
      // Create varied, realistic score distribution (0-4 goals)
      const r = Math.random();
      let hs = 0;
      let as = 0;
      if (r > 0.7) {
        hs = Math.floor(Math.random() * 3);
        as = Math.floor(Math.random() * 3);
      } else if (r > 0.35) {
        hs = Math.floor(Math.random() * 2) + 1;
        as = Math.floor(Math.random() * 2);
      } else {
        hs = Math.floor(Math.random() * 2);
        as = Math.floor(Math.random() * 2) + 1;
      }
      nextGroupScores[m.id] = { homeScore: hs, awayScore: as };
    });

    setPredictions(nextGroupScores);

    if (currentUser) {
      const updatedState: PredictionState = {
        userId: currentUser.username,
        groupMatches: nextGroupScores,
        knockoutWinners: knockoutPredictions,
        updatedAt: new Date().toISOString()
      };
      saveUserPredictions(updatedState).catch(err => console.error("Firestore sync error:", err));
    }
  };

  const handleClearGroup = (groupLetter: string) => {
    const groupM = matches.filter(m => m.group === groupLetter);
    const nextGroupScores = { ...predictions };

    groupM.forEach(m => {
      delete nextGroupScores[m.id];
    });

    setPredictions(nextGroupScores);

    if (currentUser) {
      const updatedState: PredictionState = {
        userId: currentUser.username,
        groupMatches: nextGroupScores,
        knockoutWinners: knockoutPredictions,
        updatedAt: new Date().toISOString()
      };
      saveUserPredictions(updatedState).catch(err => console.error("Firestore sync error:", err));
    }
  };

  const handleChangeKnockout = (roundId: string, winnerId: string) => {
    const nextKnockout = { ...knockoutPredictions, [roundId]: winnerId };
    setKnockoutPredictions(nextKnockout);

    if (currentUser) {
      const updatedState: PredictionState = {
        userId: currentUser.username,
        groupMatches: predictions,
        knockoutWinners: nextKnockout,
        updatedAt: new Date().toISOString()
      };
      saveUserPredictions(updatedState).catch(err => console.error("Firestore sync error:", err));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('fifa_2026_username');
    setCurrentUser(undefined);
    setPredictions({});
    setKnockoutPredictions({});
    setActiveTab('groups');
  };

  const handleUpdatePoints = async (newPoints: number) => {
    if (currentUser && currentUser.points !== newPoints) {
      const updatedProfile = { ...currentUser, points: newPoints };
      setCurrentUser(updatedProfile);
      try {
        await registerProfile(updatedProfile);
      } catch (err) {
        console.error("Failed to sync updated leaderboard points to Firestore:", err);
      }
    }
  };

  if (loading) {
    return (
      <div id="app_splash" className="flex flex-col items-center justify-center min-h-screen bg-[#050B14] text-slate-100 font-sans">
        <Loader2 size={44} className="animate-spin text-[#00E676] mb-4" />
        <h3 className="text-xl font-black tracking-tighter text-[#00E676] uppercase italic">FIFA 26 <span className="text-white">Predictor</span></h3>
        <p className="text-[10px] text-white/40 mt-2 font-mono uppercase tracking-widest">Initializing Arena Brackets...</p>
      </div>
    );
  }

  // If user profile is missing, present high-polished onboarding flow
  if (!currentUser) {
    return (
      <div className="bg-[#050B14] min-h-screen">
        <Onboarding onProfileCreated={handleProfileCreated} />
      </div>
    );
  }

  return (
    <div id="root_view" className="min-h-screen flex flex-col bg-[#050B14] text-white font-sans pb-24 sm:pb-8">
      
      {/* Dynamic Aesthetic Header Banner */}
      <header className="sticky top-0 z-30 bg-[#050B14]/95 backdrop-blur-md border-b border-white/10 shrink-0">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tighter uppercase italic text-[#00E676] leading-none">
                FIFA 26 <span className="text-white">Predictor</span>
              </h1>
              <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest block font-sans mt-1">
                North America Edition
              </span>
            </div>
          </div>

          {/* User profile miniature capsule status */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-black text-white">{currentUser.name}</span>
              <span className="text-[10px] text-white/50 font-mono">@{currentUser.username}</span>
            </div>
            
            <div 
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition cursor-pointer"
            >
              <div className="w-6 h-6 rounded-xl bg-gradient-to-tr from-[#00E676] to-[#00A5CF] flex items-center justify-center font-black text-black text-xs font-mono">
                {currentUser.name.slice(0, 2).toUpperCase()}
              </div>
              <span className="text-xs font-mono font-black text-[#00E676]">
                {currentUser.points} <span className="text-[10px] text-white/40 font-medium font-sans">PTS</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Viewport slots */}
      <main className="flex-1 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            {activeTab === 'groups' && (
              <GroupStage 
                matches={matches}
                predictions={predictions}
                onChangePrediction={handleChangePrediction}
                onAutoSimulateGroup={handleAutoSimulateGroup}
                onClearGroup={handleClearGroup}
              />
            )}

            {activeTab === 'bracket' && (
              <KnockoutStage 
                matches={matches}
                predictions={predictions}
                knockoutPredictions={knockoutPredictions}
                onChangeKnockout={handleChangeKnockout}
              />
            )}

            {activeTab === 'live-center' && (
              <LiveMatchCenter 
                currentUser={currentUser}
                predictions={predictions}
                onUpdatePoints={handleUpdatePoints}
              />
            )}

            {activeTab === 'leaderboard' && (
              <Leaderboard currentUser={currentUser} />
            )}

            {activeTab === 'profile' && (
              <MyProfile 
                currentUser={currentUser}
                matches={matches}
                predictions={predictions}
                knockoutPredictions={knockoutPredictions}
                onLogout={handleLogout}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Persistent Bottom Mobile & Floating Navigation Controls */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#050B14]/95 backdrop-blur-md border-t border-white/10 sm:bottom-6 sm:left-1/2 sm:-translate-x-1/2 sm:w-max sm:px-6 sm:py-2 sm:rounded-[20px] sm:shadow-2xl sm:border shadow-black/40">
        <div className="flex items-center justify-around h-16 sm:h-auto sm:gap-4 px-4 py-1">
          <button
            id="nav_groups_btn"
            onClick={() => setActiveTab('groups')}
            className={`flex flex-col sm:flex-row items-center gap-2 sm:px-4 sm:py-2.5 sm:rounded-xl transition cursor-pointer ${
              activeTab === 'groups'
                ? 'text-[#00E676] sm:bg-white/10 border-b-2 sm:border-b-0 sm:border border-white/10 font-black'
                : 'text-white/40 hover:text-white hover:bg-white/5'
            }`}
          >
            <Calendar size={16} />
            <span className="text-[10px] sm:text-xs font-bold font-sans">Group Stage</span>
          </button>

          <button
            id="nav_bracket_btn"
            onClick={() => setActiveTab('bracket')}
            className={`flex flex-col sm:flex-row items-center gap-2 sm:px-4 sm:py-2.5 sm:rounded-xl transition cursor-pointer ${
              activeTab === 'bracket'
                ? 'text-[#00E676] sm:bg-white/10 border-b-2 sm:border-b-0 sm:border border-white/10 font-black'
                : 'text-white/40 hover:text-white hover:bg-white/5'
            }`}
          >
            <Trophy size={16} />
            <span className="text-[10px] sm:text-xs font-bold font-sans">Knockouts</span>
          </button>

          <button
            id="nav_live_btn"
            onClick={() => setActiveTab('live-center')}
            className={`flex flex-col sm:flex-row items-center gap-2 sm:px-4 sm:py-2.5 sm:rounded-xl transition cursor-pointer ${
              activeTab === 'live-center'
                ? 'text-[#00E676] sm:bg-white/10 border-b-2 sm:border-b-0 sm:border border-white/10 font-black'
                : 'text-white/40 hover:text-white hover:bg-white/5'
            }`}
          >
            <Activity size={16} />
            <span className="text-[10px] sm:text-xs font-bold font-sans">Live Arena</span>
          </button>

          <button
            id="nav_leaderboard_btn"
            onClick={() => setActiveTab('leaderboard')}
            className={`flex flex-col sm:flex-row items-center gap-2 sm:px-4 sm:py-2.5 sm:rounded-xl transition cursor-pointer ${
              activeTab === 'leaderboard'
                ? 'text-[#00E676] sm:bg-white/10 border-b-2 sm:border-b-0 sm:border border-white/10 font-black'
                : 'text-white/40 hover:text-white hover:bg-white/5'
            }`}
          >
            <Award size={16} />
            <span className="text-[10px] sm:text-xs font-bold font-sans">Leaderboard</span>
          </button>

          <button
            id="nav_profile_btn"
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col sm:flex-row items-center gap-2 sm:px-4 sm:py-2.5 sm:rounded-xl transition cursor-pointer ${
              activeTab === 'profile'
                ? 'text-[#00E676] sm:bg-white/10 border-b-2 sm:border-b-0 sm:border border-white/10 font-black'
                : 'text-white/40 hover:text-white hover:bg-white/5'
            }`}
          >
            <User size={16} />
            <span className="text-[10px] sm:text-xs font-bold font-sans">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
