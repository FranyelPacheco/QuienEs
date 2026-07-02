import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { neoCard, neoButtonPink, neoButtonOutline } from '../config/constants';
import { GameService } from '../services/gameService';
import { RoomService } from '../services/roomService';
import { Player } from '../types';

export default function Voting() {
  const { roomCode } = useParams<{ roomCode: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { playerName, roomId: stateRoomId, playerId: statePlayerId } = (location.state as any) ?? {};

  const [players, setPlayers] = useState<Player[]>([]);
  const [totalPlayers, setTotalPlayers] = useState(0);
  const [question, setQuestion] = useState('');
  const [hasVoted, setHasVoted] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [roomId, setRoomId] = useState(stateRoomId ?? '');
  const [showModal, setShowModal] = useState(false);
  const [pendingVote, setPendingVote] = useState<Player | null>(null);
  const [fireError, setFireError] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);
  const [votingTimeout, setVotingTimeout] = useState(30);
  const [timerStarted, setTimerStarted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasVotedRef = useRef(false);

  hasVotedRef.current = hasVoted;

  useEffect(() => {
    if (!roomCode) return;

    const unsubRoom = RoomService.subscribeRoom(
      roomCode,
      room => {
        if (!room) return;
        setRoomId(room.id);
        if (room.currentQuestion) setQuestion(room.currentQuestion);

        if (room.votingStartedAt && !timerStarted) {
          const timeout = room.votingTimeout ?? 30;
          const elapsed = Math.floor((Date.now() - room.votingStartedAt) / 1000);
          const remaining = Math.max(0, timeout - elapsed);
          setTimeLeft(remaining);
          setVotingTimeout(timeout);
          setTimerStarted(true);
          if (remaining <= 0) {
            RoomService.updateRoomStatus(roomCode, 'counting').catch(() => {});
            if (!hasVotedRef.current) {
              GameService.submitVote(roomId!, '__blank__').then(() => setHasVoted(true)).catch(() => {});
            }
          }
        }

        if (room.status === 'counting' || room.status === 'results') {
          navigate(`/results/${roomCode}`, { state: { playerName, roomId: room.id, playerId: statePlayerId } });
        }
      },
      err => setFireError(err.message)
    );

    return () => unsubRoom();
  }, [roomCode, navigate, playerName, statePlayerId, timerStarted]);

  useEffect(() => {
    if (!timerStarted) return;

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          if (roomCode) RoomService.updateRoomStatus(roomCode, 'counting').catch(() => {});
          if (!hasVotedRef.current) {
            GameService.submitVote(roomId!, '__blank__').then(() => setHasVoted(true)).catch(() => {});
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerStarted, roomCode, roomId]);

  useEffect(() => {
    if (!roomId) return;

    let unsubPlayers: (() => void) | null = null;

    const setup = async () => {
      unsubPlayers = RoomService.subscribePlayers(
        roomId,
        list => {
          setPlayers(list.filter(p => p.id !== statePlayerId));
          setTotalPlayers(list.length);
        },
        err => setFireError(err.message)
      );
    };

    setup();
    return () => {
      unsubPlayers?.();
    };
  }, [roomId, statePlayerId]);

  const openVoteModal = (player: Player) => {
    if (hasVoted || isLoading || timeLeft <= 0) return;
    setPendingVote(player);
    setShowModal(true);
  };

  const confirmVote = async () => {
    if (!pendingVote || !roomId || isLoading) return;
    setShowModal(false);
    setIsLoading(true);
    try {
      await GameService.submitVote(roomId, pendingVote.id);
      setSelectedId(pendingVote.id);
      setHasVoted(true);
    } catch (e) {
      console.error('Error voting:', e);
    } finally {
      setIsLoading(false);
      setPendingVote(null);
    }
  };

  const cancelVote = () => {
    setShowModal(false);
    setPendingVote(null);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timerProgress = votingTimeout > 0 ? (timeLeft / votingTimeout) * 100 : 0;
  const isUrgent = timeLeft <= 10 && timeLeft > 0;

  return (
    <div className="min-h-screen bg-qp-primary flex flex-col p-4">
      {fireError && (
        <div className="bg-red-50 border-4 border-red-500 shadow-[4px_4px_0px_0px_#ef4444] rounded-xl p-4 text-left mb-4">
          <p className="text-red-700 font-extrabold text-sm">⚠️ ERROR DE CONEXIÓN</p>
          <p className="text-red-600 font-bold text-xs mt-1 break-words">{fireError}</p>
        </div>
      )}

      {/* CRONÓMETRO */}
      <div className={`${neoCard} p-4 mb-4 text-center ${isUrgent ? 'border-qp-emphasis bg-red-50 animate-[crownPulse_1s_ease-in-out_infinite]' : ''}`}>
        <p className="text-[10px] font-extrabold text-qp-primary tracking-[0.3em] mb-1">
          {hasVoted ? 'ESPERANDO A LOS DEMÁS' : timeLeft <= 0 ? 'TIEMPO AGOTADO' : 'TIEMPO RESTANTE'}
        </p>
        <p className={`text-5xl font-black tabular-nums ${isUrgent ? 'text-qp-emphasis' : 'text-qp-primary'}`}>
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </p>
        <div className="w-full h-2 bg-gray-200 rounded-full mt-2 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${isUrgent ? 'bg-qp-emphasis' : 'bg-qp-contrast'}`}
            style={{ width: `${timerProgress}%` }}
          />
        </div>
      </div>

      {hasVoted && (
        <div className="bg-qp-contrast border-4 border-black shadow-[4px_4px_0px_0px_#000] p-4 text-center mb-4 rounded-xl">
          <p className="text-qp-primary font-extrabold text-lg">
            ✓ Voto enviado en secreto
          </p>
          <p className="text-qp-primary/60 text-sm mt-1">Nadie sabrá quién elegiste</p>
        </div>
      )}

      <div className="bg-white/5 border-2 border-qp-text/20 rounded-xl p-4 mb-4">
        <p className="text-xs font-bold text-qp-contrast mb-1 tracking-wider">LA PREGUNTA ES:</p>
        <p className="text-lg md:text-xl font-extrabold text-qp-text text-center">{question}</p>
      </div>

      <p className="text-xs text-qp-text/50 text-center mb-4">
        {timeLeft <= 0
          ? '¡Tiempo agotado! Procesando votos...'
          : hasVoted
            ? 'Esperando a los demás jugadores...'
            : 'Toca un jugador para votar. Tu voto es 100% anónimo.'}
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 flex-1 content-start">
        {players.map(p => (
          <button
            key={p.id}
            onClick={() => openVoteModal(p)}
            disabled={hasVoted || isLoading || timeLeft <= 0}
            className={`${neoCard} p-5 text-center transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] disabled:cursor-not-allowed ${
              selectedId === p.id
                ? 'bg-qp-contrast/20 border-qp-contrast ring-2 ring-qp-contrast/30'
                : hasVoted || timeLeft <= 0
                ? 'opacity-40'
                : ''
            }`}
          >
            <div className="text-4xl mb-2">{p.avatar}</div>
            <p className="text-sm font-bold text-qp-primary truncate">{p.name}</p>
            {p.isHost && (
              <span className="inline-block mt-2 bg-qp-emphasis text-white text-[10px] font-extrabold px-2 py-0.5 rounded tracking-wider">
                HOST
              </span>
            )}
            {selectedId === p.id && (
              <span className="inline-block mt-2 bg-qp-contrast text-qp-primary text-xs font-extrabold px-3 py-1 rounded">
                ✓ VOTADO
              </span>
            )}
          </button>
        ))}
      </div>

      {showModal && pendingVote && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className={`${neoCard} p-8 w-full max-w-sm text-center animate-[scaleIn_0.2s_ease-out]`}>
            <div className="text-6xl mb-4">{pendingVote.avatar}</div>
            <h3 className="text-xl font-black text-qp-primary mb-2">¿Votar por este jugador?</h3>
            <p className="text-qp-primary/60 mb-6">
              Vas a votar por <span className="font-extrabold">{pendingVote.name}</span>.
              <br />
              <span className="text-sm">Esta acción no se puede deshacer.</span>
            </p>

            <div className="flex gap-3">
              <button onClick={cancelVote} className={`${neoButtonOutline} flex-1 !text-qp-primary !border-qp-primary/30`}>
                Cancelar
              </button>
              <button onClick={confirmVote} className={`${neoButtonPink} flex-1`}>
                Votar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
