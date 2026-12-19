import { create } from 'zustand';
import { Club, OpenMatch, User } from '../types';
import { MOCK_COURTS, MOCK_OPEN_MATCHES } from '../constants/mockData';

interface CreateMatchPayload {
  club: Club;
  date: string;
  startTime: string;
  endTime: string;
  tier: 'casual' | 'inter' | 'pro';
  hostUser: User | null;
}

interface MatchState {
  matches: OpenMatch[];
  createMatch: (payload: CreateMatchPayload) => OpenMatch;
  joinMatch: (matchId: string, user: User) => { ok: boolean; reason?: 'not_found' | 'full' | 'already_joined' };
}

export const useMatchStore = create<MatchState>((set, get) => ({
  matches: MOCK_OPEN_MATCHES,

  createMatch: ({ club, date, startTime, endTime, tier, hostUser }) => {
    const clubCourt = MOCK_COURTS.find((c) => c.clubId === club.id) || MOCK_COURTS[0];
    const ratingRange =
      tier === 'casual'
        ? { min: 1.5, max: 3.0 }
        : tier === 'inter'
        ? { min: 3.0, max: 4.5 }
        : { min: 4.5, max: 7.0 };

    const newMatch: OpenMatch = {
      id: `m_${Date.now()}`,
      club,
      court: clubCourt,
      date,
      startTime,
      endTime,
      requiredRatingMin: ratingRange.min,
      requiredRatingMax: ratingRange.max,
      players: [
        {
          position: 1,
          userId: hostUser?.id || 'u_guest',
          user: hostUser || undefined,
          isPaid: true,
        },
        { position: 2, isPaid: false },
        { position: 3, isPaid: false },
        { position: 4, isPaid: false },
      ],
      pricePerPlayer: 110000,
      status: 'open',
    };

    set((state) => ({ matches: [newMatch, ...state.matches] }));
    return newMatch;
  },

  joinMatch: (matchId, user) => {
    const target = get().matches.find((m) => m.id === matchId);
    if (!target) return { ok: false, reason: 'not_found' };

    const alreadyJoined = target.players.some((p) => p.userId === user.id);
    if (alreadyJoined) return { ok: false, reason: 'already_joined' };

    const emptySlotIndex = target.players.findIndex((p) => !p.userId);
    if (target.status === 'full' || emptySlotIndex === -1) {
      return { ok: false, reason: 'full' };
    }

    set((state) => ({
      matches: state.matches.map((m) => {
        if (m.id !== matchId) return m;
        const updatedPlayers = m.players.map((p, idx) =>
          idx === emptySlotIndex ? { ...p, userId: user.id, user, isPaid: true } : p
        );
        const isNowFull = updatedPlayers.every((p) => Boolean(p.userId));
        return {
          ...m,
          players: updatedPlayers,
          status: isNowFull ? 'full' : m.status,
        };
      }),
    }));

    return { ok: true };
  },
}));
