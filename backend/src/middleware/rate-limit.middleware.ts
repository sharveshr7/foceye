import rateLimit from "express-rate-limit";

/**
 * 1. Global API Rate Limiter
 * Standard protection for general REST endpoints against scraping and DDoS.
 * Limit: 100 requests per 15 minutes per IP.
 */
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  message: {
    error: "Too Many Requests",
    detail: "Too many requests from this IP, please try again after 15 minutes.",
    retryAfterMinutes: 15,
  },
});

/**
 * 2. Strict Authentication Rate Limiter
 * High-security protection for login, registration, and credential verification.
 * Prevents credential stuffing and brute-force dictionary attacks.
 * Limit: 5 failed/total attempts per 15 minutes per IP.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false, // Count all attempts to prevent rapid credential guessing
  message: {
    error: "Too Many Authentication Attempts",
    detail: "Too many authentication attempts from this IP. Please try again after 15 minutes.",
    retryAfterMinutes: 15,
  },
});

/**
 * 3. Dedicated AI Diagnostics Rate Limiter
 * Cost and quota protection for Google Gemini and AI analysis endpoints.
 * Prevents API exhaustion and billing spikes.
 * Limit: 15 requests per minute per IP.
 */
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "AI Quota Exceeded",
    detail: "AI diagnostic request rate limit reached (15 calls/min). Please throttle your requests.",
    retryAfterSeconds: 60,
  },
});
