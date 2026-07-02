import { Vote, Player } from '../types';

export interface ProcessedVote {
  targetPlayer: Player;
  order: number;
}

export class ScrutinyService {
  static shuffleFisherYates<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  static processVotes(votes: Vote[], players: Player[]): ProcessedVote[] {
    const shuffled = this.shuffleFisherYates(votes);
    return shuffled.map((vote, index) => {
      const target = players.find(p => p.id === vote.targetPlayerId);
      return {
        targetPlayer: target ?? {
          id: vote.targetPlayerId,
          name: 'Desconocido',
          avatar: '?',
          isHost: false,
          roomId: '',
        },
        order: index + 1,
      };
    });
  }

  static countVotes(processed: ProcessedVote[]): Map<string, number> {
    const counts = new Map<string, number>();
    for (const vote of processed) {
      const current = counts.get(vote.targetPlayer.id) ?? 0;
      counts.set(vote.targetPlayer.id, current + 1);
    }
    return counts;
  }
}
