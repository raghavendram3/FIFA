import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, Copy, Check, Calendar, Award, Share2, LogOut, CheckSquare } from 'lucide-react';
import { UserProfile, Match, Team } from '../types';
import { TEAMS } from '../data/tournamentData';

interface MyProfileProps {
  currentUser: UserProfile;
  matches: Match[];
  predictions: { [matchId: string]: { homeScore: number; awayScore: number } };
  knockoutPredictions: { [roundId: string]: string };
  onLogout: () => void;
}

export default function MyProfile({
  currentUser,
  matches,
  predictions,
  knockoutPredictions,
  onLogout,
}: MyProfileProps) {
  const [copied, setCopied] = useState(false);

  // Statistics calculation
  const totalGroupPredicted = Object.keys(predictions).filter(
    (key) => predictions[key] && predictions[key].homeScore !== undefined && predictions[key].awayScore !== undefined
  ).length;

  const totalBracketPredicted = Object.keys(knockoutPredictions).length;

  // Find Champion team if predicted
  const getSelectedTeamById = (id: string | undefined): Team | null => {
    if (!id) return null;
    return TEAMS.find((t) => t.id === id) || null;
  };
  const championTeam = getSelectedTeamById(knockoutPredictions['FINAL']);

  // Format share summary text
  const generateShareText = () => {
    let text = `🏆 *FIFA 2026 World Cup Predictions* 🏆\n`;
    text += `Predictor: @${currentUser.username}\n\n`;
    text += `📅 Group Stage predicts completed: ${totalGroupPredicted}/72 matches\n`;
    text += `⚽ Knockout Brackets predicted: ${totalBracketPredicted}/31 steps\n\n`;
    
    if (championTeam) {
      text += `⭐ *Predicted Champion*: ${championTeam.flag} ${championTeam.name.toUpperCase()} ⭐\n\n`;
    } else {
      text += `⭐ Predicted Champion: PENDING ⚽\n\n`;
    }

    text += `Predict yours on the FIFA 26 Predictor app!`;
    return text;
  };

  const handleCopy = () => {
    const text = generateShareText();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formattedDate = new Date(currentUser.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div id="profile_container" className="max-w-3xl mx-auto px-4 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <div>
          <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">My Predictor Profile</h2>
          <p className="text-xs text-white/50 mt-1 font-medium">Manage your tournament profile, statistics, and shares.</p>
        </div>

        <button
          id="logout_action"
          onClick={onLogout}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-black uppercase italic tracking-tighter border border-rose-500/20 transition cursor-pointer"
        >
          <LogOut size={14} />
          Sign Out Profile
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Profile Card details */}
        <div className="md:col-span-4 bento-glass-card p-6 flex flex-col items-center text-center justify-center space-y-4 shadow-xl">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#00E676] to-[#00A5CF] flex items-center justify-center font-black text-black text-2xl font-mono">
            {currentUser.name.slice(0, 2).toUpperCase()}
          </div>

          <div>
            <h3 className="text-xl font-bold uppercase italic tracking-tighter text-white">{currentUser.name}</h3>
            <p className="text-xs text-[#00E676] font-mono mt-0.5">@{currentUser.username}</p>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-white/40 font-mono">
            <Calendar size={12} />
            <span>Joined {formattedDate}</span>
          </div>
        </div>

        {/* Prediction Stats & Share Card */}
        <div className="md:col-span-8 space-y-4">
          <div className="bento-glass-card p-6 space-y-6 shadow-xl">
            <h4 className="text-sm font-bold text-white/40 uppercase tracking-widest font-mono text-center">Tournament Stats</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                <p className="text-[10px] text-white/40 font-black uppercase tracking-widest font-mono">Leader Points</p>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-3xl font-black text-[#00E676] font-mono">{currentUser.points}</span>
                  <span className="text-[10px] text-white/30 font-bold font-mono">PTS</span>
                </div>
              </div>

              <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                <p className="text-[10px] text-white/40 font-black uppercase tracking-widest font-mono">Prediction Progress</p>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-3xl font-black text-white font-mono">
                    {Math.round(((totalGroupPredicted + totalBracketPredicted) / 103) * 100)}%
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3.5 pt-2 border-t border-white/5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/60 font-black uppercase italic tracking-tighter flex items-center gap-1.5">
                  <CheckSquare size={13} className="text-[#00E676]" />
                  Group Matches Predicted
                </span>
                <span className="font-bold font-mono text-white">{totalGroupPredicted} / 72</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-white/60 font-black uppercase italic tracking-tighter flex items-center gap-1.5">
                  <CheckSquare size={13} className="text-[#00E676]" />
                  Knockout Brackets Advanced
                </span>
                <span className="font-bold font-mono text-white">{totalBracketPredicted} / 31</span>
              </div>
            </div>
          </div>

          {/* Sharing Card */}
          <div className="bento-glass-card p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2">
              <Share2 size={16} className="text-[#00E676]" />
              <h5 className="text-xs font-black text-white uppercase tracking-wider font-mono">Share Your Bracket Predictions</h5>
            </div>
            
            <p className="text-xs text-white/45 leading-relaxed font-semibold">
              Copy your predicted champion and prediction progress statistics to share directly with your buddies on social feeds or messaging chats.
            </p>

            <button
              id="copy_share_text"
              onClick={handleCopy}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-white/5 border border-white/10 hover:bg-[#00E676]/10 text-[#00E676] hover:border-[#00E676]/40 text-xs font-black uppercase italic tracking-tighter transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check size={14} className="text-[#00E676]" />
                  <span className="text-[#00E676]">Copied text!</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Copy Bracket Stats Clipboard</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
