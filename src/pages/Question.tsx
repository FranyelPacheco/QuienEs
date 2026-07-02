import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { neoCard, neoButtonPink } from '../config/constants';
import { GameService, CATEGORIES } from '../services/gameService';
import { RoomService } from '../services/roomService';
import { AdRewardWebService } from '../services/adRewardWebService';
import { Raccoon } from '../components/Raccoon';

export default function Question() {
  const { roomCode } = useParams<{ roomCode: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { playerName, roomId: stateRoomId, playerId: statePlayerId } = (location.state as any) ?? {};

  const [question, setQuestion] = useState('Cargando...');
  const [isHost, setIsHost] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdLoading, setIsAdLoading] = useState(false);
  const [roomId, setRoomId] = useState(stateRoomId ?? '');
  const [playerId, setPlayerId] = useState(statePlayerId ?? RoomService.generatePlayerId());
  const [fireError, setFireError] = useState('');
  const [categoryName, setCategoryName] = useState('');

  useEffect(() => {
    if (!roomCode) return;

    const unsubRoom = RoomService.subscribeRoom(
      roomCode,
      room => {
        if (!room) return;
        setRoomId(room.id);
        setIsHost(room.hostId === playerId);
        if (room.currentQuestion) setQuestion(room.currentQuestion);

        if (room.selectedCategory && room.selectedCategory !== 'random') {
          const cat = CATEGORIES.find(c => c.id === room.selectedCategory);
          if (cat) setCategoryName(`${cat.emoji} ${cat.name}`);
        } else {
          setCategoryName('🎲 Aleatoria');
        }

        if (room.status === 'voting') {
          navigate(`/voting/${roomCode}`, { state: { playerName, roomId: room.id, playerId } });
        }
      },
      err => setFireError(err.message)
    );

    return () => unsubRoom();
  }, [roomCode, navigate, playerName, playerId]);

  useEffect(() => {
    if (!roomId) return;
    const unsub = RoomService.subscribePlayers(
      roomId,
      list => {
        setIsHost(list.some(p => p.id === playerId && p.isHost));
      },
      err => setFireError(err.message)
    );
    return () => unsub();
  }, [roomId, playerId]);

  const handleStartVoting = async () => {
    if (!roomCode || !roomId || isLoading) return;

    const room = await RoomService.getRoom(roomCode);
    const categoryId = room?.selectedCategory;

    if (categoryId && categoryId !== 'random') {
      const cat = CATEGORIES.find(c => c.id === categoryId);
      if (cat?.isPremium) {
        setIsAdLoading(true);
        const completed = await AdRewardWebService.showRewardedAd();
        if (!completed) {
          setIsAdLoading(false);
          return;
        }
      }
    }

    setIsLoading(true);
    try {
      const resolvedCategory = categoryId === 'random' ? undefined : categoryId;
      const q = await GameService.getNewQuestion(roomId, resolvedCategory);
      setQuestion(q);
      await RoomService.updateRoomStatus(roomCode, 'voting');
    } catch (e) {
      console.error('Error:', e);
    } finally {
      setIsLoading(false);
      setIsAdLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-qp-primary flex flex-col items-center justify-center p-4">
      {fireError && (
        <div className="w-full max-w-lg mb-4 bg-red-50 border-4 border-red-500 shadow-[4px_4px_0px_0px_#ef4444] rounded-xl p-4 text-left">
          <p className="text-red-700 font-extrabold text-sm">⚠️ ERROR DE CONEXIÓN</p>
          <p className="text-red-600 font-bold text-xs mt-1 break-words">{fireError}</p>
        </div>
      )}

      <div className="text-center mb-4">
        <Raccoon pose={isAdLoading ? 'digging' : 'idle'} size={90} />
        <p className="text-xs font-bold text-qp-contrast tracking-[0.4em] mt-2">DETECTIVE</p>
      </div>

      <div className="flex items-center gap-3 mb-2">
        <span className="bg-qp-contrast text-qp-primary text-[10px] font-extrabold px-3 py-1 rounded-full tracking-wider">
          {categoryName}
        </span>
      </div>

      <h1 className="text-5xl md:text-6xl font-black text-qp-emphasis tracking-wider mb-2 drop-shadow-[2px_2px_0px_#000]">
        ¿Quién es...?
      </h1>
      <p className="text-qp-text/50 mb-8 text-sm">Ronda de votación secreta</p>

      <div className="bg-qp-contrast border-4 border-black shadow-[6px_6px_0px_0px_#000] rounded-xl p-8 md:p-10 w-full max-w-lg mb-6">
        <p className="text-xl md:text-2xl font-extrabold text-qp-primary text-center leading-relaxed">
          {question}
        </p>
      </div>

      <div className="bg-white/5 border-2 border-qp-text/20 rounded-lg px-6 py-3 mb-8">
        <p className="text-sm text-qp-text/60 text-center">
          🔒 Votar en secreto: nadie sabrá a quién elegiste
        </p>
      </div>

      {isHost ? (
        <button
          onClick={handleStartVoting}
          disabled={isLoading || isAdLoading}
          className={`${neoButtonPink} w-full max-w-lg text-xl py-5 disabled:opacity-50`}
        >
          {isAdLoading ? (
            <span className="flex items-center justify-center gap-3">
              <span className="animate-spin">🎬</span> Desbloqueando categoría premium...
            </span>
          ) : isLoading ? (
            <span className="flex items-center justify-center gap-3">
              <span className="animate-spin">⏳</span> Preparando votación...
            </span>
          ) : (
            '🗳️ ¡Votar ahora!'
          )}
        </button>
      ) : (
        <div className={`${neoCard} p-8 w-full max-w-lg text-center`}>
          <p className="text-qp-primary/70 mb-5 font-medium">
            {isAdLoading
              ? 'El anfitrión está desbloqueando una categoría premium...'
              : 'Espera a que el anfitrión inicie la votación...'}
          </p>
          <div className="flex justify-center gap-3">
            <div className="w-4 h-4 rounded-full bg-qp-emphasis animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-4 h-4 rounded-full bg-qp-emphasis animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-4 h-4 rounded-full bg-qp-emphasis animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      )}
    </div>
  );
}
