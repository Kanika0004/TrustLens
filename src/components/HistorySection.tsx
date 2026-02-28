import { useEffect, useState } from 'react';
import { CheckCircle, AlertTriangle, XCircle, Clock, ArrowRight } from 'lucide-react';

const HistorySection = () => {
  const [items, setItems] = useState<Array<{
    id: string;
    created_at: string;
    file_name: string;
    trust_score?: number;
    verdict?: string;
    confidence?: string;
    summary?: string;
  }>>([]);
  const [loading, setLoading] = useState(false);
  const apiBase = 'http://localhost:8000/api/v1';

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setLoading(true);
      try {
        const resp = await fetch(`${apiBase}/history?limit=10`);
        if (resp.ok) {
          const data = await resp.json();
          if (alive && Array.isArray(data)) {
            setItems(data);
          }
        }
      } catch {
        setItems(prev => prev);
      } finally {
        if (alive) setLoading(false);
      }
    };
    run();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section id="history" className="py-20 bg-slate-950 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-display font-bold text-white mb-2">Recent Verifications</h2>
            <p className="text-slate-400">Track your verification history and audit logs.</p>
          </div>
          <button className="text-brand-400 hover:text-brand-300 font-medium flex items-center gap-2 transition-colors">
            View Full History <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid gap-4">
          {(loading
            ? Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={`s-${idx}`}
                  className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 animate-pulse h-20"
                />
              ))
            : items.map((item) => {
                const verdict = (item.verdict || '').toLowerCase();
                const status =
                  verdict.includes('manipulated') ? 'manipulated' :
                  verdict.includes('suspicious') ? 'suspicious' :
                  'authentic';
                const score = Math.round(item.trust_score ?? 0);
                const dateStr = item.created_at ? new Date(item.created_at).toLocaleString() : '';
                const type = (item.summary || '').includes('Image') ? 'Image' : 'Media';
                return (
                  <div 
                    key={item.id}
                    className="group bg-slate-900/50 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        status === 'authentic' ? 'bg-green-500/10 text-green-500' :
                        status === 'suspicious' ? 'bg-yellow-500/10 text-yellow-500' :
                        'bg-red-500/10 text-red-500'
                      }`}>
                        {status === 'authentic' ? <CheckCircle className="w-5 h-5" /> :
                         status === 'suspicious' ? <AlertTriangle className="w-5 h-5" /> :
                         <XCircle className="w-5 h-5" />}
                      </div>
                      <div>
                        <h4 className="text-white font-medium">{item.file_name}</h4>
                        <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {dateStr}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                          <span>{type}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 pl-14 sm:pl-0">
                      <div className="text-right">
                        <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Trust Score</div>
                        <div className={`font-display font-bold text-lg ${
                          score > 80 ? 'text-green-400' :
                          score > 50 ? 'text-yellow-400' :
                          'text-red-400'
                        }`}>
                          {score}%
                        </div>
                      </div>
                      <div className="h-8 w-px bg-slate-800 hidden sm:block"></div>
                      <a
                        href={`${apiBase}/history/${item.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-slate-400 hover:text-white font-medium px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors"
                      >
                        Details
                      </a>
                    </div>
                  </div>
                );
              }))}
        </div>
      </div>
    </section>
  );
};

export default HistorySection;
