import React, { useEffect, useState } from 'react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastProps {
  message: string;
  type: ToastType;
  duration?: number;
  onClose?: () => void;
  id?: number; // Optional ID for replacing existing toasts
}

interface ToastState {
  id: number;
  message: string;
  type: ToastType;
  duration: number;
}

let toastCounter = 0;
let addToastCallback: ((toast: ToastState, replace?: boolean) => void) | null = null;
let removeToastCallback: ((id: number) => void) | null = null;

// Function to show a toast from anywhere in the app
export const showToast = (message: string, type: ToastType = 'info', duration: number = 3000, id?: number) => {
  if (addToastCallback) {
    const toastId = id || toastCounter++;
    addToastCallback({
      id: toastId,
      message,
      type,
      duration
    }, !!id); // Pass true if we're replacing an existing toast
    return toastId;
  }
  return -1;
};

// Function to remove a specific toast
export const removeToast = (id: number) => {
  if (removeToastCallback) {
    removeToastCallback(id);
  }
};

// Individual Toast component
const ToastItem: React.FC<{ toast: ToastState; onClose: () => void }> = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, toast.duration);
    
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  const getBgColor = () => {
    switch (toast.type) {
      case 'success': return 'bg-green-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-blue-500';
    }
  };

  const getIcon = () => {
    switch (toast.type) {
      case 'success': return '✓';
      case 'error': return '✕';
      default: return 'ℹ';
    }
  };

  return (
    <div 
      className={`flex items-center p-3 mb-3 rounded-md text-white shadow-md ${getBgColor()} animate-toast`}
      style={{ 
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
        transformOrigin: 'top right'
      }}
    >
      <div className="flex-grow text-sm">{toast.message}</div>
      <button 
        onClick={onClose} 
        className="ml-3 text-white hover:text-gray-200 focus:outline-none"
      >
        ✕
      </button>
    </div>
  );
};

// Toast container that manages all toasts
export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastState[]>([]);

  useEffect(() => {
    // Define the callback functions that will be used by external components
    addToastCallback = (toast: ToastState, replace: boolean = false) => {
      // Add the new toast, but make sure we handle replacements properly
      setToasts(prev => {
        // If replacing, remove the old toast first
        const filteredToasts = replace ? 
          prev.filter(t => t.id !== toast.id) : 
          prev;
        
        // Remove any info/loading toasts if this is a success or error toast
        // This ensures loading messages are cleared when success/error appears
        const cleanedToasts = (toast.type === 'success' || toast.type === 'error') ? 
          filteredToasts.filter(t => t.type !== 'info') : 
          filteredToasts;
        
        // Then add the new toast
        return [...cleanedToasts, toast];
      });
    };
    
    removeToastCallback = (id: number) => {
      setToasts(prev => prev.filter(toast => toast.id !== id));
    };
    
    return () => {
      addToastCallback = null;
      removeToastCallback = null;
    };
  }, []);

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  return (
      <div className="fixed top-10 left-1/2 transform -translate-x-1/2 z-[9999] w-72">
      {toasts.map(toast => (
        <ToastItem 
          key={toast.id} 
          toast={toast} 
          onClose={() => removeToast(toast.id)} 
        />
      ))}
    </div>
  );
};

export default ToastContainer;
