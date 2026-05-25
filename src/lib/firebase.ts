import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  collection, 
  query, 
  orderBy, 
  limit, 
  getDocFromServer
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { UserProfile, PredictionState } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  };
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth();

// Test server connection as per FireBase Integration guidelines
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Firebase is offline. Local storage mode active.");
    }
  }
}
testConnection();

// Global handler conforming exactly to critical constraints
function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || 'anonymous_local',
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// User-defined persistent operations
export async function registerProfile(profile: UserProfile): Promise<void> {
  const cleanId = profile.username.trim().toLowerCase();
  const path = `users/${cleanId}`;
  try {
    // Save profile to /users/{username}
    await setDoc(doc(db, 'users', cleanId), {
      name: profile.name,
      username: cleanId,
      createdAt: profile.createdAt,
      points: profile.points,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchProfile(username: string): Promise<UserProfile | null> {
  const cleanId = username.trim().toLowerCase();
  const path = `users/${cleanId}`;
  try {
    const d = await getDoc(doc(db, 'users', cleanId));
    if (d.exists()) {
      return d.data() as UserProfile;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserPredictions(predictions: PredictionState): Promise<void> {
  const cleanId = predictions.userId.trim().toLowerCase();
  const path = `predictions/${cleanId}`;
  try {
    await setDoc(doc(db, 'predictions', cleanId), {
      userId: cleanId,
      groupMatches: predictions.groupMatches,
      knockoutWinners: predictions.knockoutWinners,
      updatedAt: predictions.updatedAt,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserPredictions(username: string): Promise<PredictionState | null> {
  const cleanId = username.trim().toLowerCase();
  const path = `predictions/${cleanId}`;
  try {
    const d = await getDoc(doc(db, 'predictions', cleanId));
    if (d.exists()) {
      return d.data() as PredictionState;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchLeaderboard(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), orderBy('points', 'desc'), limit(100));
    const snapshot = await getDocs(q);
    const leaderboard: UserProfile[] = [];
    snapshot.forEach((doc) => {
      leaderboard.push(doc.data() as UserProfile);
    });
    return leaderboard;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
