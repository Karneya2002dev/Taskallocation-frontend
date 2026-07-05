import React from 'react'

// components/Modal.jsx
export default function Modal({ open, children, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
      <div className="bg-white p-6 rounded w-96">
        {children}
        <button onClick={onClose} className="mt-3 text-red-500">Close</button>
      </div>
    </div>
  );
}
