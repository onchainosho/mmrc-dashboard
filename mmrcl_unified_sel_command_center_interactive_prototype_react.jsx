import React, { useMemo, useState } from "react";
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Leaf,
  FileChartColumn,
  Settings as SettingsIcon,
  Bell,
  AlertTriangle,
  MapPinned,
  HardHat,
  Timer,
  Upload,
  Search as SearchIcon,
  BadgeCheck,
} from "lucide-react";

// shadcn/ui components
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// recharts
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip as RTooltip,
} from "recharts";

/**
 * MMRCL Unified SEL Command Center – High-fidelity interactive prototype
 * Theme: Deep blue primary with green (safe), amber (warning), red (alert)
 * Layout: Fixed left sidebar + main content
 * Roles: MMRCL Official, General Consultant (Auditor), Contractor (L&T)
 */

const PRIMARY = "#0b3b86"; // deep metro blue
const GREEN = "#16a34a"; // compliance
const AMBER = "#f59e0b"; // warnings
const RED = "#dc2626"; // alerts

// --- Mock Data ---------------------------------------------------------------
const contractorBreakdown = [
  { name: "L&T Construction", short: "L&T", workers: 8500 },
  { name: "Reliance", short: "Reliance", workers: 6200 },
  { name: "J Kumar", short: "J Kumar", workers: 4300 },
  { name: "Afcons", short: "Afcons", workers: 2700 },
];

const ppeTrend7d = [
  { d: "D-6", v: 96 },
  { d: "D-5", v: 97 },
  { d: "D-4", v: 97.5 },
  { d: "D-3", v: 98 },
  { d: "D-2", v: 98.2 },
  { d: "D-1", v: 98.1 },
  { d: "Today", v: 98 },
];

const safetyAlerts = [
  {
    id: "AL-5007",
    type: "PPE Violation Detected",
    time: "21 Aug 2025, 10:42",
    location: "Line 11 – Zone C Gate 2",
    img: "https://images.unsplash.com/photo-1581090465946-1e7eab5b9a41?q=80&w=800&auto=format&fit=crop",
    note: "Worker without helmet in restricted area",
    bbox: { x: 58, y: 18, w: 28, h: 52 }, // % overlay box (mock)
    priority: "High",
  },
  {
    id: "AL-5008",
    type: "Unsafe Proximity to Crane",
    time: "21 Aug 2025, 10:10",
    location: "Line 11 – Depot North",
    img: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32b?q=80&w=800&auto=format&fit=crop",
    note: "Worker entered red zone during lift",
    bbox: { x: 32, y: 30, w: 40, h: 40 },
    priority: "Medium",
  },
  {
    id: "AL-5012",
    type: "Work Permit Expired",
    time: "21 Aug 2025, 09:20",
    location: "Station 11D",
    img: "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?q=80&w=800&auto=format&fit=crop",
    note: "Hot-work permit lapsed while task ongoing",
    bbox: { x: 12, y: 22, w: 30, h: 50 },
    priority: "High",
  },
];

const workPermits = [
  {
    id: "WP-10231",
    type: "Hot Work",
    site: "11C-Launching Yard",
    contractor: "L&T Construction",
    status: "Active",
    expiry: "2025-09-01",
    coords: { x: 62, y: 44 },
  },
  {
    id: "WP-10232",
    type: "Confined Space",
    site: "Station 11D",
    contractor: "Reliance",
    status: "Pending",
    expiry: "2025-08-24",
    coords: { x: 30, y: 60 },
  },
  {
    id: "WP-10245",
    type: "Electrical Isolation",
    site: "Tunnel TBM Shaft",
    contractor: "L&T Construction",
    status: "Active",
    expiry: "2025-09-11",
    coords: { x: 75, y: 35 },
  },
];

// 30 mock sites spread across an SVG map (values are percentage positions)
const sites = Array.from({ length: 30 }).map((_, i) => {
  const riskPick = i % 7 === 0 ? "red" : i % 5 === 0 ? "amber" : "green";
  const contractor = contractorBreakdown[i % contractorBreakdown.length].name;
  return {
    id: `S-${i + 1}`,
    name: `Site ${i + 1}`,
    x: 6 + (i * 3.1) % 88,
    y: 20 + (i * 7.3) % 60,
    risk: riskPick,
    workers: 80 + ((i * 37) % 420),
    alerts: (i % 4 === 0 ? 1 : 0) + (riskPick !== "green" ? 1 : 0),
    contractor,
  };
});

const lAndTSubs = ["L&T InfraSub A", "L&T InfraSub B"]; // sample subs

const workers = [
  {
    id: "WKR-90011",
    name: "Rahul Singh",
    contractor: "L&T Construction",
    site: "11C-Launching Yard",
    status: "Compliant",
    kyc: { aadhaar: "XXXX-XXXX-1122", dependents: 2, bank: "HDFC ****4831" },
    history: ["Coastal Road", "Metro Line 2A"],
    compliance: { insurance: "Active", training: ["PPE", "Hot-Work"], welfare: "Enrolled" },
  },
  {
    id: "WKR-90012",
    name: "Sanjana Tambe",
    contractor: "Reliance",
    site: "Station 11D",
    status: "Non-Compliant",
    kyc: { aadhaar: "XXXX-XXXX-8745", dependents: 1, bank: "SBI ****1029" },
    history: ["Metro Line 3"],
    compliance: { insurance: "Lapsed", training: ["Confined Space"], welfare: "Pending" },
  },
  {
    id: "WKR-90013",
    name: "Imran Khan",
    contractor: "L&T InfraSub A",
    site: "Tunnel TBM Shaft",
    status: "Compliant",
    kyc: { aadhaar: "XXXX-XXXX-5566", dependents: 3, bank: "ICICI ****7781" },
    history: ["Metro Line 7", "Navi Mumbai Metro"],
    compliance: { insurance: "Active", training: ["Electrical Safety"], welfare: "Enrolled" },
  },
  {
    id: "WKR-90014",
    name: "Vivek More",
    contractor: "J Kumar",
    site: "Depot North",
    status: "Compliant",
    kyc: { aadhaar: "XXXX-XXXX-9900", dependents: 0, bank: "Axis ****5310" },
    history: ["Highway Pkg 6"],
    compliance: { insurance: "Active", training: ["Crane Banksman"], welfare: "Enrolled" },
  },
  {
    id: "WKR-90015",
    name: "Priya Patil",
    contractor: "L&T InfraSub B",
    site: "Station 11B",
    status: "Compliant",
    kyc: { aadhaar: "XXXX-XXXX-2233", dependents: 2, bank: "Kotak ****8241" },
    history: ["Metro Line 6"],
    compliance: { insurance: "Active", training: ["PPE"], welfare: "Enrolled" },
  },
];

const envCertificates = [
  { id: "EC-3001", contractor: "L&T Construction", type: "CTE", expiry: "2025-09-05", status: "Valid" },
  { id: "EC-3002", contractor: "Reliance", type: "CTO", expiry: "2025-10-01", status: "Valid" },
  { id: "EC-3003", contractor: "J Kumar", type: "AQI", expiry: "2025-08-25", status: "Due Soon" },
  { id: "EC-3004", contractor: "Afcons", type: "CTE", expiry: "2025-12-20", status: "Valid" },
  { id: "EC-3005", contractor: "L&T InfraSub A", type: "CTO", expiry: "2025-08-28", status: "Due Soon" },
];

// --- Helpers ----------------------------------------------------------------
const formatNumber = (n) => n.toLocaleString("en-IN");

const daysUntil = (iso) => {
  const now = new Date("2025-08-21T12:00:00+05:30"); // fixed for prototype determinism
  const target = new Date(iso);
  const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
};

const statusColor = (status) =>
  status === "Valid" ? GREEN : status === "Due Soon" ? AMBER : RED;

const roleLabels = {
  MMRCL: "MMRCL Official",
  AUDITOR: "General Consultant (Auditor)",
  CONTRACTOR: "Contractor – L&T Construction",
};

// --- Components --------------------------------------------------------------
function Sidebar({ section, setSection }) {
  const items = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "labour", label: "Labour Governance", icon: Users },
    { key: "safety", label: "Safety Compliance", icon: ShieldCheck },
    { key: "environment", label: "Environmental Compliance", icon: Leaf },
    { key: "reports", label: "Reports & Analytics", icon: FileChartColumn },
    { key: "settings", label: "Settings", icon: SettingsIcon },
  ];
  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 z-30">
      <div className="px-4 py-4 border-b" style={{ backgroundColor: PRIMARY }}>
        <div className="text-white font-bold tracking-wide">MMRCL Command Center</div>
        <div className="text-white/80 text-xs">Unified SEL Platform</div>
      </div>
      <nav className="p-3 space-y-1">
        {items.map((it) => {
          const Icon = it.icon;
          const active = section === it.key;
          return (
            <button
              key={it.key}
              onClick={() => setSection(it.key)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                active
                  ? "bg-blue-50 text-blue-700 border border-blue-200"
                  : "hover:bg-slate-50 text-slate-700"
              }`}
            >
              <Icon size={18} />
              <span>{it.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="absolute bottom-0 w-full p-3 border-t">
        <div className="text-xs text-slate-500">
          © 2025 Mumbai Metro Rail Corporation Ltd.
        </div>
      </div>
    </aside>
  );
}

function Topbar({ role, setRole }) {
  return (
    <div className="sticky top-0 z-20 bg-white border-b px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Bell className="text-slate-500" size={18} />
        <span className="text-slate-700 text-sm">Live telemetry active</span>
      </div>
      <div className="flex items-center gap-3">
        <Label className="text-xs text-slate-600">User View</Label>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger className="w-[260px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="MMRCL">{roleLabels.MMRCL}</SelectItem>
            <SelectItem value="AUDITOR">{roleLabels.AUDITOR}</SelectItem>
            <SelectItem value="CONTRACTOR">{roleLabels.CONTRACTOR}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

function DashboardView({ setSection, setSafetyTab, filteredSites, role }) {
  const totalWorkers = contractorBreakdown.reduce((a, c) => a + c.workers, 0);
  const highPriorityCount = safetyAlerts.filter((a) => a.priority === "High").length;
  const [alertOpen, setAlertOpen] = useState(false);
  const [activeAlert, setActiveAlert] = useState(null);

  const openAlert = (a) => {
    setActiveAlert(a);
    setAlertOpen(true);
  };

  const contractorCount = (name) =>
    contractorBreakdown.find((c) => c.name === name)?.workers ?? 0;

  const expiringCount = envCertificates.filter((c) => daysUntil(c.expiry) <= 30).length;

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-12 gap-4">
        {/* Widget 1: Live Workforce Overview */}
        <Card className="col-span-12 md:col-span-4 cursor-pointer" onClick={() => setSection("labour")}> 
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Users size={16} /> Live Workforce Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-3xl font-bold" style={{ color: PRIMARY }}>{formatNumber(totalWorkers)}</div>
                <div className="text-xs text-slate-500">Total workers on site</div>
              </div>
              <div className="text-xs text-slate-600 space-y-1">
                {contractorBreakdown.map((c) => (
                  <div key={c.name} className="flex items-center justify-between gap-8">
                    <span>{c.short}</span>
                    <span className="font-medium">{formatNumber(c.workers)}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Widget 2: PPE Compliance Score */}
        <Card className="col-span-12 md:col-span-2 cursor-pointer" onClick={() => setSection("safety")}> 
          <CardHeader className="pb-1">
            <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <HardHat size={16} /> PPE Compliance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold" style={{ color: GREEN }}>98%</div>
                <div className="text-xs text-slate-500">Last 7 days</div>
              </div>
              <div className="h-16 w-28">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ppeTrend7d} margin={{ left: 0, right: 0, top: 10, bottom: 0 }}>
                    <XAxis dataKey="d" hide />
                    <YAxis domain={[95, 100]} hide />
                    <Line type="monotone" dataKey="v" stroke={GREEN} strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Widget 3: Open Safety Alerts */}
        <Card className="col-span-12 md:col-span-3">
          <CardHeader className="pb-1">
            <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <AlertTriangle size={16} className="text-red-600" /> Open Safety Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{highPriorityCount}</div>
            <div className="text-xs text-slate-500 mb-2">High-Priority</div>
            <div className="space-y-2">
              {safetyAlerts.slice(0, 3).map((a) => (
                <button
                  key={a.id}
                  onClick={() => openAlert(a)}
                  className="w-full text-left text-sm px-2 py-1.5 rounded hover:bg-red-50 flex items-center justify-between"
                >
                  <span className="truncate">{a.type} – <span className="text-slate-500">{a.location}</span></span>
                  <Badge variant="secondary" className="ml-2">{a.priority}</Badge>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Widget 4: Work Permit Status */}
        <Card className="col-span-12 md:col-span-3 cursor-pointer" onClick={() => { setSection("safety"); setSafetyTab("permits"); }}> 
          <CardHeader className="pb-1">
            <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <BadgeCheck size={16} /> Work Permit Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6 text-sm">
              <div>
                <div className="text-2xl font-bold" style={{ color: GREEN }}>{workPermits.filter(p=>p.status==="Active").length}</div>
                <div className="text-slate-500 text-xs">Active</div>
              </div>
              <div>
                <div className="text-2xl font-bold" style={{ color: AMBER }}>{workPermits.filter(p=>p.status==="Pending").length}</div>
                <div className="text-slate-500 text-xs">Pending</div>
              </div>
              <div>
                <div className="text-2xl font-bold" style={{ color: RED }}>{workPermits.filter(p=>daysUntil(p.expiry)<0).length}</div>
                <div className="text-slate-500 text-xs">Expired</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Widget 5: Environmental Compliance */}
        <Card className="col-span-12 md:col-span-12 lg:col-span-12 xl:col-span-12 cursor-pointer" onClick={() => setSection("environment")}> 
          <CardHeader className="pb-1">
            <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Leaf size={16} className="text-emerald-600" /> Environmental Compliance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-6">
              <div className="text-sm">
                <div className="text-xl font-bold text-emerald-600">All Clear</div>
                <div className="text-xs text-slate-500">Overall status</div>
              </div>
              <Separator orientation="vertical" className="h-10" />
              <div>
                <div className="text-2xl font-bold" style={{ color: AMBER }}>{expiringCount}</div>
                <div className="text-xs text-slate-500">Certificates expiring in 30 days</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Element: Live Site Map */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <MapPinned size={16} /> Live Site Map – Mumbai Metro Line 11
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full h-[420px] relative bg-slate-50 rounded-lg border overflow-hidden">
            {/* Simplified SVG map grid */}
            <svg viewBox="0 0 100 60" className="absolute inset-0 w-full h-full">
              {/* stylized route */}
              <polyline
                points="2,55 10,48 18,44 28,40 38,36 50,30 60,28 72,22 86,12 98,8"
                fill="none"
                stroke={PRIMARY}
                strokeWidth="1.5"
                strokeDasharray="2 2"
                opacity="0.6"
              />
              {filteredSites.map((s) => {
                const col = s.risk === "green" ? GREEN : s.risk === "amber" ? AMBER : RED;
                return (
                  <g key={s.id}>
                    <circle cx={s.x} cy={s.y} r={1.8} fill={col} />
                  </g>
                );
              })}
            </svg>
            {/* Hover tooltips using positioned divs */}
            {filteredSites.map((s) => (
              <Popover key={`p-${s.id}`}>
                <PopoverTrigger asChild>
                  <button
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow"
                    style={{
                      left: `${s.x}%`,
                      top: `${s.y}%`,
                      backgroundColor: s.risk === "green" ? GREEN : s.risk === "amber" ? AMBER : RED,
                    }}
                    aria-label={`${s.name}`}
                  />
                </PopoverTrigger>
                <PopoverContent className="w-64" align="start">
                  <div className="text-sm font-semibold" style={{ color: PRIMARY }}>{s.name}</div>
                  <div className="text-xs text-slate-500">{s.contractor}</div>
                  <Separator className="my-2" />
                  <div className="text-sm flex items-center justify-between">
                    <span>Live workers</span>
                    <span className="font-bold">{s.workers}</span>
                  </div>
                  <div className="text-sm flex items-center justify-between">
                    <span>Open alerts</span>
                    <span className="font-bold" style={{ color: s.alerts ? RED : GREEN }}>{s.alerts}</span>
                  </div>
                </PopoverContent>
              </Popover>
            ))}
            <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur px-2 py-1 rounded text-xs border shadow-sm flex items-center gap-2">
              <span className="inline-flex items-center"><span className="w-2 h-2 rounded-full mr-1" style={{background:GREEN}}/>Low</span>
              <span className="inline-flex items-center"><span className="w-2 h-2 rounded-full mr-1" style={{background:AMBER}}/>Medium</span>
              <span className="inline-flex items-center"><span className="w-2 h-2 rounded-full mr-1" style={{background:RED}}/>High</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alert Modal */}
      <Dialog open={alertOpen} onOpenChange={setAlertOpen}>
        <DialogContent className="max-w-2xl">
          {activeAlert && (
            <div className="space-y-3">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2"><AlertTriangle className="text-red-600" size={18}/> {activeAlert.type}</DialogTitle>
                <DialogDescription>{activeAlert.id} • {activeAlert.time} • {activeAlert.location}</DialogDescription>
              </DialogHeader>
              <div className="relative w-full h-64 rounded overflow-hidden border">
                <img src={activeAlert.img} alt="alert frame" className="w-full h-full object-cover" />
                {/* red bbox overlay */}
                <div
                  className="absolute border-2 border-red-600"
                  style={{
                    left: `${activeAlert.bbox.x}%`,
                    top: `${activeAlert.bbox.y}%`,
                    width: `${activeAlert.bbox.w}%`,
                    height: `${activeAlert.bbox.h}%`,
                  }}
                />
              </div>
              <div className="text-sm text-slate-700">{activeAlert.note}</div>
              <div className="flex justify-end">
                <Button variant="secondary" onClick={() => setSection("safety")}>Go to Safety Compliance</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LabourGovernanceView({ role }) {
  const [query, setQuery] = useState("");
  const [contractor, setContractor] = useState("ALL");
  const [site, setSite] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);

  const contractorOptions = ["ALL", ...new Set(workers.map((w) => w.contractor))];
  const siteOptions = ["ALL", ...new Set(workers.map((w) => w.site))];

  const scopeFilter = (w) => {
    if (role === "CONTRACTOR") {
      return w.contractor === "L&T Construction" || lAndTSubs.includes(w.contractor);
    }
    return true;
  };

  const filtered = useMemo(() => {
    return workers
      .filter(scopeFilter)
      .filter((w) => (contractor === "ALL" ? true : w.contractor === contractor))
      .filter((w) => (site === "ALL" ? true : w.site === site))
      .filter((w) => (status === "ALL" ? true : w.status === status))
      .filter((w) =>
        query ? w.name.toLowerCase().includes(query.toLowerCase()) || w.id.toLowerCase().includes(query.toLowerCase()) : true
      );
  }, [query, contractor, site, status, role]);

  const openProfile = (w) => {
    setActive(w);
    setOpen(true);
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold" style={{ color: PRIMARY }}>Worker Master List</h2>
      </div>

      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12 lg:col-span-4">
          <div className="relative">
            <Input placeholder="Search by name or ID" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
            <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
        </div>
        <div className="col-span-6 md:col-span-3">
          <Label className="text-xs text-slate-600">Contractor</Label>
          <Select value={contractor} onValueChange={setContractor}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {contractorOptions.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="col-span-6 md:col-span-3">
          <Label className="text-xs text-slate-600">Site</Label>
          <Select value={site} onValueChange={setSite}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {siteOptions.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="col-span-6 md:col-span-2">
          <Label className="text-xs text-slate-600">Status</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {(["ALL", "Compliant", "Non-Compliant"]).map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="grid grid-cols-12 text-xs font-semibold text-slate-600 px-4 py-2 border-b bg-slate-50">
            <div className="col-span-2">Photo</div>
            <div className="col-span-2">Name</div>
            <div className="col-span-2">ID</div>
            <div className="col-span-2">Contractor</div>
            <div className="col-span-2">Site</div>
            <div className="col-span-2">Compliance</div>
          </div>
          <ScrollArea className="h-[400px]">
            {filtered.map((w) => (
              <button key={w.id} onClick={() => openProfile(w)} className="w-full grid grid-cols-12 items-center px-4 py-3 text-sm border-b hover:bg-slate-50 text-left">
                <div className="col-span-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(w.name)}`} alt={w.name} />
                    <AvatarFallback>{w.name.split(" ").map(p=>p[0]).join("")}</AvatarFallback>
                  </Avatar>
                </div>
                <div className="col-span-2 font-medium">{w.name}</div>
                <div className="col-span-2 text-slate-600">{w.id}</div>
                <div className="col-span-2">{w.contractor}</div>
                <div className="col-span-2">{w.site}</div>
                <div className="col-span-2">
                  {w.status === "Compliant" ? (
                    <span className="inline-flex items-center text-emerald-700"><span className="w-2 h-2 rounded-full mr-2" style={{background:GREEN}}/>Compliant</span>
                  ) : (
                    <span className="inline-flex items-center text-red-700"><span className="w-2 h-2 rounded-full mr-2" style={{background:RED}}/>Non-Compliant</span>
                  )}
                </div>
              </button>
            ))}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Slide-in Digital Profile */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-[520px]">
          {active && (
            <div className="space-y-4">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(active.name)}`} alt={active.name} />
                    <AvatarFallback>{active.name.split(" ").map(p=>p[0]).join("")}</AvatarFallback>
                  </Avatar>
                  {active.name}
                </SheetTitle>
                <SheetDescription>{active.id} • {active.contractor} • {active.site}</SheetDescription>
              </SheetHeader>
              <Tabs defaultValue="kyc" className="w-full">
                <TabsList>
                  <TabsTrigger value="kyc">KYC Details</TabsTrigger>
                  <TabsTrigger value="work">Work History</TabsTrigger>
                  <TabsTrigger value="comp">Compliance</TabsTrigger>
                </TabsList>
                <TabsContent value="kyc" className="mt-3 text-sm">
                  <div className="space-y-2">
                    <div><span className="font-semibold">Aadhaar:</span> {active.kyc.aadhaar}</div>
                    <div><span className="font-semibold">Dependents:</span> {active.kyc.dependents}</div>
                    <div><span className="font-semibold">Bank:</span> {active.kyc.bank}</div>
                  </div>
                </TabsContent>
                <TabsContent value="work" className="mt-3 text-sm">
                  <ul className="list-disc pl-5 space-y-1">
                    {active.history.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </TabsContent>
                <TabsContent value="comp" className="mt-3 text-sm">
                  <div className="space-y-2">
                    <div><span className="font-semibold">Insurance:</span> {active.compliance.insurance}</div>
                    <div><span className="font-semibold">Training:</span> {active.compliance.training.join(", ")}</div>
                    <div><span className="font-semibold">Welfare Board:</span> {active.compliance.welfare}</div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function SafetyComplianceView({ role, defaultTab = "permits" }) {
  const [tab, setTab] = useState(defaultTab);
  const [mapOpen, setMapOpen] = useState(false);
  const [mapPermit, setMapPermit] = useState(null);

  const scopePermits = useMemo(() => {
    return workPermits.filter((p) =>
      role === "CONTRACTOR" ? p.contractor === "L&T Construction" : true
    );
  }, [role]);

  const openMap = (p) => { setMapPermit(p); setMapOpen(true); };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4" style={{ color: PRIMARY }}>Safety Compliance</h2>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="permits">Work Permits</TabsTrigger>
          <TabsTrigger value="alerts">AI Safety Alerts</TabsTrigger>
        </TabsList>
        <TabsContent value="permits" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <div className="grid grid-cols-12 text-xs font-semibold text-slate-600 px-4 py-2 border-b bg-slate-50">
                <div className="col-span-2">Permit ID</div>
                <div className="col-span-2">Type</div>
                <div className="col-span-3">Site / Zone</div>
                <div className="col-span-2">Contractor</div>
                <div className="col-span-1">Status</div>
                <div className="col-span-1">Expiry</div>
                <div className="col-span-1 text-right">Map</div>
              </div>
              {scopePermits.map((p) => (
                <div key={p.id} className="grid grid-cols-12 items-center px-4 py-2 text-sm border-b">
                  <div className="col-span-2 font-medium">{p.id}</div>
                  <div className="col-span-2">{p.type}</div>
                  <div className="col-span-3">{p.site}</div>
                  <div className="col-span-2">{p.contractor}</div>
                  <div className="col-span-1">
                    <Badge style={{ background: p.status === "Active" ? GREEN : AMBER, color: "#fff" }}>{p.status}</Badge>
                  </div>
                  <div className="col-span-1 text-slate-600">{p.expiry}</div>
                  <div className="col-span-1 text-right">
                    <Button size="sm" variant="secondary" onClick={() => openMap(p)}>View on Map</Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="alerts" className="mt-4">
          <div className="grid md:grid-cols-2 gap-4">
            {safetyAlerts.map((a) => (
              <Card key={a.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <AlertTriangle className={a.priority === "High" ? "text-red-600" : "text-amber-600"} size={16} />
                    {a.type}
                    <Badge variant="secondary" className="ml-2">{a.priority}</Badge>
                  </CardTitle>
                  <div className="text-xs text-slate-500">{a.id} • {a.time} • {a.location}</div>
                </CardHeader>
                <CardContent>
                  <div className="relative w-full h-44 rounded overflow-hidden border">
                    <img src={a.img} alt="alert" className="w-full h-full object-cover" />
                    <div
                      className="absolute border-2 border-red-600"
                      style={{ left: `${a.bbox.x}%`, top: `${a.bbox.y}%`, width: `${a.bbox.w}%`, height: `${a.bbox.h}%` }}
                    />
                  </div>
                  <div className="mt-2 text-sm text-slate-700">{a.note}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Map dialog for a permit */}
      <Dialog open={mapOpen} onOpenChange={setMapOpen}>
        <DialogContent className="max-w-xl">
          {mapPermit && (
            <div className="space-y-2">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2"><MapPinned size={18}/> {mapPermit.id} – {mapPermit.type}</DialogTitle>
                <DialogDescription>{mapPermit.site} • {mapPermit.contractor}</DialogDescription>
              </DialogHeader>
              <div className="w-full h-64 bg-slate-50 border rounded relative overflow-hidden">
                <svg viewBox="0 0 100 60" className="absolute inset-0 w-full h-full">
                  <polyline points="2,55 10,48 18,44 28,40 38,36 50,30 60,28 72,22 86,12 98,8" fill="none" stroke={PRIMARY} strokeWidth="1.5" strokeDasharray="2 2" opacity="0.6" />
                  <circle cx={mapPermit.coords.x} cy={mapPermit.coords.y} r={2.5} fill={GREEN} />
                </svg>
              </div>
              <div className="text-xs text-slate-600">Geo-tag approximated for prototype • Expiry: {mapPermit.expiry}</div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EnvironmentalComplianceView({ role }) {
  const [docs, setDocs] = useState(envCertificates);

  const upcoming = docs.filter((d) => daysUntil(d.expiry) <= 10);

  const handleSimUpload = () => {
    const newDoc = {
      id: `EC-${Math.floor(Math.random() * 9000 + 1000)}`,
      contractor: "L&T Construction",
      type: "AQI",
      expiry: "2025-09-18",
      status: "Valid",
    };
    setDocs([newDoc, ...docs]);
  };

  if (role === "CONTRACTOR") {
    const myDocs = docs.filter((d) => d.contractor === "L&T Construction" || lAndTSubs.includes(d.contractor));
    return (
      <div className="p-6 space-y-4">
        <h2 className="text-xl font-bold" style={{ color: PRIMARY }}>Environmental Compliance</h2>
        {upcoming.length > 0 && (
          <Card>
            <CardContent className="py-3 text-sm">
              <span className="font-semibold text-amber-700">Proactive Reminder:</span> {upcoming.length} document(s) nearing expiry in 10 days. Please renew.
            </CardContent>
          </Card>
        )}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2"><Upload size={16}/> Upload Documents</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Button onClick={handleSimUpload}>Upload Document (Simulate)</Button>
              <div className="text-xs text-slate-500">Accepted: AQI / CTE / CTO</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Your Documents</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-12 text-xs font-semibold text-slate-600 px-4 py-2 border-b bg-slate-50">
              <div className="col-span-2">ID</div>
              <div className="col-span-3">Type</div>
              <div className="col-span-4">Contractor</div>
              <div className="col-span-2">Expiry</div>
              <div className="col-span-1 text-right">Status</div>
            </div>
            {myDocs.map((d) => (
              <div key={d.id} className="grid grid-cols-12 items-center px-4 py-2 text-sm border-b">
                <div className="col-span-2 font-medium">{d.id}</div>
                <div className="col-span-3">{d.type}</div>
                <div className="col-span-4">{d.contractor}</div>
                <div className="col-span-2">{d.expiry}</div>
                <div className="col-span-1 text-right">
                  <span className="px-2 py-0.5 rounded text-white" style={{ background: statusColor(d.status) }}>{d.status}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  // MMRCL / Auditor view
  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-bold" style={{ color: PRIMARY }}>Environmental Compliance Overview</h2>
      {upcoming.length > 0 && (
        <Card>
          <CardContent className="py-3 text-sm">
            <span className="font-semibold text-amber-700">System Notice:</span> {upcoming.length} certificate(s) expiring within 10 days across contractors.
          </CardContent>
        </Card>
      )}
      <Card>
        <CardContent className="p-0">
          <div className="grid grid-cols-12 text-xs font-semibold text-slate-600 px-4 py-2 border-b bg-slate-50">
            <div className="col-span-2">ID</div>
            <div className="col-span-3">Contractor</div>
            <div className="col-span-2">Type</div>
            <div className="col-span-2">Expiry</div>
            <div className="col-span-3">Status</div>
          </div>
          {docs.map((d) => (
            <div key={d.id} className="grid grid-cols-12 items-center px-4 py-2 text-sm border-b">
              <div className="col-span-2 font-medium">{d.id}</div>
              <div className="col-span-3">{d.contractor}</div>
              <div className="col-span-2">{d.type}</div>
              <div className="col-span-2">{d.expiry}</div>
              <div className="col-span-3">
                <span className="px-2 py-0.5 rounded text-white" style={{ background: statusColor(d.status) }}>{d.status}</span>
                {daysUntil(d.expiry) <= 10 && (
                  <span className="ml-2 text-xs text-amber-700 inline-flex items-center"><Timer size={14} className="mr-1"/>Due in {Math.max(0, daysUntil(d.expiry))}d</span>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function ReportsView() {
  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-bold" style={{ color: PRIMARY }}>Reports & Analytics</h2>
      <Card>
        <CardContent className="py-6 text-sm text-slate-600">
          Pre-configured reports (PPE trend, incident heatmap, contractor compliance league) can be wired here. (Prototype placeholder)
        </CardContent>
      </Card>
    </div>
  );
}

function SettingsView() {
  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-bold" style={{ color: PRIMARY }}>Settings</h2>
      <Card>
        <CardContent className="py-6 text-sm text-slate-600">
          User management, role access, notification preferences. (Prototype placeholder)
        </CardContent>
      </Card>
    </div>
  );
}

export default function MMRCLUnifiedSELCommandCenter() {
  const [section, setSection] = useState("dashboard");
  const [role, setRole] = useState("MMRCL");
  const [safetyTab, setSafetyTab] = useState("permits");

  // Role-based site filtering for map
  const filteredSites = useMemo(() => {
    if (role === "CONTRACTOR") {
      return sites.filter((s) => s.contractor === "L&T Construction");
    }
    return sites;
  }, [role]);

  return (
    <div className="font-sans text-slate-800">
      <Sidebar section={section} setSection={(k)=>{ setSection(k); if(k!=="safety") setSafetyTab("permits"); }}/>
      <main className="ml-64 min-h-screen bg-white">
        <Topbar role={role} setRole={setRole} />
        {section === "dashboard" && (
          <DashboardView setSection={setSection} setSafetyTab={setSafetyTab} filteredSites={filteredSites} role={role} />
        )}
        {section === "labour" && <LabourGovernanceView role={role} />}
        {section === "safety" && <SafetyComplianceView role={role} defaultTab={safetyTab} />}
        {section === "environment" && <EnvironmentalComplianceView role={role} />}
        {section === "reports" && <ReportsView />}
        {section === "settings" && <SettingsView />}
      </main>
      <style>{`
        :root { --primary:${PRIMARY}; }
        h1,h2,h3,h4 { font-weight:700; }
      `}</style>
    </div>
  );
}
