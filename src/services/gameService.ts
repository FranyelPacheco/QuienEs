import { db, ROOMS_COLLECTION, VOTES_COLLECTION } from '../config/firebase';
import { collection, doc, setDoc, getDoc, getDocs, query, where, updateDoc, onSnapshot } from 'firebase/firestore';
import { Vote, Room } from '../types';

export interface QuestionCategory {
  id: string;
  name: string;
  emoji: string;
  isPremium: boolean;
  questions: string[];
}

export const CATEGORIES: QuestionCategory[] = [
  {
    id: 'general',
    name: 'General',
    emoji: '🎲',
    isPremium: false,
    questions: [
      '¿Quién es más probable que termine arrestado por una tontería?',
      '¿Quién gasta más dinero en salidas sin tenerlo?',
      '¿Quién oculta el secreto más oscuro que has visto?',
      '¿Quién es el maestro de la mentira más convincente?',
      '¿Quién tiene el secreto más vergonzoso que no le diría a sus padres?',
      '¿Quién sería el peor espía del mundo?',
      '¿Quién miente más a su mamá?',
      '¿Quién es el más roto del grupo?',
      '¿Quién tiene el peor gusto en ex parejas?',
      '¿Quién finge que no conoce a alguien en la calle?',
      '¿Quién tiene el peor LinkedIn del grupo?',
      '¿Quién es más probable que robe el WIFI del vecino?',
      '¿Quién tiene una doble vida que nadie sospecha?',
      '¿Quién tiene el historial de búsqueda más turbio?',
      '¿Quién es más probable que le deje el seen a todo el mundo?',
      '¿Quién tiene el peor hábito que nadie se anima a decirle?',
      '¿Quién tiene más chats activos con desconocidos?',
      '¿Quién tiene una ex que todavía le escribe?',
      '¿Quién es el más mentiroso cuando dice "estoy bien"?',
      '¿Quién tiene el phone más roto y nunca lo cambia?',
      '¿Quién le tiene más celos a su mejor amigo?',
      '¿Quién tiene más pretendientes que likes en Instagram?',
      '¿Quién es más probable que mienta en su CV?',
      '¿Quién tiene el temperamento más inestable del grupo?',
      '¿Quién tiene el ego más grande que su cuenta bancaria?',
    ],
  },
  {
    id: 'picosa',
    name: 'Picosa',
    emoji: '🔥',
    isPremium: true,
    questions: [
      '¿Quién es el más cachondo del grupo?',
      '¿Quién se droga sin que nadie se dé cuenta?',
      '¿Quién es más probable que mande un mensaje al ex borracho?',
      '¿Quién tiene la cuenta de Tinder más activa?',
      '¿Quién se pelea con todo el mundo en redes sociales?',
      '¿Quién es más probable que se emborrache en una boda ajena?',
      '¿Quién haría el amor por dinero sin pensarlo dos veces?',
      '¿Quién es más probable que invente una excusa ridícula para no salir?',
      '¿Quién es más probable que no pague su parte de la cuenta?',
      '¿Quién es el más probable que se case por dinero?',
      '¿Quién se cree la gran cosa pero todo el mundo sabe que no?',
      '¿Quién es más probable que se mande un audio de 5 minutos quejándose?',
      '¿Quién tiene el peor taste en música y nadie le dice?',
      '¿Quién es el más probable que se preste para una pelea en el antro?',
      '¿Quién tiene más secretos que el FBI?',
      '¿Quién es más probable que le den las 3 AM pensando en el ex?',
      '¿Quién es el más probable que robe comida del plato ajeno?',
      '¿Quién es más probable que se compre algo caro y lo devuelva al día siguiente?',
      '¿Quién es el más probable que no recuerde nada de la fiesta?',
    ],
  },
  {
    id: 'tabu',
    name: 'Tabú',
    emoji: '🤫',
    isPremium: true,
    questions: [
      '¿Quién es más probable que cuente un secreto ajeno en público?',
      '¿Quién ha dicho "te quiero" sin sentirlo?',
      '¿Quién tiene una lista de enemigos que nadie conoce?',
      '¿Quién es más probable que mienta para salir de un plan?',
      '¿Quién finge ser vegano pero come carne a escondidas?',
      '¿Quién tiene un crush secreto con la ex de su mejor amigo?',
      '¿Quién ha fingido una emergencia familiar para irse de una fiesta?',
      '¿Quién ha leído los mensajes de su pareja sin permiso?',
      '¿Quién es más probable que diga "yo no dije nada" después de chismear?',
      '¿Quién tiene una segunda cuenta de redes sociales que nadie sabe?',
      '¿Quién ha vomitado en un lugar público y lo negó?',
      '¿Quién es más probable que acepte una cita solo por la comida gratis?',
      '¿Quién tiene una obsesión secreta que no le cuenta a nadie?',
      '¿Quién ha stalked a un ex durante horas en Instagram?',
      '¿Quién es más probable que se crea superior a todos?',
    ],
  },
  {
    id: 'convivencia',
    name: 'Convivencia',
    emoji: '🏠',
    isPremium: false,
    questions: [
      '¿Quién deja los platos sucios en el fregadero?',
      '¿Quién es más probable que no pague su parte de la renta?',
      '¿Quién tiene el baño más sucio del grupo?',
      '¿Quién come la comida del refri sin preguntar?',
      '¿Quién es más probable que no se duche después de entrenar?',
      '¿Quién tiene el cuarto más desordenado?',
      '¿Quién pone música a todo volumen a las 3 AM?',
      '¿Quién es más probable que traiga una pareja sin avisar?',
      '¿Quién usa el último papel del baño sin cambiarlo?',
      '¿Quién es más probable que robe el estacionamiento del otro?',
    ],
  },
];

export class GameService {
  static getAllCategories(): QuestionCategory[] {
    return CATEGORIES;
  }

  static async getNewQuestion(roomId: string, categoryId?: string): Promise<string> {
    const cat = categoryId
      ? CATEGORIES.find(c => c.id === categoryId) ?? CATEGORIES[0]
      : CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];

    const question = cat.questions[Math.floor(Math.random() * cat.questions.length)];
    await updateDoc(doc(db, ROOMS_COLLECTION, roomId), { currentQuestion: question });
    return question;
  }

  static async submitVote(roomId: string, targetPlayerId: string): Promise<void> {
    const voteId = crypto.randomUUID();
    const voteData = {
      roomId,
      targetPlayerId,
      createdAt: new Date(),
    };
    await setDoc(doc(db, VOTES_COLLECTION, voteId), voteData);
  }

  static async getVotes(roomId: string): Promise<Vote[]> {
    const q = query(collection(db, VOTES_COLLECTION), where('roomId', '==', roomId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d: any) => ({ ...d.data(), id: d.id })) as Vote[];
  }

  static async hasVoted(roomId: string, voterId: string): Promise<boolean> {
    const q = query(
      collection(db, VOTES_COLLECTION),
      where('roomId', '==', roomId),
      where('voterId', '==', voterId)
    );
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  }

  static async getRoom(roomId: string): Promise<Room | null> {
    const docSnap = await getDoc(doc(db, ROOMS_COLLECTION, roomId));
    if (!docSnap.exists()) return null;
    return { ...docSnap.data(), id: docSnap.id } as Room;
  }

  static subscribeVotes(
    roomId: string,
    callback: (votes: Vote[]) => void,
    onError?: (error: Error) => void
  ): () => void {
    const q = query(collection(db, VOTES_COLLECTION), where('roomId', '==', roomId));
    return onSnapshot(
      q,
      (snapshot: any) => {
        const votes = snapshot.docs.map((d: any) => ({ ...d.data(), id: d.id })) as Vote[];
        callback(votes);
      },
      (error: any) => {
        console.error('[onSnapshot votes]', error.message);
        onError?.(new Error(error.message));
      }
    );
  }
}
