export interface Team {
  id: string;
  name: string;
  flag: string;
  group: string;
}

export interface Match {
  id: string; // "group_A_1", etc.
  group: string;
  homeTeam: Team;
  awayTeam: Team;
  homeScore?: number;
  awayScore?: number;
  date: string;
  city: string;
}

export interface GroupTable {
  [teamId: string]: {
    team: Team;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDifference: number;
    points: number;
  };
}

export interface UserProfile {
  name: string;
  username: string; // acts as document ID
  createdAt: string;
  points: number;
}

export interface PredictionState {
  userId: string;
  groupMatches: {
    [matchId: string]: {
      homeScore: number;
      awayScore: number;
    };
  };
  knockoutWinners: {
    [roundId: string]: string; // matchId -> winner team's ID
  };
  updatedAt: string;
}

// Interactive round structure
export interface KnockoutMatch {
  id: string; // e.g. "R32_1", "R16_2", etc.
  round: 'R32' | 'R16' | 'QF' | 'SF' | 'FINAL';
  homeTeam: Team | null; // loaded from prior round predictions
  awayTeam: Team | null;
  winnerId?: string;
  label: string;
}
