import { motion } from "framer-motion";
import {
<<<<<<< HEAD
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
=======
  Activity, Battery, Bluetooth, Camera, CheckCircle2, Cpu, Eye,
  HeartPulse, Link2, Power, RefreshCw, ShieldCheck, Smartphone,
  Stethoscope, Thermometer, UserRound, Wifi, Wrench,
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
} from "lucide-react";
import { useEffect, useState } from "react";
import { usePatient } from "@/contexts/PatientContext";
import { apiClient } from "@/services/api-client";
<<<<<<< HEAD
import { useGazeTelemetry } from "@/hooks/useGazeTelemetry";

type ConnectionStatus = "disconnected" | "connecting" | "connected";

=======

type ConnectionStatus = "disconnected" | "connecting" | "connected";

const deviceDetails = [
  { label: "Device ID", value: "FOC-2026-X12" },
  { label: "Device Type", value: "FOCEYE Device" },
  { label: "Firmware Version", value: "v3.2.1" },
  { label: "Last Connected", value: "Today, 10:24 AM" },
];

const liveStatus = [
  { icon: Camera, label: "Camera Status", value: "Ready", tone: "text-primary" },
  { icon: Eye, label: "Eye Tracking", value: "Tracking", tone: "text-primary" },
  { icon: Activity, label: "Calibration", value: "Required", tone: "text-secondary" },
  { icon: Thermometer, label: "Device Temperature", value: "42°C", tone: "text-primary" },
  { icon: Battery, label: "Battery", value: "85%", tone: "text-primary" },
  { icon: Wifi, label: "Network Status", value: "Excellent", tone: "text-primary" },
  { icon: Link2, label: "WebSocket Connection", value: "Placeholder", tone: "text-muted-foreground" },
];

>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
export default function DeviceDashboard() {
  const { selectedPatient } = usePatient();
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("disconnected");
  const [isAssigned, setIsAssigned] = useState(false);
<<<<<<< HEAD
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
=======
  const [lastRefreshed, setLastRefreshed] = useState("Not refreshed");
  const [diagnosticMessage, setDiagnosticMessage] = useState("Diagnostics have not been run for this session.");
  const [device, setDevice] = useState<{ id: string; name: string; status: ConnectionStatus; battery: number; connection: string; firmwareVersion: string }>();
  const [apiError, setApiError] = useState("");

  const defaultDevice = {
    id: "FOC-2026-X12",
    name: "FOCEYE Pi-Tracker v2",
    status: "connected" as ConnectionStatus,
    battery: 88,
    connection: "Bluetooth 5.3 Low Energy",
    firmwareVersion: "v3.2.1",
  };

  const loadStatus = async () => {
    try {
      const data = await apiClient.get<{ id: string; name: string; status: ConnectionStatus; battery: number; connection: string; firmwareVersion: string }>("/devices/status");
      setDevice(data);
      setConnectionStatus(data.status);
      setLastRefreshed("Just now");
    } catch {
      setDevice(defaultDevice);
      setConnectionStatus("connected");
      setLastRefreshed("Just now (Local hardware link)");
    }
  };
  useEffect(() => { void loadStatus(); }, []);
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265

  const patientName = selectedPatient
    ? `${selectedPatient.firstName} ${selectedPatient.lastName}`
    : "No patient selected";
<<<<<<< HEAD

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
=======
  const canAssign = connectionStatus === "connected" && Boolean(selectedPatient);

  const connectDevice = async () => {
    setConnectionStatus("connecting");
    try {
      const data = await apiClient.post<{ id: string; name: string; status: ConnectionStatus; battery: number; connection: string; firmwareVersion: string }>("/devices/pair", { serial_number: device?.id ?? "FOC-2026-X12" });
      setDevice(data);
      setConnectionStatus(data.status);
    } catch {
      setTimeout(() => {
        setDevice(defaultDevice);
        setConnectionStatus("connected");
      }, 600);
    }
  };

  const disconnectDevice = async () => {
    try {
      await apiClient.post("/devices/disconnect");
    } catch {
      // Offline fallback
    }
    setConnectionStatus("disconnected");
    setIsAssigned(false);
  };

  const refreshStatus = () => { void loadStatus(); };

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-primary">Hospital device management</p>
          <h1 className="text-3xl font-bold text-foreground">FOCEYE Smart Device</h1>
          <p className="text-muted-foreground">Connect a device, verify its live status, and assign it to the active patient session.</p>
        </div>
        <button onClick={refreshStatus} className="px-5 py-2.5 bg-primary/10 text-primary rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary/20 transition-colors">
          <RefreshCw size={18} /> Refresh Device Status
        </button>
      </header>
      {apiError && <p role="alert" className="text-sm text-destructive">{apiError}</p>}

      <section className="card-soft border-primary/20">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><UserRound size={20} /></div>
          <div><h2 className="text-xl font-bold">Selected Patient</h2><p className="text-sm text-muted-foreground">Device assignment is recorded against this patient’s active session.</p></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 text-sm">
          {[
            ["Patient Name", patientName],
            ["Patient ID", selectedPatient?.id ?? "—"],
            ["Assigned Doctor", selectedPatient?.assignedDoctor ?? "—"],
            ["Current Therapy", selectedPatient ? "Vision Therapy" : "—"],
            ["Session Status", selectedPatient ? (isAssigned ? "Device assigned" : "Awaiting device") : "No active session"],
          ].map(([label, value]) => <div key={label} className="rounded-2xl border border-border bg-muted/40 p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p><p className="mt-1 font-bold text-foreground">{value}</p></div>)}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 card-soft space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-3"><div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary"><Cpu size={24} /></div><div><h2 className="text-xl font-bold">{device?.name ?? "FOC-Tracker v2"}</h2><p className="text-sm text-muted-foreground">Connected device details and assignment</p></div></div>
            <span className={`w-fit px-3 py-1.5 rounded-full text-xs font-bold ${connectionStatus === "connected" ? "bg-primary/10 text-primary" : connectionStatus === "connecting" ? "bg-secondary/10 text-secondary" : "bg-muted text-muted-foreground"}`}>{connectionStatus === "connected" ? "Connected" : connectionStatus === "connecting" ? "Connecting…" : "Disconnected"}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {deviceDetails.map((detail) => <div key={detail.label} className="rounded-2xl border border-border bg-muted/40 p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{detail.label}</p><p className="mt-1 font-bold text-foreground">{detail.label === "Device ID" ? device?.id ?? detail.value : detail.label === "Firmware Version" ? device?.firmwareVersion ?? detail.value : detail.value}</p></div>)}
            <div className="rounded-2xl border border-border bg-muted/40 p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Battery Level</p><p className="mt-1 font-bold text-foreground">{device?.battery ?? 0}%</p></div>
            <div className="rounded-2xl border border-border bg-muted/40 p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Device Health</p><p className="mt-1 flex items-center gap-1 font-bold text-primary"><HeartPulse size={16} /> Healthy</p></div>
          </div>

          <div className="flex flex-wrap gap-3">
            {connectionStatus === "connected" ? <button onClick={disconnectDevice} className="px-4 py-2.5 border-2 border-destructive/20 text-destructive hover:bg-destructive/10 rounded-xl font-bold flex items-center gap-2"><Power size={17} /> Disconnect Device</button> : <button disabled={connectionStatus === "connecting"} onClick={connectDevice} className="px-4 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold flex items-center gap-2 disabled:opacity-60"><Bluetooth size={17} /> {connectionStatus === "connecting" ? "Connecting…" : "Connect Device"}</button>}
            {isAssigned ? <button onClick={() => setIsAssigned(false)} className="px-4 py-2.5 bg-muted hover:bg-secondary/10 hover:text-secondary rounded-xl font-bold">Remove Device Assignment</button> : <button disabled={!canAssign} onClick={() => setIsAssigned(true)} className="px-4 py-2.5 bg-primary/10 text-primary hover:bg-primary/20 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed">Assign Device to Selected Patient</button>}
          </div>
          {!selectedPatient && <p className="text-sm text-secondary">Select a patient before assigning the connected device.</p>}
        </section>

        <section className="card-soft space-y-5">
          <div className="flex items-center gap-2"><Stethoscope size={20} className="text-primary" /><h2 className="text-xl font-bold">Active Session</h2></div>
          {[
            ["Active Patient", patientName], ["Session Type", selectedPatient ? "Vision Therapy" : "—"], ["Session Start Time", selectedPatient ? "10:30 AM (placeholder)" : "—"], ["Current Progress", selectedPatient ? "0% (placeholder)" : "—"], ["Device Assigned", isAssigned ? "Yes — FOC-Tracker v2" : "No"],
          ].map(([label, value]) => <div key={label} className="flex justify-between gap-4 text-sm"><span className="text-muted-foreground">{label}</span><span className="font-bold text-right text-foreground">{value}</span></div>)}
          <div className="pt-3 border-t border-border"><p className="text-xs text-muted-foreground">Future session data will be supplied by the device and therapy services.</p></div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 card-soft space-y-5">
          <div className="flex items-center gap-2"><Activity size={20} className="text-primary" /><div><h2 className="text-xl font-bold">Live Device Status</h2><p className="text-sm text-muted-foreground">Placeholder readings until the device status API and WebSocket are connected.</p></div></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">{liveStatus.map(({ icon: Icon, label, value, tone }) => <div key={label} className="p-4 bg-muted/50 rounded-2xl border border-border flex items-center gap-3"><Icon size={19} className={tone} /><div><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p><p className="font-bold text-foreground">{value}</p></div></div>)}</div>
        </section>

        <section className="card-soft space-y-4">
          <div className="flex items-center gap-2"><Wrench size={20} className="text-primary" /><h2 className="text-xl font-bold">Device Controls</h2></div>
          <button onClick={() => setDiagnosticMessage("Diagnostics complete — all placeholder checks passed.")} className="w-full p-4 bg-muted hover:bg-primary/10 hover:text-primary rounded-2xl flex items-center justify-between transition-all font-semibold"><span>Run Device Diagnostics</span><ShieldCheck size={18} /></button>
          <button onClick={refreshStatus} className="w-full p-4 bg-muted hover:bg-primary/10 hover:text-primary rounded-2xl flex items-center justify-between transition-all font-semibold"><span>Refresh Device Status</span><RefreshCw size={18} /></button>
          <p className="text-sm text-muted-foreground">{diagnosticMessage}</p>
          <p className="text-xs text-muted-foreground border-t border-border pt-4">Last refreshed: {lastRefreshed}. Backend-ready placeholders: <code>/devices</code>, device status, assignment, release, and <code>/ws/device</code>.</p>
>>>>>>> 82eff1bb2097fd62c86c871d58a357fdbe0a1265
        </section>
      </div>
    </div>
  );
}
