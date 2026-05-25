import { Team, Match } from '../types';

export const TEAMS: Team[] = [
  // Group A
  { id: 'usa', name: 'United States', flag: '🇺🇸', group: 'A' },
  { id: 'sui', name: 'Switzerland', flag: '🇨🇭', group: 'A' },
  { id: 'swe', name: 'Sweden', flag: '🇸🇪', group: 'A' },
  { id: 'qat', name: 'Qatar', flag: '🇶🇦', group: 'A' },

  // Group B
  { id: 'can', name: 'Canada', flag: '🇨🇦', group: 'B' },
  { id: 'col', name: 'Colombia', flag: '🇨🇴', group: 'B' },
  { id: 'sco', name: 'Scotland', flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', group: 'B' },
  { id: 'mli', name: 'Mali', flag: '🇲🇱', group: 'B' },

  // Group C
  { id: 'mex', name: 'Mexico', flag: '🇲🇽', group: 'C' },
  { id: 'den', name: 'Denmark', flag: '🇩🇰', group: 'C' },
  { id: 'jpn', name: 'Japan', flag: '🇯🇵', group: 'C' },
  { id: 'sen', name: 'Senegal', flag: '🇸🇳', group: 'C' },

  // Group D
  { id: 'arg', name: 'Argentina', flag: '🇦🇷', group: 'D' },
  { id: 'ukr', name: 'Ukraine', flag: '🇺🇦', group: 'D' },
  { id: 'kor', name: 'South Korea', flag: '🇰🇷', group: 'D' },
  { id: 'egy', name: 'Egypt', flag: '🇪🇬', group: 'D' },

  // Group E
  { id: 'fra', name: 'France', flag: '🇫🇷', group: 'E' },
  { id: 'uru', name: 'Uruguay', flag: '🇺🇾', group: 'E' },
  { id: 'irn', name: 'Iran', flag: '🇮🇷', group: 'E' },
  { id: 'crc', name: 'Costa Rica', flag: '🇨🇷', group: 'E' },

  // Group F
  { id: 'eng', name: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', group: 'F' },
  { id: 'per', name: 'Peru', flag: '🇵🇪', group: 'F' },
  { id: 'aus', name: 'Australia', flag: '🇦🇺', group: 'F' },
  { id: 'nga', name: 'Nigeria', flag: '🇳🇬', group: 'F' },

  // Group G
  { id: 'esp', name: 'Spain', flag: '🇪🇸', group: 'G' },
  { id: 'ecu', name: 'Ecuador', flag: '🇪🇨', group: 'G' },
  { id: 'svk', name: 'Slovakia', flag: '🇸🇰', group: 'G' },
  { id: 'gha', name: 'Ghana', flag: '🇬🇭', group: 'G' },

  // Group H
  { id: 'ger', name: 'Germany', flag: '🇩🇪', group: 'H' },
  { id: 'cro', name: 'Croatia', flag: '🇭🇷', group: 'H' },
  { id: 'mar', name: 'Morocco', flag: '🇲🇦', group: 'H' },
  { id: 'jam', name: 'Jamaica', flag: '🇯🇲', group: 'H' },

  // Group I
  { id: 'por', name: 'Portugal', flag: '🇵🇹', group: 'I' },
  { id: 'pol', name: 'Poland', flag: '🇵🇱', group: 'I' },
  { id: 'civ', name: 'Côte d’Ivoire', flag: '🇨🇮', group: 'I' },
  { id: 'irq', name: 'Iraq', flag: '🇮🇶', group: 'I' },

  // Group J
  { id: 'ita', name: 'Italy', flag: '🇮🇹', group: 'J' },
  { id: 'chi', name: 'Chile', flag: '🇨🇱', group: 'J' },
  { id: 'ksa', name: 'Saudi Arabia', flag: '🇸🇦', group: 'J' },
  { id: 'alg', name: 'Algeria', flag: '🇩🇿', group: 'J' },

  // Group K
  { id: 'bel', name: 'Belgium', flag: '🇧🇪', group: 'K' },
  { id: 'wal', name: 'Wales', flag: '🏴󠁧󠁢󠁷󠁬󠁳󠁿', group: 'K' },
  { id: 'tun', name: 'Tunisia', flag: '🇹🇳', group: 'K' },
  { id: 'rsa', name: 'South Africa', flag: '🇿🇦', group: 'K' },

  // Group L
  { id: 'bra', name: 'Brazil', flag: '🇧🇷', group: 'L' },
  { id: 'ned', name: 'Netherlands', flag: '🇳🇱', group: 'L' },
  { id: 'aut', name: 'Austria', flag: '🇦🇹', group: 'L' },
  { id: 'nzl', name: 'New Zealand', flag: '🇳🇿', group: 'L' },
];

export const GROUPS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

const CITIES = [
  'New York / NJ (MetLife)',
  'Los Angeles (SoFi)',
  'Dallas (AT&T)',
  'Atlanta (Mercedes-Benz)',
  'Miami (Hard Rock)',
  'Vancouver (BC Place)',
  'Toronto (BMO Field)',
  'Mexico City (Azteca)',
  'Monterrey (BBVA)',
  'Guadalajara (Akron)',
  'Kansas City (GEHA Field)',
  'Seattle (Lumen Field)',
  'San Francisco (Levi\'s)',
  'Boston (Gillette)',
  'Houston (NRG)',
  'Philadelphia (Lincoln Financial)'
];

// Helper to reliably generate matches round-robin style
export function generateGroupMatches(): Match[] {
  const matches: Match[] = [];
  
  GROUPS.forEach((groupLetter, gIdx) => {
    const groupTeams = TEAMS.filter(t => t.group === groupLetter);
    if (groupTeams.length < 4) return;

    // Six deterministic pairings for a 4-team group
    // Pairing: [ [0,1], [2,3], [0,2], [1,3], [3,0], [1,2] ]
    const pairings: [number, number, string, string][] = [
      [0, 1, 'June 11, 2026', CITIES[(gIdx * 3) % CITIES.length]],
      [2, 3, 'June 12, 2026', CITIES[(gIdx * 3 + 1) % CITIES.length]],
      [0, 2, 'June 16, 2026', CITIES[(gIdx * 3 + 2) % CITIES.length]],
      [1, 3, 'June 17, 2026', CITIES[(gIdx * 3) % CITIES.length]],
      [3, 0, 'June 21, 2026', CITIES[(gIdx * 3 + 1) % CITIES.length]],
      [1, 2, 'June 22, 2026', CITIES[(gIdx * 3 + 2) % CITIES.length]]
    ];

    pairings.forEach(([hIdx, aIdx, date, city], pIdx) => {
      const matchId = `match_${groupLetter}_${pIdx + 1}`;
      matches.push({
        id: matchId,
        group: groupLetter,
        homeTeam: groupTeams[hIdx],
        awayTeam: groupTeams[aIdx],
        date,
        city
      });
    });
  });

  return matches;
}
