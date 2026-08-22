import { motion } from "framer-motion";
import {
  Activity,
  Battery,
  Bluetooth,
  Camera,
  CheckCircle2,
  Cpu,
  Eye,
  HeartPulse,
  Link2,
  Power,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  Thermometer,
  UserRound,
  Wifi,
  Wrench,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { usePatient } from "@/contexts/PatientContext";
import { apiClient } from "@/services/api-client";
import { useGazeTelemetry } from "@/hooks/useGazeTelemetry";

type ConnectionStatus = "disconnected" | "connecting" | "connected";

export default function DeviceDashboard() {
  const { selectedPatient } = usePatient();
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("disconnected");
  const [isAssigned, setIsAssigned] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState("Just now");
  const [diagnosticMessage, setDiagnosticMessage] = useState("Device status verified healthy.");
  const [device, setDevice] = useState({
    id: "FOC-PI5-001",
    name: "FOCEYE Pi-Tracker v2 (RPi 5)",
    status: "connected" as ConnectionStatus,
    battery: 98,
    connection: "WebSocket Binary Link (60 FPS)",
    firmwareVersion: "v3.4.0",
  });

  // Connect to the Real-Time Binary Gaze WebSocket Gateway
  const { gaze, metrics, isConnected } = useGazeTelemetry("default_session");

  const patientName = selectedPatient
    ? `${selectedPatient.firstName} ${selectedPatient.lastName}`
    : "No patient selected";

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
            <Zap size={14} className="animate-pulse" />
            Hardware Telemetry Gateway
          </div>
          <h1 className="text-3xl font-extrabold text-foreground">FOCEYE Smart Device & Hardware Link</h1>
          <p className="text-muted-foreground text-sm">
            Live 32-byte binary WebSocket streaming for Raspberry Pi 5 eye-tracking cameras.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border ${
              isConnected
                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                : "bg-amber-500/10 text-amber-500 border-amber-500/20"
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                isConnected ? "bg-emerald-500 animate-ping" : "bg-amber-500"
              }`}
            />
            {isConnected ? `WebSocket Stream Online (${metrics.fps} FPS)` : "Awaiting Hardware Stream"}
          </div>
        </div>
      </header>

      {/* Selected Patient Assignment Bar */}
      <section className="card-soft border-primary/20">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
            <UserRound size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Patient Session Binding</h2>
            <p className="text-xs text-muted-foreground">
              Device telemetry is isolated and recorded to this patient room.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3 text-xs">
          {[
            ["Patient Name", patientName],
            ["Patient ID", selectedPatient?.id ?? "—"],
            ["Assigned Doctor", selectedPatient?.assignedDoctor ?? "Dr. Rachel Evans, MD"],
            ["Session Room", "default_session"],
            ["Binding Status", isConnected ? "Streaming Telemetry" : "Awaiting Pi Connection"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-border bg-muted/40 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
              <p className="mt-1 font-bold text-foreground truncate">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Live Eye-Tracking Canvas & Metrics */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Real-Time Gaze Coordinates Reticle */}
        <section className="xl:col-span-2 card-soft space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Eye size={20} className="text-primary" />
              <div>
                <h2 className="text-lg font-bold text-foreground">Real-Time Oculomotor Gaze Reticle</h2>
                <p className="text-xs text-muted-foreground">
                  Zero-latency normalized coordinate visualizer (60–120 Hz)
                </p>
              </div>
            </div>
            <span className="font-mono text-xs bg-muted px-2.5 py-1 rounded-lg border border-border font-bold">
              X: {(gaze.x * 100).toFixed(1)}% | Y: {(gaze.y * 100).toFixed(1)}%
            </span>
          </div>

          {/* Canvas Box */}
          <div className="relative w-full h-72 bg-gradient-to-br from-card via-muted/30 to-card rounded-2xl border-2 border-border/80 overflow-hidden flex items-center justify-center shadow-inner">
            {/* Grid overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-full h-[1px] bg-border/40" />
              <div className="absolute h-full w-[1px] bg-border/40" />
            </div>

            {/* Target Reticle */}
            <motion.div
              animate={{
                left: `${gaze.x * 100}%`,
                top: `${gaze.y * 100}%`,
              }}
              transition={{ type: "spring", damping: 25, stiffness: 250 }}
              className="absolute w-8 h-8 -ml-4 -mt-4 pointer-events-none"
            >
              <div className="w-full h-full rounded-full border-2 border-primary bg-primary/20 flex items-center justify-center shadow-lg shadow-primary/40">
                <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
              </div>
            </motion.div>

            {/* Center Axis Marker */}
            <div className="w-3 h-3 rounded-full border border-muted-foreground/30" />
          </div>

          {/* Live Gaze Data Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
            <div className="p-3 bg-muted/40 rounded-xl border border-border">
              <p className="text-muted-foreground text-[10px] uppercase font-bold">Left Pupil</p>
              <p className="text-base font-bold text-foreground mt-0.5">{gaze.pupilLeft.toFixed(2)} mm</p>
            </div>
            <div className="p-3 bg-muted/40 rounded-xl border border-border">
              <p className="text-muted-foreground text-[10px] uppercase font-bold">Right Pupil</p>
              <p className="text-base font-bold text-foreground mt-0.5">{gaze.pupilRight.toFixed(2)} mm</p>
            </div>
            <div className="p-3 bg-muted/40 rounded-xl border border-border">
              <p className="text-muted-foreground text-[10px] uppercase font-bold">Confidence</p>
              <p className="text-base font-bold text-emerald-500 mt-0.5">{(gaze.confidence * 100).toFixed(0)}%</p>
            </div>
            <div className="p-3 bg-muted/40 rounded-xl border border-border">
              <p className="text-muted-foreground text-[10px] uppercase font-bold">Frame Frequency</p>
              <p className="text-base font-bold text-primary mt-0.5">{metrics.fps} FPS</p>
            </div>
          </div>
        </section>

        {/* Hardware Status Panel */}
        <section className="card-soft space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <Cpu size={20} className="text-primary" />
              <h2 className="text-lg font-bold text-foreground">Hardware Link Specs</h2>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2.5 bg-muted/40 rounded-xl border border-border">
                <span className="text-muted-foreground">Device Hardware:</span>
                <span className="font-bold text-foreground">Raspberry Pi 5 (8GB)</span>
              </div>
              <div className="flex justify-between p-2.5 bg-muted/40 rounded-xl border border-border">
                <span className="text-muted-foreground">Camera Sensor:</span>
                <span className="font-bold text-foreground">Sony IMX296 Global Shutter</span>
              </div>
              <div className="flex justify-between p-2.5 bg-muted/40 rounded-xl border border-border">
                <span className="text-muted-foreground">Frame Protocol:</span>
                <span className="font-bold text-primary">32-Byte Float32Array</span>
              </div>
              <div className="flex justify-between p-2.5 bg-muted/40 rounded-xl border border-border">
                <span className="text-muted-foreground">Battery Level:</span>
                <span className="font-bold text-foreground">{metrics.battery.toFixed(0)}%</span>
              </div>
              <div className="flex justify-between p-2.5 bg-muted/40 rounded-xl border border-border">
                <span className="text-muted-foreground">Hardware Secret:</span>
                <span className="font-mono text-[10px] text-muted-foreground">foceye_hardware_pi5_...</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-border space-y-2">
            <p className="text-[11px] text-muted-foreground">
              To connect your Raspberry Pi, run the streamer script:
            </p>
            <div className="bg-muted p-2.5 rounded-xl border border-border font-mono text-[10px] text-foreground break-all">
              python hardware/pi5_gaze_streamer.py --session default_session
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
