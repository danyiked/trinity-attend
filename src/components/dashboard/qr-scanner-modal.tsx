"use client";

import { useState } from "react";
import { Scanner } from "@yudiel/react-qr-scanner";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { markAttendance } from "@/lib/actions/attendance";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function QRScannerModal({ isOpen, onClose, onSuccess }: QRScannerModalProps) {
  const [scanning, setScanning] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleScan = async (result: Array<{ rawValue: string }>) => {
    if (!result || processing || status === "success") return;

    const token = result[0]?.rawValue;
    if (!token) return;

    setScanning(false);
    setProcessing(true);

    try {
      const resp = await markAttendance(token);
      if (resp.success) {
        setStatus("success");
        setMessage(`Successfully marked attendance for ${resp.code} - ${resp.course} (Week ${resp.week})`);
        toast.success("Attendance marked!");
        if (onSuccess) onSuccess();
      } else {
        setStatus("error");
        setMessage(resp.error || "Failed to mark attendance");
        toast.error(resp.error || "Attendance failed");
      }
    } catch {
      setStatus("error");
      setMessage("An unexpected error occurred.");
    } finally {
      setProcessing(false);
    }
  };

  const resetScanner = () => {
    setScanning(true);
    setStatus("idle");
    setMessage("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent className="sm:max-w-md glass-card border-none rounded-[2.5rem] p-0 overflow-hidden shadow-2xl">
        <DialogHeader className="p-8 pb-4">
          <DialogTitle className="text-2xl font-black text-center">Scan Attendance</DialogTitle>
          <DialogDescription className="text-center font-medium">
            Point your camera at the lecturer&apos;s QR code
          </DialogDescription>
        </DialogHeader>

        <div className="px-8 pb-8 flex flex-col items-center">
          <div className="relative w-full aspect-square rounded-[2rem] overflow-hidden bg-black/20 border-2 border-white/10 shadow-inner group">
            <AnimatePresence mode="wait">
              {scanning && (
                <motion.div 
                  key="scanner"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full"
                >
                  <Scanner
                    onScan={handleScan}
                    onError={(err) => console.error(err)}
                    classNames={{ container: "w-full h-full" }}
                  />
                  {/* Scanner Overlay */}
                  <div className="absolute inset-0 pointer-events-none border-2 border-blue-400 opacity-20" />
                  <div className="absolute top-1/2 left-0 w-full h-[2px] bg-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)] animate-[scan_2s_linear_infinite]" />
                </motion.div>
              )}

              {processing && (
                <motion.div 
                  key="processing"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-20"
                >
                  <Loader2 className="h-12 w-12 text-blue-400 animate-spin mb-4" />
                  <p className="font-black text-white">Processing Attendance...</p>
                </motion.div>
              )}

              {status === "success" && (
                <motion.div 
                  key="success"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-green-500/10 backdrop-blur-md z-30 p-6 text-center"
                >
                  <CheckCircle2 className="h-20 w-20 text-green-400 mb-6 drop-shadow-lg" />
                  <p className="text-xl font-black text-green-400 mb-2">Success!</p>
                  <p className="text-sm font-bold text-white/80">{message}</p>
                  <Button 
                    onClick={onClose} 
                    className="mt-8 rounded-xl bg-green-500 hover:bg-green-600 font-black px-8"
                  >
                    Done
                  </Button>
                </motion.div>
              )}

              {status === "error" && (
                <motion.div 
                  key="error"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-destructive/10 backdrop-blur-md z-30 p-6 text-center"
                >
                  <XCircle className="h-20 w-20 text-destructive mb-6 drop-shadow-lg" />
                  <p className="text-xl font-black text-destructive mb-2">Error</p>
                  <p className="text-sm font-bold text-white/80">{message}</p>
                  <Button 
                    onClick={resetScanner} 
                    className="mt-8 rounded-xl bg-destructive hover:bg-destructive/80 font-black px-8"
                  >
                    Try Again
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <p className="mt-8 text-xs text-muted-foreground font-medium text-center max-w-[280px]">
            Stay close to the screen for a better scan. Ensure the lighting is adequate.
          </p>
        </div>
      </DialogContent>

      <style jsx global>{`
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
      `}</style>
    </Dialog>
  );
}
