import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Smartphone, Cpu, ArrowRight } from "lucide-react";
import { usePatient } from "@/contexts/PatientContext";

export default function TherapySelection() {
  const navigate = useNavigate();
  const { selectedPatient } = usePatient();

  const selectMode = (mode: "mobile" | "device") => {
    if (!selectedPatient) {
      navigate("/patients");
      return;
    }
    navigate("/therapy-session", { state: { mode } });
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-10">
      <header className="text-center">
        <h1 className="text-4xl font-bold text-foreground mb-4">Choose Therapy Mode</h1>
        <p className="text-muted-foreground text-lg">
          {selectedPatient
            ? `Choose a supervised therapy mode for ${selectedPatient.firstName} ${selectedPatient.lastName}.`
            : "Select a patient before starting a therapy session."}
        </p>
      </header>

      {!selectedPatient && (
        <div className="card-soft flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-muted-foreground">Select or register a patient before choosing a supervised therapy mode.</p>
          <button
            type="button"
            onClick={() => navigate("/patients")}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
          >
            Go to Patients
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div
          whileHover={{ y: -5 }}
          className={`card-soft group border-2 border-transparent transition-all overflow-hidden ${
            selectedPatient ? "cursor-pointer hover:border-primary" : "cursor-not-allowed opacity-60"
          }`}
          onClick={() => selectMode("mobile")}
        >
          <div className="p-8">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
              <Smartphone size={32} />
            </div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
                Webcam & Phone
              </span>
            </div>
            <h2 className="text-2xl font-bold mb-3">Camera Mode</h2>
            <p className="text-muted-foreground mb-6">
              Use your mobile or PC webcam for AI-assisted gaze tracking, alignment verification, and eye therapy exercises.
            </p>
            <div className="flex items-center text-primary font-bold gap-2">
              Select Camera Mode <ArrowRight size={18} />
            </div>
          </div>
          <div className="h-2 bg-primary/20 group-hover:bg-primary transition-colors" />
        </motion.div>

        <motion.div
          whileHover={{ y: -5 }}
          className={`card-soft group border-2 border-transparent transition-all overflow-hidden ${
            selectedPatient ? "cursor-pointer hover:border-secondary" : "cursor-not-allowed opacity-60"
          }`}
          onClick={() => selectMode("device")}
        >
          <div className="p-8">
            <div className="w-16 h-16 bg-secondary/10 rounded-2xl flex items-center justify-center text-secondary mb-6 group-hover:scale-110 transition-transform">
              <Cpu size={32} />
            </div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-secondary/10 text-secondary text-xs font-bold uppercase tracking-wider">
                Dedicated Hardware
              </span>
            </div>
            <h2 className="text-2xl font-bold mb-3">FOCEYE Smart Device</h2>
            <p className="text-muted-foreground mb-6">
              Connect your dedicated FOCEYE Raspberry Pi hardware for the highest precision eye tracking and sensor monitoring.
            </p>
            <div className="flex items-center text-secondary font-bold gap-2">
              Select Device Mode <ArrowRight size={18} />
            </div>
          </div>
          <div className="h-2 bg-secondary/20 group-hover:bg-secondary transition-colors" />
        </motion.div>
      </div>
    </div>
  );
}
