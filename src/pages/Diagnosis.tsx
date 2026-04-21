import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, CheckCircle2, AlertTriangle, Loader2, Brain, Activity, Eye, Scan, Image as ImageIcon } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { db } from "../firebase";
import { doc, setDoc } from "firebase/firestore";
import { analyzeMedicalImage, DiagnosisResult } from "../services/aiService";

const DISEASES = [
  { id: "Brain Tumor", label: "Brain Tumor", icon: Brain },
  { id: "Melanoma", label: "Melanoma", icon: Scan },
  { id: "Diabetic Retinopathy", label: "Retinopathy", icon: Eye },
  { id: "Pneumonia", label: "Pneumonia", icon: Activity },
];

export default function Diagnosis() {
  const { user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [diseaseType, setDiseaseType] = useState<string>("Brain Tumor");
  const [symptoms, setSymptoms] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedInfo = acceptedFiles[0];
      setFile(selectedInfo);
      setPreviewUrl(URL.createObjectURL(selectedInfo));
      setResult(null);
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg'] },
    maxFiles: 1
  } as any);

  const uploadAndAnalyze = async () => {
    if (!file || !user) return;
    setLoading(true);
    setError(null);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = (reader.result as string).split(',')[1];
        try {
          const aiResult = await analyzeMedicalImage(base64String, file.type, diseaseType, symptoms);
          setResult(aiResult);
          
          const reportId = crypto.randomUUID();
          await setDoc(doc(db, "users", user.uid, "reports", reportId), {
            userId: user.uid,
            diseaseType: aiResult.diseaseType,
            diagnosis: aiResult.diagnosis,
            confidence: aiResult.confidence,
            severity: aiResult.severity || null,
            symptoms: symptoms || null,
            reasoning: aiResult.reasoning,
            createdAt: new Date()
          });

        } catch (err: any) {
          console.error("Analysis Failed:", err);
          setError(err.message || "Failed to analyze image");
        } finally {
          setLoading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred.");
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex gap-6 p-6 h-full overflow-hidden w-full max-w-none">
      {/* Left Column - Input parameters */}
      <div className="w-1/3 flex flex-col gap-6 shrink-0 h-full overflow-y-auto pr-2 pb-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex-shrink-0">
          <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
            <span className="w-1.5 h-4 bg-blue-600 rounded-full"></span>
            DIAGNOSIS PARAMETERS
          </h2>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {DISEASES.map(d => (
              <button
                key={d.id}
                onClick={() => setDiseaseType(d.id)}
                className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all ${
                  diseaseType === d.id 
                    ? 'border-2 border-blue-100 bg-blue-50 text-blue-700' 
                    : 'border border-slate-100 hover:bg-slate-50 text-slate-500'
                }`}
              >
                <d.icon className="w-6 h-6 mb-1" />
                <span className="text-[11px] font-bold uppercase tracking-tighter">{d.label}</span>
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div 
              {...getRootProps()} 
              className={`border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center transition-colors cursor-pointer ${
                isDragActive ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 hover:bg-blue-50/30'
              }`}
            >
              <input {...getInputProps()} />
              {previewUrl ? (
                 <div className="text-center font-medium text-slate-600 text-sm flex flex-col items-center">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                    Image Selected For Extration
                    <p className="text-[10px] text-slate-400 mt-1 uppercase">Click to change</p>
                 </div>
              ) : (
                <>
                  <UploadCloud className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-xs font-semibold text-slate-600 uppercase">UPLOAD {diseaseType} SCAN</p>
                  <p className="text-[10px] text-slate-400 mt-1">DICOM, PNG, or JPG format</p>
                </>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Clinical Symptoms (Optional)</label>
              <textarea 
                className="w-full rounded-xl border border-slate-200 bg-slate-50 text-sm p-3 focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none" 
                placeholder="Describe observed symptoms, duration, and patient history..."
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
              />
            </div>

            <button 
              onClick={uploadAndAnalyze}
              disabled={!file || loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-200 transition-all uppercase text-xs tracking-widest disabled:opacity-50 disabled:shadow-none"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                   <Loader2 className="w-4 h-4 animate-spin" />
                   Processing...
                </div>
              ) : (
                "Execute ML Analysis"
              )}
            </button>
            {error && (
              <div className="p-3 rounded-xl bg-red-50 text-red-500 text-xs font-medium border border-red-100 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-900 rounded-xl p-5 text-white flex-1 overflow-y-auto shadow-xl mt-auto border border-slate-800">
          <h3 className="text-[10px] font-bold text-blue-400 mb-3 tracking-widest">SYSTEM CONSOLE</h3>
          <div className="font-mono text-[10px] space-y-1.5 opacity-80 break-words">
            <p><span className="text-green-400">[INFO]</span> Initializing Gemini Vision pipeline...</p>
            {loading && (
              <>
                <p><span className="text-blue-400">[PROC]</span> Encoding medical scan tensors.</p>
                <p><span className="text-blue-400">[PROC]</span> Extracting multimodal fusion vectors.</p>
                <p className="animate-pulse text-yellow-400 mt-2"><span>[RUN]</span> Inference engine active. Awaiting resolution.</p>
              </>
            )}
            {result && <p><span className="text-emerald-400">[OK]</span> Inference complete. Rendering insights.</p>}
          </div>
        </div>
      </div>

      {/* Right Column - Results */}
      <div className="flex-1 flex flex-col gap-6 h-full overflow-y-auto pb-6 pr-2">
        {!result ? (
          <div className="h-full border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 p-8 bg-slate-50">
             <Scan className="w-16 h-16 mb-4 text-slate-300" strokeWidth={1} />
             <h3 className="text-xl font-medium text-slate-600 mb-2">Awaiting Image Input</h3>
             <p className="text-center max-w-sm text-sm">Upload a scan and execute the parameters to generate high-fidelity multimodal diagnostic reasoning.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-full min-h-[600px]">
             {/* Visualizer Block */}
             <div className="col-span-1 xl:col-span-2 flex flex-col gap-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 uppercase">
                      <span className="w-1.5 h-4 bg-teal-500 rounded-full"></span>
                      Diagnostic Source Visualization
                    </h2>
                    <span className="px-2 py-1 bg-teal-50 text-teal-700 text-[10px] font-bold rounded uppercase tracking-wider">Multi-Modal Inference</span>
                  </div>
                  <div className="flex-1 relative rounded-xl overflow-hidden bg-slate-900 border border-slate-800 isolate flex items-center justify-center">
                    {previewUrl && (
                       <>
                         <img src={previewUrl} className="w-full h-full object-contain mix-blend-screen opacity-90 p-4" alt="Analysis Source" />
                         <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 via-teal-500/10 to-transparent mix-blend-overlay"></div>
                       </>
                    )}
                    <div className="absolute top-4 left-4 p-3 bg-black/60 backdrop-blur-md rounded-lg border border-white/10 text-white z-10">
                      <p className="text-[10px] font-bold uppercase opacity-60 mb-1">Target Analysis</p>
                      <p className="text-xs font-medium">{result.diseaseType}</p>
                    </div>
                    <div className="absolute bottom-4 right-4 flex gap-2 z-10">
                      <div className="px-3 py-1.5 bg-black/60 backdrop-blur-md rounded border border-white/10 text-white text-[10px] font-bold tracking-wider">
                         {(result.confidence * 100).toFixed(1)}% CONFIDENCE
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 p-4 bg-amber-50/50 border border-amber-200/50 rounded-xl">
                      <p className="text-[10px] font-semibold text-amber-700 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                        <AlertTriangle className="w-3 h-3" />
                         Clinical Disclaimer
                      </p>
                      <p className="text-xs text-amber-900/80 leading-relaxed italic">{result.disclaimer}</p>
                  </div>
                </div>
             </div>

             {/* Stats & Reasoning Block */}
             <div className="col-span-1 flex flex-col gap-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 shrink-0">
                  <h2 className="text-[10px] font-bold text-slate-400 mb-4 tracking-widest uppercase">PREDICTION</h2>
                  <div className="flex flex-col items-center text-center py-2">
                    {result.confidence > 0.85 && <span className="text-[10px] font-bold text-red-500 bg-red-50 px-3 py-1 rounded-full mb-3 tracking-widest uppercase">HIGH PROBABILITY</span>}
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">{result.diagnosis}</h3>
                    <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mt-2">Analysis Score</p>
                    <div className="mt-2 text-4xl font-black text-blue-600">{(result.confidence * 100).toFixed(1)}%</div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full mt-6 overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full" style={{width: `${result.confidence * 100}%`}}></div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex-1 flex flex-col overflow-y-auto">
                  <h2 className="text-[10px] font-bold text-slate-400 mb-4 tracking-widest uppercase mt-1">AI STRUCTURAL CLASSIFICATION</h2>
                  <div className="space-y-4">
                    {result.severity && (
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Severity</span>
                        <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded uppercase tracking-wider">{result.severity}</span>
                      </div>
                    )}
                    
                    <div className="pt-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-3">Reasoning Vectors</p>
                      <ul className="space-y-3">
                         {result.reasoning.map((r, i) => (
                           <li key={i} className="text-xs text-slate-600 leading-relaxed border-l-2 border-blue-500 pl-3">
                              {r}
                           </li>
                         ))}
                      </ul>
                    </div>
                  </div>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
