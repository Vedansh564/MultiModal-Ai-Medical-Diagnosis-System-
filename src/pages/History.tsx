import React, { useEffect, useState } from "react";
import { collection, query, orderBy, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { format } from "date-fns";
import { Brain, Scan, Eye, Activity, Database, ChevronRight, Search } from "lucide-react";

// Components
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface Report {
  id: string;
  diseaseType: string;
  diagnosis: string;
  confidence: number;
  severity?: string;
  symptoms?: string;
  createdAt: { seconds: number; nanoseconds: number };
}

const TYPE_ICONS: Record<string, React.FC<React.SVGProps<SVGSVGElement>>> = {
  "Brain Tumor": Brain,
  "Melanoma": Scan,
  "Diabetic Retinopathy": Eye,
  "Pneumonia": Activity,
};

export default function History() {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!user) return;
    
    // Since Firebase Rules require proper indexes/eval for where clauses, 
    // and we store in a subcollection, it implicitly scopes to the user.
    const fetchReports = async () => {
      try {
        const q = query(
          collection(db, "users", user.uid, "reports"),
          orderBy("createdAt", "desc")
        );
        const querySnapshot = await getDocs(q);
        const fetched = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Report[];
        setReports(fetched);
      } catch (err) {
        console.error("Error fetching reports:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [user]);

  const filteredReports = reports.filter(r => 
    r.diagnosis.toLowerCase().includes(searchQuery.toLowerCase()) || 
    r.diseaseType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col gap-6 p-6 overflow-hidden w-full h-full max-w-none">
      <div className="flex items-center justify-between shrink-0">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <span className="w-1.5 h-4 bg-teal-500 rounded-full"></span>
          PATIENT HISTORY
        </h2>
        <div className="relative w-full sm:w-72">
           <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
           <Input 
             placeholder="Search diagnosis..." 
             className="pl-9 h-10 border-slate-200 bg-white shadow-sm rounded-xl focus:ring-blue-500"
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
           />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex-1 overflow-hidden flex flex-col">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-400 mb-4"></div>
            <span className="text-[10px] font-bold uppercase tracking-widest">Loading records...</span>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center bg-slate-50">
            <Database className="w-12 h-12 mb-4 text-slate-300" />
            <h3 className="text-sm font-bold text-slate-600 mb-1">No Records Found</h3>
            <p className="text-xs">You haven't run any diagnostic analyses yet.</p>
          </div>
        ) : (
          <div className="overflow-y-auto w-full h-full">
            <table className="w-full text-left border-collapse min-w-max">
              <thead className="sticky top-0 bg-white z-10 shadow-sm">
                <tr className="border-b border-slate-100 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6">Scan Type</th>
                  <th className="py-4 px-6">Diagnostic Overview</th>
                  <th className="py-4 px-6">Confidence</th>
                  <th className="py-4 px-6">Severity</th>
                  <th className="py-4 px-6"></th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {filteredReports.map((report) => {
                  const Icon = TYPE_ICONS[report.diseaseType] || Activity;
                  const date = new Date(report.createdAt.seconds * 1000);
                  
                  return (
                    <tr key={report.id} className="border-b border-slate-100/80 last:border-0 hover:bg-slate-50/80 transition-colors group">
                      <td className="py-4 px-6 text-slate-600 font-medium">
                        {format(date, "MMM d, yyyy")}
                        <span className="block text-[10px] font-bold text-slate-400 tracking-wider mt-1">{format(date, "h:mm a")}</span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                           <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-slate-500">
                              <Icon className="w-4 h-4" />
                           </div>
                           <span className="font-bold uppercase tracking-tighter text-slate-700">{report.diseaseType}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-900 max-w-xs truncate">
                        {report.diagnosis}
                      </td>
                      <td className="py-4 px-6">
                        <Badge variant="outline" className={`
                          ${report.confidence > 0.9 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                            report.confidence > 0.7 ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            'bg-amber-50 text-amber-700 border-amber-200'}
                          text-[10px] font-bold tracking-wider rounded
                        `}>
                          {(report.confidence * 100).toFixed(1)}%
                        </Badge>
                      </td>
                      <td className="py-4 px-6">
                        {report.severity ? (
                           <span className="text-[10px] font-bold tracking-wider uppercase text-slate-600">{report.severity}</span>
                        ) : (
                           <span className="text-slate-300">-</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                         <button className="p-2 text-slate-400 hover:text-blue-600 bg-slate-50 hover:bg-blue-50 rounded-xl transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 border border-slate-100 hover:border-blue-100">
                           <ChevronRight className="w-4 h-4" />
                         </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
