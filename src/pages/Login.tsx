import { useAuth } from "../contexts/AuthContext";
import { Activity, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Login() {
  const { login } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white border border-slate-100">
        <div className="p-12 flex flex-col justify-center">
          <div className="mb-10">
            <div className="inline-flex items-center space-x-3 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
              <Activity className="w-4 h-4" />
              <span>Next-Gen Medical AI</span>
            </div>
            <h1 className="text-4xl font-bold text-slate-900 leading-tight mb-4 tracking-tight">
              Clinical Intelligence,<br />Instantly.
            </h1>
            <p className="text-slate-500 text-lg">
              Securely authenticate to access multi-modal AI diagnostic models for Brain MRI, Skin Lesions, Diabetic Retinopathy, and Pneumonia detection.
            </p>
          </div>

          <div className="space-y-4 mb-10">
            {[
              { icon: Zap, text: "Zero-shot Multimodal Analysis" },
              { icon: ShieldCheck, text: "HIPAA-grade Firebase Security Rules" }
            ].map((item, i) => (
              <div key={i} className="flex items-center space-x-3 text-slate-700">
                <item.icon className="w-5 h-5 text-emerald-500" />
                <span className="font-medium">{item.text}</span>
              </div>
            ))}
          </div>

          <Button 
            onClick={login} 
            size="lg"
            className="w-full sm:w-auto h-14 px-8 text-base shadow-lg shadow-blue-500/20"
          >
            Authenticate with Google Provider
          </Button>
          <p className="mt-4 text-xs text-slate-400 text-center sm:text-left">
            Strictly for authorized medical personnel only.
          </p>
        </div>
        
        <div className="bg-slate-900 hidden md:flex items-center justify-center p-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 opacity-50 Mix-blend-overlay"></div>
          <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/medical/1000/1000')] opacity-20 bg-cover bg-center mix-blend-luminosity"></div>
          
          <div className="relative z-10 glass-panel bg-white/10 backdrop-blur-3xl border border-white/20 p-8 rounded-2xl w-full max-w-sm">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center border border-blue-500/30">
                <Activity className="text-blue-400 w-6 h-6" />
              </div>
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-semibold rounded-full border border-emerald-500/30">
                SYSTEM ONLINE
              </span>
            </div>
            <h3 className="text-white text-xl font-medium mb-2">Diagnostic Engine Ready</h3>
            <div className="space-y-2 mt-4">
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-[85%] rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
              </div>
              <div className="flex justify-between text-xs text-slate-400 font-mono mt-1">
                <span>Model Load</span>
                <span>85%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
