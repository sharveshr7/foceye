import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
<<<<<<< HEAD
import { Eye, EyeOff, Mail, Lock, Activity, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { useState } from "react";
import { authService } from "@/services/auth.service";
import { toast } from "sonner";
=======
import { Eye, Mail, Lock } from "lucide-react";
import { useState } from "react";
import { authService } from "@/services/auth.service";
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
<<<<<<< HEAD
  const [showPassword, setShowPassword] = useState(false);
=======
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
<<<<<<< HEAD

    if (!email.trim() || !password) {
      setError("Please provide both your official hospital email and password.");
      toast.error("Missing required credentials.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please provide a valid email format.");
      toast.error("Invalid email address format.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await authService.login({ email: email.trim(), password });
      toast.success("Authenticated successfully! Loading clinical dashboard...");
      navigate("/dashboard");
    } catch (cause: any) {
      const message = cause?.message || "Invalid clinician credentials or unauthorized facility access.";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
=======
    setError(""); setSubmitting(true);
    try {
      const session = await authService.login({ email, password });
      localStorage.setItem("foceye_token", session.access_token);
      navigate("/dashboard");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to sign in."); }
    finally { setSubmitting(false); }
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
  };

  const handleGoogleLogin = async () => {
    setError("");
    setSubmitting(true);
    try {
      await authService.signInWithGoogle();
<<<<<<< HEAD
      toast.success("Authenticated with Google! Loading dashboard...");
      navigate("/dashboard");
    } catch (cause: any) {
      const message = cause?.message || "Google sign-in could not be completed.";
      setError(message);
      toast.error(message);
=======
      navigate("/dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in with Google.");
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
    } finally {
      setSubmitting(false);
    }
  };

  return (
<<<<<<< HEAD
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12 font-outfit relative overflow-hidden selection:bg-primary/20 selection:text-primary">
      {/* Background ambient lighting */}
      <div className="absolute top-10 right-10 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="w-full max-w-md relative z-10 space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold tracking-wide uppercase shadow-sm">
            <Activity size={14} className="animate-pulse" />
            FOCEYE Clinician Portal
          </div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">
            Hospital Sign In
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your certified credentials to access patient telemetry and AI therapy plans.
          </p>
        </div>

        <div className="bg-card/90 backdrop-blur-xl border border-border/80 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-3.5 bg-destructive/10 border border-destructive/20 rounded-2xl flex items-start gap-2.5 text-destructive text-xs"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold uppercase tracking-wider">Authentication Error</p>
                <p className="leading-relaxed">{error}</p>
              </div>
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-foreground mb-1.5 block">Official Hospital Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  name="officialHospitalEmail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="doctor@hospital.org"
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 bg-muted/60 rounded-xl border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-foreground mb-1.5 block">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your clinician password"
                  required
                  className="w-full pl-10 pr-10 py-2.5 bg-muted/60 rounded-xl border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: submitting ? 1 : 1.01 }}
              whileTap={{ scale: submitting ? 1 : 0.99 }}
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm rounded-2xl shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Authenticating Clinician…
                </>
              ) : (
                <>
                  Sign In to Dashboard
                  <ArrowRight size={16} />
                </>
              )}
            </motion.button>
          </form>

          <div className="relative flex items-center justify-center my-2">
            <div className="border-t border-border w-full" />
            <span className="bg-card px-3 text-[11px] text-muted-foreground uppercase font-bold tracking-wider">
              or
            </span>
=======
    <div className="min-h-screen bg-background flex items-center justify-center px-6 font-outfit relative overflow-hidden">
      <div className="absolute top-20 right-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-soft">
            <Eye className="w-8 h-8 text-primary-foreground" />
          </div>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <h1 className="text-3xl font-bold text-foreground">Welcome back</h1>
          <p className="text-muted-foreground mt-1">Sign in to manage hospital patients and clinical sessions</p>
        </div>

        <form onSubmit={handleLogin} className="card-soft space-y-5">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Official Hospital Email</label>
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                name="officialHospitalEmail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@hospital.com"
                className="w-full pl-12 pr-4 py-3 bg-muted rounded-xl border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-12 pr-4 py-3 bg-muted rounded-xl border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-semibold shadow-lg shadow-primary/20 transition-colors hover:bg-[hsl(173,80%,35%)]"
          >
            {submitting ? "Signing in…" : "Sign In"}
          </motion.button>

          <div className="relative flex items-center justify-center my-2">
            <div className="border-t border-border w-full" />
            <span className="bg-card px-3 text-xs text-muted-foreground uppercase font-bold tracking-wider">or</span>
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
            <div className="border-t border-border w-full" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={submitting}
<<<<<<< HEAD
            className="w-full py-3 bg-muted/60 hover:bg-muted text-foreground rounded-2xl font-bold border border-border transition-all flex items-center justify-center gap-3 text-sm shadow-sm cursor-pointer disabled:opacity-60"
=======
            className="w-full py-3 bg-muted hover:bg-muted/80 text-foreground rounded-xl font-semibold border border-border transition-colors flex items-center justify-center gap-3 text-sm shadow-sm"
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
<<<<<<< HEAD
            Sign in with Google Workspace
          </button>

          <p className="text-center text-xs text-muted-foreground pt-1">
            Need to register a new healthcare facility?{" "}
            <Link to="/signup" className="text-primary font-bold hover:underline">
              Hospital Registration
            </Link>
          </p>
        </div>
=======
            Sign in with Google
          </button>

          <p className="text-center text-sm text-muted-foreground">
            Need staff access?{" "}
            <Link to="/signup" className="text-primary font-semibold hover:underline">
              Register hospital
            </Link>
          </p>
        </form>
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
      </motion.div>
    </div>
  );
}
