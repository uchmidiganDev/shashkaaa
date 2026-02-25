import { QRCodeSVG } from 'qrcode.react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface QRCodeModalProps {
  open: boolean;
  onClose: () => void;
  url: string;
  roomId: string;
}

export function QRCodeModal({ open, onClose, url, roomId }: QRCodeModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="bg-card border border-border rounded-2xl p-6 text-center max-w-sm w-full"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-end mb-2">
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="bg-white p-4 rounded-xl inline-block mb-4">
              <QRCodeSVG value={url} size={200} />
            </div>
            <p className="font-mono text-2xl tracking-[0.3em] text-primary font-bold mb-2">
              {roomId}
            </p>
            <p className="text-sm text-muted-foreground">
              QR kodni skanerlang yoki Room ID ni kiriting
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
