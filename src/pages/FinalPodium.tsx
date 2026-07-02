import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { db, ROOMS_COLLECTION } from '../config/firebase';
import { neoCard, neoButtonPink, neoButtonOutline, neoButtonYellow } from '../config/constants';
import { GameService } from '../services/gameService';
import { RoomService } from '../services/roomService';
import { ScrutinyService } from '../services/scrutinyService';
import { Vote, Player } from '../types';
import { Raccoon } from '../components/Raccoon';

interface PodiumEntry {
  player: Player;
  votes: number;
}

const CONFETTI_COLORS = ['#FF2A7A', '#CCFF00', '#F5F5F5', '#FF6B35', '#8B5CF6', '#06D6A0'];

function ConfettiParticle({ color, delay, left }: { color: string; delay: number; left: number }) {
  return (
    <div
      className="absolute w-2 h-2 rounded-full opacity-80 pointer-events-none"
      style={{
        backgroundColor: color,
        left: `${left}%`,
        top: '-10px',
        animation: `confettiFall ${2 + Math.random() * 3}s ease-in ${delay}s infinite`,
      }}
    />
  );
}

export default function FinalPodium() {
  const { roomCode } = useParams<{ roomCode: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { playerName, roomId: stateRoomId, playerId: statePlayerId } = (location.state as any) ?? {};

  const [podium, setPodium] = useState<PodiumEntry[]>([]);
  const [isHost, setIsHost] = useState(false);
  const [roomId, setRoomId] = useState(stateRoomId ?? '');
  const [showCrown, setShowCrown] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [countdown, setCountdown] = useState(10);
  const mountedRef = useRef(true);
  const nextRoundCalledRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!roomCode) return;

    const unsub = RoomService.subscribeRoom(roomCode, room => {
      if (!room || !mountedRef.current) return;
      setRoomId(room.id);
      setIsHost(room.hostId === statePlayerId);

      if (room.skipNextRound === true) {
        setCountdown(0);
      }

      if (room.status === 'voting' || room.status === 'question') {
        navigate(`/voting/${roomCode}`, {
          state: { playerName, roomId: room.id, playerId: statePlayerId }
        });
      }
    });

    return () => unsub();
  }, [roomCode, navigate, playerName, statePlayerId]);

  useEffect(() => {
    if (!roomCode) return;

    const load = async () => {
      const room = await RoomService.getRoom(roomCode);
      if (!room || !mountedRef.current) return;
      setRoomId(room.id);
      setIsHost(room.hostId === statePlayerId);

      const votes: Vote[] = await GameService.getVotes(room.id);
      const allPlayers = await RoomService.getPlayers(room.id);
      const processed = ScrutinyService.processVotes(votes, allPlayers);
      const counts = ScrutinyService.countVotes(processed);
      const entries = allPlayers
        .map(p => ({ player: p, votes: counts.get(p.id) ?? 0 }))
        .sort((a, b) => b.votes - a.votes)
        .slice(0, 3);
      if (!mountedRef.current) return;
      setPodium(entries);
      setTimeout(() => { if (mountedRef.current) setShowCrown(true); }, 600);
    };

    load();
  }, [roomCode, statePlayerId]);

  useEffect(() => {
    if (countdown <= 0 || isResetting) return;
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown, isResetting]);

  useEffect(() => {
    if (countdown > 0 || isResetting || !roomCode || !roomId) return;
    if (!isHost) return;
    if (nextRoundCalledRef.current) return;
    nextRoundCalledRef.current = true;

    const triggerNext = async () => {
      setIsResetting(true);
      try {
        await RoomService.nextRound(roomId, roomCode);
      } catch (e) {
        console.error('Error starting next round:', e);
        if (mountedRef.current) setIsResetting(false);
      }
    };

    triggerNext();
  }, [countdown, isResetting, roomCode, roomId, isHost]);

  const handleSkip = async () => {
    if (!roomId) return;
    try {
      await updateDoc(doc(db, ROOMS_COLLECTION, roomId), { skipNextRound: true });
    } catch (e) {
      console.error('Error skipping:', e);
    }
  };

  const podiumHeights = ['min-h-[260px]', 'min-h-[200px]', 'min-h-[170px]'];
  const podiumBgs = ['bg-qp-contrast', 'bg-gray-300', 'bg-amber-600'];
  const podiumOrder = [1, 0, 2];
  const rankEmoji = ['🥇', '🥈', '🥉'];
  const rankLabels = ['1er LUGAR', '2do LUGAR', '3er LUGAR'];

  const particles = Array.from({ length: 40 }, (_, i) => ({
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    delay: Math.random() * 2,
    left: Math.random() * 100,
  }));

  return (
    <div className="min-h-screen bg-qp-primary flex flex-col items-center p-4 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none z-10">
        {particles.map((p, i) => (
          <ConfettiParticle key={i} {...p} />
        ))}
      </div>

      <div className="text-center my-6 relative z-20">
        <Raccoon isDigging={false} size={80} />
        <p className="text-2xl font-black text-qp-contrast tracking-[0.3em] mt-2">PODIO FINAL</p>
      </div>

      {podium.length > 0 && showCrown && (
        <div className="relative z-20 w-full max-w-lg mb-6 animate-[scaleIn_0.6s_ease-out]">
          <div
            className={`
              ${neoCard} p-8 text-center
              border-4 border-qp-contrast
              bg-qp-contrast
              transition-all
              ${showCrown ? 'animate-[crownPulse_2s_ease-in-out_infinite]' : ''}
            `}
          >
            <p className="text-3xl mb-3">👑 ¡EL PUEBLO HA HABLADO! 👑</p>
            <div className="text-8xl mb-3">{podium[0].player.avatar}</div>
            <p className="text-4xl font-black text-qp-primary mb-2">{podium[0].player.name}</p>
            <p className="text-qp-primary/70 font-bold text-lg">
              {podium[0].votes} {podium[0].votes === 1 ? 'voto' : 'votos'}
            </p>
            <p className="text-sm font-extrabold text-qp-emphasis tracking-wider mt-3">
              🏆 GANADOR DE LA RONDA
            </p>
          </div>
        </div>
      )}

      {podium.length > 1 && (
        <div className="relative z-20 w-full max-w-lg flex items-end gap-3 mb-6">
          {podiumOrder.slice(1).map((podIdx, displayIdx) => {
            const entry = podium[podIdx];
            if (!entry) return null;
            return (
              <div
                key={entry.player.id}
                className={`
                  flex-1 ${podiumBgs[podIdx]} ${podiumHeights[podIdx]}
                  border-4 border-black shadow-[4px_4px_0px_0px_#000] rounded-xl
                  flex flex-col items-center justify-end p-4
                  transition-all duration-500
                  hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000]
                  animate-[slideUp_0.5s_ease-out]
                `}
                style={{ animationDelay: `${0.3 + displayIdx * 0.2}s` }}
              >
                <span className="text-3xl mb-2">{rankEmoji[podIdx]}</span>
                <span className="text-3xl">{entry.player.avatar}</span>
                <span className={`text-sm font-extrabold mt-1 ${podIdx === 0 ? 'text-qp-primary' : 'text-qp-primary/80'}`}>
                  {entry.player.name}
                </span>
                <span className={`text-xs font-bold mt-1 ${podIdx === 0 ? 'text-qp-primary/80' : 'text-qp-primary/60'}`}>
                  {entry.votes} {entry.votes === 1 ? 'voto' : 'votos'}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {countdown > 0 && (
        <div className="relative z-20 w-full max-w-lg mb-4">
          <div className={`${neoCard} p-4 text-center`}>
            <p className="text-xs font-extrabold text-qp-primary tracking-[0.2em] mb-1">PRÓXIMA RONDA EN</p>
            <p className="text-5xl font-black text-qp-contrast tabular-nums">{countdown}</p>
            <div className="w-full h-2 bg-gray-200 rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-qp-contrast rounded-full transition-all duration-1000"
                style={{ width: `${(countdown / 10) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="relative z-20 w-full max-w-lg space-y-3 mt-auto pb-6">
        {countdown > 0 && (
          <button
            onClick={handleSkip}
            className={`${neoButtonYellow} w-full text-lg py-4`}
          >
            ⏭️ Saltar espera
          </button>
        )}
        {isResetting && (
          <div className={`${neoCard} p-4 text-center`}>
            <p className="text-qp-primary font-extrabold flex items-center justify-center gap-2">
              <span className="animate-spin">🎲</span> Preparando siguiente ronda...
            </p>
          </div>
        )}
        <button
          onClick={() => navigate('/')}
          className={`${neoButtonOutline} w-full`}
        >
          Salir de la sala
        </button>
      </div>
    </div>
  );
}
