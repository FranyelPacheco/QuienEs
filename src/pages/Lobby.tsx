import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { neoCard, neoButtonPink } from '../config/constants';
import { RoomService } from '../services/roomService';
import { CATEGORIES } from '../services/gameService';
import { Player } from '../types';
import { AdBannerWeb } from '../components/AdBannerWeb';

const TIMEOUT_OPTIONS = [
  { value: 15, label: '15s', desc: 'Rápida' },
  { value: 30, label: '30s', desc: 'Normal' },
  { value: 60, label: '60s', desc: 'Tranquila' },
  { value: 90, label: '90s', desc: 'Épica' },
];

export default function Lobby() {
  const { roomCode } = useParams<{ roomCode: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const playerName = (location.state as any)?.playerName ?? localStorage.getItem('quienes_nickname') ?? '';

  const [myPlayerId, setMyPlayerId] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [isHost, setIsHost] = useState(false);
  const [fireError, setFireError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('random');
  const [votingTimeout, setVotingTimeout] = useState(30);
  const [isStarting, setIsStarting] = useState(false);
  const [roomId, setRoomId] = useState('');
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    RoomService.ensureAuth()
      .then(uid => { if (mountedRef.current) setMyPlayerId(uid); })
      .catch(() => {
        if (mountedRef.current) setMyPlayerId(RoomService.generatePlayerId());
      });
  }, []);

  useEffect(() => {
    if (!roomCode || !myPlayerId) return;

    const unsubRoom = RoomService.subscribeRoom(
      roomCode,
      room => {
        if (!room || !mountedRef.current) return;
        setRoomId(room.id);
        if (room.selectedCategory) setSelectedCategory(room.selectedCategory);
        if (room.votingTimeout) setVotingTimeout(room.votingTimeout);

        if (room.status === 'voting') {
          navigate(`/voting/${roomCode}`, {
            state: { playerName, roomId: room.id, playerId: myPlayerId }
          });
        }
      },
      err => setFireError(err.message)
    );

    return () => unsubRoom();
  }, [roomCode, myPlayerId]);

  useEffect(() => {
    if (!roomCode || !myPlayerId) return;

    let cancelled = false;
    let unsub: (() => void) | null = null;

    const setup = async () => {
      const room = await RoomService.getRoom(roomCode);
      if (cancelled || !room) return;

      unsub = RoomService.subscribePlayers(
        room.id,
        list => {
          if (cancelled) return;
          setPlayers(list);
          const iAmHost = list.some(p => p.id === myPlayerId && p.isHost);
          setIsHost(iAmHost);
        },
        err => { if (!cancelled) setFireError(err.message); }
      );
    };

    setup();

    return () => {
      cancelled = true;
      if (unsub) unsub();
    };
  }, [roomCode, myPlayerId]);

  const handleStart = async () => {
    if (!roomCode || !roomId || isStarting) return;
    setIsStarting(true);
    try {
      await RoomService.startGame(roomCode, roomId, selectedCategory, votingTimeout);
    } catch (e: any) {
      setFireError(e.message);
      setIsStarting(false);
    }
  };

  return (
    <div className="h-screen bg-qp-primary flex flex-col">
      {fireError && (
        <div className="w-full max-w-lg mx-auto mt-4 px-4">
          <div className="bg-red-50 border-4 border-red-500 shadow-[4px_4px_0px_0px_#ef4444] rounded-xl p-4 text-left">
            <p className="text-red-700 font-extrabold text-sm">⚠️ ERROR DE CONEXIÓN</p>
            <p className="text-red-600 font-bold text-xs mt-1 break-words">{fireError}</p>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col items-center px-4 py-6 overflow-y-auto min-h-0">
        <div className="text-center mb-4 shrink-0">
          <p className="text-xs font-bold text-qp-text/40 tracking-[0.3em] mb-2">CÓDIGO DE SALA</p>
          <div className={`${neoCard} py-4 px-10 inline-block animate-[glowPulse_3s_ease-in-out_infinite]`}>
            <p className="text-5xl md:text-6xl font-black text-qp-contrast tracking-[0.4em]">
              {roomCode}
            </p>
          </div>
        </div>

        <div className="w-full max-w-lg flex flex-col flex-1 min-h-0">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <h2 className="text-lg font-bold text-qp-text">
              Jugadores <span className="text-qp-contrast">({players.length})</span>
            </h2>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-qp-text/50">En vivo</span>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 mb-4 shrink-0" style={{ perspective: '800px' }}>
            {players.map(p => (
              <div
                key={p.id}
                className={`${neoCard} p-3 text-center transition-all duration-200 hover:scale-105 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_#000] ${
                  p.id === myPlayerId ? 'ring-2 ring-qp-contrast shadow-neo-glow' : ''
                }`}
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div className="text-3xl mb-1 transition-transform duration-200 hover:scale-125">{p.avatar}</div>
                <p className="text-xs font-bold text-qp-primary truncate">{p.name}</p>
                {p.isHost && (
                  <span className="inline-block mt-1 bg-qp-emphasis text-white text-[8px] font-extrabold px-1.5 py-0.5 rounded tracking-wider">
                    HOST
                  </span>
                )}
                {p.id === myPlayerId && !p.isHost && (
                  <span className="inline-block mt-1 bg-qp-primary text-qp-text text-[8px] font-extrabold px-1.5 py-0.5 rounded tracking-wider">
                    TÚ
                  </span>
                )}
              </div>
            ))}
            {players.length === 0 && (
              <div className="col-span-full text-center py-6">
                <p className="text-qp-text/40 text-sm">Esperando jugadores...</p>
              </div>
            )}
          </div>

          {isHost ? (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto min-h-0 space-y-3 pb-4">
                <div className={`${neoCard} p-4`}>
                  <p className="text-xs font-extrabold text-qp-primary tracking-[0.2em] mb-2">CATEGORÍA</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setSelectedCategory('random')}
                      className={`
                        border-3 border-black rounded-lg px-3 py-2.5 text-center transition-all font-bold text-sm
                        hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_0px_#000]
                        ${selectedCategory === 'random'
                          ? 'bg-qp-contrast text-qp-primary shadow-[3px_3px_0px_0px_#000] scale-105'
                          : 'bg-white text-qp-primary shadow-[2px_2px_0px_0px_#000]'
                        }
                      `}
                    >
                      <span className="text-lg block">🎲</span>
                      <span className="text-[10px] tracking-wider">ALEATORIA</span>
                    </button>
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`
                          border-3 border-black rounded-lg px-3 py-2.5 text-center transition-all font-bold text-sm
                          hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_0px_#000]
                          ${selectedCategory === cat.id
                            ? 'bg-qp-contrast text-qp-primary shadow-[3px_3px_0px_0px_#000] scale-105'
                            : 'bg-white text-qp-primary shadow-[2px_2px_0px_0px_#000]'
                          }
                        `}
                      >
                        <span className="text-lg block">{cat.emoji}</span>
                        <span className="text-[10px] tracking-wider">{cat.name.toUpperCase()}</span>
                        {cat.isPremium && (
                          <span className="block text-[8px] text-qp-emphasis font-extrabold mt-0.5">PREMIUM</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`${neoCard} p-4`}>
                  <p className="text-xs font-extrabold text-qp-primary tracking-[0.2em] mb-2">TIEMPO DE VOTACIÓN</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {TIMEOUT_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setVotingTimeout(opt.value)}
                        className={`
                          border-3 border-black rounded-lg py-2.5 text-center transition-all
                          hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_0px_#000]
                          ${votingTimeout === opt.value
                            ? 'bg-qp-contrast text-qp-primary shadow-[3px_3px_0px_0px_#000] scale-105'
                            : 'bg-white text-qp-primary shadow-[2px_2px_0px_0px_#000]'
                          }
                        `}
                      >
                        <span className="text-lg font-black block">{opt.label}</span>
                        <span className="text-[9px] tracking-wider opacity-60">{opt.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={handleStart}
                disabled={players.length < 2 || isStarting}
                className={`${neoButtonPink} w-full text-xl py-4 disabled:opacity-40 disabled:cursor-not-allowed shrink-0`}
              >
                {isStarting ? (
                  <span className="flex items-center justify-center gap-3">
                    <span className="animate-spin">🎲</span> Iniciando...
                  </span>
                ) : players.length < 2
                  ? `Esperando jugadores... (${players.length}/2 mínimo)`
                  : '🎲 Iniciar Partida'}
              </button>
            </div>
          ) : (
            <div className={`${neoCard} p-8 text-center animate-[tiltIn_0.5s_ease-out]`}>
              <p className="text-qp-primary/70 mb-4 font-medium">
                Esperando que el anfitrión inicie la partida...
              </p>
              <div className="flex justify-center gap-3">
                <div className="w-3 h-3 rounded-full bg-qp-emphasis animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-3 h-3 rounded-full bg-qp-emphasis animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-3 h-3 rounded-full bg-qp-emphasis animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>
      </div>
      <AdBannerWeb />
    </div>
  );
}
