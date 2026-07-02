export interface Player {
  id: string;
  name: string;
  displayName?: string;
  email?: string;
  avatar?: string;
  isHost: boolean;
  roomId: string;
  wantsSkip?: boolean;
  authProvider?: 'anonymous' | 'google';
}

export interface Room {
  id: string;
  code: string;
  status: 'waiting' | 'question' | 'voting' | 'counting' | 'results';
  currentQuestion?: string;
  hostId: string;
  createdAt: Date;
  selectedCategory?: string;
  votingTimeout?: number;
  votingStartedAt?: number;
  skipNextRound?: boolean;
  skipVotes?: string[];
}

export interface Vote {
  id: string;
  roomId: string;
  targetPlayerId: string;
  createdAt: Date;
}
