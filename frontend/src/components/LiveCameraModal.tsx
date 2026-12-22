"use client";

import React, { useRef, useState, useEffect } from "react";
import { Camera, X, RefreshCw, Check, Upload, AlertCircle, Sparkles } from "lucide-react";

interface LiveCameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (photoDataUrl: string) => void;
}

export default function LiveCameraModal({ isOpen, onClose, onCapture }: LiveCameraModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [flash, setFlash] = useState<boolean>(false);

  // Initialize camera when modal opens
  useEffect(() => {
    if (isOpen && !capturedImage) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, facingMode]);

  const startCamera = async () => {
    stopCamera();
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera API not supported in this browser. Please use the file upload option.");
      }
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.warn("Camera start failed, falling back to file input:", err);
      setCameraError(
        err.name === "NotAllowedError" || err.name === "PermissionDeniedError"
          ? "Camera permission denied. Please allow camera access in your browser or select an image file."
          : "Could not open camera stream. You can upload or choose an image below."
      );
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const toggleCamera = () => {
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
  };

  const takeSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    // Trigger visual flash
    setFlash(true);
    setTimeout(() => setFlash(false), 150);

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Flip horizontal if front camera
    if (facingMode === "user") {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, width, height);

    // Optional GPS timestamp watermarking
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
    ctx.shadowBlur = 6;
    const timestamp = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    ctx.fillText(`Pune Civic Pulse • ${timestamp} IST`, 24, height - 24);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
    setCapturedImage(dataUrl);
    stopCamera();
  };

  const handleRetake = () => {
    setCapturedImage(null);
    startCamera();
  };

  const handleConfirm = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      handleClose();
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setCapturedImage(result);
        stopCamera();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClose = () => {
    stopCamera();
    setCapturedImage(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 rounded-3xl border border-blue-900/60 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900/90 text-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600/30 border border-blue-500/40 text-blue-400 flex items-center justify-center">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-white">
                Live Geo-Photo Capture
              </h3>
              <p className="text-[11px] text-slate-400">
                Pune Municipal Corporation Issue Verification
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewfinder / Capture Box */}
        <div className="relative flex-1 min-h-[340px] sm:min-h-[420px] bg-black flex items-center justify-center overflow-hidden">
          
          {/* Visual Flash effect */}
          {flash && (
            <div className="absolute inset-0 bg-white z-40 pointer-events-none animate-out fade-out duration-150" />
          )}

          {capturedImage ? (
            /* Preview of Captured Photo */
            <div className="relative w-full h-full flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={capturedImage}
                alt="Captured civic issue"
                className="max-h-[500px] w-full object-contain"
              />
              <div className="absolute top-4 left-4 bg-emerald-600/90 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-sm shadow flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                <span>Photo Snapped Successfully</span>
              </div>
            </div>
          ) : (
            /* Live Stream Video */
            <div className="relative w-full h-full flex items-center justify-center">
              {cameraError ? (
                <div className="p-6 text-center max-w-sm">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-3">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1">Camera Stream Inactive</h4>
                  <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                    {cameraError}
                  </p>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow transition-all"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Select Photo from Device</span>
                  </button>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover max-h-[500px] ${
                      facingMode === "user" ? "scale-x-[-1]" : ""
                    }`}
                  />
                  {/* Viewfinder Target Overlay */}
                  <div className="absolute inset-8 border border-white/25 rounded-2xl pointer-events-none flex flex-col justify-between p-4">
                    <div className="flex justify-between">
                      <div className="w-5 h-5 border-t-2 border-l-2 border-blue-400 rounded-tl-sm"></div>
                      <div className="w-5 h-5 border-t-2 border-r-2 border-blue-400 rounded-tr-sm"></div>
                    </div>
                    <div className="text-center">
                      <span className="text-[11px] font-semibold text-white/80 bg-black/50 px-3 py-1 rounded-full backdrop-blur-sm">
                        Position pothole or garbage within frame
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <div className="w-5 h-5 border-b-2 border-l-2 border-blue-400 rounded-bl-sm"></div>
                      <div className="w-5 h-5 border-b-2 border-r-2 border-blue-400 rounded-br-sm"></div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Hidden Canvas for Frame Processing */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Hidden native input for fallback */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileInputChange}
            className="hidden"
          />
        </div>

        {/* Footer Action Bar */}
        <div className="px-5 py-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-3 text-white">
          {capturedImage ? (
            /* Confirmation Actions */
            <div className="flex items-center justify-between w-full gap-3">
              <button
                onClick={handleRetake}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retake Photo</span>
              </button>
              <button
                onClick={handleConfirm}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-lg hover:shadow-emerald-600/30 transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Use This Photo</span>
              </button>
            </div>
          ) : (
            /* Shutter & Controls Actions */
            <div className="flex items-center justify-between w-full">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
                title="Upload from gallery or storage"
              >
                <Upload className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Upload File</span>
              </button>

              {/* Central Big Shutter Button */}
              <button
                onClick={takeSnapshot}
                disabled={!!cameraError}
                className="w-16 h-16 rounded-full border-4 border-white/80 bg-white/20 hover:bg-white/40 active:scale-95 flex items-center justify-center transition-all shadow-xl group disabled:opacity-40 disabled:pointer-events-none"
                title="Click to take picture"
              >
                <div className="w-12 h-12 rounded-full bg-blue-600 group-hover:bg-blue-500 group-active:scale-90 transition-all flex items-center justify-center">
                  <Camera className="w-5 h-5 text-white" />
                </div>
              </button>

              {/* Flip Camera button */}
              <button
                onClick={toggleCamera}
                disabled={!!cameraError}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors disabled:opacity-40"
                title="Switch between front and rear cameras"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Flip Cam</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
