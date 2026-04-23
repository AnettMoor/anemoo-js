'use client';

import React, { useState, useCallback, createContext, useContext, ReactNode, useRef } from 'react';

interface DialogOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

interface ConfirmContextType {
  confirm: (opts: DialogOptions) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [options, setOptions] = useState<DialogOptions>({ message: '' });
  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback((opts: DialogOptions): Promise<boolean> => {
    setOptions(opts);
    setVisible(true);
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  const handleConfirm = () => {
    setVisible(false);
    resolveRef.current?.(true);
  };

  const handleCancel = () => {
    setVisible(false);
    resolveRef.current?.(false);
  };

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {visible && (
        <div className="dialog-overlay" onClick={handleCancel}>
          <div className="dialog-box" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h3 className="dialog-title">{options.title ?? 'Confirm'}</h3>
            <p className="dialog-message">{options.message}</p>
            <div className="dialog-actions">
              <button className="dialog-btn dialog-btn--cancel" onClick={handleCancel}>
                {options.cancelLabel ?? 'Cancel'}
              </button>
              <button
                className={`dialog-btn ${options.danger ? 'dialog-btn--danger' : 'dialog-btn--confirm'}`}
                onClick={handleConfirm}
              >
                {options.confirmLabel ?? 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): (opts: DialogOptions) => Promise<boolean> {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error('useConfirm must be used within a ConfirmProvider');
  }
  return context.confirm;
}
