import React from 'react';
import { motion } from 'motion/react';
import { Trophy, HelpCircle, ChevronRight, Lock, CheckCircle } from 'lucide-react';
import { Team, Match, PredictionState } from '../types';
import { TEAMS, GROUPS } from '../data/tournamentData';

interface KnockoutStageProps {
  matches: Match[];
  predictions: { [matchId: string]: { homeScore: number; awayScore: number } };
  knockoutPredictions: { [roundId: string]: string };
  onChangeKnockout: (roundId: string, winnerId: string) => void;
}

export default function KnockoutStage({
  matches,
  predictions,
  knockoutPredictions,
  onChangeKnockout,
}: KnockoutStageProps) {
  const [activeStage, setActiveStage] = React.useState<'R32' | 'R16' | 'QF' | 'SF' | 'FINAL'>('R32');

  // --- 1. Compute Qualifiers from Group Stage (or Deterministic fallback) ---
  const getGroupStandings = (groupLetter: string): Team[] => {
    const groupTeams = TEAMS.filter((t) => t.group === groupLetter);
    const groupMatches = matches.filter((m) => m.group === groupLetter);

    const scores = groupTeams.map((team) => {
      let played = 0, won = 0, drawn = 0, lost = 0, gf = 0, ga = 0, points = 0;

      groupMatches.forEach((m) => {
        const p = predictions[m.id];
        // If user entered prediction, calculate.
        if (p && p.homeScore !== undefined && p.awayScore !== undefined) {
          const isHome = m.homeTeam.id === team.id;
          const isAway = m.awayTeam.id === team.id;
          if (isHome || isAway) {
            played += 1;
            const hs = p.homeScore;
            const as = p.awayScore;
            const teamFor = isHome ? hs : as;
            const teamAgainst = isHome ? as : hs;

            gf += teamFor;
            ga += teamAgainst;

            if (teamFor > teamAgainst) {
              won += 1;
              points += 3;
            } else if (teamAgainst > teamFor) {
              lost += 1;
            } else {
              drawn += 1;
              points += 1;
            }
          }
        } else {
          // Semi-deterministic fallback if no user prediction, seeding based on default quality ranks
          // Helps pre-populate the knockout immediately for smooth UX
          const teamRanks: { [key: string]: number } = {
            arg: 10, fra: 9, esp: 9, eng: 9, bra: 9, bel: 8, por: 8, ned: 8, ita: 8, ger: 8,
            uru: 7, col: 7, cro: 7, jpn: 7, usa: 7, mex: 6, can: 6, mar: 8, sui: 6, swe: 6,
            den: 6, sen: 6, ukr: 6, ecu: 5, sco: 5, pol: 5, nga: 5, civ: 5, KSA: 4, kor: 5
          };
          const r1 = teamRanks[m.homeTeam.id] || 3;
          const r2 = teamRanks[m.awayTeam.id] || 3;
          const isHome = m.homeTeam.id === team.id;
          const isAway = m.awayTeam.id === team.id;

          if (isHome || isAway) {
            played += 1;
            // Simulated scores based on quality seedings
            let hs = 0, as = 0;
            if (r1 > r2) { hs = 2; as = 1; }
            else if (r2 > r1) { hs = 1; as = 2; }
            else { hs = 1; as = 1; }

            const teamFor = isHome ? hs : as;
            const teamAgainst = isHome ? as : hs;
            gf += teamFor;
            ga += teamAgainst;

            if (teamFor > teamAgainst) {
              won += 1;
              points += 3;
            } else if (teamAgainst > teamFor) {
              lost += 1;
            } else {
              drawn += 1;
              points += 1;
            }
          }
        }
      });

      return {
        team,
        points,
        gd: gf - ga,
        gf,
      };
    });

    // Sort using FIFA standards
    return scores
      .sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.gd !== a.gd) return b.gd - a.gd;
        if (b.gf !== a.gf) return b.gf - a.gf;
        return a.team.name.localeCompare(b.team.name);
      })
      .map((row) => row.team);
  };

  // Build listings for winner, runner-up, and third-placed candidates
  const winners: { [group: string]: Team } = {};
  const runnersUp: { [group: string]: Team } = {};
  const thirdPlaces: Team[] = [];

  GROUPS.forEach((letter) => {
    const sorted = getGroupStandings(letter);
    if (sorted[0]) winners[letter] = sorted[0];
    if (sorted[1]) runnersUp[letter] = sorted[1];
    if (sorted[2]) thirdPlaces.push(sorted[2]);
  });

  // Calculate the 8 best third place teams deterministically based on default seeding rankings (since real-time matches for all groups are simulated)
  const sortedThirdPlaces = thirdPlaces.slice(0, 8);

  // --- 2. Construct matches dynamically for Round of 32 ---
  const r32Matches: { id: string; home: Team; away: Team; winnerLabel: string }[] = [
    { id: 'R32_1', home: winners['A'], away: sortedThirdPlaces[0] || TEAMS[10], winnerLabel: 'Match 1 Winner' },
    { id: 'R32_2', home: winners['B'], away: sortedThirdPlaces[1] || TEAMS[20], winnerLabel: 'Match 2 Winner' },
    { id: 'R32_3', home: winners['C'], away: sortedThirdPlaces[2] || TEAMS[30], winnerLabel: 'Match 3 Winner' },
    { id: 'R32_4', home: winners['D'], away: sortedThirdPlaces[3] || TEAMS[40], winnerLabel: 'Match 4 Winner' },
    { id: 'R32_5', home: winners['E'], away: sortedThirdPlaces[4] || TEAMS[12], winnerLabel: 'Match 5 Winner' },
    { id: 'R32_6', home: winners['F'], away: sortedThirdPlaces[5] || TEAMS[21], winnerLabel: 'Match 6 Winner' },
    { id: 'R32_7', home: winners['G'], away: sortedThirdPlaces[6] || TEAMS[32], winnerLabel: 'Match 7 Winner' },
    { id: 'R32_8', home: winners['H'], away: sortedThirdPlaces[7] || TEAMS[42], winnerLabel: 'Match 8 Winner' },
    { id: 'R32_9', home: winners['I'], away: runnersUp['A'], winnerLabel: 'Match 9 Winner' },
    { id: 'R32_10', home: winners['J'], away: runnersUp['B'], winnerLabel: 'Match 10 Winner' },
    { id: 'R32_11', home: winners['K'], away: runnersUp['C'], winnerLabel: 'Match 11 Winner' },
    { id: 'R32_12', home: winners['L'], away: runnersUp['D'], winnerLabel: 'Match 12 Winner' },
    { id: 'R32_13', home: runnersUp['E'], away: runnersUp['F'], winnerLabel: 'Match 13 Winner' },
    { id: 'R32_14', home: runnersUp['G'], away: runnersUp['H'], winnerLabel: 'Match 14 Winner' },
    { id: 'R32_15', home: runnersUp['I'], away: runnersUp['J'], winnerLabel: 'Match 15 Winner' },
    { id: 'R32_16', home: runnersUp['K'], away: runnersUp['L'], winnerLabel: 'Match 16 Winner' },
  ];

  // --- Helper to resolve the structural winners across nodes in our bracket tree ---
  const getSelectedTeamById = (id: string | undefined): Team | null => {
    if (!id) return null;
    return TEAMS.find((t) => t.id === id) || null;
  };

  const getWinnerOfId = (id: string): Team | null => {
    const winnerId = knockoutPredictions[id];
    return getSelectedTeamById(winnerId);
  };

  // --- Dynamic bracket layout mapping ---

  // Round of 16 Matches (8 matches)
  const r16Matches = [
    { id: 'R16_1', home: getWinnerOfId('R32_1'), away: getWinnerOfId('R32_2') },
    { id: 'R16_2', home: getWinnerOfId('R32_3'), away: getWinnerOfId('R32_4') },
    { id: 'R16_3', home: getWinnerOfId('R32_5'), away: getWinnerOfId('R32_6') },
    { id: 'R16_4', home: getWinnerOfId('R32_7'), away: getWinnerOfId('R32_8') },
    { id: 'R16_5', home: getWinnerOfId('R32_9'), away: getWinnerOfId('R32_10') },
    { id: 'R16_6', home: getWinnerOfId('R32_11'), away: getWinnerOfId('R32_12') },
    { id: 'R16_7', home: getWinnerOfId('R32_13'), away: getWinnerOfId('R32_14') },
    { id: 'R16_8', home: getWinnerOfId('R32_15'), away: getWinnerOfId('R32_16') },
  ];

  // Quarter-Finals (4 matches)
  const qfMatches = [
    { id: 'QF_1', home: getWinnerOfId('R16_1'), away: getWinnerOfId('R16_2') },
    { id: 'QF_2', home: getWinnerOfId('R16_3'), away: getWinnerOfId('R16_4') },
    { id: 'QF_3', home: getWinnerOfId('R16_5'), away: getWinnerOfId('R16_6') },
    { id: 'QF_4', home: getWinnerOfId('R16_7'), away: getWinnerOfId('R16_8') },
  ];

  // Semi-Finals (2 matches)
  const sfMatches = [
    { id: 'SF_1', home: getWinnerOfId('QF_1'), away: getWinnerOfId('QF_2') },
    { id: 'SF_2', home: getWinnerOfId('QF_3'), away: getWinnerOfId('QF_4') },
  ];

  // Final (1 match)
  const finalMatch = {
    id: 'FINAL',
    home: getWinnerOfId('SF_1'),
    away: getWinnerOfId('SF_2'),
  };

  const champion = getWinnerOfId('FINAL');

  // Load the current list of active items to render
  const getRenderMatches = () => {
    switch (activeStage) {
      case 'R32': return r32Matches;
      case 'R16': return r16Matches;
      case 'QF': return qfMatches;
      case 'SF': return sfMatches;
      case 'FINAL': return [finalMatch];
      default: return r32Matches;
    }
  };

  const renderTitle = () => {
    switch (activeStage) {
      case 'R32': return 'Round of 32 predictions';
      case 'R16': return 'Round of 16 predictions';
      case 'QF': return 'Quarter-Finals';
      case 'SF': return 'Semi-Finals';
      case 'FINAL': return 'Grand Final & Champion';
    }
  };

  return (
    <div id="bracket_dashboard" className="space-y-6 max-w-7xl mx-auto px-4 lg:px-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/10 gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">Knockout Brackets</h2>
          <p className="text-xs text-white/50 mt-1">
            Tap on any team in each matchup card to advance them to the next bracket round.
          </p>
        </div>

        {/* Dynamic Display Champion banner */}
        {champion && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-3 bg-[#00E676]/10 border border-[#00E676]/30 text-white px-5 py-2.5 rounded-2xl shadow-lg"
          >
            <Trophy size={18} className="text-[#00E676] animate-bounce" />
            <div className="text-left">
              <p className="text-[10px] font-bold uppercase text-[#00E676] tracking-wider font-mono">Your Champion</p>
              <h4 className="text-sm font-black uppercase italic tracking-tighter">{champion.flag} {champion.name}</h4>
            </div>
          </motion.div>
        )}
      </div>

      {/* Modern Stage selection tabs */}
      <div id="bracket_tabs" className="flex bg-white/5 p-1.5 rounded-2xl border border-white/10 justify-between items-center overflow-x-auto min-w-full">
        {(['R32', 'R16', 'QF', 'SF', 'FINAL'] as const).map((stage) => {
          const isSelected = activeStage === stage;
          const stageLabels = { R32: 'Last 32', R16: 'Last 16', QF: 'Quarters', SF: 'Semis', FINAL: 'Final' };

          return (
            <button
              id={`tab_${stage}`}
              key={stage}
              onClick={() => setActiveStage(stage)}
              className={`flex-1 py-3 text-xs md:text-sm font-black uppercase tracking-tighter rounded-xl transition text-center focus:outline-none cursor-pointer ${
                isSelected
                  ? 'bg-[#00E676] text-[#050B14] shadow-lg shadow-[#00E676]/20'
                  : 'text-white/40 hover:text-white'
              }`}
            >
              {stageLabels[stage]}
            </button>
          );
        })}
      </div>

      {/* List of Bracket Matches within active select view */}
      <div id="bracket_matches_grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {getRenderMatches().map((m, idx) => {
          const isHomePresent = !!m.home;
          const isAwayPresent = !!m.away;
          const selectedWinnerId = knockoutPredictions[m.id];

          const handleSelectWinner = (winnerId: string) => {
            onChangeKnockout(m.id, winnerId);
          };

          return (
            <motion.div
              layout
              id={`match_card_${m.id}`}
              key={m.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="bento-glass-card p-5 flex flex-col justify-between hover:border-white/20 transition min-h-[140px] shadow-lg shadow-black/20"
            >
              {/* Top header match ID label */}
              <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                <span className="text-[10px] uppercase font-mono tracking-widest text-white/30 font-bold">
                  {m.id.replace('_', ' ')}
                </span>
                {selectedWinnerId ? (
                  <span className="text-[9px] text-[#00E676] font-black flex items-center gap-1 font-mono uppercase tracking-wider">
                    <CheckCircle size={10} />
                    CHOSEN
                  </span>
                ) : (
                  <span className="text-[9px] text-white/40 font-black flex items-center gap-1 font-mono uppercase tracking-wider">
                    <HelpCircle size={10} />
                    PENDING
                  </span>
                )}
              </div>

              {/* Team selection triggers */}
              <div className="space-y-2">
                {/* Home Team */}
                <button
                  id={`choice_home_${m.id}`}
                  disabled={!isHomePresent}
                  onClick={() => m.home && handleSelectWinner(m.home.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition duration-150 cursor-pointer ${
                    !isHomePresent
                      ? 'bg-black/10 border-white/5 text-white/20 cursor-not-allowed'
                      : selectedWinnerId === m.home?.id
                      ? 'bg-[#00E676]/10 border-[#00E676] text-[#00E676] font-black'
                      : 'bg-white/3 border-white/5 hover:bg-white/10 text-white font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {m.home ? (
                      <>
                        <span className="text-xl leading-none">{m.home.flag}</span>
                        <span className="text-xs font-black uppercase tracking-tight">{m.home.name}</span>
                      </>
                    ) : (
                      <>
                        <Lock size={12} className="text-white/20 shrink-0" />
                        <span className="text-[11px] text-white/30 font-mono italic">Awaiting Qualifier</span>
                      </>
                    )}
                  </div>
                  {isHomePresent && selectedWinnerId === m.home?.id && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00E676] animate-pulse"></span>
                  )}
                </button>

                {/* Away Team */}
                <button
                  id={`choice_away_${m.id}`}
                  disabled={!isAwayPresent}
                  onClick={() => m.away && handleSelectWinner(m.away.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition duration-150 cursor-pointer ${
                    !isAwayPresent
                      ? 'bg-black/10 border-white/5 text-white/20 cursor-not-allowed'
                      : selectedWinnerId === m.away?.id
                      ? 'bg-[#00E676]/10 border-[#00E676] text-[#00E676] font-black'
                      : 'bg-white/3 border-white/5 hover:bg-white/10 text-white font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {m.away ? (
                      <>
                        <span className="text-xl leading-none">{m.away.flag}</span>
                        <span className="text-xs font-black uppercase tracking-tight">{m.away.name}</span>
                      </>
                    ) : (
                      <>
                        <Lock size={12} className="text-white/20 shrink-0" />
                        <span className="text-[11px] text-white/30 font-mono italic">Awaiting Qualifier</span>
                      </>
                    )}
                  </div>
                  {isAwayPresent && selectedWinnerId === m.away?.id && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00E676] animate-pulse"></span>
                  )}
                </button>
              </div>

              {/* Mini Helper Prompt */}
              <div className="mt-3 text-[9px] text-white/30 text-center uppercase tracking-widest font-mono font-bold">
                {!isHomePresent || !isAwayPresent ? 'Awaiting prior rounds' : 'Tap team to advance'}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
