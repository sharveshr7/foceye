import { motion } from "framer-motion";
import { Gamepad2, Activity, Zap, Target, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { usePatient } from "@/contexts/PatientContext";
import { analyticsService, DashboardSummary } from "@/services/analytics.service";
import { therapyService } from "@/services/therapy.service";
import { therapyExercises, TherapyExercise } from "../lib/therapies";

<<<<<<< HEAD
import { authService } from "@/services/auth.service";

=======
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
type Exercise = { id: string; title: string; desc: string; color: "teal" | "purple" | "blue" };

const fadeUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] as const },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { selectedPatient } = usePatient();
  const [isLoading, setIsLoading] = useState(true);
  const [summary, setSummary] = useState<DashboardSummary>();
  const [recommended, setRecommended] = useState<Exercise[]>([]);
  const [error, setError] = useState("");
<<<<<<< HEAD
  const hospitalName = authService.getCurrentHospitalName();
  const hospitalId = authService.getCurrentHospitalId();
=======
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
  const startClinicalSession = () => navigate(selectedPatient ? "/mode-selection" : "/patients");

  useEffect(() => {
    Promise.all([analyticsService.getDashboardSummary(), therapyService.getRecommendedExercises()])
      .then(([dashboard, exercises]) => { setSummary(dashboard); setRecommended(exercises as Exercise[]); })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Unable to load dashboard."))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <motion.div {...fadeUp} className="space-y-8">
<<<<<<< HEAD
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 px-3 py-1 rounded-full">
            {hospitalId} · {hospitalName}
          </span>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight mt-2">Clinical Operations Dashboard</h1>
          <p className="text-muted-foreground text-sm">{selectedPatient ? `Selected patient: ${selectedPatient.firstName} ${selectedPatient.lastName} (${selectedPatient.id})` : "Select or enroll a patient to start a clinical assessment."}</p>
        </div>
=======
      <header>
        <h1 className="text-3xl font-bold text-foreground">Hospital dashboard</h1>
        <p className="text-muted-foreground">{selectedPatient ? `Selected patient: ${selectedPatient.firstName} ${selectedPatient.lastName} (${selectedPatient.id})` : "Select a patient to begin a clinical workflow."}</p>
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
      </header>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {/* Score Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {isLoading ? (
          <>
            <Skeleton className="h-[160px] rounded-2xl" />
            <Skeleton className="h-[160px] rounded-2xl" />
            <Skeleton className="h-[160px] rounded-2xl" />
          </>
        ) : (
          <>
            <div className="card-gradient-teal">
              <p className="text-primary-foreground/80 font-medium">Vision Score</p>
              <h2 className="text-5xl font-bold my-2">{summary?.vision_score ?? "—"}</h2>
              <span className="bg-primary-foreground/20 px-3 py-1 rounded-lg text-sm">{summary ? `+${summary.vision_score_change_pct}% this week` : "Loading"}</span>
            </div>

            <div className="card-soft">
              <p className="text-muted-foreground font-medium">Daily Progress</p>
              <h2 className="text-3xl font-bold text-foreground my-2">
                {summary?.daily_progress_minutes ?? "—"} / {summary?.daily_target_minutes ?? "—"} <span className="text-lg text-muted-foreground font-normal">min</span>
              </h2>
              <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
<<<<<<< HEAD
                <div className="bg-secondary h-full rounded-full transition-all" style={{ width: `${summary && summary.daily_target_minutes ? Math.min(100, Math.round((summary.daily_progress_minutes / summary.daily_target_minutes) * 100)) : 0}%` }} />
=======
                <div className="bg-secondary h-full rounded-full transition-all" style={{ width: `${summary ? Math.min(100, summary.daily_progress_minutes / summary.daily_target_minutes * 100) : 0}%` }} />
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
              </div>
            </div>

            <div className="card-soft">
              <p className="text-muted-foreground font-medium">Next Milestone</p>
              <h2 className="text-3xl font-bold text-foreground my-2">{summary?.next_milestone_title ?? "—"}</h2>
              <p className="text-sm text-muted-foreground">{summary ? `${summary.next_milestone_sessions_left} more sessions to unlock` : "Loading"}</p>
            </div>
          </>
        )}
      </div>

      {/* Start Therapy */}
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={startClinicalSession}
        className="w-full card-gradient-purple flex items-center justify-between cursor-pointer"
      >
        <div className="text-left">
          <h3 className="text-xl font-bold text-secondary-foreground">Start Supervised Therapy</h3>
          <p className="text-secondary-foreground/80 text-sm">{selectedPatient ? "Continue the selected patient’s care plan" : "Select a patient to begin a clinical session"}</p>
        </div>
        <div className="w-14 h-14 bg-secondary-foreground/20 rounded-2xl flex items-center justify-center">
          <Play size={28} className="text-secondary-foreground" />
        </div>
      </motion.button>

      {/* Recommended */}
      <section>
        <div className="flex justify-between items-end mb-6">
          <h3 className="text-xl font-bold text-foreground">Recommended for Today</h3>
          <button onClick={startClinicalSession} className="text-primary font-bold text-sm hover:underline">
            View All
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {isLoading ? (
            <>
              <Skeleton className="h-[100px] rounded-2xl" />
              <Skeleton className="h-[100px] rounded-2xl" />
              <Skeleton className="h-[100px] rounded-2xl" />
              <Skeleton className="h-[100px] rounded-2xl" />
            </>
          ) : (
            (recommended.length ? recommended.map((game) => ({ ...game, icon: game.color === "purple" ? Gamepad2 : game.color === "blue" ? Zap : Target })) : [
              { icon: Gamepad2, title: "Target Tracking", desc: "Improve smooth pursuit movements", color: "secondary" },
              { icon: Activity, title: "Focus Stability", desc: "Strengthen ciliary muscles", color: "primary" },
              { icon: Zap, title: "Reaction Speed", desc: "Improve visual response time", color: "accent" },
              { icon: Target, title: "Depth Perception", desc: "Enhance 3D spatial awareness", color: "primary" },
            ]).map((game) => (
              <div key={game.title} className={`card-soft flex gap-5 items-center border-l-4 ${
                game.color === "secondary" ? "border-l-secondary" : game.color === "accent" ? "border-l-accent" : "border-l-primary"
              }`}>
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  game.color === "secondary" ? "bg-secondary/10 text-secondary" : game.color === "accent" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"
                }`}>
                  <game.icon size={28} />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-foreground">{game.title}</h4>
                  <p className="text-sm text-muted-foreground">{game.desc}</p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startClinicalSession}
                  className={`px-5 py-2 rounded-xl font-semibold text-sm shadow-sm transition-colors ${
                    game.color === "secondary"
                      ? "bg-secondary text-secondary-foreground"
                      : game.color === "accent"
                      ? "bg-accent text-accent-foreground"
                      : "bg-primary text-primary-foreground"
                  }`}
                >
                  Start
                </motion.button>
              </div>
            ))
          )}
        </div>
      </section>
    </motion.div>
  );
}
