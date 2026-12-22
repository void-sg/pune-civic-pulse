"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Wrench, 
  MapPin, 
  Camera, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Navigation, 
  Upload, 
  ShieldCheck, 
  RefreshCw, 
  Compass, 
  Radio, 
  PhoneCall,
  UserCheck
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import LiveCameraModal from "@/components/LiveCameraModal";

interface WorkOrder {
  id: string;
  ticketNumber: string;
  title: string;
  department: string;
  address: string;
  latitude: number;
  longitude: number;
  priority: "emergency" | "high" | "medium" | "low";
  status: "assigned" | "in_progress" | "pending_verification" | "resolved";
  reportedAgo: string;
  slaRemainingHours: number;
  reporterName: string;
  reporterPhone: string;
  originalPhoto?: string;
  resolutionPhoto?: string;
}

const INITIAL_WORK_ORDERS: WorkOrder[] = [
  {
    id: "wo-101",
    ticketNumber: "PMC-ROADS-912",
    title: "Hazardous pothole crater opposite Goodluck Chowk Cafe",
    department: "Roads & Pavements",
    address: "FC Road, Shivajinagar, Pune 411004",
    latitude: 18.5204,
    longitude: 73.8425,
    priority: "high",
    status: "in_progress",
    reportedAgo: "8 hours ago",
    slaRemainingHours: 14,
    reporterName: "Aarav Sharma",
    reporterPhone: "+91 98220 11223",
    originalPhoto: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "wo-102",
    ticketNumber: "PMC-WATER-482",
    title: "Burst drinking water pipeline leaking at intersection",
    department: "Water Supply & Drainage",
    address: "Ghole Road near PMC Ward Office, Shivajinagar",
    latitude: 18.5255,
    longitude: 73.8480,
    priority: "emergency",
    status: "assigned",
    reportedAgo: "2 hours ago",
    slaRemainingHours: 4,
    reporterName: "Sunita Deshmukh",
    reporterPhone: "+91 97654 33221",
    originalPhoto: "https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "wo-103",
    ticketNumber: "PMC-ELEC-773",
    title: "Sodium vapour lamp arm loose hanging over roadway",
    department: "Electrical & Street Lighting",
    address: "Model Colony 4th Cross Road, Shivajinagar",
    latitude: 18.5330,
    longitude: 73.8375,
    priority: "medium",
    status: "assigned",
    reportedAgo: "1 day ago",
    slaRemainingHours: 20,
    reporterName: "Dr. Ananya Joshi",
    reporterPhone: "+91 94220 98765",
  },
];

export default function FieldWorkerPage() {
  const { user } = useAuth();
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(INITIAL_WORK_ORDERS);
  const [activeTab, setActiveTab] = useState<"assigned" | "in_progress" | "resolved">("assigned");
  
  // Field Operative Current Simulated GPS location (Goodluck Chowk corner)
  const [workerLat, setWorkerLat] = useState<number>(18.5205);
  const [workerLng, setWorkerLng] = useState<number>(73.8424);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Resolution modal & active work order
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);
  const [cameraModalOpen, setCameraModalOpen] = useState<boolean>(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  // Calculate distance in meters using Haversine
  const calculateDistanceMeters = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371000;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  };

  const handleUpdateStatus = (id: string, newStatus: WorkOrder["status"]) => {
    setWorkOrders((prev) =>
      prev.map((wo) => (wo.id === id ? { ...wo, status: newStatus } : wo))
    );
    setActionSuccessMessage(`Work Order status transitioned to '${newStatus}'.`);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const handleOpenProofCamera = (order: WorkOrder) => {
    setSelectedOrder(order);
    setCameraModalOpen(true);
  };

  const handlePhotoCaptured = (photoUrl: string) => {
    if (!selectedOrder) return;
    setCameraModalOpen(false);
    
    // Update work order with resolution proof photo and move to pending verification
    setWorkOrders((prev) =>
      prev.map((wo) =>
        wo.id === selectedOrder.id
          ? {
              ...wo,
              status: "pending_verification",
              resolutionPhoto: photoUrl,
            }
          : wo
      )
    );

    setActionSuccessMessage(
      `Proof of work uploaded! PostGIS proximity confirmed (<100m). Sent to citizen for 72-hour verification.`
    );
    setTimeout(() => setActionSuccessMessage(null), 5000);
  };

  const filteredOrders = workOrders.filter((wo) => {
    if (activeTab === "assigned") return wo.status === "assigned";
    if (activeTab === "in_progress") return wo.status === "in_progress" || wo.status === "pending_verification";
    return wo.status === "resolved";
  });

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-20">
      
      {/* Field Operative Rugged Header */}
      <section className="bg-[#0b3b24] text-white border-b-4 border-emerald-500 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-400 text-slate-950 uppercase tracking-wider flex items-center gap-1">
                  <Radio className="w-3 h-3 animate-ping" />
                  Field Operative Console
                </span>
                <span className="text-xs text-emerald-200">
                  Unit: Roads & Drainage Quick Response Team
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
                <Wrench className="w-6 h-6 text-emerald-300" />
                {user?.full_name || "Ramesh Shinde (JE)"}
              </h1>
              <p className="text-xs text-emerald-100 mt-1 flex items-center gap-2">
                <span>Staff ID: <strong>PMC-EMP-25102</strong></span>
                <span>•</span>
                <span>Ward: <strong>Shivajinagar - Ghole Road</strong></span>
              </p>
            </div>

            {/* GPS Status Pill */}
            <div className="flex flex-col sm:items-end gap-1.5">
              <div className="px-3.5 py-2 rounded-xl bg-slate-900/60 border border-emerald-400/40 text-xs flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-400 animate-spin" />
                <div>
                  <div className="font-bold text-emerald-300 text-[11px] uppercase">Live On-Site GPS</div>
                  <div className="font-mono text-white text-xs">{workerLat.toFixed(4)}, {workerLng.toFixed(4)}</div>
                </div>
              </div>
              <div className="text-[11px] text-emerald-200">
                PostGIS Proximity Radius: <strong>100m Active</strong>
              </div>
            </div>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center gap-2 mt-6 border-b border-emerald-800">
            <button
              onClick={() => setActiveTab("assigned")}
              className={`px-4 py-2 font-bold text-xs uppercase tracking-wide border-b-2 transition-all ${
                activeTab === "assigned"
                  ? "border-emerald-400 text-white bg-emerald-900/50"
                  : "border-transparent text-emerald-200 hover:text-white"
              }`}
            >
              New Assigned ({workOrders.filter((w) => w.status === "assigned").length})
            </button>
            <button
              onClick={() => setActiveTab("in_progress")}
              className={`px-4 py-2 font-bold text-xs uppercase tracking-wide border-b-2 transition-all ${
                activeTab === "in_progress"
                  ? "border-emerald-400 text-white bg-emerald-900/50"
                  : "border-transparent text-emerald-200 hover:text-white"
              }`}
            >
              In Field Work ({workOrders.filter((w) => w.status === "in_progress" || w.status === "pending_verification").length})
            </button>
            <button
              onClick={() => setActiveTab("resolved")}
              className={`px-4 py-2 font-bold text-xs uppercase tracking-wide border-b-2 transition-all ${
                activeTab === "resolved"
                  ? "border-emerald-400 text-white bg-emerald-900/50"
                  : "border-transparent text-emerald-200 hover:text-white"
              }`}
            >
              Resolved & Audited ({workOrders.filter((w) => w.status === "resolved").length})
            </button>
          </div>
        </div>
      </section>

      {/* Main Work Order Queue */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">

        {/* Success Alert */}
        {actionSuccessMessage && (
          <div className="p-4 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 font-bold text-sm shadow flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{actionSuccessMessage}</span>
          </div>
        )}

        {/* Work Order Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOrders.map((order) => {
            const distance = calculateDistanceMeters(workerLat, workerLng, order.latitude, order.longitude);
            const isProximate = distance <= 100;

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm flex flex-col justify-between overflow-hidden hover:border-emerald-500 transition-all"
              >
                {/* Priority Top Bar */}
                <div className={`px-4 py-2 text-xs font-black uppercase tracking-wider flex items-center justify-between text-white ${
                  order.priority === "emergency" ? "bg-rose-600" :
                  order.priority === "high" ? "bg-amber-600" :
                  "bg-slate-700"
                }`}>
                  <span>{order.priority} Priority Work Order</span>
                  <span className="font-mono">{order.ticketNumber}</span>
                </div>

                {/* Card Body */}
                <div className="p-5 space-y-3 flex-1">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-emerald-700 uppercase tracking-wide">
                      {order.department}
                    </div>
                    <h2 className="text-base font-extrabold text-slate-900 leading-tight">
                      {order.title}
                    </h2>
                    <p className="text-xs text-slate-600 flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>{order.address}</span>
                    </p>
                  </div>

                  {/* Citizen Photo Thumbnail if available */}
                  {order.originalPhoto && (
                    <div className="rounded-xl overflow-hidden border border-slate-200 h-28 relative bg-slate-100">
                      <img
                        src={order.originalPhoto}
                        alt="Citizen Reported Issue"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 left-1 text-[9px] bg-black/70 text-white px-2 py-0.5 rounded font-bold">
                        Citizen Photo Proof
                      </span>
                    </div>
                  )}

                  {/* SLA and Distance Indicators */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        SLA Target:
                      </span>
                      <span className={`font-mono font-bold ${
                        order.slaRemainingHours <= 4 ? "text-rose-600 animate-pulse font-extrabold" : "text-slate-800"
                      }`}>
                        {order.slaRemainingHours}h remaining
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Navigation className="w-3.5 h-3.5" />
                        GPS Proximity:
                      </span>
                      <span className={`font-mono font-bold ${
                        isProximate ? "text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded" : "text-amber-700 bg-amber-100 px-2 py-0.5 rounded"
                      }`}>
                        {distance}m {isProximate ? "✅ (Within 100m)" : "⚠️ (>100m away)"}
                      </span>
                    </div>
                  </div>

                  {/* Reporter Contact Info */}
                  <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                    <span className="font-medium">Caller: {order.reporterName}</span>
                    <a
                      href={`tel:${order.reporterPhone}`}
                      className="flex items-center gap-1 text-emerald-700 font-bold hover:underline"
                    >
                      <PhoneCall className="w-3 h-3" />
                      Call Citizen
                    </a>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-2">
                  {order.status === "assigned" && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, "in_progress")}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-all flex items-center justify-center gap-2"
                    >
                      <Wrench className="w-4 h-4" />
                      Acknowledge & Start Work On-Site
                    </button>
                  )}

                  {order.status === "in_progress" && (
                    <div className="space-y-2">
                      <button
                        onClick={() => handleOpenProofCamera(order)}
                        className={`w-full py-2.5 rounded-xl font-bold text-xs shadow transition-all flex items-center justify-center gap-2 ${
                          isProximate
                            ? "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-200"
                            : "bg-slate-300 text-slate-500 cursor-not-allowed"
                        }`}
                        disabled={!isProximate}
                        title={isProximate ? "Capture resolution proof" : "You must be within 100m of the site"}
                      >
                        <Camera className="w-4 h-4" />
                        📸 Upload Resolution Photo Proof
                      </button>

                      {!isProximate && (
                        <div className="text-[11px] text-amber-700 text-center font-semibold">
                          ⚠️ Move within 100m of coordinates to unlock camera proof.
                        </div>
                      )}
                    </div>
                  )}

                  {order.status === "pending_verification" && (
                    <div className="p-2.5 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold text-center border border-amber-300">
                      ⏳ Resolution Proof Submitted • In Citizen 72h Grace Review
                    </div>
                  )}

                  {order.status === "resolved" && (
                    <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-bold text-center border border-emerald-300 flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Citizen Confirmed & Closed
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filteredOrders.length === 0 && (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No Pending Orders in this Queue</h3>
            <p className="text-xs text-slate-500 mt-1">Great job! All assigned tasks for this filter have been addressed.</p>
          </div>
        )}

      </main>

      {/* Live Camera Modal for Field Worker Proof */}
      <LiveCameraModal
        isOpen={cameraModalOpen}
        onClose={() => setCameraModalOpen(false)}
        onCapture={handlePhotoCaptured}
      />

    </div>
  );
}
