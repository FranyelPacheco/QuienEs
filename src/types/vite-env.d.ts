/// <reference types="vite/client" />

declare module 'firebase/firestore' {
  export {
    collection,
    doc,
    setDoc,
    getDoc,
    getDocs,
    query,
    where,
    updateDoc,
    onSnapshot,
    writeBatch,
    getFirestore,
    arrayUnion,
  } from '@firebase/firestore';
  export type {
    DocumentData,
    QueryDocumentSnapshot,
  } from '@firebase/firestore';
}

declare module 'firebase/auth' {
  export {
    signInAnonymously,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult,
    GoogleAuthProvider,
    updateProfile,
    signOut,
    getAuth,
    onAuthStateChanged,
  } from '@firebase/auth';
  export type { User } from '@firebase/auth';
}

declare module 'firebase/app' {
  export { initializeApp } from '@firebase/app';
}
