import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { db, ROOMS_COLLECTION } from '../config/firebase';
import { neoCard, neoButtonOutline, neoButtonYellow, neoButtonPink } from '../config/constants';
import { GameService } from '../services/gameService';
import { RoomService } from '../services/roomService';
import { ScrutinyService } from '../services/scrutinyService';
import { Vote, Player } from '../types';
import { Raccoon } from '../components/Raccoon';

interface PodiumEntry {
  player: Player;
  votes: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  life: number;
  decay: number;
  shape: 'rect' | 'circle';
}

const CONFETTI_COLORS = ['#FF2A7A', '#CCFF00', '#F5F5F5', '#FF6B35', '#8B5CF6', '#06D6A0'];

function createParticles(count: number, width: number, height: number): Particle[] {
  return Array.from({ length: count }, () => ({
    x: width * (0.2 + Math.random() * 0.6),
    y: height * (0.1 + Math.random() * 0.3),
    vx: (Math.random() - 0.5) * 12,
    vy: -(Math.random() * 8 + 4),
    size: 4 + Math.random() * 8,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 10,
    opacity: 1,
    life: 1,
    decay: 0.003 + Math.random() * 0.005,
    shape: Math.random() > 0.5 ? 'rect' : 'circle',
  }));
}

function drawConfetti(ctx: CanvasRenderingContext2D, particles: Particle[], width: number, height: number) {
  ctx.clearRect(0, 0, width, height);

  for (const p of particles) {
    if (p.life <= 0) continue;

    p.x += p.vx;
    p.vy += 0.15;
    p.y += p.vy;
    p.rotation += p.rotationSpeed;
    p.life -= p.decay;
    p.opacity = Math.max(0, p.life);

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.globalAlpha = p.opacity;

    if (p.shape === 'rect') {
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }

    ctx.restore();
  }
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
  const [skipVotes, setSkipVotes] = useState<string[]>([]);
  const [totalPlayerCount, setTotalPlayerCount] = useState(0);
  const [isSkipping, setIsSkipping] = useState(false);
  const mountedRef = useRef(true);
  const nextRoundCalledRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);

  // Canvas confetti loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    particlesRef.current = createParticles(80, canvas.width, canvas.height);

    const loop = () => {
      if (!canvas || !ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      drawConfetti(ctx, particlesRef.current, w, h);

      const alive = particlesRef.current.filter(p => p.life > 0);
      if (alive.length < 20) {
        particlesRef.current.push(
          ...createParticles(10, w, h)
        );
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    loop();
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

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
      setSkipVotes(room.skipVotes ?? []);

      if (room.status === 'voting' || room.status === 'question') {
        navigate(`/voting/${roomCode}`, {
          state: { playerName, roomId: room.id, playerId: statePlayerId }
        });
      }
    });

    return () => unsub();
  }, [roomCode, navigate, playerName, statePlayerId]);

  // Subscribe to players to know total count for skip
  useEffect(() => {
    if (!roomId) return;
    const unsub = RoomService.subscribePlayers(
      roomId,
      list => { setTotalPlayerCount(list.length); },
      () => {}
    );
    return () => unsub();
  }, [roomId]);

  useEffect(() => {
    if (!roomCode) return;

    const load = async () => {
      const room = await RoomService.getRoom(roomCode);
      if (!room || !mountedRef.current) return;
      setRoomId(room.id);
      setIsHost(room.hostId === statePlayerId);
      setSkipVotes(room.skipVotes ?? []);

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
      setTotalPlayerCount(allPlayers.length);
      setTimeout(() => { if (mountedRef.current) setShowCrown(true); }, 600);
    };

    load();
  }, [roomCode, statePlayerId]);

  // Countdown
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

  // Auto skip when all players have voted to skip
  useEffect(() => {
    if (totalPlayerCount === 0 || skipVotes.length < totalPlayerCount) return;
    setCountdown(0);
  }, [skipVotes.length, totalPlayerCount]);

  // Host triggers next round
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
    if (!roomId || isSkipping) return;
    setIsSkipping(true);
    try {
      await RoomService.addSkipVote(roomId, statePlayerId ?? '');
    } catch (e) {
      console.error('Error skipping:', e);
    } finally {
      setIsSkipping(false);
    }
  };

  const podiumHeights = ['min-h-[280px]', 'min-h-[210px]', 'min-h-[170px]'];
  const podiumBgs = ['bg-qp-contrast', 'bg-gray-300', 'bg-amber-600'];
  const podiumOrder = [1, 0, 2];
  const rankEmoji = ['🥇', '🥈', '🥉'];

  return (
    <div className="min-h-screen bg-qp-primary flex flex-col items-center p-4 relative overflow-hidden">
      {/* Canvas confetti */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-10"
        style={{ width: '100vw', height: '100vh' }}
      />

      <div className="text-center my-6 relative z-20">
        <Raccoon pose="celebrating" size={80} />
        <p className="text-2xl font-black text-qp-contrast tracking-[0.3em] mt-2">PODIO FINAL</p>
      </div>

      {/* Winner - 3D card */}
      {podium.length > 0 && showCrown && (
        <div className="relative z-20 w-full max-w-lg mb-6" style={{ perspective: '1000px', transformStyle: 'preserve-3d' }}>
          <div
            className={`
              ${neoCard} p-8 text-center
              border-4 border-qp-contrast bg-qp-contrast
              ${showCrown ? 'animate-[crownPulse_2s_ease-in-out_infinite]' : ''}
            `}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <p className="text-2xl md:text-3xl mb-3">👑 ¡EL PUEBLO HA HABLADO! 👑</p>
            <div className="text-7xl md:text-8xl mb-3 animate-[scaleIn_0.6s_ease-out]">
              {podium[0].player.avatar}
            </div>
            <p className="text-3xl md:text-4xl font-black text-qp-primary mb-2">{podium[0].player.name}</p>
            <p className="text-qp-primary/70 font-bold text-lg">
              {podium[0].votes} {podium[0].votes === 1 ? 'voto' : 'votos'}
            </p>
            <p className="text-sm font-extrabold text-qp-emphasis tracking-wider mt-3">
              🏆 GANADOR DE LA RONDA
            </p>
          </div>
        </div>
      )}

      {/* 3D Podium for 2nd & 3rd */}
      {podium.length > 1 && (
        <div className="relative z-20 w-full max-w-lg flex items-end gap-3 mb-6" style={{ perspective: '800px', transformStyle: 'preserve-3d' }}>
          {podiumOrder.slice(1).map((podIdx, displayIdx) => {
            const entry = podium[podIdx];
            if (!entry) return null;
            return (
              <div
                key={entry.player.id}
                className={`
                  flex-1 ${podiumBgs[podIdx]} ${podiumHeights[podIdx]}
                  border-4 border-black shadow-[6px_6px_0px_0px_#000] rounded-xl
                  flex flex-col items-center justify-end p-4
                  transition-all duration-500
                  hover:-translate-y-2 hover:shadow-[8px_8px_0px_0px_#000]
                  animate-[slideUp_0.6s_ease-out]
                `}
                style={{
                  animationDelay: `${0.3 + displayIdx * 0.2}s`,
                  transformStyle: 'preserve-3d',
                  transform: `rotateX(2deg)`,
                }}
              >
                <span className="text-3xl mb-2">{rankEmoji[podIdx]}</span>
                <span className="text-2xl md:text-3xl">{entry.player.avatar}</span>
                <span className={`text-sm font-extrabold mt-1 text-center ${podIdx === 0 ? 'text-qp-primary' : 'text-qp-primary/80'}`}>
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

      {/* Collective skip bar */}
      {totalPlayerCount > 0 && (
        <div className="relative z-20 w-full max-w-lg mb-2">
          <div className="bg-white/5 border-2 border-qp-text/10 rounded-lg px-4 py-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-extrabold text-qp-text/40 tracking-wider">SALTAR ESPERA</span>
              <span className="text-[10px] font-bold text-qp-contrast">{skipVotes.length}/{totalPlayerCount}</span>
            </div>
            <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-qp-contrast rounded-full transition-all duration-500"
                style={{ width: `${(skipVotes.length / totalPlayerCount) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Countdown */}
      {countdown > 0 && (
        <div className="relative z-20 w-full max-w-lg mb-4">
          <div className={`${neoCard} p-4 text-center ${countdown <= 3 ? 'animate-[countdownPulse_0.5s_ease-in-out_infinite] border-qp-emphasis' : ''}`}>
            <p className="text-xs font-extrabold text-qp-primary tracking-[0.2em] mb-1">PRÓXIMA RONDA EN</p>
            <p className={`text-5xl font-black tabular-nums ${countdown <= 3 ? 'text-qp-emphasis' : 'text-qp-contrast'}`}>
              {countdown}
            </p>
            <div className="w-full h-2 bg-gray-200 rounded-full mt-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${countdown <= 3 ? 'bg-qp-emphasis animate-[progressGlow_0.5s_ease-in-out_infinite]' : 'bg-qp-contrast'}`}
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
            disabled={isSkipping}
            className={`${neoButtonYellow} w-full text-lg py-4 disabled:opacity-50`}
          >
            {isSkipping ? 'Enviando...' : skipVotes.includes(statePlayerId ?? '') ? '✅ Solicitado' : '⏭️ Saltar espera'}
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
