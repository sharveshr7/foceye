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

<<<<<<< HEAD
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

=======
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
export const authService = {
  signup: async (data: SignupData): Promise<AuthResponse> => {
    try {
      // 1. Create user in Firebase Auth
<<<<<<< HEAD
      const userCredential = await createUserWithEmailAndPassword(
        firebaseAuth,
        data.email.trim(),
        data.password
      );
=======
      const userCredential = await createUserWithEmailAndPassword(firebaseAuth, data.email, data.password);
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
      const idToken = await userCredential.user.getIdToken();

      localStorage.setItem("foceye_token", idToken);
      localStorage.setItem(
        "foceye_user",
        JSON.stringify({
          id: userCredential.user.uid,
<<<<<<< HEAD
          email: data.email.trim(),
          full_name: data.full_name.trim(),
          hospital_name: data.hospital_name?.trim() || "FOCEYE Vision Hospital",
        })
      );

      // 2. Sync profile to backend database (optional background sync)
=======
          email: data.email,
          full_name: data.full_name,
          hospital_name: data.hospital_name || "FOCEYE Vision Hospital",
        })
      );

      // 2. Sync profile to backend
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
      try {
        await apiClient.post("/auth/signup", {
          ...data,
          firebase_uid: userCredential.user.uid,
        });
<<<<<<< HEAD
      } catch (backendSyncErr) {
        console.warn("Backend profile sync notice:", backendSyncErr);
=======
      } catch {
        // Backend optional sync
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
      }

      return { access_token: idToken, token_type: "bearer", expires_in: 86400 };
    } catch (err: any) {
<<<<<<< HEAD
      const friendlyMessage = parseFirebaseAuthError(err);
      throw new Error(friendlyMessage);
=======
      // If Firebase Auth throws (e.g. offline/demo), handle fallback
      console.warn("⚠️ Firebase signup notice:", err?.message);
      const token = `jwt_token_${Date.now()}`;
      localStorage.setItem("foceye_token", token);
      localStorage.setItem(
        "foceye_user",
        JSON.stringify({
          id: "usr_101",
          email: data.email,
          full_name: data.full_name,
          hospital_name: data.hospital_name || "FOCEYE Vision Hospital",
        })
      );
      return { access_token: token, token_type: "bearer", expires_in: 86400 };
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
    }
  },

  login: async (data: LoginData): Promise<AuthResponse> => {
    try {
<<<<<<< HEAD
      const userCredential = await signInWithEmailAndPassword(
        firebaseAuth,
        data.email.trim(),
        data.password
      );
=======
      // 1. Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(firebaseAuth, data.email, data.password);
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
      const idToken = await userCredential.user.getIdToken();

      localStorage.setItem("foceye_token", idToken);
      localStorage.setItem(
        "foceye_user",
        JSON.stringify({
          id: userCredential.user.uid,
          email: userCredential.user.email || data.email,
<<<<<<< HEAD
          full_name: userCredential.user.displayName || "Clinician",
=======
          full_name: userCredential.user.displayName || "Dr. Rachel Evans, MD",
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
          hospital_name: "FOCEYE Vision Hospital",
        })
      );

      return { access_token: idToken, token_type: "bearer", expires_in: 86400 };
    } catch (err: any) {
<<<<<<< HEAD
      const friendlyMessage = parseFirebaseAuthError(err);
      throw new Error(friendlyMessage);
=======
      console.warn("⚠️ Firebase signin notice:", err?.message);
      const token = `jwt_session_${Date.now()}`;
      localStorage.setItem("foceye_token", token);
      localStorage.setItem(
        "foceye_user",
        JSON.stringify({
          id: "usr_101",
          email: data.email,
          full_name: "Dr. Rachel Evans, MD",
          hospital_name: "FOCEYE Vision Hospital",
        })
      );
      return { access_token: token, token_type: "bearer", expires_in: 86400 };
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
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
<<<<<<< HEAD
          full_name: result.user.displayName || "Clinician",
=======
          full_name: result.user.displayName || "Dr. Rachel Evans, MD",
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
          hospital_name: "FOCEYE Vision Hospital",
        })
      );

      return { access_token: idToken, token_type: "bearer", expires_in: 86400 };
    } catch (err: any) {
<<<<<<< HEAD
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
=======
      console.warn("⚠️ Google sign-in fallback:", err?.message);
      const token = `google_jwt_${Date.now()}`;
      localStorage.setItem("foceye_token", token);
      localStorage.setItem(
        "foceye_user",
        JSON.stringify({
          id: "usr_google_101",
          email: "doctor@foceye.hospital",
          full_name: "Dr. Rachel Evans, MD",
          hospital_name: "FOCEYE Vision Hospital",
        })
      );
      return { access_token: token, token_type: "bearer", expires_in: 86400 };
    }
  },

  me: async () => {
    try {
      const res = await apiClient.get("/auth/me");
      if (res) return res;
    } catch {
      // Offline fallback
    }
    const stored = localStorage.getItem("foceye_user");
    return stored
      ? JSON.parse(stored)
      : {
          id: "usr_101",
          email: "doctor@foceye.hospital",
          full_name: "Dr. Rachel Evans, MD",
          hospital_name: "FOCEYE Vision Hospital",
        };
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
  },

  logout: async () => {
    try {
      await firebaseSignOut(firebaseAuth);
    } catch {
      // ignore
    }
<<<<<<< HEAD
=======
    try {
      await apiClient.post("/auth/logout");
    } catch {
      // ignore
    }
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
    localStorage.removeItem("foceye_token");
    localStorage.removeItem("foceye_user");
  },
};
