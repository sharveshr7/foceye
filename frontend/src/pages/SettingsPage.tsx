import { motion } from "framer-motion";
import {
  Bell,
  Bluetooth,
  Building2,
  ChevronDown,
  Clock3,
  Edit3,
  Globe2,
  HelpCircle,
  KeyRound,
  Laptop,
  LockKeyhole,
  Plus,
  Shield,
  Trash2,
  UserCog,
  Users,
} from "lucide-react";
import { useState } from "react";

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={`w-12 h-7 rounded-full transition-colors flex items-center px-1 ${on ? "bg-primary" : "bg-muted"}`}
    >
      <div className={`w-5 h-5 bg-card rounded-full shadow-sm transition-transform ${on ? "translate-x-5" : ""}`} />
    </button>
  );
}

const staff = [
  { name: "Dr. Ananya Sharma", role: "Doctor", department: "Ophthalmology", phone: "+91 98765 43210", email: "ananya.sharma@foceyehospital.com", status: "Active" },
  { name: "Rahul Mehta", role: "Technician", department: "Vision Testing", phone: "+91 98765 43211", email: "rahul.mehta@foceyehospital.com", status: "Active" },
  { name: "Priya Nair", role: "Receptionist", department: "Front Desk", phone: "+91 98765 43212", email: "priya.nair@foceyehospital.com", status: "Active" },
  { name: "Vikram Rao", role: "Administrator", department: "Administration", phone: "+91 98765 43213", email: "vikram.rao@foceyehospital.com", status: "Disabled" },
];

const permissions = ["Patient Management", "Vision Test", "Calibration", "Therapy", "Clinical Reports", "Analytics", "AI Insights", "Device Management", "Hospital Settings"];

function SettingRow({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 py-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium text-foreground text-sm">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}

const selectClass = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground sm:w-52";
const actionClass = "rounded-lg px-3 py-2 text-sm font-medium transition-colors";

export default function SettingsPage() {
  const [notifications, setNotifications] = useState(true);
  const [autoLogout, setAutoLogout] = useState(true);
  const [autoConnect, setAutoConnect] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-foreground">Hospital Administration</h1>
        <p className="text-muted-foreground">Manage hospital information, staff access, systems, and connected devices.</p>
      </header>

      <section className="card-soft space-y-5">
        <h2 className="font-bold text-foreground flex items-center gap-2"><Building2 size={18} /> Hospital Profile</h2>
        <div className="flex flex-col gap-5 md:flex-row">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted text-muted-foreground">
            <Building2 size={30} />
          </div>
          <div className="grid flex-1 gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-foreground">Hospital Name<input defaultValue="FOCEYE Eye Care Center" className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal" /></label>
            <label className="text-sm font-medium text-foreground">Registration Number<input defaultValue="HOSP-REG-2026-001" className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal" /></label>
            <label className="text-sm font-medium text-foreground">Hospital Type<select defaultValue="Specialty Eye Hospital" className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal"><option>Specialty Eye Hospital</option><option>Clinic</option><option>Eye Care Center</option></select></label>
            <label className="text-sm font-medium text-foreground">Phone Number<input defaultValue="+91 80 4567 8900" className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal" /></label>
            <label className="text-sm font-medium text-foreground">Official Email<input type="email" defaultValue="admin@foceyehospital.com" className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal" /></label>
            <label className="text-sm font-medium text-foreground">Website <span className="font-normal text-muted-foreground">(optional)</span><input defaultValue="www.foceyehospital.com" className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal" /></label>
            <label className="text-sm font-medium text-foreground sm:col-span-2">Address<input defaultValue="42 Vision Avenue, Indiranagar, Bengaluru, Karnataka 560038" className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal" /></label>
            <label className="text-sm font-medium text-foreground sm:col-span-2">Working Hours<input defaultValue="Monday–Saturday, 9:00 AM–6:00 PM" className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal" /></label>
          </div>
        </div>
        <button type="button" className={`${actionClass} bg-primary text-primary-foreground`}>Save Hospital Profile</button>
      </section>

      <section className="card-soft space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="font-bold text-foreground flex items-center gap-2"><Users size={18} /> Staff Management</h2><p className="mt-1 text-xs text-muted-foreground">Manage authorized doctors, technicians, receptionists, and administrators.</p></div>
          <button type="button" className={`${actionClass} inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground`}><Plus size={16} /> Add Staff</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border text-xs text-muted-foreground"><tr><th className="px-2 py-3 font-medium">Name</th><th className="px-2 py-3 font-medium">Role</th><th className="px-2 py-3 font-medium">Department</th><th className="px-2 py-3 font-medium">Contact</th><th className="px-2 py-3 font-medium">Email</th><th className="px-2 py-3 font-medium">Status</th><th className="px-2 py-3 font-medium">Actions</th></tr></thead>
            <tbody>{staff.map((member) => <tr key={member.email} className="border-b border-border/60 last:border-0"><td className="px-2 py-3 font-medium text-foreground">{member.name}</td><td className="px-2 py-3 text-muted-foreground">{member.role}</td><td className="px-2 py-3 text-muted-foreground">{member.department}</td><td className="px-2 py-3 text-muted-foreground">{member.phone}</td><td className="px-2 py-3 text-muted-foreground">{member.email}</td><td className="px-2 py-3"><span className={`rounded-full px-2 py-1 text-xs font-medium ${member.status === "Active" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{member.status}</span></td><td className="px-2 py-3"><div className="flex gap-1"><button type="button" title="Edit staff" className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"><Edit3 size={15} /></button><button type="button" title="Disable staff" className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"><LockKeyhole size={15} /></button><button type="button" title="Remove staff" className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-destructive"><Trash2 size={15} /></button></div></td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="card-soft space-y-4">
        <div><h2 className="font-bold text-foreground flex items-center gap-2"><UserCog size={18} /> Roles &amp; Permissions</h2><p className="mt-1 text-xs text-muted-foreground">Permission assignments are prepared for backend configuration.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{["Administrator", "Doctor", "Technician", "Receptionist"].map((role) => <button type="button" key={role} className="rounded-lg border border-border bg-background px-4 py-3 text-left text-sm font-medium text-foreground hover:border-primary/50"><span className="block">{role}</span><span className="mt-1 block text-xs font-normal text-muted-foreground">Configure access</span></button>)}</div>
        <div className="flex flex-wrap gap-2">{permissions.map((permission) => <span key={permission} className="rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground">{permission}</span>)}</div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="card-soft space-y-4"><h2 className="font-bold text-foreground flex items-center gap-2"><Globe2 size={18} /> System Settings</h2>
          <SettingRow title="Language" description="Default language for hospital staff"><select defaultValue="English" className={selectClass}><option>English</option><option>Hindi</option></select></SettingRow>
          <SettingRow title="Time Zone" description="Used for clinical records and activity logs"><select defaultValue="Asia/Kolkata (IST)" className={selectClass}><option>Asia/Kolkata (IST)</option><option>UTC</option></select></SettingRow>
          <SettingRow title="Date Format" description="Display format across the administration panel"><select defaultValue="DD/MM/YYYY" className={selectClass}><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option></select></SettingRow>
          <SettingRow title="Notification Preferences" description="Receive system and operational alerts"><Toggle on={notifications} onToggle={() => setNotifications(!notifications)} /></SettingRow>
          <SettingRow title="Theme" description="Current application appearance"><select defaultValue="System default" className={selectClass}><option>System default</option><option>Light</option><option>Dark</option></select></SettingRow>
          <SettingRow title="Auto Logout Time" description="Sign out inactive staff after 30 minutes"><Toggle on={autoLogout} onToggle={() => setAutoLogout(!autoLogout)} /></SettingRow>
        </section>

        <section className="card-soft space-y-4"><h2 className="font-bold text-foreground flex items-center gap-2"><Bluetooth size={18} /> Device Settings</h2>
          <SettingRow title="Default Device" description="Preferred device for new vision tests"><select defaultValue="FOC-Tracker v2" className={selectClass}><option>FOC-Tracker v2</option><option>Choose when starting test</option></select></SettingRow>
          <SettingRow title="Camera Preferences" description="Enable camera guidance for supported devices"><Toggle on={cameraEnabled} onToggle={() => setCameraEnabled(!cameraEnabled)} /></SettingRow>
          <SettingRow title="Calibration Defaults" description="Preset used before device calibration"><button type="button" className={`${actionClass} bg-muted text-foreground`}>Configure</button></SettingRow>
          <SettingRow title="Therapy Defaults" description="Default settings for new therapy plans"><button type="button" className={`${actionClass} bg-muted text-foreground`}>Configure</button></SettingRow>
          <SettingRow title="Device Timeout" description="Disconnect inactive devices automatically"><select defaultValue="15 minutes" className={selectClass}><option>15 minutes</option><option>30 minutes</option><option>Never</option></select></SettingRow>
          <SettingRow title="Auto-Connect" description="Connect to the selected device automatically"><Toggle on={autoConnect} onToggle={() => setAutoConnect(!autoConnect)} /></SettingRow>
        </section>
      </div>

      <section className="card-soft space-y-4"><h2 className="font-bold text-foreground flex items-center gap-2"><Shield size={18} /> Backup &amp; Security</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[{ icon: Clock3, title: "Data Backup", description: "Configure and review protected backups" }, { icon: Shield, title: "Audit Logs", description: "Review administrative activity" }, { icon: Laptop, title: "Login History", description: "View recent account sign-ins" }, { icon: KeyRound, title: "Password Change", description: "Update administrator credentials" }, { icon: LockKeyhole, title: "Two-Factor Authentication", description: "Add a second sign-in verification" }, { icon: Users, title: "Session Management", description: "Review and end active sessions" }].map(({ icon: Icon, title, description }) => <button type="button" key={title} className="rounded-lg border border-border bg-background p-4 text-left hover:border-primary/50"><Icon size={18} className="mb-3 text-primary" /><p className="text-sm font-medium text-foreground">{title}</p><p className="mt-1 text-xs text-muted-foreground">{description}</p></button>)}
        </div>
        <SettingRow title="Two-Factor Authentication" description="Require additional verification for administrator sign-in"><Toggle on={twoFactor} onToggle={() => setTwoFactor(!twoFactor)} /></SettingRow>
      </section>

      <section className="card-soft"><h2 className="font-bold text-foreground flex items-center gap-2 mb-4"><HelpCircle size={18} /> Support</h2><div className="grid gap-2 sm:grid-cols-2">{["Help Center", "Contact Support", "Privacy Policy", "Terms of Service"].map((item) => <button type="button" key={item} className="rounded-lg px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">{item}</button>)}</div></section>
    </motion.div>
  );
}
