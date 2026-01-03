"use client";

import { useEffect, useRef } from "react";
import QRCode from "qrcode";

interface QRCodeDisplayProps {
  value: string;
  size?: number;
}

export function QRCodeDisplay({ value, size = 256 }: QRCodeDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    if (canvasRef.current && value) {
      QRCode.toCanvas(canvasRef.current, value, {
        width: size,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      }).catch((error) => {
        console.error("Error generating QR code:", error);
      });
    }
  }, [value, size]);
  
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <canvas ref={canvasRef} className="border-4 border-primary/20 rounded-lg shadow-lg" />
      <p className="text-sm text-muted-foreground font-mono">{value}</p>
    </div>
  );
}
