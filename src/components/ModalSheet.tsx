import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface ModalSheetProps {
  open: boolean;
  labelledBy: string;
  onClose: () => void;
  maxWidthClass?: string;
  panelClassName?: string;
  children: ReactNode;
}

/**
 * Shared spring-animated modal backdrop and sheet container for dialogs and drawers.
 */
export function ModalSheet({
  open,
  labelledBy,
  onClose,
  maxWidthClass = 'max-w-md',
  panelClassName = 'border-slate-200 bg-white p-5 dark:border-white/12 dark:bg-[#141824]',
  children,
}: ModalSheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelledBy}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-4 dark:bg-black/75"
        >
          <motion.div
            initial={{ opacity: 0, y: 32, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className={`font-scalable pb-safe w-full rounded-t-3xl border shadow-2xl sm:rounded-3xl ${maxWidthClass} ${panelClassName}`}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
