import React, { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Thermometer, Waves, Droplet, Activity, Server, ArrowRightLeft } from 'lucide-react';

const INITIAL_WORKLOADS = [
  { id: 1, name: "Batch Data Processing", status: "Running" },
  { id: 2, name: "ML Model Training", status: "Running" },
  { id: 3, name: "Real-time API", status: "Running" },
];

const Card = ({ title, value, icon: Icon, valueColor = "text-slate-100", subtitle, rightAlignValue = false }) => (
  <div className="bg-navy-800/80 backdrop-blur-md border border-navy-700/50 p-6 rounded-2xl flex flex-col justify-between hover:bg-navy-800 transition-colors duration-300 shadow-lg shadow-black/20 group">
    <div className="flex justify-between items-start mb-4">
      <h3 className="text-slate-400 text-xs md:text-sm font-semibold uppercase tracking-wider">{title}</h3>
      <div className="p-2 bg-navy-900/50 rounded-lg group-hover:bg-navy-700 transition-colors">
        <Icon size={20} className={valueColor.replace('text-', 'text-').split(' ')[0]} />
      </div>
    </div>
    <div className={rightAlignValue ? "text-right" : ""}>
      <div className={`text-3xl md:text-4xl font-light ${valueColor}`}>{value}</div>
      {subtitle && <div className="text-xs md:text-sm mt-1 text-slate-500 font-medium">{subtitle}</div>}
    </div>
  </div>
);

export default function App() {
  const [data, setData] = useState(Array.from({ length: 30 }, (_, i) => ({
    time: i,
    temp: 26,
    flowRate: 50
  })));
  const [temp, setTemp] = useState(26);
  const [flowRate, setFlowRate] = useState(50);
  const [activeLoop, setActiveLoop] = useState("Municipal Freshwater");
  const [waterSaved, setWaterSaved] = useState(1250);
  const [workloads, setWorkloads] = useState(INITIAL_WORKLOADS);
  const [logs, setLogs] = useState([
    "[SYSTEM] AquaShift EdgeSense Initialized...",
    "[SYSTEM] Connection to AquaLedger established."
  ]);
  
  const tickRef = useRef(30);
  const terminalRef = useRef(null);

  // Auto scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTemp(prev => {
        let change = (Math.random() * 4) - 2;
        if (Math.random() > 0.75) {
           change = prev < 30 ? 4 : -4; // Force spikes occasionally
        }
        let nextTemp = prev + change;
        if (nextTemp < 25) nextTemp = 25 + Math.random() * 2;
        if (nextTemp > 35) nextTemp = 35 - Math.random() * 2;
        return Number(nextTemp.toFixed(1));
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    tickRef.current += 1;
    let nextFlow = flowRate;
    let nextLoop = activeLoop;
    let nextWorkloads = [...workloads];

    if (temp > 30) {
      nextLoop = "Greywater Loop";
      nextFlow = 80 + Math.random() * 20; 
      
      const runningIdx = nextWorkloads.findIndex(w => w.status === "Running" && w.name !== "Real-time API");
      if (runningIdx !== -1) {
        nextWorkloads[runningIdx].status = "Shifted to Night Hours";
        setWaterSaved(prev => prev + 50);
        setLogs(prev => [...prev, `[AI-SCHEDULER] Auto-scaling activated. Workload '${nextWorkloads[runningIdx].name}' shifted.`]);
        const txHash = Math.random().toString(16).slice(2, 10);
        setTimeout(() => {
          setLogs(prev => [...prev, `[BLOCKCHAIN] Water Credit Minted - Polygon Tx: 0x${txHash} (+50L)`]);
        }, 500);
      }
    } else if (temp < 28) {
      nextLoop = "Municipal Freshwater";
      nextFlow = 40 + Math.random() * 20; 
      
      const shiftedIdx = nextWorkloads.findIndex(w => w.status === "Shifted to Night Hours");
      if (shiftedIdx !== -1) {
        nextWorkloads[shiftedIdx].status = "Running";
        setLogs(prev => [...prev, `[AI-SCHEDULER] Thermal baseline achieved. Resuming '${nextWorkloads[shiftedIdx].name}'.`]);
      }
    } else {
      nextFlow = nextLoop === "Greywater Loop" ? 80 + Math.random() * 10 : 40 + Math.random() * 10;
    }

    setFlowRate(nextFlow);
    setActiveLoop(nextLoop);
    setWorkloads(nextWorkloads);

    setData(prev => {
      const newArr = [...prev.slice(1), {
        time: tickRef.current,
        temp: temp,
        flowRate: Number(nextFlow.toFixed(1))
      }];
      return newArr;
    });

  }, [temp]);

  return (
    <div className="min-h-screen bg-navy-900 text-slate-100 p-4 md:p-8 selection:bg-cyan-500/30">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 bg-navy-800/40 p-5 rounded-2xl border border-navy-700 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-400/10 border border-cyan-400/30 flex items-center justify-center shadow-[0_0_15px_rgba(0,210,255,0.2)]">
              <Droplet className="text-cyan-400 drop-shadow-[0_0_8px_rgba(0,210,255,0.8)]" size={24} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                AquaShift
              </h1>
              <div className="text-xs text-slate-400 font-medium tracking-wide">EDGE INTELLIGENCE PLATFORM</div>
            </div>
          </div>
          <div className="flex items-center gap-3 px-5 py-2.5 bg-navy-950/80 rounded-full border border-navy-700 shadow-inner">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span className="text-emerald-500 font-semibold text-sm tracking-wide shadow-emerald-500/20">System Online</span>
          </div>
        </header>

        {/* Top Row: KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card 
            title="Rack Temp" 
            value={`${temp.toFixed(1)}°C`} 
            icon={Thermometer} 
            valueColor={temp >= 30 ? "text-orange-400" : "text-slate-100"}
            subtitle={temp >= 30 ? "High Load Detected" : "Optimal"}
          />
          <Card 
            title="Cooling Flow Rate" 
            value={`${flowRate.toFixed(1)}`} 
            icon={Waves} 
            valueColor="text-cyan-400"
            subtitle="Liters / min"
          />
          <Card 
            title="Active Loop" 
            value={activeLoop === "Municipal Freshwater" ? "Municipal" : "Greywater"} 
            icon={ArrowRightLeft} 
            valueColor={activeLoop === "Municipal Freshwater" ? "text-orange-400" : "text-cyan-400"}
            subtitle={activeLoop === "Municipal Freshwater" ? "Municipal Freshwater" : "Greywater Loop"}
          />
          <Card 
            title="Total Water Saved" 
            value={`${waterSaved.toLocaleString()}L`} 
            icon={Droplet} 
            valueColor="text-emerald-400"
            subtitle="Lifetime Impact"
          />
        </div>

        {/* Middle Row: Charts & AI Scheduler */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-navy-800/80 backdrop-blur-md border border-navy-700/50 p-6 rounded-2xl shadow-lg group">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-3">
                <div className="p-1.5 bg-cyan-400/10 rounded-md"><Activity size={18} className="text-cyan-400" /></div>
                EdgeSense Telemetry
              </h2>
              <div className="flex gap-4 text-xs font-semibold">
                <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_5px_rgba(0,210,255,0.8)]"></span> Temp (°C)</div>
                <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]"></span> Flow Rate</div>
              </div>
            </div>
            
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E2B4D" vertical={false} />
                  <XAxis dataKey="time" stroke="#4B5563" tick={{fill: '#64748b', fontSize: 11}} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="left" stroke="#00d2ff" tick={{fill: '#64748b', fontSize: 11}} domain={[20, 45]} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="right" orientation="right" stroke="#10b981" tick={{fill: '#64748b', fontSize: 11}} domain={[0, 150]} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(10, 17, 40, 0.95)', border: '1px solid #1E2B4D', borderRadius: '12px', backdropFilter: 'blur(8px)' }}
                    itemStyle={{ color: '#E5E7EB', fontWeight: 500 }}
                  />
                  <Line yAxisId="left" type="monotone" dataKey="temp" stroke="#00d2ff" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: "#00d2ff", stroke: "#0A1128", strokeWidth: 4 }} name="Temp (°C)" isAnimationActive={false} />
                  <Line yAxisId="right" type="monotone" dataKey="flowRate" stroke="#10b981" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: "#10b981", stroke: "#0A1128", strokeWidth: 4 }} name="Flow (L/min)" isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-navy-800/80 backdrop-blur-md border border-navy-700/50 p-6 rounded-2xl shadow-lg flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-3">
                <div className="p-1.5 bg-emerald-400/10 rounded-md"><Server size={18} className="text-emerald-400" /></div>
                HydroCast AI
              </h2>
            </div>
            <div className="flex-1 flex flex-col gap-3">
              {workloads.map(w => (
                <div key={w.id} className="p-4 bg-navy-900/60 rounded-xl border border-navy-700/50 hover:border-navy-600 transition-colors shadow-inner flex justify-between items-center group/item">
                  <div className="text-slate-200 font-medium text-sm group-hover/item:text-white transition-colors">{w.name}</div>
                  <div className={`text-xs font-semibold flex items-center gap-2 ${w.status === 'Running' ? 'text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-md' : 'text-orange-400 bg-orange-400/10 px-2.5 py-1 rounded-md'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${w.status === 'Running' ? 'bg-emerald-400 animate-pulse' : 'bg-orange-400'}`}></span>
                    {w.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Row: Terminal */}
        <div className="bg-[#050B14] border border-navy-700 p-6 rounded-2xl shadow-2xl font-mono relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-emerald-500 to-cyan-500 opacity-80 group-hover:opacity-100 transition-opacity"></div>
          
          <div className="flex justify-between items-center mb-4">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <div className="text-xs text-slate-500 font-medium tracking-widest flex items-center gap-2">
              AQUALEDGER AUDIT TRAIL
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-cyan-400/10 text-cyan-400 border border-cyan-400/20">LIVE</span>
            </div>
          </div>

          <div 
            ref={terminalRef}
            className="h-44 overflow-y-auto space-y-2.5 text-xs md:text-sm scroll-smooth pr-2"
          >
            {logs.map((log, i) => (
              <div key={i} className={`flex gap-3 leading-relaxed ${
                log.includes('[BLOCKCHAIN]') ? 'text-cyan-300 drop-shadow-[0_0_2px_rgba(0,210,255,0.4)]' : 
                log.includes('[AI-SCHEDULER]') ? 'text-emerald-300' : 
                'text-slate-400'
              }`}>
                <span className="text-slate-600 select-none">{'>'}</span> 
                <span className="tracking-wide break-words">{log}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
