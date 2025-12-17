import React, { useState } from 'react';
import { SetupModalProps } from '../types';

export const SetupModal: React.FC<SetupModalProps> = ({ onConfirm }) => {
  const [width, setWidth] = useState<string>('800');
  const [height, setHeight] = useState<string>('600');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseInt(width, 10);
    const h = parseInt(height, 10);

    if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) {
      setError('Please enter valid positive numbers for width and height.');
      return;
    }

    if (w > 10000 || h > 10000) {
      setError('Dimensions are too large. Max 10000px.');
      return;
    }

    onConfirm({ width: w, height: h });
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full border border-gray-100 transform transition-all scale-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Create New Canvas</h2>
        <p className="text-gray-500 mb-6 text-sm">Enter the dimensions for your workspace.</p>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="width" className="block text-sm font-medium text-gray-700 mb-1">
              Width (px)
            </label>
            <input
              type="number"
              id="width"
              value={width}
              onChange={(e) => {
                setWidth(e.target.value);
                setError(null);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="e.g. 800"
              autoFocus
            />
          </div>

          <div>
            <label htmlFor="height" className="block text-sm font-medium text-gray-700 mb-1">
              Height (px)
            </label>
            <input
              type="number"
              id="height"
              value={height}
              onChange={(e) => {
                setHeight(e.target.value);
                setError(null);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="e.g. 600"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg shadow-md hover:shadow-lg transition-all transform active:scale-95"
          >
            Create Canvas
          </button>
        </form>
      </div>
    </div>
  );
};
