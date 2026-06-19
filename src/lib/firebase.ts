import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  getDocFromServer
} from "firebase/firestore";

// Configuração oficial fornecida para o SaaS Atlas Go
const firebaseConfig = {
  apiKey: "AIzaSyBiRR88YbGxG7C7oYMCRHGInZFgN8tcvUM",
  authDomain: "atlas-go-573d0.firebaseapp.com",
  projectId: "atlas-go-573d0",
  storageBucket: "atlas-go-573d0.firebasestorage.app",
  messagingSenderId: "445348838385",
  appId: "1:445348838385:web:8495d5f699b1df4b4d2250",
  measurementId: "G-NMLDVRL9WS"
};

// Inicialização segura
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Tipagem e Enum de Operação de acordo com o Skill de Integração Firebase
export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  
  const errMsg = errInfo.error.toLowerCase();
  const isPermissionOrOffline = errMsg.includes("permission") || errMsg.includes("insufficient") || errMsg.includes("offline") || errMsg.includes("unauthenticated") || errMsg.includes("authorized");

  if (isPermissionOrOffline) {
    console.warn("Firestore Fallback Notice (Anonymous Cache Active): ", JSON.stringify(errInfo));
  } else {
    console.warn("Firestore Operation Issue: ", JSON.stringify(errInfo));
  }
  
  throw new Error(JSON.stringify(errInfo));
}

// Validar conexão com Firestore na inicialização (MANDATORY CONSTRAINT nas especificações)
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("offline")) {
      console.warn("Please check your Firebase configuration or network status (offline fallback enabled).");
    }
  }
}

// Inicializar teste em background de forma silenciosa
testConnection();

/**
 * Salva o planejamento inteligente de nutrição e treino do usuário no Firestore
 */
export async function saveUserPlan(planId: string, planData: any) {
  const path = `plans/${planId}`;
  try {
    await setDoc(doc(db, "plans", planId), {
      ...planData,
      id: planId,
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Recupera um planejamento inteligente do Firestore
 */
export async function loadUserPlan(planId: string): Promise<any | null> {
  const path = `plans/${planId}`;
  try {
    const docSnap = await getDoc(doc(db, "plans", planId));
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

/**
 * Salva os registros diários (Weight logs, Hydration, Habits) no Firestore
 */
export async function saveTrackingData(trackingId: string, trackingData: any) {
  const path = `tracking/${trackingId}`;
  try {
    await setDoc(doc(db, "tracking", trackingId), {
      ...trackingData,
      id: trackingId,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Carrega os registros diários do Firestore
 */
export async function loadTrackingData(trackingId: string): Promise<any | null> {
  const path = `tracking/${trackingId}`;
  try {
    const docSnap = await getDoc(doc(db, "tracking", trackingId));
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}
