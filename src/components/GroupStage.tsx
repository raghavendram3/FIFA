import React from 'react';
import { motion } from 'motion/react';
import { HelpCircle, ChevronLeft, ChevronRight, Zap, RefreshCw } from 'lucide-react';
import { Team, Match, GroupTable } from '../types';
import { GROUPS, TEAMS } from '../data/tournamentData';

interface GroupStageProps {
  matches: Match[];
  predictions: { [matchId: string]: { homeScore: number; awayScore: number } };
  onChangePrediction: (matchId: string, homeScore: number | undefined, awayScore: number | undefined) => void;
  onAutoSimulateGroup: (groupLetter: string) => void;
  onClearGroup: (groupLetter: string) => void;
}

export default function GroupStage({
  matches,
  predictions,
  onChangePrediction,
  onAutoSimulateGroup,
  onClearGroup
}: GroupStageProps) {
  const [selectedGroup, setSelectedGroup] = React.useState<string>('A');

  // Find index of selected group to support quick back/forth buttons
  const currentGroupIdx = GROUPS.indexOf(selectedGroup);

  const navigateGroup = (dir: 'prev' | 'next') => {
    let nextIdx = dir === 'prev' ? currentGroupIdx - 1 : currentGroupIdx + 1;
    if (nextIdx < 0) nextIdx = GROUPS.length - 1;
    if (nextIdx >= GROUPS.length) nextIdx = 0;
    setSelectedGroup(GROUPS[nextIdx]);
  };

  // Filter teams and matches for selected group
  const groupTeams = TEAMS.filter((t) => t.group === selectedGroup);
  const groupMatches = matches.filter((m) => m.group === selectedGroup);

  // Compute Group Standings dynamically!
  const calculateGroupTable = (): { team: Team; played: number; won: number; drawn: number; lost: number; goalsFor: number; goalsAgainst: number; goalDifference: number; points: number }[] => {
    const table: GroupTable = {};

    // Initialize standings for the 4 teams
    groupTeams.forEach((t) => {
      table[t.id] = {
        team: t,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
      };
    });

    groupMatches.forEach((m) => {
      const pred = predictions[m.id];
      if (pred && pred.homeScore !== undefined && pred.awayScore !== undefined && !isNaN(pred.homeScore) && !isNaN(pred.awayScore)) {
        const hs = pred.homeScore;
        const as = pred.awayScore;

        table[m.homeTeam.id].played += 1;
        table[m.awayTeam.id].played += 1;

        table[m.homeTeam.id].goalsFor += hs;
        table[m.homeTeam.id].goalsAgainst += as;
        table[m.awayTeam.id].goalsFor += as;
        table[m.awayTeam.id].goalsAgainst += hs;

        table[m.homeTeam.id].goalDifference = table[m.homeTeam.id].goalsFor - table[m.homeTeam.id].goalsAgainst;
        table[m.awayTeam.id].goalDifference = table[m.awayTeam.id].goalsFor - table[m.awayTeam.id].goalsAgainst;

        if (hs > as) {
          table[m.homeTeam.id].won += 1;
          table[m.homeTeam.id].points += 3;
          table[m.awayTeam.id].lost += 1;
        } else if (as > hs) {
          table[m.awayTeam.id].won += 1;
          table[m.awayTeam.id].points += 3;
          table[m.homeTeam.id].lost += 1;
        } else {
          table[m.homeTeam.id].drawn += 1;
          table[m.homeTeam.id].points += 1;
          table[m.awayTeam.id].drawn += 1;
          table[m.awayTeam.id].points += 1;
        }
      }
    });

    // Sort table using standard FIFA guidelines: Points, GD, GF
    return Object.values(table).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      return a.team.name.localeCompare(b.team.name);
    });
  };

  const standings = calculateGroupTable();

  // Highlight index for styling the qualification thresholds
  // 1st and 2nd qualify (green-tint), 3rd (blue-tint for possible wildcard), 4th (red-tint out)
  const getRowBgClass = (idx: number) => {
    if (idx < 2) return 'bg-[#00E676]/5 hover:bg-[#00E676]/10 border-l-4 border-[#00E676]';
    if (idx === 2) return 'bg-[#00A5CF]/5 hover:bg-[#00A5CF]/10 border-l-4 border-[#00A5CF]';
    return 'bg-white/3 hover:bg-white/5 border-l-4 border-white/10';
  };

  const countGroupPredictionsCompleted = (group: string): number => {
    const groupM = matches.filter((m) => m.group === group);
    return groupM.filter((m) => predictions[m.id] !== undefined).length;
  };

  return (
    <div id="group_stage_dashboard" className="space-y-6 max-w-7xl mx-auto px-4 lg:px-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-white/10 gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">Group Stage Predictor</h2>
          <p className="text-xs text-white/50 mt-1">
            Predict scores of the 72 group stage matches to advance your favorites.
          </p>
        </div>

        {/* Action simulators */}
        <div className="flex items-center gap-2">
          <button
            id="sim_btn"
            onClick={() => onAutoSimulateGroup(selectedGroup)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00E676]/10 hover:bg-[#00E676]/20 text-[#00E676] text-xs font-black uppercase italic tracking-tighter border border-[#00E676]/20 transition cursor-pointer"
          >
            <Zap size={14} />
            Quick Sim Standard Standings
          </button>
          <button
            id="clear_btn"
            onClick={() => onClearGroup(selectedGroup)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-black uppercase italic tracking-tighter border border-white/10 transition cursor-pointer"
          >
            <RefreshCw size={14} />
            Reset
          </button>
        </div>
      </div>

      {/* Modern Group Selector Pills */}
      <div id="group_pills_container" className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none">
        <button
          onClick={() => navigateGroup('prev')}
          className="p-3 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 transition cursor-pointer"
        >
          <ChevronLeft size={16} />
        </button>

        <div className="flex gap-1.5 min-w-max">
          {GROUPS.map((letter) => {
            const isSelected = selectedGroup === letter;
            const completedCount = countGroupPredictionsCompleted(letter);
            const isFullyPredicted = completedCount === 6;

            return (
              <button
                id={`group_pill_${letter}`}
                key={letter}
                onClick={() => setSelectedGroup(letter)}
                className={`relative px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-tighter flex flex-col items-center min-w-[70px] transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#00E676] text-slate-950 shadow-lg shadow-[#00E676]/20'
                    : 'bg-white/5 border border-white/10 text-white/50 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>GROUP {letter}</span>
                <span className={`text-[10px] mt-0.5 font-bold font-mono ${
                  isSelected ? 'text-slate-900/60' : isFullyPredicted ? 'text-[#00E676]' : 'text-white/30'
                }`}>
                  {completedCount}/6
                </span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => navigateGroup('next')}
          className="p-3 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 transition cursor-pointer"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Interactive Match Editor & Dynamic Group Standings Card Grid */}
      <div id="group_grid_layout" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Match Prediction Editor list */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bento-glass-card p-5 md:p-6 shadow-xl shadow-black/20">
            <h3 className="text-xs font-black text-[#00E676] uppercase tracking-wider mb-4 font-mono">
              Group {selectedGroup} Fixtures
            </h3>

            <div className="space-y-3">
              {groupMatches.map((match) => {
                const pred = predictions[match.id];

                const handleHomeChange = (valStr: string) => {
                  const val = valStr === '' ? undefined : parseInt(valStr, 10);
                  onChangePrediction(match.id, val, pred ? pred.awayScore : undefined);
                };

                const handleAwayChange = (valStr: string) => {
                  const val = valStr === '' ? undefined : parseInt(valStr, 10);
                  onChangePrediction(match.id, pred ? pred.homeScore : undefined, val);
                };

                return (
                  <motion.div
                    key={match.id}
                    className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-2xl bg-white/3 border border-white/5 hover:border-white/15 transition duration-200 gap-4"
                  >
                    {/* Time / City info */}
                    <div className="w-full sm:w-1/4 text-center sm:text-left">
                      <p className="text-[10px] font-bold font-mono text-white/40 uppercase tracking-widest">{match.date}</p>
                      <p className="text-xs text-white/60 mt-0.5 truncate max-w-[150px] font-sans font-medium">{match.city}</p>
                    </div>

                    {/* Team versus prediction boxes */}
                    <div className="flex-1 flex items-center justify-center gap-3 w-full">
                      {/* Home Team */}
                      <div className="flex-1 flex items-center justify-end gap-2 text-right">
                        <span className="text-xs sm:text-sm font-black uppercase italic tracking-tighter truncate max-w-[100px] text-white">
                          {match.homeTeam.name}
                        </span>
                        <span className="text-2xl" title={match.homeTeam.name}>
                          {match.homeTeam.flag}
                        </span>
                      </div>

                      {/* Prediction Input Fields */}
                      <div className="flex items-center gap-1 shrink-0 px-2">
                        <input
                          id={`score_home_${match.id}`}
                          type="number"
                          min="0"
                          max="19"
                          placeholder="-"
                          value={pred && pred.homeScore !== undefined ? pred.homeScore : ''}
                          onChange={(e) => handleHomeChange(e.target.value)}
                          className="w-11 h-11 text-center rounded-xl bg-black/40 border border-white/10 text-[#00E676] font-black text-lg focus:border-[#00E676] focus:ring-1 focus:ring-[#00E676] outline-none transition duration-150 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <span className="text-white/20 font-black font-mono">:</span>
                        <input
                          id={`score_away_${match.id}`}
                          type="number"
                          min="0"
                          max="19"
                          placeholder="-"
                          value={pred && pred.awayScore !== undefined ? pred.awayScore : ''}
                          onChange={(e) => handleAwayChange(e.target.value)}
                          className="w-11 h-11 text-center rounded-xl bg-black/40 border border-white/10 text-[#00E676] font-black text-lg focus:border-[#00E676] focus:ring-1 focus:ring-[#00E676] outline-none transition duration-150 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>

                      {/* Away Team */}
                      <div className="flex-1 flex items-center justify-start gap-2">
                        <span className="text-2xl" title={match.awayTeam.name}>
                          {match.awayTeam.flag}
                        </span>
                        <span className="text-xs sm:text-sm font-black uppercase italic tracking-tighter truncate max-w-[100px] text-white">
                          {match.awayTeam.name}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dynamic Standings Table Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bento-glass-card p-5 md:p-6 shadow-xl shadow-black/20">
            <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
              <h3 className="text-xs font-black text-[#00E676] uppercase tracking-wider font-mono">
                Live Standings (GP. {selectedGroup})
              </h3>
              <div className="flex items-center gap-1.5 text-[9px] text-[#00E676] bg-[#00E676]/10 border border-[#00E676]/20 px-2.5 py-1 rounded-xl font-black uppercase font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00E676] animate-pulse"></span>
                Top 2 Qualify
              </div>
            </div>

            {/* Standings table */}
            <div className="space-y-2">
              {/* Header row */}
              <div className="grid grid-cols-12 text-[10px] font-bold text-white/30 uppercase tracking-widest px-3 py-1 font-mono">
                <div className="col-span-1">#</div>
                <div className="col-span-5">Team</div>
                <div className="col-span-1 text-center font-bold">P</div>
                <div className="col-span-1 text-center font-bold">W</div>
                <div className="col-span-1 text-center font-bold">D</div>
                <div className="col-span-1 text-center font-bold">L</div>
                <div className="col-span-1 text-center font-bold">GD</div>
                <div className="col-span-1 text-center text-white/90 font-bold">PTS</div>
              </div>

              {standings.map((row, idx) => {
                return (
                  <div
                    key={row.team.id}
                    className={`grid grid-cols-12 items-center text-xs px-3 py-3 rounded-xl border border-white/5 transition duration-150 ${getRowBgClass(
                      idx
                    )}`}
                  >
                    <div className="col-span-1 text-[11px] text-white/40 font-mono font-bold">
                      {idx + 1}
                    </div>
                    <div className="col-span-5 flex items-center gap-2">
                      <span className="text-lg leading-none">{row.team.flag}</span>
                      <span className="text-white truncate font-black uppercase italic tracking-tight text-[11px] sm:text-xs">{row.team.name}</span>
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
                    <div className="col-span-1 text-center text-[#00E676] font-black font-mono">
                      {row.points}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Explanatory legend for rules */}
            <div className="mt-4 flex items-start gap-2 p-4 rounded-2xl bg-white/3 border border-white/5 text-[10px] text-white/50 leading-relaxed">
              <HelpCircle size={14} className="text-[#00A5CF] shrink-0 mt-0.5" />
              <div>
                <p>
                  <strong className="text-[#00E676] uppercase">1st & 2nd</strong> progress to the Round of 32 automatically. The <strong className="text-[#00A5CF] uppercase">3rd</strong> placed team enters the wildcard ranking pools.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
