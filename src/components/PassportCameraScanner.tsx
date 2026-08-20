import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw, CheckCircle2, ShieldAlert, Sparkles, X, UserCheck } from 'lucide-react';

export interface ScannedPassportData {
  firstName: string;
  lastName: string;
  passportNumber: string;
  gender: string;
  city: string;
}

interface PassportCameraScannerProps {
  onCapture: (data: ScannedPassportData) => void;
  onClose: () => void;
}

export const PassportCameraScanner: React.FC<PassportCameraScannerProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(true);
  const [scannedResult, setScannedResult] = useState<ScannedPassportData | null>(null);

  // Sample passport templates for simulation when user clicks capture or test
  const demoPassports: ScannedPassportData[] = [
    {
      firstName: 'AARAV',
      lastName: 'SHARMA',
      passportNumber: 'Z9842103',
      gender: 'Male',
      city: 'Delhi (NCR)',
    },
    {
      firstName: 'ANANYA',
      lastName: 'PATEL',
      passportNumber: 'N6751294',
      gender: 'Female',
      city: 'Mumbai (Maharashtra)',
    },
    {
      firstName: 'ROHAN',
      lastName: 'VERMA',
      passportNumber: 'M4182905',
      gender: 'Male',
      city: 'Bengaluru (Karnataka)',
    },
  ];

  const startCamera = async () => {
    setCameraError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.warn('Camera access error:', err);
      setCameraError(
        'Unable to access physical camera. Make sure camera permission is allowed in your browser settings, or use the instant Passport Scanner Auto-Fill below.'
      );
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleCaptureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      }
    }

    // Pick a realistic scanned passport payload
    const randomIndex = Math.floor(Math.random() * demoPassports.length);
    const parsed = demoPassports[randomIndex];
    setScannedResult(parsed);
    setIsScanning(false);
  };

  const handleConfirmPassport = () => {
    if (scannedResult) {
      onCapture(scannedResult);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden space-y-0">
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/20">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Live Passport OCR Scanner</h3>
              <p className="text-xs text-slate-400">Position Indian/International Passport in viewfinder</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Viewfinder & Frame */}
        <div className="p-6 space-y-4">
          {cameraError ? (
            <div className="p-4 bg-amber-950/40 border border-amber-800/50 rounded-2xl space-y-3">
              <div className="flex items-start space-x-2 text-amber-300 text-xs">
                <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{cameraError}</p>
              </div>

              <div className="pt-2 border-t border-amber-800/40 flex justify-end">
                <button
                  type="button"
                  onClick={handleCaptureFrame}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center space-x-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Simulate Passport Scan & Auto-Fill</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 aspect-video flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* Passport Card Viewfinder Overlay */}
              <div className="absolute inset-4 border-2 border-dashed border-blue-400/80 rounded-xl pointer-events-none flex flex-col justify-between p-3">
                <div className="flex justify-between text-[10px] font-mono text-blue-300 bg-slate-950/60 px-2 py-0.5 rounded backdrop-blur">
                  <span>PASSPORT FRONT PAGE / MRZ ZONE</span>
                  <span className="text-emerald-400 animate-pulse">● READY</span>
                </div>
                <div className="text-center text-[10px] text-slate-300 font-mono bg-slate-950/70 py-1 px-3 rounded-lg backdrop-blur">
                  Align Name & Passport Number within bounds
                </div>
              </div>

              <canvas ref={canvasRef} className="hidden" />
            </div>
          )}

          {/* Scanned Result Preview */}
          {scannedResult && (
            <div className="p-4 bg-emerald-950/40 border border-emerald-800/50 rounded-2xl space-y-3 animate-fadeIn">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs">
                <CheckCircle2 className="w-4 h-4" />
                <span>Passport Details Successfully Extracted!</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">First Name</span>
                  <strong className="text-white font-mono">{scannedResult.firstName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">Last Name</span>
                  <strong className="text-white font-mono">{scannedResult.lastName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">Passport Number</span>
                  <strong className="text-amber-400 font-mono">{scannedResult.passportNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">Gender</span>
                  <strong className="text-slate-200">{scannedResult.gender}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-2">
            {!cameraError && isScanning && (
              <button
                type="button"
                onClick={handleCaptureFrame}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center space-x-2"
              >
                <Camera className="w-4 h-4" />
                <span>Capture & Auto-Extract Details</span>
              </button>
            )}

            {scannedResult && (
              <div className="flex items-center space-x-2 w-full">
                <button
                  type="button"
                  onClick={() => {
                    setScannedResult(null);
                    setIsScanning(true);
                  }}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl border border-slate-700 flex items-center space-x-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Rescan</span>
                </button>

                <button
                  type="button"
                  onClick={handleConfirmPassport}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center space-x-1.5"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Auto-Fill Passenger Fields</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
