import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { neoCard, neoButtonYellow } from '../config/constants';
import { GameService } from '../services/gameService';
import { RoomService } from '../services/roomService';
import { ScrutinyService, ProcessedVote } from '../services/scrutinyService';
import { Vote } from '../types';
import { Raccoon } from '../components/Raccoon';

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

export default function Results() {
  const { roomCode } = useParams<{ roomCode: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { playerName, roomId: stateRoomId, playerId: statePlayerId } = (location.state as any) ?? {};

  const [processedVotes, setProcessedVotes] = useState<ProcessedVote[]>([]);
  const [revealedCount, setRevealedCount] = useState(0);
  const [isDigging, setIsDigging] = useState(false);
  const [question, setQuestion] = useState('');
  const [roomId, setRoomId] = useState(stateRoomId ?? '');
  const [isRevealing, setIsRevealing] = useState(true);
  const [isShaking, setIsShaking] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!roomCode) return;

    const load = async () => {
      const room = await RoomService.getRoom(roomCode);
      if (!room || !mountedRef.current) return;
      setRoomId(room.id);
      if (room.currentQuestion) setQuestion(room.currentQuestion);

      if (room.status === 'voting' || room.status === 'counting') {
        await RoomService.updateRoomStatus(roomCode, 'counting');
      }

      const votes: Vote[] = await GameService.getVotes(room.id);
      const allPlayers = await RoomService.getPlayers(room.id);
      const processed = ScrutinyService.processVotes(votes, allPlayers);
      if (!mountedRef.current) return;
      setProcessedVotes(processed);
    };

    load();
  }, [roomCode]);

  useEffect(() => {
    if (processedVotes.length === 0) return;

    const reveal = async () => {
      await sleep(1000);

      for (let i = 0; i < processedVotes.length; i++) {
        if (!mountedRef.current) return;

        setIsShaking(true);
        await sleep(300);
        setIsShaking(false);

        setIsDigging(true);
        await sleep(800);
        if (!mountedRef.current) return;

        setIsDigging(false);
        setRevealedCount(i + 1);

        if (i < processedVotes.length - 1) {
          await sleep(3000);
        }
      }

      if (!mountedRef.current) return;
      setIsRevealing(false);
    };

    reveal();
  }, [processedVotes.length]);

  useEffect(() => {
    if (isRevealing || processedVotes.length === 0) return;

    const finish = async () => {
      await sleep(3000);
      if (!mountedRef.current) return;
      if (roomCode) await RoomService.updateRoomStatus(roomCode, 'results');
      navigate(`/podium/${roomCode}`, {
        state: { playerName, roomId, playerId: statePlayerId }
      });
    };

    finish();
  }, [isRevealing, processedVotes.length]);

  const visibleVotes = processedVotes.slice(0, revealedCount);
  const lastRevealed = visibleVotes.length > 0 ? visibleVotes[visibleVotes.length - 1] : null;

  return (
    <div className="min-h-screen bg-qp-primary flex flex-col items-center p-4">
      <div className="text-center my-6">
        <Raccoon pose={isDigging ? 'digging' : isRevealing ? 'idle' : 'celebrating'} size={90} />
        <p className="text-2xl font-black text-qp-contrast tracking-[0.3em] mt-2">ESCRUTINIO</p>
        {question && (
          <p className="text-sm text-qp-text/50 mt-2 max-w-md">"{question}"</p>
        )}
      </div>

      <div className="text-center mb-4">
        <div className={`inline-flex items-center gap-2 ${isShaking ? 'animate-[shakeReveal_0.3s_ease-in-out]' : ''}`}>
          <span className="text-qp-contrast font-extrabold text-4xl tabular-nums">{revealedCount}</span>
          <span className="text-qp-text/40 font-bold text-lg">/{processedVotes.length}</span>
        </div>
        <p className="text-xs text-qp-text/40 tracking-wider">VOTOS REVELADOS</p>
      </div>

      {revealedCount === 0 && processedVotes.length > 0 && (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className={`${neoCard} p-8 w-full max-w-sm text-center animate-[scaleIn_0.5s_ease-out]`}>
            <div className="text-6xl mb-4 animate-bounce">🗳️</div>
            <p className="text-qp-primary font-extrabold text-lg mb-2">Preparando urna...</p>
            <p className="text-qp-primary/60 text-sm">{processedVotes.length} votos por revelar</p>
          </div>
        </div>
      )}

      {lastRevealed && revealedCount > 0 && (
        <div className="w-full max-w-sm mb-6" style={{ perspective: '600px' }}>
          <div
            key={revealedCount}
            className={`${neoCard} p-8 text-center border-4 border-qp-contrast bg-qp-contrast animate-[paperSlide_0.6s_ease-out]`}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <p className="text-sm font-black text-qp-primary tracking-[0.3em] mb-3">
              VOTO #{lastRevealed.order}
            </p>
            <div className="text-7xl mb-3 animate-[scaleIn_0.5s_ease-out]">
              {lastRevealed.targetPlayer.avatar}
            </div>
            <p className="text-3xl font-black text-qp-primary mb-1">
              {lastRevealed.targetPlayer.name}
            </p>
            <p className="text-qp-primary/60 font-medium text-sm">recibe un voto</p>
          </div>
        </div>
      )}

      {revealedCount > 1 && (
        <div className="w-full max-w-sm mb-6 space-y-2">
          {visibleVotes.slice(0, -1).reverse().map((vote, i) => (
            <div
              key={vote.order}
              className="bg-white/5 border-2 border-qp-text/10 rounded-lg px-4 py-3 flex items-center gap-3 transition-all duration-300"
              style={{ opacity: Math.max(0.2, 1 - i * 0.15) }}
            >
              <span className="text-qp-contrast font-extrabold text-xs w-8">#{vote.order}</span>
              <span className="text-2xl">{vote.targetPlayer.avatar}</span>
              <span className="text-sm font-bold text-qp-text/70 flex-1 truncate">{vote.targetPlayer.name}</span>
            </div>
          ))}
        </div>
      )}

      {!isRevealing && (
        <div className="flex flex-col items-center gap-4 animate-[fadeIn_0.5s_ease-out] mt-auto pb-6">
          <div className="bg-qp-contrast/20 border-2 border-qp-contrast/30 rounded-xl px-6 py-3 animate-[glowPulse_2s_ease-in-out_infinite]">
            <p className="text-qp-contrast font-extrabold text-lg">
              ✅ ¡Escrutinio completo!
            </p>
          </div>
          <button
            onClick={() => navigate(`/podium/${roomCode}`, {
              state: { playerName, roomId, playerId: statePlayerId }
            })}
            className={`${neoButtonYellow} w-full max-w-sm text-xl py-5 hover:shadow-neo-glow`}
          >
            🏆 Ver Podio
          </button>
        </div>
      )}
    </div>
  );
}
