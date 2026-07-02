import { db, auth, ROOMS_COLLECTION, PLAYERS_COLLECTION, VOTES_COLLECTION } from '../config/firebase';
import {
  collection, doc, setDoc, getDoc, getDocs, query, where, updateDoc, onSnapshot, writeBatch, arrayUnion,
} from 'firebase/firestore';
import {
  signInAnonymously, signInWithPopup, GoogleAuthProvider, signOut as fbSignOut,
  onAuthStateChanged, type User,
} from 'firebase/auth';
import { Player, Room, Vote } from '../types';
import { CATEGORIES } from './gameService';

function getFirebaseErrorMessage(code: string): string {
  const map: Record<string, string> = {
    'permission-denied': 'Permisos insuficientes. Revisa las Reglas de Firestore.',
    'unauthenticated': 'Autenticación requerida. La sesión anónima falló.',
    'auth/operation-not-allowed': 'Auth anónimo no habilitado. Actívalo en Console → Authentication → Sign-in method.',
    'auth/network-request-failed': 'Error de red. Verifica tu conexión a internet.',
    'auth/popup-closed-by-user': 'Cerraste la ventana de Google. Intenta de nuevo.',
    'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permite popups.',
    'auth/cancelled-popup-request': 'Solicitud cancelada. Intenta de nuevo.',
    'unavailable': 'Firestore no disponible. Verifica el projectId y las reglas.',
    'not-found': 'Documento no encontrado.',
    'already-exists': 'El documento ya existe.',
    'resource-exhausted': 'Límite de cuota alcanzado.',
    'failed-precondition': 'Operación fallida. Puede que Firestore no esté inicializado.',
    'invalid-argument': 'Argumento inválido en la consulta.',
    'data-loss': 'Pérdida de datos. Contacta soporte.',
    'deadline-exceeded': 'Tiempo de espera agotado. Intenta de nuevo.',
    'internal': 'Error interno de Firebase.',
    'cancelled': 'Operación cancelada.',
    'aborted': 'Operación abortada por conflicto.',
    'out-of-range': 'Fuera de rango.',
    'unimplemented': 'Operación no implementada.',
  };
  return map[code] ?? `Error de Firebase [${code}]`;
}

export class RoomService {
  private static authReady: Promise<string> | null = null;

  static ensureAuth(): Promise<string> {
    if (this.authReady) return this.authReady;

    this.authReady = new Promise<string>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Timeout: auth no respondió en 10s.'));
      }, 10000);

      onAuthStateChanged(auth, async (user: User | null) => {
        if (user) {
          clearTimeout(timeout);
          resolve(user.uid);
          return;
        }
        try {
          const cred = await signInAnonymously(auth);
          clearTimeout(timeout);
          resolve(cred.user.uid);
        } catch (e: any) {
          clearTimeout(timeout);
          this.authReady = null;
          const msg = getFirebaseErrorMessage(e.code ?? 'unknown');
          reject(new Error(`Auth falló: ${msg}`));
        }
      });
    });

    return this.authReady;
  }

  static async signInWithGoogle(): Promise<User> {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    this.authReady = Promise.resolve(result.user.uid);
    return result.user;
  }

  static async signOut(): Promise<void> {
    await fbSignOut(auth);
    this.authReady = null;
  }

  static getCurrentUser(): User | null {
    return auth.currentUser;
  }

  static async createRoom(hostName: string, avatar: string, profile?: { displayName?: string; email?: string }): Promise<{ room: Room; code: string }> {
    const uid = await this.ensureAuth();

    const code = this.generateRoomCode();
    const roomId = crypto.randomUUID();

    const roomData = {
      code,
      status: 'waiting',
      hostId: uid,
      createdAt: new Date(),
      selectedCategory: 'random',
      votingTimeout: 30,
      skipVotes: [],
    };

    try {
      await setDoc(doc(db, ROOMS_COLLECTION, roomId), roomData);
    } catch (e: any) {
      const msg = getFirebaseErrorMessage(e.code ?? e.message ?? 'unknown');
      throw new Error(`No se pudo crear la sala: ${msg}`);
    }

    const playerData = {
      name: hostName,
      displayName: profile?.displayName ?? hostName,
      email: profile?.email ?? '',
      avatar,
      isHost: true,
      roomId,
      wantsSkip: false,
      authProvider: 'google' as const,
    };

    try {
      await setDoc(doc(db, PLAYERS_COLLECTION, uid), playerData);
    } catch (e: any) {
      const msg = getFirebaseErrorMessage(e.code ?? e.message ?? 'unknown');
      throw new Error(`Sala creada pero no se pudo registrar al host: ${msg}`);
    }

    return { room: { ...roomData, id: roomId } as Room, code };
  }

  static async joinRoom(roomCode: string, playerName: string, avatar: string, profile?: { displayName?: string; email?: string }): Promise<Player> {
    const uid = await this.ensureAuth();

    const q = query(
      collection(db, ROOMS_COLLECTION),
      where('code', '==', roomCode),
      where('status', 'in', ['waiting'])
    );

    let snapshot;
    try {
      snapshot = await getDocs(q);
    } catch (e: any) {
      const msg = getFirebaseErrorMessage(e.code ?? e.message ?? 'unknown');
      throw new Error(`No se pudo buscar la sala: ${msg}`);
    }

    if (snapshot.empty) {
      throw new Error('Sala no encontrada o ya comenzó. Verifica el código.');
    }

    const roomDoc = snapshot.docs[0];
    const roomId = roomDoc.id;

    const playerData = {
      name: playerName,
      displayName: profile?.displayName ?? playerName,
      email: profile?.email ?? '',
      avatar,
      isHost: false,
      roomId,
      wantsSkip: false,
      authProvider: 'google' as const,
    };

    try {
      await setDoc(doc(db, PLAYERS_COLLECTION, uid), playerData);
    } catch (e: any) {
      const msg = getFirebaseErrorMessage(e.code ?? e.message ?? 'unknown');
      throw new Error(`No se pudo unir a la sala: ${msg}`);
    }

    return { ...playerData, id: uid };
  }

  static async startGame(
    roomCode: string,
    roomId: string,
    selectedCategory: string,
    votingTimeout: number
  ): Promise<string> {
    const cat = selectedCategory !== 'random'
      ? CATEGORIES.find(c => c.id === selectedCategory) ?? CATEGORIES[0]
      : CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];

    const question = cat.questions[Math.floor(Math.random() * cat.questions.length)];

    try {
      const roomRef = doc(db, ROOMS_COLLECTION, roomId);
      await updateDoc(roomRef, {
        selectedCategory,
        votingTimeout,
        currentQuestion: question,
        votingStartedAt: Date.now(),
        status: 'voting',
        skipVotes: [],
      });
      return question;
    } catch (e: any) {
      const msg = getFirebaseErrorMessage(e.code ?? e.message ?? 'unknown');
      throw new Error(`No se pudo iniciar la partida: ${msg}`);
    }
  }

  static async getRoom(roomCode: string): Promise<Room | null> {
    const q = query(collection(db, ROOMS_COLLECTION), where('code', '==', roomCode));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const docSnap = snapshot.docs[0];
    return { ...docSnap.data(), id: docSnap.id } as Room;
  }

  static async getRoomById(roomId: string): Promise<Room | null> {
    const docSnap = await getDoc(doc(db, ROOMS_COLLECTION, roomId));
    if (!docSnap.exists()) return null;
    return { ...docSnap.data(), id: docSnap.id } as Room;
  }

  static async getPlayers(roomId: string): Promise<Player[]> {
    const q = query(collection(db, PLAYERS_COLLECTION), where('roomId', '==', roomId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d: any) => ({ ...d.data(), id: d.id })) as Player[];
  }

  static async updateRoomStatus(roomCode: string, status: Room['status']): Promise<void> {
    const q = query(collection(db, ROOMS_COLLECTION), where('code', '==', roomCode));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      await updateDoc(snapshot.docs[0].ref, { status });
    }
  }

  static async updateRoomField(roomId: string, fields: Record<string, unknown>): Promise<void> {
    await updateDoc(doc(db, ROOMS_COLLECTION, roomId), fields);
  }

  static async addSkipVote(roomId: string, playerId: string): Promise<void> {
    await updateDoc(doc(db, ROOMS_COLLECTION, roomId), {
      skipVotes: arrayUnion(playerId),
    });
  }

  static async resetRound(roomId: string, roomCode: string): Promise<void> {
    const q = query(collection(db, VOTES_COLLECTION), where('roomId', '==', roomId));
    const snapshot = await getDocs(q);
    const batch = writeBatch(db);
    snapshot.docs.forEach(d => batch.delete(d.ref));
    await batch.commit();

    await this.updateRoomStatus(roomCode, 'question');
    await updateDoc(doc(db, ROOMS_COLLECTION, roomId), {
      currentQuestion: null,
      votingStartedAt: null,
    });
  }

  static async nextRound(roomId: string, roomCode: string): Promise<void> {
    const q = query(collection(db, VOTES_COLLECTION), where('roomId', '==', roomId));
    const snapshot = await getDocs(q);
    const batch = writeBatch(db);
    snapshot.docs.forEach(d => batch.delete(d.ref));
    await batch.commit();

    const roomSnap = await getDoc(doc(db, ROOMS_COLLECTION, roomId));
    if (!roomSnap.exists()) throw new Error('Sala no encontrada');
    const room = roomSnap.data() as Room;

    const cat = (room.selectedCategory && room.selectedCategory !== 'random')
      ? CATEGORIES.find(c => c.id === room.selectedCategory) ?? CATEGORIES[0]
      : CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const question = cat.questions[Math.floor(Math.random() * cat.questions.length)];

    await updateDoc(doc(db, ROOMS_COLLECTION, roomId), {
      currentQuestion: question,
      votingStartedAt: Date.now(),
      status: 'voting',
      skipNextRound: false,
      skipVotes: [],
    });
  }

  static generateRoomCode(): string {
    return Math.floor(1000 + Math.random() * 9000).toString();
  }

  static readonly DEFAULT_AVATARS = ['🦝', '🦊', '🐻', '🐺', '🦉', '🐱', '🐼', '🐲', '🦜', '🐸', '🦦', '🐿️'] as const;

  static generateRandomAvatar(): string {
    const avatars = [...this.DEFAULT_AVATARS];
    return avatars[Math.floor(Math.random() * avatars.length)];
  }

  static async updatePlayerAvatar(playerId: string, avatar: string): Promise<void> {
    try {
      await updateDoc(doc(db, PLAYERS_COLLECTION, playerId), { avatar });
    } catch (e: any) {
      const msg = getFirebaseErrorMessage(e.code ?? e.message ?? 'unknown');
      throw new Error(`No se pudo actualizar el avatar: ${msg}`);
    }
  }

  static subscribePlayers(
    roomId: string,
    callback: (players: Player[]) => void,
    onError?: (error: Error) => void
  ): () => void {
    const q = query(collection(db, PLAYERS_COLLECTION), where('roomId', '==', roomId));
    return onSnapshot(
      q,
      (snapshot: any) => {
        const players = snapshot.docs.map((d: any) => ({ ...d.data(), id: d.id })) as Player[];
        callback(players);
      },
      (error: any) => {
        const msg = getFirebaseErrorMessage(error.code ?? error.message ?? 'unknown');
        console.error('[onSnapshot players]', msg);
        onError?.(new Error(msg));
      }
    );
  }

  static subscribeRoom(
    roomCode: string,
    callback: (room: Room | null) => void,
    onError?: (error: Error) => void
  ): () => void {
    const q = query(collection(db, ROOMS_COLLECTION), where('code', '==', roomCode));
    return onSnapshot(
      q,
      (snapshot: any) => {
        if (snapshot.empty) { callback(null); return; }
        const docSnap = snapshot.docs[0];
        callback({ ...docSnap.data(), id: docSnap.id } as Room);
      },
      (error: any) => {
        const msg = getFirebaseErrorMessage(error.code ?? error.message ?? 'unknown');
        console.error('[onSnapshot room]', msg);
        onError?.(new Error(msg));
      }
    );
  }

  static generatePlayerId(): string {
    if (auth.currentUser?.uid) return auth.currentUser.uid;
    const KEY = 'quienes_player_id';
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  }
}
