import React from 'react'

// components/Modal.jsx
e// components/Card.jsx
export default function Card({ title, value }) {
  return (
    <div className="bg-white p-5 shadow rounded">
      <h4 className="text-gray-500">{title}</h4>
      <h2 className="text-2xl font-bold">{value}</h2>
    </div>
  );
}