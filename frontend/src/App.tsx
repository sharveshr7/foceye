import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Suspense, lazy } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "./components/AppLayout";
import { LoadingScreen } from "./components/LoadingScreen";
import { PatientProvider } from "./contexts/PatientContext";

// Lazy load pages for performance
const Welcome = lazy(() => import("./pages/Welcome"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Profile = lazy(() => import("./pages/Profile"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const TherapySelection = lazy(() => import("./pages/TherapySelection"));
const DeviceDashboard = lazy(() => import("./pages/DeviceDashboard"));
const Calibration = lazy(() => import("./pages/Calibration"));
const AIInsights = lazy(() => import("./pages/AIInsights"));
const TherapySession = lazy(() => import("./pages/TherapySession"));
const Patients = lazy(() => import("./pages/Patients"));
const VisionTest = lazy(() => import("./pages/VisionTest"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <PatientProvider><BrowserRouter>
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            <Route path="/" element={<Welcome />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/patients" element={<Patients />} />
              <Route path="/mode-selection" element={<TherapySelection />} />
              <Route path="/therapy-session" element={<TherapySession />} />
              <Route path="/device" element={<DeviceDashboard />} />
              <Route path="/vision-test" element={<VisionTest />} />
              <Route path="/calibration" element={<Calibration />} />
              <Route path="/ai-insights" element={<AIInsights />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter></PatientProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
