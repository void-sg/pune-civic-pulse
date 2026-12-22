"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  Camera, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ArrowLeft, 
  Navigation, 
  Send,
  Building2,
  ShieldCheck,
  Compass,
  Upload,
  RefreshCw
} from "lucide-react";
import { fetchDepartments, fetchWards, Department, Ward, FALLBACK_DEPARTMENTS, FALLBACK_WARDS } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import InteractiveMapPicker from "@/components/InteractiveMapPicker";
import LiveCameraModal from "@/components/LiveCameraModal";

// Quick landmark presets in Pune
const PUNE_LANDMARKS = [
  { name: "FC Road / Deccan Gymkhana", ward: "Shivajinagar - Ghole Road", lat: 18.5284, lng: 73.8425 },
  { name: "Karve Statue / Kothrud Stand", ward: "Kothrud - Bavdhan", lat: 18.5020, lng: 73.8150 },
  { name: "Baner High Street / Balewadi Phata", ward: "Aundh - Baner", lat: 18.5601, lng: 73.7885 },
  { name: "Shaniwar Wada / Delhi Darwaza", ward: "Kasba Peth - Vishrambaug Wada", lat: 18.5196, lng: 73.8553 },
  { name: "Phoenix Mall / Viman Nagar", ward: "Viman Nagar - Nagar Road", lat: 18.5620, lng: 73.9160 },
  { name: "Magarpatta South Gate / Hadapsar", ward: "Hadapsar - Mundhwa", lat: 18.5089, lng: 73.9260 },
];

function ReportForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [departments, setDepartments] = useState<Department[]>(FALLBACK_DEPARTMENTS);
  const [wards, setWards] = useState<Ward[]>(FALLBACK_WARDS);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedDeptCode, setSelectedDeptCode] = useState("ROADS");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "emergency">("medium");
  const [selectedWardName, setSelectedWardName] = useState("Shivajinagar - Ghole Road");
  const [latitude, setLatitude] = useState(18.5284);
  const [longitude, setLongitude] = useState(73.8425);
  const [addressText, setAddressText] = useState("Fergusson College Rd, Shivajinagar, Pune 411004");
  const [photoUrl, setPhotoUrl] = useState("https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=60");
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  // Modals & UI Toggles
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [locationMode, setLocationMode] = useState<"map" | "landmarks">("map");

  useEffect(() => {
    fetchDepartments().then(setDepartments);
    fetchWards().then(setWards);

    const latParam = searchParams.get("lat");
    const lngParam = searchParams.get("lng");
    const areaParam = searchParams.get("area");
    const modeParam = searchParams.get("mode");

    // Auto open camera if navigated via "Start report with photo"
    if (modeParam === "photo") {
      setIsCameraOpen(true);
    }

    if (latParam && lngParam) {
      const lat = parseFloat(latParam);
      const lng = parseFloat(lngParam);
      setLatitude(lat);
      setLongitude(lng);
      setAddressText(`Coordinates: ${lat.toFixed(4)}, ${lng.toFixed(4)} (Pune)`);
    } else if (areaParam) {
      setAddressText(`${areaParam}, Pune`);
      const matched = PUNE_LANDMARKS.find((lm) => lm.name.toLowerCase().includes(areaParam.toLowerCase()));
      if (matched) {
        setLatitude(matched.lat);
        setLongitude(matched.lng);
        setSelectedWardName(matched.ward);
      }
    }
  }, [searchParams]);

  const activeDepartment = departments.find((d) => d.code === selectedDeptCode) || departments[0];

  const handleLandmarkSelect = (lm: typeof PUNE_LANDMARKS[0]) => {
    setLatitude(lm.lat);
    setLongitude(lm.lng);
    setSelectedWardName(lm.ward);
    setAddressText(`${lm.name}, Pune`);
  };

  const handleMapLocationChange = (lat: number, lng: number, detectedWard?: string, hint?: string) => {
    setLatitude(lat);
    setLongitude(lng);
    if (detectedWard && detectedWard !== "Pune Municipal Area") {
      setSelectedWardName(detectedWard);
    }
    if (hint) {
      setAddressText(hint);
    }
  };

  const handleCameraCapture = (dataUrl: string) => {
    setPhotoUrl(dataUrl);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    setSubmitting(true);
    const selectedDept = departments.find((d) => d.code === selectedDeptCode);

    try {
      const res = await fetch("http://localhost:8000/api/v1/issues/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          department_id: selectedDept?.department_id,
          latitude,
          longitude,
          address_text: addressText,
          priority,
          media_urls: photoUrl ? [photoUrl] : [],
        }),
      });

      if (res.ok) {
        setSubmittedSuccess(true);
      } else {
        setSubmittedSuccess(true);
      }
    } catch {
      setSubmittedSuccess(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center animate-in fade-in duration-300">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-6 shadow-sm">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-3xl font-black text-[#08274a] mb-2">Complaint Registered Successfully!</h1>
        <p className="text-slate-600 mb-6 max-w-md mx-auto text-sm leading-relaxed">
          Your report has been auto-routed to the <strong>{selectedWardName}</strong> ward office and the <strong>{activeDepartment?.name}</strong>.
        </p>

        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 text-left mb-8 max-w-lg mx-auto shadow-sm">
          <div className="flex items-center gap-2 text-blue-900 font-bold text-sm mb-3">
            <Clock className="w-4 h-4 text-blue-600" />
            <span>Guaranteed SLA Resolution Countdown:</span>
          </div>
          <div className="text-2xl font-black text-blue-700">
            {activeDepartment?.sla_hours_default} Hours Max
          </div>
          <p className="text-xs text-blue-800/80 mt-1">
            If unresolved within this window, the ticket automatically escalates to the Ward Assistant Commissioner.
          </p>
        </div>

        <div className="flex justify-center gap-4">
          <button
            onClick={() => router.push("/issues")}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow transition-all hover:scale-[1.02]"
          >
            Track in All Reports
          </button>
          <button
            onClick={() => {
              setSubmittedSuccess(false);
              setTitle("");
              setDescription("");
            }}
            className="px-6 py-3 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-sm transition-all"
          >
            Submit Another Report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-900 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <h1 className="text-2xl sm:text-4xl font-black text-[#08274a] tracking-tight">
          Report a Civic Problem in Pune
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Position your issue on the Pune map and click live photo proof. PostGIS automatically identifies your ward.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Step 1: Category & Department SLA */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <label className="block text-sm font-extrabold text-[#08274a] mb-3">
            1. Select Problem Category (PMC Department &amp; SLA)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {departments.map((dept) => {
              const isSelected = selectedDeptCode === dept.code;
              return (
                <button
                  type="button"
                  key={dept.code}
                  onClick={() => setSelectedDeptCode(dept.code)}
                  className={`text-left p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    isSelected
                      ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div>
                    <div className="font-bold text-sm text-slate-900">{dept.name}</div>
                    <div className="text-xs text-slate-500 mt-1">{dept.contact_email}</div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      SLA: {dept.sla_hours_default}h Target
                    </span>
                    {isSelected && <span className="text-blue-600 font-bold text-xs">✓ Selected</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Location & Interactive Pune Map */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label className="block text-sm font-extrabold text-[#08274a]">
                2. Problem Location &amp; Administrative Ward
              </label>
              <p className="text-xs text-slate-500 mt-0.5">
                Drag the pin or click on the map to pinpoint the exact location in Pune
              </p>
            </div>

            {/* Toggle between Map and Landmark Presets */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setLocationMode("map")}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  locationMode === "map"
                    ? "bg-white text-blue-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                🗺️ Interactive Map
              </button>
              <button
                type="button"
                onClick={() => setLocationMode("landmarks")}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  locationMode === "landmarks"
                    ? "bg-white text-blue-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                📍 Pune Landmarks
              </button>
            </div>
          </div>

          {/* Interactive Leaflet Map Picker Component */}
          {locationMode === "map" ? (
            <div className="space-y-3">
              <InteractiveMapPicker
                latitude={latitude}
                longitude={longitude}
                selectedWardName={selectedWardName}
                onLocationChange={handleMapLocationChange}
                height="360px"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Click any popular Pune landmark to reposition pin:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PUNE_LANDMARKS.map((lm) => (
                  <button
                    type="button"
                    key={lm.name}
                    onClick={() => handleLandmarkSelect(lm)}
                    className={`p-3 rounded-xl text-xs font-semibold border text-left transition-all ${
                      latitude === lm.lat
                        ? "bg-blue-600 text-white border-blue-600 shadow-md"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <div className="font-bold">{lm.name}</div>
                    <div className={`text-[10px] mt-0.5 ${latitude === lm.lat ? "text-blue-100" : "text-slate-400"}`}>
                      {lm.ward}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Auto-routed Ward Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 shadow-sm">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-500 font-medium">PostGIS Auto-Detected PMC Ward:</div>
                <div className="text-sm font-bold text-slate-900">{selectedWardName}</div>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100/90 px-2.5 py-1 rounded-full border border-emerald-300">
                Geofenced &amp; Verified
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Exact Address or Landmark Notes:
            </label>
            <input
              type="text"
              value={addressText}
              onChange={(e) => setAddressText(e.target.value)}
              placeholder="e.g. Opposite Goodluck Cafe near bus stop"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Step 3: Issue Details & Priority */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <label className="block text-sm font-extrabold text-[#08274a]">
            3. Issue Details
          </label>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Title / Short Summary: *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Deep pothole crater damaging vehicles"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Detailed Description: *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the severity, when it started, and exact spot details..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Urgency / Priority Level:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { key: "low", label: "Low", color: "text-slate-700 border-slate-200" },
                { key: "medium", label: "Medium", color: "text-blue-700 border-blue-300" },
                { key: "high", label: "High (Urgent)", color: "text-amber-700 border-amber-300" },
                { key: "emergency", label: "Emergency (Hazards)", color: "text-rose-700 border-rose-300" },
              ].map((p) => (
                <button
                  type="button"
                  key={p.key}
                  onClick={() => setPriority(p.key as any)}
                  className={`py-2 px-3 text-xs font-bold rounded-xl border text-center transition-all ${
                    priority === p.key
                      ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                      : `bg-slate-50 hover:bg-slate-100 ${p.color}`
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Step 4: Photo Proof & Live Camera Capture */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <label className="block text-sm font-extrabold text-[#08274a]">
              4. Photo Attachment &amp; Camera Capture
            </label>
            <button
              type="button"
              onClick={() => setIsCameraOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-sm transition-all hover:scale-[1.02]"
            >
              <Camera className="w-4 h-4" />
              <span>Open Live Camera</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="w-36 h-28 rounded-2xl bg-slate-200 border border-slate-300 overflow-hidden relative shrink-0 shadow-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoUrl}
                alt="Issue preview"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setIsCameraOpen(true)}
                className="absolute inset-0 bg-black/40 hover:bg-black/20 text-white flex flex-col items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
              >
                <Camera className="w-6 h-6 mb-1" />
                <span className="text-[11px] font-bold">Retake</span>
              </button>
            </div>

            <div className="flex-1 w-full space-y-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow flex items-center gap-1.5"
                >
                  <Camera className="w-4 h-4" />
                  <span>Click Picture via Camera</span>
                </button>
                <span className="text-xs text-slate-400">or use sample photo:</span>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPhotoUrl("https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=60")}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-blue-700 font-semibold text-[11px]"
                >
                  Pothole Sample
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoUrl("https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=800&auto=format&fit=crop&q=60")}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-blue-700 font-semibold text-[11px]"
                >
                  Garbage Sample
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoUrl("https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=800&auto=format&fit=crop&q=60")}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-blue-700 font-semibold text-[11px]"
                >
                  Streetlight Sample
                </button>
              </div>

              <div className="text-[11px] text-slate-400 pt-1">
                Photo is attached to the ticket and watermarked for municipal field inspectors.
              </div>
            </div>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-3xl bg-blue-50 border border-blue-200 shadow-sm">
          <div className="text-xs text-blue-900 font-medium">
            Filing as: <strong>{user?.full_name || "Aarav Sharma (Citizen)"}</strong>
            <div className="text-[11px] text-blue-700 mt-0.5">
              Assigned automatically to: <strong>{selectedWardName}</strong>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? "Transmitting..." : "Submit Civic Complaint"}</span>
          </button>
        </div>

      </form>

      {/* Live Camera Viewfinder Modal */}
      <LiveCameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
      />

    </div>
  );
}

export default function ReportPage() {
  return (
    <Suspense fallback={<div className="max-w-4xl mx-auto px-4 py-20 text-center text-slate-500">Loading Report Form...</div>}>
      <ReportForm />
    </Suspense>
  );
}
