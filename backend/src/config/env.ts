import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 5001,
  nodeEnv: process.env.NODE_ENV || "development",
<<<<<<< HEAD
  corsOrigins: (
    process.env.CORS_ORIGIN ||
    "http://localhost:5000,http://localhost:5173,http://localhost:8080,https://foceye-2546c.web.app,https://foceye-2546c.firebaseapp.com"
  )
=======
  corsOrigins: (process.env.CORS_ORIGIN || "http://localhost:5000,http://localhost:5173,http://localhost:8080")
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
    .split(",")
    .map((o) => o.trim()),

  firebase: {
    serviceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH,
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  },

  ai: {
    geminiApiKey: process.env.GEMINI_API_KEY,
    openaiApiKey: process.env.OPENAI_API_KEY,
  },

  device: {
    authSecret: process.env.DEVICE_AUTH_SECRET || "foceye_hardware_pi5_secure_key",
  },
};
