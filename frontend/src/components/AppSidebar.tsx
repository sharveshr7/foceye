import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Gamepad2, Eye, Target, FileText, Users,
  Sparkles, Cpu, Settings, User, Bluetooth, ChevronLeft, ChevronRight
} from "lucide-react";

const menuItems = [
  { id: "dashboard", icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { id: "patients", icon: Users, label: "Patients", path: "/patients" },
  { id: "vision-test", icon: Eye, label: "Vision Test", path: "/vision-test" },
  { id: "therapy", icon: Gamepad2, label: "Therapy Sessions", path: "/mode-selection" },
  { id: "calibration", icon: Target, label: "Calibration", path: "/calibration" },
  { id: "reports", icon: FileText, label: "Analytics & Reports", path: "/analytics" },
  { id: "insights", icon: Sparkles, label: "AI Insights", path: "/ai-insights" },
  { id: "device", icon: Cpu, label: "Smart Device", path: "/device" },
  { id: "settings", icon: Settings, label: "Hospital Administration", path: "/settings" },
  { id: "profile", icon: User, label: "Patient Clinical Record", path: "/profile" },
];

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div
      className={`h-screen bg-card border-r border-border flex flex-col fixed left-0 top-0 z-30 transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center flex-shrink-0">
          <Eye className="w-5 h-5 text-primary-foreground" />
        </div>
        {!collapsed && (
          <span className="text-2xl font-bold tracking-tight text-foreground">FOCEYE</span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1" aria-label="Main Navigation">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              aria-current={isActive ? "page" : undefined}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? "bg-sidebar-accent text-primary font-bold shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <item.icon size={20} className={`flex-shrink-0 transition-transform group-hover:scale-110 ${isActive ? "text-primary" : ""}`} />
              {!collapsed && <span className="text-sm tracking-wide">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Device status */}
      <div className="px-4 pb-4">
        <div className={`bg-muted/50 rounded-2xl p-4 border border-white/5 ${collapsed ? "px-3" : ""}`} aria-label="Device Status">
          <div className="flex items-center justify-between mb-2">
            {!collapsed && (
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Linked Device</span>
            )}
            <Bluetooth size={14} className="text-primary" />
          </div>
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              <span className="text-xs font-bold text-foreground">FOC-Tracker v2</span>
            </div>
          )}
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        className="absolute -right-3 top-20 w-6 h-6 bg-card border border-border rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground shadow-soft transition-transform hover:scale-110"
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>
    </div>
  );
}
