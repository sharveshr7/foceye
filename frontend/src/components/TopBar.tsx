import { Battery, Bell, Search } from "lucide-react";
import { usePatient } from "@/contexts/PatientContext";

export function TopBar() {
  const { selectedPatient } = usePatient();
  return (
    <header className="flex justify-between items-center mb-8 gap-4 px-2 md:px-0">
      <div className="flex-1 max-w-md hidden lg:block">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
          <input
            type="text"
            placeholder="Search patients, therapy, reports..."
            className="w-full pl-10 pr-4 py-2.5 bg-card/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
            aria-label="Search"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4 ml-auto">
        {selectedPatient && <div className="hidden xl:block text-right"><p className="text-[10px] font-bold text-muted-foreground uppercase">Selected patient</p><p className="text-sm font-bold text-foreground">{selectedPatient.firstName} {selectedPatient.lastName}</p></div>}
        <button
          className="relative p-2.5 rounded-xl hover:bg-muted transition-colors bg-card/50 border border-border"
          aria-label="Notifications"
        >
          <Bell size={20} className="text-muted-foreground" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-secondary rounded-full" />
        </button>

        <div className="flex items-center gap-2 md:gap-3 bg-card/50 px-3 md:px-4 py-2 rounded-xl border border-border">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] font-bold text-muted-foreground uppercase leading-tight">Device</p>
            <p className="text-sm font-bold text-foreground">FOC-Tracker</p>
          </div>
          <div className="w-8 h-8 md:w-9 md:h-9 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            <Battery size={18} />
          </div>
        </div>

        <div
          className="w-10 h-10 md:w-11 md:h-11 bg-secondary rounded-xl border border-border shadow-soft overflow-hidden cursor-pointer hover:scale-105 transition-transform shrink-0"
          role="button"
          aria-label="User Profile"
        >
          <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Leo" alt="User Profile Avatar" className="w-full h-full" />
        </div>
      </div>
    </header>
  );
}
