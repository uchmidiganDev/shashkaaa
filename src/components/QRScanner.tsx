import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface QRScannerProps {
  open: boolean;
  onClose: () => void;
  onScan: (roomId: string) => void;
}

export function QRScanner({ open, onClose, onScan }: QRScannerProps) {
  const [error, setError] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    if (!open) return;

    const scanner = new Html5Qrcode('qr-reader');
    scannerRef.current = scanner;

    scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 250, height: 250 } },
      (decodedText) => {
        // Extract room ID from URL or use directly
        const match = decodedText.match(/\/game\/([A-Z0-9]+)/);
        const roomId = match ? match[1] : decodedText.replace(/[^A-Z0-9]/gi, '').toUpperCase();
        if (roomId) {
          scanner.stop().catch(() => {});
          onScan(roomId);
          onClose();
        }
      },
      () => {} // ignore scan failures
    ).catch((err) => {
      setError('Kamera ochilmadi: ' + err);
    });

    return () => {
      scanner.stop().catch(() => {});
    };
  }, [open, onScan, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 bg-background/90 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-card border border-border rounded-2xl p-6 max-w-sm w-full"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary" />
                <span className="font-display font-semibold text-foreground">QR Scanner</span>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div id="qr-reader" className="rounded-lg overflow-hidden" />
            {error && <p className="text-sm text-destructive mt-3">{error}</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
