import admin from "firebase-admin";
import fs from "fs";
import { config } from "./env";

let isFirebaseInitialized = false;
let db: FirebaseFirestore.Firestore | null = null;
let auth: admin.auth.Auth | null = null;

try {
  if (admin.apps.length === 0) {
    if (config.firebase.serviceAccountPath && fs.existsSync(config.firebase.serviceAccountPath)) {
      const serviceAccount = JSON.parse(fs.readFileSync(config.firebase.serviceAccountPath, "utf8"));
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: config.firebase.projectId || "foceye-2546c",
      });
      isFirebaseInitialized = true;
      console.log("✅ [Firebase Admin] Initialized with Service Account JSON file.");
    } else if (config.firebase.projectId && config.firebase.clientEmail && config.firebase.privateKey) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: config.firebase.projectId,
          clientEmail: config.firebase.clientEmail,
          privateKey: config.firebase.privateKey.replace(/\\n/g, "\n"),
        }),
      });
      isFirebaseInitialized = true;
      console.log("✅ [Firebase Admin] Initialized with environment credentials.");
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS || process.env.K_SERVICE || process.env.NODE_ENV === "production") {
      admin.initializeApp({
        projectId: config.firebase.projectId || "foceye-2546c",
      });
      isFirebaseInitialized = true;
      console.log("✅ [Firebase Admin] Initialized with Google Application Default Credentials.");
    } else {
      // Initialize with default project ID
      admin.initializeApp({
        projectId: config.firebase.projectId || "foceye-2546c",
      });
      isFirebaseInitialized = true;
      console.log(`✅ [Firebase Admin] Connected to project: ${config.firebase.projectId || "foceye-2546c"}`);
    }
  }

  db = admin.firestore();
  auth = admin.auth();
} catch (error) {
  console.warn("⚠️ [Firebase Admin] Warning during initialization, enabling resilient fallback store:", error);
}

// In-Memory Fallback Database Store for Offline/Isolated Testing
class InMemoryStore {
  private data: Map<string, Map<string, Record<string, any>>> = new Map();

  collection(collectionName: string) {
    if (!this.data.has(collectionName)) {
      this.data.set(collectionName, new Map());
    }
    const colMap = this.data.get(collectionName)!;

    return {
      doc: (id: string) => ({
        get: async () => ({
          exists: colMap.has(id),
          id,
          data: () => colMap.get(id),
        }),
        set: async (docData: Record<string, any>, options?: { merge?: boolean }) => {
          if (options?.merge && colMap.has(id)) {
            colMap.set(id, { ...colMap.get(id), ...docData, updatedAt: new Date().toISOString() });
          } else {
            colMap.set(id, { ...docData, id, createdAt: colMap.get(id)?.createdAt || new Date().toISOString() });
          }
          return { writeTime: new Date() };
        },
        update: async (docData: Record<string, any>) => {
          if (!colMap.has(id)) throw new Error(`Document ${id} not found.`);
          colMap.set(id, { ...colMap.get(id), ...docData, updatedAt: new Date().toISOString() });
          return { writeTime: new Date() };
        },
        delete: async () => {
          colMap.delete(id);
          return { writeTime: new Date() };
        },
      }),

      add: async (docData: Record<string, any>) => {
        const id = docData.id || `doc_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
        const record = { ...docData, id, createdAt: new Date().toISOString() };
        colMap.set(id, record);
        return {
          id,
          get: async () => ({
            exists: true,
            id,
            data: () => record,
          }),
        };
      },

      get: async () => ({
        empty: colMap.size === 0,
        size: colMap.size,
        docs: Array.from(colMap.entries()).map(([id, val]) => ({
          id,
          data: () => val,
        })),
      }),
    };
  }
}

const memoryDb = new InMemoryStore();

export const getFirestore = (): FirebaseFirestore.Firestore => {
  if (db) return db;
  return memoryDb as unknown as FirebaseFirestore.Firestore;
};

export const getFirebaseAuth = (): admin.auth.Auth | null => {
  return auth;
};

export const isCloudFirebaseEnabled = () => isFirebaseInitialized && db !== null;
