import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyCf4PFVnt-qLTb8RKL-w0sF0IZk_CX0W1o',
  authDomain: 'quien-es-6d6ee.firebaseapp.com',
  projectId: 'quien-es-6d6ee',
  storageBucket: 'quien-es-6d6ee.firebasestorage.app',
  messagingSenderId: '774373258812',
  appId: '1:774373258812:web:eb2def91d973ee4a243539',
  measurementId: 'G-ZLFRXRWZHV',
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

export const ROOMS_COLLECTION = 'rooms';
export const PLAYERS_COLLECTION = 'players';
export const VOTES_COLLECTION = 'votes';
