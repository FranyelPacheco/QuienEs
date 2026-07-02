import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { neoCard, neoButtonPink, neoButtonYellow } from '../config/constants';
import { RoomService } from '../services/roomService';
import { Raccoon } from '../components/Raccoon';
import { AdBannerWeb } from '../components/AdBannerWeb';

export default function Home() {
  const navigate = useNavigate();
  const [nickname, setNickname] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [authProvider, setAuthProvider] = useState<'google' | 'anonymous' | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [avatar, setAvatar] = useState(RoomService.generateRandomAvatar());
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const enterLobby = (provider: 'google' | 'anonymous', name: string, mail: string) => {
    setAuthProvider(provider);
    setDisplayName(name);
    setEmail(mail);
    setAvatar(RoomService.generateRandomAvatar());
  };

  const handleGoogleAuth = async () => {
    setError('');
    setLoading(true);
    try {
      const user = await RoomService.signInWithGoogle();
      const name = user.displayName ?? user.email?.split('@')[0] ?? 'Jugador';
      const mail = user.email ?? '';
      enterLobby('google', name, mail);
      setNickname(name);
    } catch (e: any) {
      const msg = e.message ?? 'Error al conectar con Google';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleAnonymousAuth = async () => {
    setError('');
    setLoading(true);
    try {
      await RoomService.ensureAuth();
      enterLobby('anonymous', '', '');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!nickname.trim()) { setError('Escribe tu apodo primero'); return; }
    setError('');
    setLoading(true);
    try {
      const profile = authProvider ? { displayName, email } : undefined;
      const { code } = await RoomService.createRoom(nickname.trim(), avatar, profile);
      localStorage.setItem('quienes_nickname', nickname.trim());
      navigate(`/lobby/${code}`, { state: { playerName: nickname.trim() } });
    } catch (e: any) {
      setError(e.message ?? 'Error al crear sala');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!nickname.trim()) { setError('Escribe tu apodo primero'); return; }
    if (!roomCode.trim()) { setError('Escribe el código de la sala'); return; }
    setError('');
    setLoading(true);
    try {
      const profile = authProvider ? { displayName, email } : undefined;
      await RoomService.joinRoom(roomCode.trim(), nickname.trim(), avatar, profile);
      localStorage.setItem('quienes_nickname', nickname.trim());
      navigate(`/lobby/${roomCode.trim()}`, { state: { playerName: nickname.trim() } });
    } catch (e: any) {
      setError(e.message ?? 'Error al unirse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-qp-primary flex flex-col relative overflow-hidden">
      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-3 h-3 border-2 border-qp-contrast/20 rounded-sm"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `particleFloat ${5 + Math.random() * 8}s ease-in-out ${Math.random() * 5}s infinite`,
              transform: `rotate(${Math.random() * 360}deg)`,
            }}
          />
        ))}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-4 relative z-10">
        <div className="text-center mb-8">
          <Raccoon pose="idle" size={120} />
          <h1 className="text-6xl md:text-7xl font-black text-qp-text tracking-wider mb-3 animate-[neonFlicker_3s_ease-in-out_infinite]">
            ¿Quién Es?
          </h1>
          <p className="text-2xl md:text-3xl font-bold text-qp-contrast tracking-[0.3em] border-t-4 border-b-4 border-qp-text/20 py-2">
            Party Game
          </p>
        </div>

        <div className={`${neoCard} p-8 w-full max-w-md`}>
          {!authProvider ? (
          <>
            <p className="text-qp-primary font-extrabold text-sm mb-4 tracking-wider text-center">ELIGE CÓMO ENTRAR</p>

            <button
              onClick={handleGoogleAuth}
              disabled={loading}
              className="w-full bg-white border-4 border-black shadow-[4px_4px_0px_0px_#000] rounded-lg px-6 py-4 font-bold text-lg text-gray-700 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all flex items-center justify-center gap-3 disabled:opacity-50 mb-4 hover:shadow-neo-glow-pink"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              {loading ? 'Conectando...' : 'Continuar con Google'}
            </button>

            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-[3px] bg-black/10" />
              <span className="text-qp-primary font-bold text-sm">O</span>
              <div className="flex-1 h-[3px] bg-black/10" />
            </div>

            <button
              onClick={handleAnonymousAuth}
              disabled={loading}
              className={`${neoButtonYellow} w-full disabled:opacity-50 text-lg py-3 hover:shadow-neo-glow`}
            >
              🎭 Jugar sin cuenta
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-4 mb-2">
              <button
                onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                className="w-14 h-14 rounded-full bg-qp-contrast flex items-center justify-center text-3xl border-4 border-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all shrink-0 cursor-pointer hover:shadow-neo-glow"
                style={{ transformStyle: 'preserve-3d', perspective: '500px' }}
              >
                <span className="transform transition-transform duration-200 hover:scale-125">{avatar}</span>
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-qp-primary font-extrabold text-sm truncate">{displayName || 'Jugador anónimo'}</p>
                {email && <p className="text-qp-primary/50 text-xs truncate">{email}</p>}
                <p className="text-qp-primary/40 text-[10px] font-bold tracking-wider uppercase mt-0.5">
                  {authProvider === 'google' ? 'Google' : 'Anónimo'} · toca para cambiar avatar
                </p>
              </div>
              <button
                onClick={() => { setAuthProvider(null); setDisplayName(''); setEmail(''); setNickname(''); }}
                className="text-qp-primary/40 text-xs font-bold hover:text-qp-primary/70 transition-colors shrink-0"
              >
                Cambiar
              </button>
            </div>

            {showAvatarPicker && (
              <div className="mb-4 p-3 bg-qp-primary/5 border-2 border-qp-primary/10 rounded-xl animate-[slideDown_0.25s_ease-out]">
                <p className="text-qp-primary font-extrabold text-[10px] tracking-wider mb-2 text-center">ELIGE TU AVATAR</p>
                <div className="grid grid-cols-6 gap-2" style={{ perspective: '800px' }}>
                  {RoomService.DEFAULT_AVATARS.map(a => (
                    <button
                      key={a}
                      onClick={() => { setAvatar(a); setShowAvatarPicker(false); }}
                      className={`
                        w-full aspect-square rounded-lg flex items-center justify-center text-2xl
                        border-2 border-black transition-all duration-150
                        hover:scale-110 hover:-translate-y-1
                        ${avatar === a
                          ? 'bg-qp-contrast shadow-[2px_2px_0px_0px_#000] scale-110 ring-2 ring-qp-contrast'
                          : 'bg-white hover:bg-qp-contrast/20 shadow-[1px_1px_0px_0px_#000] hover:shadow-[3px_3px_0px_0px_#000]'
                        }
                      `}
                      style={{ transformStyle: 'preserve-3d' }}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <label className="block text-qp-primary font-extrabold text-sm mb-2 tracking-wider mt-4">TU APODO</label>
            <input
              type="text"
              value={nickname}
              onChange={e => { setNickname(e.target.value); setError(''); }}
              placeholder={authProvider === 'anonymous' ? 'Escribe tu apodo...' : displayName}
              maxLength={20}
              className="w-full border-4 border-black rounded-lg p-3 mb-6 text-qp-primary font-bold text-lg focus:outline-none focus:shadow-[0_0_0_2px_#CCFF00,4px_4px_0px_0px_#000] bg-gray-50 transition-shadow"
            />

            <button
              onClick={handleCreate}
              disabled={loading}
              className={`${neoButtonPink} w-full mb-4 disabled:opacity-50 text-xl py-4`}
            >
              {loading ? 'Creando...' : '🎲 Crear Partida'}
            </button>

            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-[3px] bg-black/10" />
              <span className="text-qp-primary font-bold text-sm">O</span>
              <div className="flex-1 h-[3px] bg-black/10" />
            </div>

            <label className="block text-qp-primary font-extrabold text-sm mb-2 tracking-wider">CÓDIGO DE SALA</label>
            <input
              type="text"
              value={roomCode}
              onChange={e => { setRoomCode(e.target.value.replace(/\D/g, '').slice(0, 4)); setError(''); }}
              placeholder="1234"
              maxLength={4}
              className="w-full border-4 border-black rounded-lg p-3 mb-4 text-qp-primary text-center text-3xl tracking-[0.8em] font-black focus:outline-none focus:shadow-[0_0_0_2px_#CCFF00,4px_4px_0px_0px_#000] bg-gray-50 transition-shadow"
            />
            <button
              onClick={handleJoin}
              disabled={loading}
              className={`${neoButtonPink} w-full disabled:opacity-50 text-xl py-4`}
            >
              {loading ? 'Entrando...' : '🔗 Unirse'}
            </button>
          </>
        )}

        {error && (
          <div className="mt-4 bg-red-50 border-4 border-red-500 shadow-[4px_4px_0px_0px_#ef4444] rounded-xl p-4 text-left animate-[shakeReveal_0.4s_ease-in-out]">
            <div className="flex items-start gap-3">
              <span className="text-2xl shrink-0">⚠️</span>
              <div className="flex-1 min-w-0">
                <p className="text-red-700 font-extrabold text-sm mb-1">ERROR</p>
                <p className="text-red-600 font-bold text-sm break-words">{error}</p>
              </div>
            </div>
          </div>
        )}
      </div>

        <footer className="mt-8 text-qp-text/30 text-xs font-bold tracking-widest">
          FP GAMES STUDIO
        </footer>
      </div>
      <AdBannerWeb />
    </div>
  );
}
