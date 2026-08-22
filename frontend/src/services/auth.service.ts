import { apiClient } from "./api-client";
import {
  auth as firebaseAuth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
} from "@/lib/firebase";

export interface SignupData {
  email: string;
  password: string;
  full_name: string;
  hospital_name?: string;
  hospital_registration_number?: string;
  hospital_type?: string;
  mobile_number?: string;
  city?: string;
  state?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user?: {
    id: string;
    email: string;
    full_name: string;
    hospital_name?: string;
  };
}

/**
 * Maps Firebase error codes to friendly clinical error messages.
 */
function parseFirebaseAuthError(error: any): string {
  const code = error?.code || "";
  switch (code) {
    case "auth/email-already-in-use":
      return "This hospital email is already registered. Please sign in instead.";
    case "auth/invalid-email":
      return "Please provide a valid official email address.";
    case "auth/weak-password":
      return "Password is too weak. Please use at least 8 characters with numbers and letters.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Invalid email or password. Please verify your clinician credentials.";
    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled before completion.";
    case "auth/network-request-failed":
      return "Network connection error. Please check your internet connectivity.";
    case "auth/too-many-requests":
      return "Too many failed attempts. Access temporarily restricted. Try again later.";
    default:
      return error?.message || "Authentication failed. Please try again.";
  }
}

export const authService = {
  signup: async (data: SignupData): Promise<AuthResponse> => {
    try {
      // 1. Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        firebaseAuth,
        data.email.trim(),
        data.password
      );
      const idToken = await userCredential.user.getIdToken();

      localStorage.setItem("foceye_token", idToken);
      localStorage.setItem(
        "foceye_user",
        JSON.stringify({
          id: userCredential.user.uid,
          email: data.email.trim(),
          full_name: data.full_name.trim(),
          hospital_name: data.hospital_name?.trim() || "FOCEYE Vision Hospital",
        })
      );

      // 2. Sync profile to backend database (optional background sync)
      try {
        await apiClient.post("/auth/signup", {
          ...data,
          firebase_uid: userCredential.user.uid,
        });
      } catch (backendSyncErr) {
        console.warn("Backend profile sync notice:", backendSyncErr);
      }

      return { access_token: idToken, token_type: "bearer", expires_in: 86400 };
    } catch (err: any) {
      const friendlyMessage = parseFirebaseAuthError(err);
      throw new Error(friendlyMessage);
    }
  },

  login: async (data: LoginData): Promise<AuthResponse> => {
    try {
      // 1. Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(
        firebaseAuth,
        data.email.trim(),
        data.password
      );
      const idToken = await userCredential.user.getIdToken();

      localStorage.setItem("foceye_token", idToken);
      localStorage.setItem(
        "foceye_user",
        JSON.stringify({
          id: userCredential.user.uid,
          email: userCredential.user.email,
          full_name: userCredential.user.displayName || "Clinician",
          hospital_name: "FOCEYE Vision Hospital",
        })
      );

      // 2. Sync session with backend API
      try {
        await apiClient.post("/auth/login", {
          email: data.email.trim(),
          password: data.password,
        });
      } catch (apiErr) {
        console.warn("Backend session handshake notice:", apiErr);
      }

      return { access_token: idToken, token_type: "bearer", expires_in: 86400 };
    } catch (err: any) {
      const friendlyMessage = parseFirebaseAuthError(err);
      throw new Error(friendlyMessage);
    }
  },

  signInWithGoogle: async (): Promise<AuthResponse> => {
    try {
      const result = await signInWithPopup(firebaseAuth, googleProvider);
      const idToken = await result.user.getIdToken();

      localStorage.setItem("foceye_token", idToken);
      localStorage.setItem(
        "foceye_user",
        JSON.stringify({
          id: result.user.uid,
          email: result.user.email || "",
          full_name: result.user.displayName || "Clinician",
          hospital_name: "FOCEYE Vision Hospital",
        })
      );

      return { access_token: idToken, token_type: "bearer", expires_in: 86400 };
    } catch (err: any) {
      const friendlyMessage = parseFirebaseAuthError(err);
      throw new Error(friendlyMessage);
    }
  },

  getUser: () => {
    try {
      const stored = localStorage.getItem("foceye_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  },

  getCurrentHospitalId: (): string => {
    try {
      const stored = localStorage.getItem("foceye_user");
      if (stored) {
        const user = JSON.parse(stored);
        if (user?.id) return `HOS-${user.id.slice(0, 8).toUpperCase()}`;
        if (user?.hospital_name) return `HOS-${user.hospital_name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8).toUpperCase()}`;
      }
    } catch {}
    return "HOS-DEFAULT";
  },

  getCurrentHospitalName: (): string => {
    try {
      const stored = localStorage.getItem("foceye_user");
      if (stored) {
        const user = JSON.parse(stored);
        return user.hospital_name || "FOCEYE Vision Hospital";
      }
    } catch {}
    return "FOCEYE Vision Hospital";
  },

  me: async () => {
    const stored = localStorage.getItem("foceye_user");
    return stored ? JSON.parse(stored) : null;
  },

  logout: async () => {
    try {
      await firebaseSignOut(firebaseAuth);
    } catch {
      // ignore
    }
    localStorage.removeItem("foceye_token");
    localStorage.removeItem("foceye_user");
  },
};
