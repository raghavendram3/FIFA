import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  Zap, 
  RefreshCw, 
  Trophy, 
  TrendingUp, 
  HelpCircle, 
  CheckCircle, 
  AlertCircle,
  XCircle,
  Clock,
  Compass,
  ArrowRight
} from 'lucide-react';
import { OfficialMatch, GradedPrediction, calculateOfficialStandings, computePredictionMetrics, advanceSimulationStep, getOfficialMatches, saveOfficialMatches } from '../lib/sportsApi';
import { Team, UserProfile } from '../types';
import { GROUPS, TEAMS } from '../data/tournamentData';

interface LiveMatchCenterProps {
  currentUser: UserProfile;
  predictions: { [matchId: string]: { homeScore: number; awayScore: number } };
  onUpdatePoints: (newPoints: number) => void;
}

export default function LiveMatchCenter({
  currentUser,
  predictions,
  onUpdatePoints,
}: LiveMatchCenterProps) {
  const [officialMatches, setOfficialMatches] = useState<OfficialMatch[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<string>('A');
  const [simIntervalRate, setSimIntervalRate] = useState<number>(0); // 0 means stopped
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'live-scores' | 'accuracy'>('live-scores');

  // Load official matches on startup
  useEffect(() => {
    const data = getOfficialMatches();
    setOfficialMatches(data);
  }, []);

  // Update points across profile/leaderboard when accuracy metrics change
  const metrics = computePredictionMetrics(predictions, officialMatches);
  const currentPoints = metrics.totalPoints;

  useEffect(() => {
    if (currentUser.points !== currentPoints) {
      onUpdatePoints(currentPoints);
    }
  }, [currentPoints]);

  // Handle ticking the simulation step
  const handleSimulationTick = () => {
    setIsSimulating(true);
    const updated = advanceSimulationStep(officialMatches);
    setOfficialMatches(updated);
    setTimeout(() => setIsSimulating(false), 500);
  };

  // Automated live ticker effect
  useEffect(() => {
    if (simIntervalRate <= 0) return;

    const interval = setInterval(() => {
      setOfficialMatches((prevMatches) => {
        const updated = advanceSimulationStep(prevMatches);
        return updated;
      });
    }, simIntervalRate * 1000);

    return () => clearInterval(interval);
  }, [simIntervalRate]);

  // Reset sports database
  const handleResetTournamentFeed = () => {
    localStorage.removeItem('fifa_2026_official_matches');
    const fresh = getOfficialMatches();
    setOfficialMatches(fresh);
    setSimIntervalRate(0);
  };

  // Complete simulation of all matches quickly
  const handleSimulateAllMatches = () => {
    const updated = officialMatches.map((m) => {
      if (m.status === 'finished') return m;
      
      const homeScore = Math.floor(Math.random() * 4);
      const awayScore = Math.floor(Math.random() * 4);
      return {
        ...m,
        status: 'finished' as const,
        homeScore,
        awayScore,
      };
    });
    setOfficialMatches(updated);
    saveOfficialMatches(updated);
  };

  const standings = calculateOfficialStandings(selectedGroup, officialMatches);
  const groupM = officialMatches.filter((m) => m.group === selectedGroup);

  // Group selector filter count
  const getLiveMatchCountTotal = () => officialMatches.filter((m) => m.status === 'live').length;
  const getFinishedMatchCountTotal = () => officialMatches.filter((m) => m.status === 'finished').length;

  return (
    <div id="live_match_center" className="max-w-7xl mx-auto px-4 lg:px-6 space-y-8 pb-12">
      {/* Top Banner Control Panel */}
      <div className="bento-glass-card p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
        {/* Glow ambient effects */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#00E676]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 left-1/3 w-40 h-40 bg-[#00A5CF]/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00E676] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#00E676]"></span>
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest font-mono text-[#00E676]">
              Real-Time Feed Enabled
            </span>
          </div>
          <h2 className="text-3xl font-black uppercase italic tracking-tighter text-white">
            FIFA 26 <span className="text-[#00A5CF]">Live Arena</span>
          </h2>
          <p className="text-xs text-white/50 max-w-xl font-medium leading-relaxed">
            Monitor mock live scores, official qualification results, and standings. Grade your forecasts in real-time, gain predictor points, and climb standings.
          </p>
        </div>

        {/* Real-time Simulator Action controls */}
        <div className="flex flex-wrap gap-2 md:self-center shrink-0">
          <button
            id="sim_tick_btn"
            disabled={isSimulating}
            onClick={handleSimulationTick}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#00E676]/10 hover:bg-[#00E676]/20 text-[#00E676] text-xs font-black uppercase italic tracking-tighter border border-[#00E676]/25 transition cursor-pointer disabled:opacity-50"
          >
            <Zap size={14} className={isSimulating ? 'animate-bounce' : ''} />
            Advance Match Minute
          </button>

          {simIntervalRate === 0 ? (
            <button
              onClick={() => setSimIntervalRate(3)}
              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#00A5CF]/10 hover:bg-[#00A5CF]/20 text-[#00A5CF] text-xs font-black uppercase italic tracking-tighter border border-[#00A5CF]/20 transition cursor-pointer"
            >
              <Activity size={14} className="animate-pulse" />
              Auto Tick (3s)
            </button>
          ) : (
            <button
              onClick={() => setSimIntervalRate(0)}
              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 text-xs font-black uppercase italic tracking-tighter border border-orange-500/20 transition cursor-pointer"
            >
              <Clock size={14} />
              Pause Auto Tick
            </button>
          )}

          <button
            id="sim_all_btn"
            onClick={handleSimulateAllMatches}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 text-xs font-black uppercase italic tracking-tighter border border-purple-500/20 transition cursor-pointer"
          >
            Simulate All Matches
          </button>

          <button
            id="reset_feed_btn"
            onClick={handleResetTournamentFeed}
            className="flex items-center justify-center p-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 border border-white/10 transition cursor-pointer"
            title="Reset Database"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Internal View Selection */}
      <div id="live_view_tabs" className="flex bg-white/3 p-1 rounded-2xl border border-white/5 justify-start items-center gap-2 max-w-sm">
        <button
          onClick={() => setActiveTab('live-scores')}
          className={`flex-1 py-3.5 text-xs font-black uppercase tracking-tighter rounded-xl transition text-center focus:outline-none cursor-pointer ${
            activeTab === 'live-scores'
              ? 'bg-[#00E676] text-[#050B14] shadow-lg shadow-[#00E676]/15'
              : 'text-white/40 hover:text-white'
          }`}
        >
          Scores & Standings
        </button>
        <button
          onClick={() => setActiveTab('accuracy')}
          className={`flex-1 py-3.5 text-xs font-black uppercase tracking-tighter rounded-xl transition text-center focus:outline-none cursor-pointer ${
            activeTab === 'accuracy'
              ? 'bg-[#00E676] text-[#050B14] shadow-lg shadow-[#00E676]/15'
              : 'text-white/40 hover:text-white'
          }`}
        >
          My Accuracy ({metrics.accuracyRate}%)
        </button>
      </div>

      {activeTab === 'live-scores' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Matches List Dashboard */}
          <div className="lg:col-span-7 space-y-4">
            {/* Quick Live matches ticker box */}
            {getLiveMatchCountTotal() > 0 && (
              <div className="p-4 rounded-3xl bg-red-500/5 border border-red-500/20 space-y-3 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-red-500 font-mono flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                    Live Match Updates ({getLiveMatchCountTotal()})
                  </span>
                </div>
                
                <div className="grid grid-cols-1 gap-2.5">
                  {officialMatches.filter(m => m.status === 'live').map(m => (
                    <div key={m.id} className="bg-black/40 border border-white/5 rounded-2xl p-4 flex items-center justify-between text-xs gap-3">
                      <div className="flex flex-col text-left">
                        <span className="text-[9px] font-mono text-red-500 font-extrabold uppercase animate-pulse">{m.minute}' LIVE</span>
                        <span className="text-[10px] text-white/50 font-mono font-semibold truncate max-w-[120px]">{m.city}</span>
                      </div>

                      <div className="flex items-center justify-center gap-4 text-center">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{m.homeTeam.flag}</span>
                          <span className="font-bold text-white uppercase tracking-tighter hidden sm:inline">{m.homeTeam.name.slice(0, 3)}</span>
                        </div>
                        <div className="bg-black/60 px-3 py-1.5 rounded-xl font-mono text-lg font-black text-white tracking-widest min-w-[64px]">
                          {m.homeScore} - {m.awayScore}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white uppercase tracking-tighter hidden sm:inline">{m.awayTeam.name.slice(0, 3)}</span>
                          <span className="text-xl">{m.awayTeam.flag}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] bg-[#00E676]/10 text-[#00E676] border border-[#00E676]/20 px-2.5 py-1 rounded-xl font-mono uppercase font-black">
                          Group {m.group}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Static Group Fixtures List */}
            <div className="bento-glass-card p-5 md:p-6 shadow-xl shadow-black/20">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3 border-b border-white/5 pb-4">
                <h3 className="text-xs font-black text-[#00E676] uppercase tracking-wider font-mono">
                  Fixtures list (gp. {selectedGroup})
                </h3>

                {/* Group Letters Carousel select */}
                <div id="live_group_carousel" className="flex items-center gap-1.5 overflow-x-auto max-w-full py-1 scrollbar-none">
                  {GROUPS.map(letter => (
                    <button
                      key={letter}
                      onClick={() => setSelectedGroup(letter)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black font-sans transition cursor-pointer ${
                        selectedGroup === letter
                          ? 'bg-[#00E676] text-[#050B14] font-black'
                          : 'bg-white/5 text-white/50 border border-white/10 hover:text-white'
                      }`}
                    >
                      GP. {letter}
                    </button>
                  ))}
                </div>
              </div>

              {groupM.length === 0 ? (
                <div className="text-center py-12 text-white/40 text-xs uppercase font-mono tracking-wider">
                  No fixtures configured.
                </div>
              ) : (
                <div className="space-y-3">
                  {groupM.map((m) => {
                    // Find user prediction for this match
                    const userPred = predictions[m.id];
                    const hasUserPred = userPred !== undefined && userPred.homeScore !== undefined && userPred.awayScore !== undefined;

                    return (
                      <div
                        key={m.id}
                        className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-2xl bg-white/3 border border-white/5 hover:border-white/10 transition duration-150 gap-4"
                      >
                        {/* Status detail */}
                        <div className="w-full sm:w-1/4 text-center sm:text-left">
                          {m.status === 'live' ? (
                            <span className="text-[10px] font-mono text-red-500 font-black uppercase animate-pulse flex items-center gap-1 justify-center sm:justify-start">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                              {m.minute}' LIVE
                            </span>
                          ) : m.status === 'finished' ? (
                            <span className="text-[10px] font-mono text-white/40 uppercase font-black">
                              FT - COMPLETED
                            </span>
                          ) : (
                            <span className="text-[10px] font-mono text-white/30 uppercase font-bold">
                              {m.date}
                            </span>
                          )}
                          <p className="text-xs text-white/60 mt-0.5 truncate max-w-[150px] font-sans font-medium">{m.city}</p>
                        </div>

                        {/* Visual Teams VS Banner */}
                        <div className="flex-1 flex items-center justify-center gap-4 text-center w-full">
                          <div className="flex-1 flex items-center justify-end gap-2 text-right">
                            <span className="text-xs font-black uppercase italic tracking-tighter text-white truncate max-w-[90px]">{m.homeTeam.name}</span>
                            <span className="text-2xl">{m.homeTeam.flag}</span>
                          </div>

                          <div className="bg-black/40 border border-white/5 px-3 py-1.5 rounded-2xl font-mono text-sm font-black text-[#00E676] tracking-widest min-w-[56px]">
                            {m.homeScore !== undefined && m.awayScore !== undefined ? `${m.homeScore} - ${m.awayScore}` : 'VS'}
                          </div>

                          <div className="flex-1 flex items-center justify-start gap-2 text-left">
                            <span className="text-2xl">{m.awayTeam.flag}</span>
                            <span className="text-xs font-black uppercase italic tracking-tighter text-white truncate max-w-[90px]">{m.awayTeam.name}</span>
                          </div>
                        </div>

                        {/* Right predictions summary snippet */}
                        <div className="w-full sm:w-1/4 text-center sm:text-right flex sm:flex-col justify-between items-center sm:justify-center border-t border-white/5 sm:border-0 pt-2 sm:pt-0">
                          <span className="text-[10px] text-white/40 font-mono sm:hidden block uppercase tracking-wider">Your Prediction</span>
                          {hasUserPred ? (
                            <div className="text-right">
                              <span className="text-xs font-bold font-mono text-white">
                                Pred: <span className="text-[#00A5CF]">{userPred.homeScore} - {userPred.awayScore}</span>
                              </span>
                              {m.status === 'finished' && (
                                <p className="text-[9px] font-black uppercase font-mono tracking-wide text-[#00E676] mt-0.5">
                                  {userPred.homeScore === m.homeScore && userPred.awayScore === m.awayScore ? '+3 PTS EXACT' : 
                                   (userPred.homeScore > userPred.awayScore && m.homeScore! > m.awayScore!) ||
                                   (userPred.awayScore > userPred.homeScore && m.awayScore! > m.homeScore!) ||
                                   (userPred.homeScore === userPred.awayScore && m.homeScore === m.awayScore) ? '+1 PTS OUTCOME' : '0 PTS INCORRECT'}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-[10px] text-white/30 italic font-mono uppercase">
                              No Predict Entry
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Standings Console and statistics side-by-side */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bento-glass-card p-5 md:p-6 shadow-xl shadow-black/20">
              <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
                <h3 className="text-xs font-black text-[#00E676] uppercase tracking-wider font-mono">
                  Official Standings (gp. {selectedGroup})
                </h3>
                <div className="flex items-center gap-1.5 text-[9px] text-[#00E676] bg-[#00E676]/10 border border-[#00E676]/20 px-2.5 py-1 rounded-xl font-black uppercase font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E676] animate-pulse"></span>
                  Top 2 Qualify
                </div>
              </div>

              {/* Standings Table details */}
              <div className="space-y-2">
                {/* Header Row */}
                <div className="grid grid-cols-12 text-[10px] font-bold text-white/30 uppercase tracking-widest px-3 py-1 font-mono">
                  <div className="col-span-1">#</div>
                  <div className="col-span-5">Team</div>
                  <div className="col-span-1 text-center font-bold">P</div>
                  <div className="col-span-1 text-center font-bold">W</div>
                  <div className="col-span-1 text-center font-bold">D</div>
                  <div className="col-span-1 text-center font-bold">L</div>
                  <div className="col-span-1 text-center font-bold">GD</div>
                  <div className="col-span-2 text-center text-white/90 font-bold">PTS</div>
                </div>

                {standings.map((row, idx) => {
                  const isTopTwo = idx < 2;
                  const bgClass = isTopTwo 
                    ? 'bg-[#00E676]/5 border-l-4 border-[#00E676]' 
                    : idx === 2 
                    ? 'bg-[#00A5CF]/5 border-l-4 border-[#00A5CF]' 
                    : 'bg-white/3 border-l-4 border-white/10';

                  return (
                    <div
                      key={row.team.id}
                      className={`grid grid-cols-12 items-center text-xs px-3 py-3 rounded-xl border border-white/5 transition duration-150 ${bgClass}`}
                    >
                      <div className="col-span-1 text-[11px] text-white/40 font-mono font-bold">
                        {idx + 1}
                      </div>

                      <div className="col-span-5 flex items-center gap-2">
                        <span className="text-lg leading-none">{row.team.flag}</span>
                        <span className="text-white truncate font-black uppercase italic tracking-tight text-[11px] sm:text-xs">
                          {row.team.name}
                        </span>
                      </div>

                      <div className="col-span-1 text-center text-white/50 font-bold font-mono">
                        {row.played}
                      </div>

                      <div className="col-span-1 text-center text-white/50 font-bold font-mono">
                        {row.won}
                      </div>

                      <div className="col-span-1 text-center text-white/50 font-bold font-mono">
                        {row.drawn}
                      </div>

                      <div className="col-span-1 text-center text-white/50 font-bold font-mono">
                        {row.lost}
                      </div>

                      <div className="col-span-1 text-center text-white/60 font-bold font-mono">
                        {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                      </div>

                      <div className="col-span-2 text-center text-[#00E676] font-black font-mono">
                        {row.points}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Informative text */}
              <p className="text-[10px] text-white/40 leading-relaxed mt-4 bg-white/3 p-4 rounded-2xl border border-white/5">
                <span className="text-[#00A5CF] font-bold uppercase block mb-1">Live Group Standings</span>
                These standings represent matches simulated or fetched as part of the live tournaments schedule. Complete matches in the left column to populate points.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'accuracy' && (
        <div className="space-y-6">
          {/* Main Accuracy Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bento-glass-card p-6 flex flex-col justify-between shadow-xl min-h-[140px]">
              <span className="text-[10px] text-white/40 font-black uppercase tracking-widest font-mono">
                Predictor Accuracy
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-4xl font-extrabold text-[#00E676] font-mono">
                  {metrics.accuracyRate}%
                </span>
                <span className="text-[10px] text-white/30 font-bold font-mono uppercase">
                  RATE
                </span>
              </div>
              <p className="text-[10px] text-white/40 font-sans mt-2">
                Overall correct outcome forecasts ({metrics.exactCount + metrics.outcomeCount} / {metrics.totalFinished} matches)
              </p>
            </div>

            <div className="bento-glass-card p-6 flex flex-col justify-between shadow-xl min-h-[140px]">
              <span className="text-[10px] text-white/40 font-black uppercase tracking-widest font-mono">
                Simulated Score Points
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-4xl font-extrabold text-[#00A5CF] font-mono">
                  {metrics.totalPoints}
                </span>
                <span className="text-[10px] text-white/30 font-bold font-mono uppercase">
                  PTS
                </span>
              </div>
              <p className="text-[10px] text-white/40 font-sans mt-2">
                Points achieved comparing predicted scores to official match ends.
              </p>
            </div>

            <div className="bento-glass-card p-6 flex flex-col justify-between shadow-xl min-h-[140px]">
              <span className="text-[10px] text-white/40 font-black uppercase tracking-widest font-mono">
                Exact Forecasts
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-4xl font-extrabold text-white font-mono">
                  {metrics.exactCount}
                </span>
                <span className="text-[10px] text-white/30 font-bold font-mono uppercase">
                  GAMES
                </span>
              </div>
              <p className="text-[10px] text-white/40 font-sans mt-2">
                Perfect score predictions (e.g. 2-1 matches guessed identically).
              </p>
            </div>

            <div className="bento-glass-card p-6 flex flex-col justify-between shadow-xl min-h-[140px]">
              <span className="text-[10px] text-white/40 font-black uppercase tracking-widest font-mono">
                Completed Predictions
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-4xl font-extrabold text-purple-400 font-mono">
                  {metrics.totalFinished}
                </span>
                <span className="text-[10px] text-white/30 font-bold font-mono uppercase">
                  TOTAL
                </span>
              </div>
              <p className="text-[10px] text-white/40 font-sans mt-2">
                Predictor match slots evaluated against finished official results.
              </p>
            </div>
          </div>

          {/* Detailed predictions list with accurate results */}
          <div className="bento-glass-card p-5 md:p-6 shadow-xl shadow-black/20">
            <h3 className="text-xs font-black text-[#00E676] uppercase tracking-wider font-mono mb-4">
              Prediction Audit & Logs History
            </h3>

            {metrics.totalFinished === 0 ? (
              <div className="text-center py-16 text-white/30 text-xs">
                <AlertCircle size={32} className="text-[#00A5CF] mx-auto mb-3 animate-pulse" />
                <p className="uppercase font-mono tracking-widest leading-relaxed">No finished matches evaluated yet.</p>
                <p className="text-[10px] font-sans text-white/40 mt-1">Advance match minutes, wait for live games to terminate, and check back!</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {metrics.allGraded.filter(x => x.status === 'finished').map((g) => (
                  <div
                    key={g.matchId}
                    className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-2xl bg-white/2 border border-white/5 hover:border-white/10 transition gap-4"
                  >
                    <div className="flex items-center gap-2 max-w-[150px] truncate">
                      <span className="text-[10px] uppercase font-mono bg-white/5 border border-white/10 px-2 py-0.5 rounded-md text-white/50 font-bold">
                        GP. {g.matchId.split('_')[1]}
                      </span>
                    </div>

                    <div className="flex-1 flex items-center justify-center gap-3 text-center w-full max-w-lg">
                      {/* Predicted score */}
                      <div className="flex-1 text-right">
                        <span className="text-xs text-white/50 block font-mono">Guessed Score</span>
                        <span className="text-sm font-black text-white">
                          {g.homeTeam.flag} {g.predictedHome} - {g.predictedAway} {g.awayTeam.flag}
                        </span>
                      </div>

                      <div className="p-3 bg-black/40 rounded-xl">
                        <ArrowRight size={14} className="text-white/20" />
                      </div>

                      {/* Official score */}
                      <div className="flex-1 text-left">
                        <span className="text-xs text-white/50 block font-mono">Official End</span>
                        <span className="text-sm font-black text-[#00E676]">
                          {g.homeTeam.flag} {g.officialHome} - {g.officialAway} {g.awayTeam.flag}
                        </span>
                      </div>
                    </div>

                    {/* Graded success tier */}
                    <div>
                      {g.resultType === 'exact' ? (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#00E676]/10 text-[#00E676] border border-[#00E676]/20 font-black text-[10px] uppercase tracking-wider font-mono">
                          <CheckCircle size={12} />
                          EXACT (+3 PTS)
                        </div>
                      ) : g.resultType === 'outcome' ? (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#00A5CF]/10 text-[#00A5CF] border border-[#00A5CF]/20 font-black text-[10px] uppercase tracking-wider font-mono">
                          <Compass size={12} />
                          OUTCOME (+1 PTS)
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-300 border border-rose-500/20 font-black text-[10px] uppercase tracking-wider font-mono">
                          <XCircle size={12} />
                          WRONG (+0 PTS)
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
