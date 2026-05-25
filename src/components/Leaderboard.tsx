import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Award, Loader2, Trophy, Search, RefreshCw, UserCheck } from 'lucide-react';
import { fetchLeaderboard } from '../lib/firebase';
import { UserProfile } from '../types';

interface LeaderboardProps {
  currentUser?: UserProfile;
}

const MOCK_COMPETITORS: UserProfile[] = [
  { name: 'Pep Guardiola', username: 'tactician_pep', points: 245, createdAt: '2026-05-18T10:00:00Z' },
  { name: 'Leo Messi Fan', username: 'messi_10_le', points: 215, createdAt: '2026-05-19T14:30:00Z' },
  { name: 'Special One', username: 'mourinhofan', points: 190, createdAt: '2026-05-20T08:15:00Z' },
  { name: 'Ancelotti Brow', username: 'brow_raised', points: 175, createdAt: '2026-05-21T18:45:00Z' },
  { name: 'Jurgen HeavyMetal', username: 'gegenpresser', points: 155, createdAt: '2026-05-22T11:20:00Z' },
  { name: 'Samba King', username: 'neymarjr_f', points: 120, createdAt: '2026-05-23T09:05:00Z' },
];

export default function Leaderboard({ currentUser }: LeaderboardProps) {
  const [board, setBoard] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const loadLeaderboard = async () => {
    setLoading(true);
    try {
      // Fetch actual registered database profiles
      const dbUsers = await fetchLeaderboard();
      // Ensure current user is present
      const combined = [...dbUsers];
      if (currentUser && !combined.some(u => u.username === currentUser.username)) {
        combined.push(currentUser);
      }

      // Add mock competitors to create a rich leaderboard
      MOCK_COMPETITORS.forEach((mock) => {
        if (!combined.some(u => u.username === mock.username)) {
          combined.push(mock);
        }
      });

      // Sort by points desc
      combined.sort((a, b) => b.points - a.points);
      setBoard(combined);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      // Fallback
      const combinedMock = currentUser ? [currentUser, ...MOCK_COMPETITORS] : [...MOCK_COMPETITORS];
      combinedMock.sort((a, b) => b.points - a.points);
      setBoard(combinedMock);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, [currentUser]);

  const filteredBoard = board.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div id="leaderboard_container" className="space-y-6 max-w-4xl mx-auto px-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/10 gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">Global Leaderboard</h2>
          <p className="text-xs text-white/50 mt-1 font-medium">
            Points are updated dynamically once the real 2026 World Cup matches kick off!
          </p>
        </div>

        <button
          id="refresh_leaderboard"
          onClick={loadLeaderboard}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-black uppercase italic tracking-tighter border border-white/10 transition cursor-pointer"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh Standings
        </button>
      </div>

      {/* Searchbar */}
      <div className="relative">
        <span className="absolute left-4 top-4 text-white/35">
          <Search size={16} />
        </span>
        <input
          id="leaderboard_search_input"
          type="text"
          placeholder="Search predictor usernames or names..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white/3 border border-white/10 focus:border-[#00E676] text-sm placeholder-white/30 text-white outline-none transition"
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-white/40">
          <Loader2 size={32} className="animate-spin text-[#00E676] mb-3" />
          <p className="text-sm font-mono uppercase tracking-widest text-xs">Fetching leader stats...</p>
        </div>
      ) : (
        <div className="bento-glass-card p-5 md:p-6 overflow-hidden space-y-2 shadow-xl shadow-black/20">
          {filteredBoard.length === 0 ? (
            <div className="text-center py-12 text-white/40 text-sm">
              No matching predictor slots found.
            </div>
          ) : (
            filteredBoard.map((competitor, idx) => {
              const isMe = currentUser && competitor.username === currentUser.username;
              const rank = idx + 1;

              return (
                <motion.div
                  id={`leader_row_${competitor.username}`}
                  key={competitor.username}
                  className={`flex items-center justify-between p-4 rounded-xl border transition duration-150 ${
                    isMe
                      ? 'bg-[#00E676]/10 border-[#00E676]/30 text-white shadow-md'
                      : 'bg-white/3 border-white/5 hover:border-white/15 text-white/80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Rank Badge */}
                    <div className="w-8 shrink-0 flex justify-center text-xs font-mono font-black text-slate-400">
                      {rank === 1 ? (
                        <Trophy size={18} className="text-yellow-400" />
                      ) : rank === 2 ? (
                        <Award size={18} className="text-slate-300" />
                      ) : rank === 3 ? (
                        <Award size={18} className="text-amber-600" />
                      ) : (
                        `#${rank}`
                      )}
                    </div>

                    {/* Meta info */}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-sm text-white">
                          {competitor.name}
                        </h4>
                        {isMe && (
                          <span className="flex items-center gap-0.5 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 rounded">
                            <UserCheck size={8} /> YOU
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-white/40 font-mono mt-0.5">
                        @{competitor.username}
                      </p>
                    </div>
                  </div>

                  {/* Points display */}
                  <div className="text-right">
                    <p className="text-lg font-bold font-mono text-[#00E676]">
                      {competitor.points}
                    </p>
                    <p className="text-[9px] uppercase font-mono tracking-widest text-white/30 font-bold mt-0.5">
                      POINTS
                    </p>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
