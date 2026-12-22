import React from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
}

export function Modal({ isOpen, onClose, title, eyebrow = "FLEETWISE WORKSPACE", children }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="modalback"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal">
        <div className="modalhead">
          <div>
            <div className="eyebrow">{eyebrow}</div>
            <h3>{title}</h3>
          </div>
          <button className="close" onClick={onClose} aria-label="Close modal">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
