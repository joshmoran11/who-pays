
import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  position?: 'center' | 'bottom';
}

/**
 * Standardized High-Fidelity Modal for Who Pays.
 * Follows the sibling layering rule:
 * Layer A: Blur (zIndex 0)
 * Layer B: Dark Overlay (zIndex 1)
 * Layer C: Popup Wrapper (zIndex 2) + Content
 */
export const Modal: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  children, 
  position = 'center' 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center animate-in fade-in duration-300">
      
      {/* LAYER A: Fullscreen Blur Layer (zIndex 0) 
          pointer-events-none ensures it doesn't block interactions.
      */}
      <div 
        className="absolute inset-0 backdrop-blur-[24px] pointer-events-none" 
        style={{ zIndex: 0 }}
      />
      
      {/* LAYER B: Dark Overlay Layer (zIndex 1) 
          Handles dimming and click-outside to close.
      */}
      <div 
        className="absolute inset-0 bg-black/40 transition-opacity" 
        style={{ zIndex: 1 }}
        onClick={onClose}
      />

      {/* LAYER C: Popup Wrapper (zIndex 2)
          Responsible for alignment (centering).
      */}
      <div 
        className={`relative w-full h-full flex pointer-events-none ${
          position === 'center' ? 'items-center justify-center p-6' : 'items-end'
        }`}
        style={{ zIndex: 2 }}
      >
        {/* The Popup Card (zIndex 3 context / simulated elevation) 
            Contains the actual content, perfectly crisp.
        */}
        <div 
          className={`
            bg-slate-900 w-full max-w-[90%] sm:max-w-sm pointer-events-auto 
            animate-in ${position === 'center' ? 'zoom-in-95 scale-100 rounded-[1.25rem]' : 'slide-in-from-bottom-20 rounded-t-[1.25rem]'}
            duration-300 flex flex-col max-h-[85vh] overflow-hidden border border-slate-800/60 shadow-2xl
          `}
          style={{ 
            // Simulation of high elevation (e.g., 30-40)
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.05)',
            filter: 'drop-shadow(0 20px 13px rgba(0, 0, 0, 0.3))'
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
