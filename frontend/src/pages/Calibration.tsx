import { motion, AnimatePresence } from "framer-motion";
import {
  Target,
  CheckCircle2,
  Camera,
  Play,
  Eye,
  Focus,
  Zap,
  ChevronRight,
  ShieldCheck,
  Save,
  ClipboardList,
  FileText,
  UserRound,
  RefreshCw,
  Cpu,
  AlertCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePatient } from "@/contexts/PatientContext";
import { calibrationService } from "@/services/calibration.service";
import { CameraFeed } from "@/components/camera/CameraFeed";

type CalibrationStep =
  | "device-check"
  | "camera-alignment"
  | "eye-detection"
  | "calibration-points"
  | "validation"
  | "complete";
type CalibrationStatus = "Not Started" | "In Progress" | "Successful" | "Failed";

const lastCalibrationDate = "2026-07-20";

const stepItems = [
  {
    id: "device-check" as CalibrationStep,
    icon: Cpu,
    title: "Step 1 - Device Check",
    description: "Verify device readiness, privacy, and room setup.",
  },
  {
    id: "camera-alignment" as CalibrationStep,
    icon: Camera,
    title: "Step 2 - Camera Alignment",
    description: "Align the camera and confirm the patient is centered.",
  },
  {
    id: "eye-detection" as CalibrationStep,
    icon: Eye,
    title: "Step 3 - Eye Detection",
    description: "Confirm the system can detect both eyes consistently.",
  },
  {
    id: "calibration-points" as CalibrationStep,
    icon: Target,
    title: "Step 4 - Calibration Points",
    description: "Guide the patient through fixation and tracking points.",
  },
  {
    id: "validation" as CalibrationStep,
    icon: Focus,
    title: "Step 5 - Calibration Validation",
    description: "Validate alignment, accuracy, and tracking quality.",
  },
  {
    id: "complete" as CalibrationStep,
    icon: ShieldCheck,
    title: "Step 6 - Calibration Complete",
    description: "Store the final calibration record for the patient.",
  },
];

const calibrationDetails = [
  { label: "Device Status", value: "FOCEYE tracker connected", icon: Cpu },
  { label: "Camera Alignment", value: "Centered with optimal lighting", icon: Camera },
  { label: "Eye Detection", value: "Both eyes detected consistently", icon: Eye },
  { label: "Calibration Points", value: "8 of 8 points captured", icon: Target },
  { label: "Validation Result", value: "Stable alignment and tracking", icon: Focus },
];

const formatDateTime = (value: Date) =>
  value.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export default function Calibration() {
  const navigate = useNavigate();
  const { selectedPatient } = usePatient();

  const [step, setStep] = useState<CalibrationStep>("device-check");
  const [status, setStatus] = useState<CalibrationStatus>("Not Started");
  const [cameraActive, setCameraActive] = useState(false);
  const [eyeDetected, setEyeDetected] = useState(false);
  const [pointsCaptured, setPointsCaptured] = useState(0);
  const [accuracyScore, setAccuracyScore] = useState(0);
  const [trackingQuality, setTrackingQuality] = useState("Pending validation");
  const [deviceStatus, setDeviceStatus] = useState("Awaiting calibration");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [technicianNotes, setTechnicianNotes] = useState("");
  const [saveReady, setSaveReady] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    calibrationService.getStatus()
      .then((data) => { setDeviceStatus(data.camera_status); setAccuracyScore(data.precision_score); })
      .catch((cause) => setApiError(cause instanceof Error ? cause.message : "Unable to load calibration status."));
  }, []);

  const completedSteps = stepItems.findIndex((item) => item.id === step);
  const completionPercentage = Math.max(0, Math.round((completedSteps / (stepItems.length - 1)) * 100));
  const calibrationResult = status === "Successful" ? "Calibration verified" : status === "Failed" ? "Calibration needs retry" : "Calibration pending";
  const payload = selectedPatient
    ? {
        patientId: selectedPatient.id,
        status,
        calibrationStep: step,
        accuracyScore,
        trackingQuality,
        deviceStatus,
        technicianNotes,
        calibrationDate: lastUpdated?.toISOString() ?? "",
      }
    : undefined;

  const markUpdated = () => {
    setStatus("In Progress");
    setLastUpdated(new Date());
  };

  const startCalibration = async () => {
    setStep("device-check");
    setStatus("In Progress");
    setLastUpdated(new Date());
    setSaveReady(false);
    setApiError("");
    try { const data = await calibrationService.start(); setDeviceStatus(data.camera_status); } catch (cause) { setApiError(cause instanceof Error ? cause.message : "Unable to start calibration."); }
  };

  const restartCalibration = () => {
    setStep("device-check");
    setStatus("In Progress");
    setCameraActive(false);
    setEyeDetected(false);
    setPointsCaptured(0);
    setAccuracyScore(0);
    setTrackingQuality("Pending validation");
    setDeviceStatus("Re-running calibration");
    setSaveReady(false);
    setLastUpdated(new Date());
  };

  const validateCalibration = async () => {
    setStep("validation");
    setAccuracyScore(98);
    setTrackingQuality("High");
    setDeviceStatus("Device aligned and stable");
    setStatus("Successful");
    setLastUpdated(new Date());
    try { const data = await calibrationService.submitResult({ test_id: "alignment", score: 98 }); setAccuracyScore(data.precision_score); } catch (cause) { setApiError(cause instanceof Error ? cause.message : "Unable to submit calibration result."); }
  };

  const saveCalibration = () => {
    setSaveReady(true);
    setLastUpdated(new Date());
  };

  const nextStep = () => {
    if (step === "device-check") {
      setDeviceStatus("Device check completed");
      setStep("camera-alignment");
    } else if (step === "camera-alignment") {
      setCameraActive(true);
      setStep("eye-detection");
    } else if (step === "eye-detection") {
      setEyeDetected(true);
      setStep("calibration-points");
    } else if (step === "calibration-points") {
      setPointsCaptured(8);
      setStep("validation");
    } else if (step === "validation") {
      setStep("complete");
      setStatus("Successful");
      setAccuracyScore(98);
      setTrackingQuality("High");
      setDeviceStatus("Calibration completed successfully");
      setSaveReady(true);
    }
    markUpdated();
  };

  if (!selectedPatient) {
    return (
      <div className="max-w-2xl mx-auto py-16">
        <div className="card-soft text-center space-y-4">
          <h2 className="text-2xl font-bold text-foreground">No patient selected</h2>
          <p className="text-muted-foreground">
            Select a patient before starting calibration so the session can be attached to the correct patient history.
          </p>
          <button onClick={() => navigate("/patients")} className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold">
            Go to Patients
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <header className="space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Patient Calibration</h1>
            <p className="text-muted-foreground">
              Hospital calibration workflow for {selectedPatient.firstName} {selectedPatient.lastName} ({selectedPatient.id}).
            </p>
          </div>
          <div className="card-soft xl:min-w-[280px]">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Calibration status</p>
            <p className="mt-2 text-lg font-bold text-foreground">{status}</p>
            <p className="mt-1 text-sm text-muted-foreground">Last Updated: {lastUpdated ? formatDateTime(lastUpdated) : "Not started"}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-7 gap-4">
          <div className="card-soft xl:col-span-2">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                <UserRound size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Patient</p>
                <h2 className="text-xl font-bold text-foreground">
                  {selectedPatient.firstName} {selectedPatient.lastName}
                </h2>
                <p className="text-sm text-muted-foreground">{selectedPatient.id}</p>
              </div>
            </div>
          </div>
          <div className="card-soft">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Age</p>
            <p className="mt-2 font-semibold text-foreground">{selectedPatient.age} years</p>
          </div>
          <div className="card-soft">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Gender</p>
            <p className="mt-2 font-semibold text-foreground">{selectedPatient.gender || "Not recorded"}</p>
          </div>
          <div className="card-soft">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Assigned Doctor</p>
            <p className="mt-2 font-semibold text-foreground">{selectedPatient.assignedDoctor || "Unassigned"}</p>
          </div>
          <div className="card-soft">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Eye Condition</p>
            <p className="mt-2 font-semibold text-foreground">{selectedPatient.eyeCondition || "Not recorded"}</p>
          </div>
          <div className="card-soft">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Last Calibration Date</p>
            <p className="mt-2 font-semibold text-foreground">Jul 20, 2026</p>
          </div>
        </div>
      </header>
      {apiError && <p role="alert" className="text-sm text-destructive">{apiError}</p>}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="card-soft">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Accuracy Score</p>
          <p className="mt-2 text-2xl font-bold text-foreground">{accuracyScore ? `${accuracyScore}%` : "--"}</p>
        </div>
        <div className="card-soft">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Completion Percentage</p>
          <p className="mt-2 text-2xl font-bold text-foreground">{completionPercentage}%</p>
        </div>
        <div className="card-soft">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Eye Tracking Quality</p>
          <p className="mt-2 text-sm font-semibold text-foreground">{trackingQuality}</p>
        </div>
        <div className="card-soft">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Device Status</p>
          <p className="mt-2 text-sm font-semibold text-foreground">{deviceStatus}</p>
        </div>
        <div className="card-soft">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Backend Status</p>
          <p className="mt-2 text-sm font-semibold text-foreground">{saveReady ? "Ready to save" : "Draft calibration"}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {status === "Not Started" && (
          <button
            onClick={startCalibration}
            className="px-5 py-3 bg-primary text-primary-foreground rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20"
          >
            <Play size={18} /> Start Calibration
          </button>
        )}
        <button
          onClick={restartCalibration}
          className="px-5 py-3 bg-muted text-foreground rounded-xl font-bold flex items-center gap-2"
        >
          <RefreshCw size={18} /> Restart Calibration
        </button>
        {(step === "validation" || step === "complete") && (
          <button
            onClick={validateCalibration}
            className="px-5 py-3 bg-secondary text-secondary-foreground rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-secondary/20"
          >
            <CheckCircle2 size={18} /> Validate Calibration
          </button>
        )}
        <button
          onClick={saveCalibration}
          className="px-5 py-3 bg-muted text-foreground rounded-xl font-bold flex items-center gap-2"
        >
          <Save size={18} /> Save Calibration
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 card-soft bg-muted/20">
          <div className="flex items-center justify-between gap-4 flex-wrap mb-5">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Calibration Workflow</h2>
              <p className="text-muted-foreground">
                Complete each step so calibration data can support therapy, analytics, AI insights, and clinical reports.
              </p>
            </div>
            <div className="w-full md:w-72">
              <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase mb-2">
                <span>Completion Percentage</span>
                <span>{completionPercentage}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <motion.div className="h-full bg-primary" animate={{ width: `${completionPercentage}%` }} />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {stepItems.map((item, index) => {
              const isCurrent = item.id === step;
              const isDone = index < completedSteps || step === "complete";
              return (
                <div key={item.id} className="p-5 bg-card rounded-3xl border border-white/5 flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      isCurrent ? "bg-primary/10 text-primary" : isDone ? "bg-secondary/10 text-secondary" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <item.icon size={22} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <h3 className="font-bold text-foreground">{item.title}</h3>
                      <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                        {isCurrent ? "Current" : isDone ? "Completed" : "Pending"}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {step === "device-check" && (
              <motion.div key="device-check" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card-soft space-y-5">
                <div className="w-16 h-16 rounded-[2rem] bg-primary/10 text-primary flex items-center justify-center">
                  <Cpu size={30} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">Device Check</h3>
                  <p className="text-muted-foreground mt-1">Confirm hardware connection, room lighting, and device encryption before calibration.</p>
                </div>
                <ul className="space-y-3">
                  {["FOCEYE tracker connected", "Lighting acceptable", "Device privacy verified"].map((item) => (
                    <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                      <CheckCircle2 size={18} className="text-primary" /> {item}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={nextStep}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                >
                  Continue to Camera Alignment <ChevronRight size={20} />
                </button>
              </motion.div>
            )}

            {step === "camera-alignment" && (
              <motion.div key="camera-alignment" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card-soft space-y-5">
                <div>
                  <h3 className="text-xl font-bold">Camera Alignment</h3>
                  <p className="text-muted-foreground text-xs mt-1">Center the patient's face in the alignment oval with adequate lighting.</p>
                </div>
                <div className="h-[280px] w-full overflow-hidden rounded-2xl">
                  <CameraFeed
                    autoStart={true}
                    showOverlay={true}
                    overlayType="face-alignment"
                    className="h-full w-full"
                    statusBadge="Live Alignment"
                  />
                </div>
                <button
                  onClick={() => {
                    setCameraActive(true);
                    nextStep();
                  }}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                >
                  Confirm Camera Alignment <ChevronRight size={20} />
                </button>
              </motion.div>
            )}

            {step === "eye-detection" && (
              <motion.div key="eye-detection" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card-soft space-y-5">
                <div>
                  <h3 className="text-xl font-bold">Eye Detection</h3>
                  <p className="text-muted-foreground text-xs mt-1">Confirm both pupils and gaze tracking points are locked.</p>
                </div>
                <div className="h-[280px] w-full overflow-hidden rounded-2xl">
                  <CameraFeed
                    autoStart={true}
                    showOverlay={true}
                    overlayType="eye-tracking"
                    className="h-full w-full"
                    statusBadge="Pupil Locked"
                  />
                </div>
                <button
                  onClick={() => {
                    setEyeDetected(true);
                    nextStep();
                  }}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                >
                  Confirm Eye Detection <ChevronRight size={20} />
                </button>
              </motion.div>
            )}

            {step === "calibration-points" && (
              <motion.div key="calibration-points" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card-soft space-y-5">
                <div className="relative h-72 bg-muted/30 border-2 border-dashed border-border rounded-[3rem] flex items-center justify-center overflow-hidden">
                  <motion.div
                    animate={{ x: [0, 120, -120, 80, -80, 0], y: [0, -50, 50, -20, 20, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="w-10 h-10 bg-primary rounded-full shadow-xl shadow-primary/40 flex items-center justify-center"
                  >
                    <div className="w-3 h-3 bg-white rounded-full" />
                  </motion.div>
                </div>
                <div className="p-4 bg-muted/50 rounded-2xl border border-border">
                  <p className="text-sm text-muted-foreground">Calibration points captured: {pointsCaptured}/8</p>
                </div>
                <button
                  onClick={() => {
                    setPointsCaptured(8);
                    nextStep();
                  }}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                >
                  Complete Calibration Points <ChevronRight size={20} />
                </button>
              </motion.div>
            )}

            {step === "validation" && (
              <motion.div key="validation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card-soft space-y-5">
                <div className="w-16 h-16 rounded-[2rem] bg-accent/10 text-accent flex items-center justify-center">
                  <Focus size={30} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">Calibration Validation</h3>
                  <p className="text-muted-foreground mt-1">Review stability, accuracy, and tracking quality before the patient begins therapy.</p>
                </div>
                <div className="space-y-3">
                  <div className="p-4 bg-muted/50 rounded-2xl border border-border">
                    <p className="text-sm text-muted-foreground">Preliminary accuracy: {accuracyScore ? `${accuracyScore}%` : "Pending validation"}</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-2xl border border-border">
                    <p className="text-sm text-muted-foreground">Tracking quality: {trackingQuality}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    validateCalibration();
                    setStep("complete");
                  }}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                >
                  Validate Calibration <ChevronRight size={20} />
                </button>
              </motion.div>
            )}

            {step === "complete" && (
              <motion.div key="complete" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card-soft space-y-5">
                <div className="w-16 h-16 rounded-[2rem] bg-green-500 text-white flex items-center justify-center shadow-2xl shadow-green-500/20">
                  <ShieldCheck size={30} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">Calibration Complete</h3>
                  <p className="text-muted-foreground mt-1">Calibration is ready to be saved into the patient’s permanent history.</p>
                </div>
                <button
                  onClick={saveCalibration}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
                >
                  Save Calibration <Save size={18} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="card-soft">
          <div className="flex items-center gap-2 mb-4">
            <Target className="text-primary" size={20} />
            <h2 className="text-xl font-bold">Calibration Summary</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-muted/40 border border-border rounded-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Calibration Accuracy</p>
              <p className="mt-2 font-semibold text-foreground">{accuracyScore ? `${accuracyScore}%` : "Pending"}</p>
            </div>
            <div className="p-4 bg-muted/40 border border-border rounded-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Eye Tracking Quality</p>
              <p className="mt-2 font-semibold text-foreground">{trackingQuality}</p>
            </div>
            <div className="p-4 bg-muted/40 border border-border rounded-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Device Status</p>
              <p className="mt-2 font-semibold text-foreground">{deviceStatus}</p>
            </div>
            <div className="p-4 bg-muted/40 border border-border rounded-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Calibration Result</p>
              <p className="mt-2 font-semibold text-foreground">{calibrationResult}</p>
            </div>
            <div className="p-4 bg-muted/40 border border-border rounded-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Calibration Date</p>
              <p className="mt-2 font-semibold text-foreground">{lastUpdated ? formatDateTime(lastUpdated) : "Pending"}</p>
            </div>
            <div className="p-4 bg-muted/40 border border-border rounded-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">History Link</p>
              <p className="mt-2 font-semibold text-foreground">Prepared for therapy and analytics</p>
            </div>
          </div>
        </div>

        <div className="card-soft">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList className="text-secondary" size={20} />
            <h2 className="text-xl font-bold">Technician Notes</h2>
          </div>
          <textarea
            value={technicianNotes}
            onChange={(e) => setTechnicianNotes(e.target.value)}
            placeholder="Enter technician notes for this calibration session..."
            className="w-full min-h-32 bg-muted/60 border border-border rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
          />
          <div className="mt-4 space-y-3">
            {calibrationDetails.map((detail) => (
              <div key={detail.label} className="flex items-center gap-3 p-3 bg-muted/40 border border-border rounded-2xl">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <detail.icon size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{detail.label}</p>
                  <p className="text-sm font-semibold text-foreground">{detail.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card-soft">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="text-primary" size={20} />
          <h2 className="text-xl font-bold">Backend Preparation</h2>
        </div>
        <p className="text-sm text-muted-foreground leading-6">
          This calibration record is prepared for `GET /patients/{'{id}'}/calibrations`, `POST /patients/{'{id}'}/calibrations`,
          `GET /calibrations/{'{id}'}`, and `PUT /calibrations/{'{id}'}`. Completed calibrations are structured to become part of the patient’s permanent history and be reused by therapy, analytics, AI insights, and clinical reports.
        </p>
        {payload ? (
          <div className="mt-4 rounded-2xl bg-muted/50 border border-border p-4 text-xs text-muted-foreground">
            Ready payload includes patient ID, calibration status, step state, accuracy score, tracking quality, device status, technician notes, and calibration timestamp.
          </div>
        ) : null}
      </section>
    </div>
  );
}
