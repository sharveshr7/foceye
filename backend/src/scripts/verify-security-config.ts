import fs from "fs";
import path from "path";
import { config } from "../config/env";
import { isCloudFirebaseEnabled } from "../config/firebase";

/**
 * Production Pre-Flight Security Configuration Verifier.
 * Executes prior to HTTP server binding to prevent booting with insecure configurations.
 */
export function verifySecurityConfig(): { passed: boolean; issues: string[] } {
  const issues: string[] = [];
  const isProduction = process.env.NODE_ENV === "production";

  console.log("🛡️  [Pre-Flight Security Check] Running production configuration audit...");

  // 1. Validate Hardware Device Secret Strength
  const deviceSecret = config.device.authSecret;
  if (!deviceSecret || deviceSecret === "foceye_hardware_pi5_secure_key") {
    if (isProduction) {
      issues.push("CRITICAL: DEVICE_AUTH_SECRET is using default insecure fallback key in production.");
    }
  } else if (deviceSecret.length < 32 && isProduction) {
    issues.push(`HIGH: DEVICE_AUTH_SECRET must be at least 32 characters long in production (current: ${deviceSecret.length}).`);
  }

  // 2. Validate Firebase Authentication & Firestore Cloud Initialization
  if (isProduction && !isCloudFirebaseEnabled()) {
    issues.push("CRITICAL: Cloud Firebase Admin SDK is not properly initialized in production (In-memory fallback is disabled).");
  }

  // 3. Scan firestore.rules for Insecure Wildcard / Permissive Bypasses
  const rulesPath = path.resolve(__dirname, "../../../firestore.rules");
  if (fs.existsSync(rulesPath)) {
    const rulesContent = fs.readFileSync(rulesPath, "utf8");

    const insecurePatterns = [
      /allow\s+read\s*,\s*write\s*:\s*if\s+true/i,
      /allow\s+read\s*:\s*if\s+true/i,
      /allow\s+write\s*:\s*if\s+true/i,
      /\|\|\s*true/i,
      /if\s+request\.auth\s*==\s*null/i,
    ];

    for (const pattern of insecurePatterns) {
      if (pattern.test(rulesContent)) {
        issues.push(`CRITICAL: Insecure permissive bypass detected in firestore.rules (pattern: ${pattern.toString()}).`);
      }
    }
  } else {
    issues.push("WARNING: firestore.rules file was not found at workspace root.");
  }

  // 4. Validate Google Gemini AI API Configuration
  if (!config.ai.geminiApiKey && isProduction) {
    issues.push("WARNING: GEMINI_API_KEY is not configured; AI diagnostics will run in rule-based heuristic fallback mode.");
  }

  // 5. Output Audit Results
  if (issues.length > 0) {
    console.error("\n❌ ========================================================");
    console.error("   PRE-FLIGHT SECURITY AUDIT FAILED!");
    issues.forEach((iss, idx) => console.error(`   ${idx + 1}. ${iss}`));
    console.error("========================================================\n");

    if (isProduction) {
      throw new Error(`Production boot blocked due to ${issues.length} security violation(s).`);
    }
    return { passed: false, issues };
  }

  console.log("✅ [Pre-Flight Security Check] All security & cryptographic baselines verified.\n");
  return { passed: true, issues: [] };
}

// Allow standalone execution via CLI (e.g. `npx ts-node src/scripts/verify-security-config.ts`)
if (require.main === module) {
  try {
    verifySecurityConfig();
    process.exit(0);
  } catch (err: any) {
    console.error("Fatal:", err.message);
    process.exit(1);
  }
}
