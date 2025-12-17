import React, { useState } from 'react';
import { ToolBarProps } from '../types';

export const Toolbar: React.FC<ToolBarProps> = ({ onGenerate, isGenerating, onReset, onDownload }) => {
  const [prompt, setPrompt] = useState('');
  const [showPromptInput, setShowPromptInput] = useState(false);

  const handleGenerateClick = async () => {
    if (!prompt.trim()) return;
    await onGenerate(prompt);
    setPrompt('');
    setShowPromptInput(false);
  };

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-md shadow-xl border border-gray-200 rounded-full px-6 py-3 flex items-center space-x-4 z-40">
      
      {/* Reset Action */}
      <button 
        onClick={onReset}
        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors tooltip-trigger relative group"
        title="Reset Canvas"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        <span className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          New Canvas
        </span>
      </button>

      <div className="h-6 w-px bg-gray-300 mx-2"></div>

      {/* Download Action */}
      <button 
        onClick={onDownload}
        className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors group relative"
        title="Download"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        <span className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Download
        </span>
      </button>

      <div className="h-6 w-px bg-gray-300 mx-2"></div>

      {/* AI Generate Action */}
      <div className="relative">
        {showPromptInput ? (
          <div className="absolute bottom-full mb-4 left-1/2 transform -translate-x-1/2 bg-white rounded-xl shadow-xl border border-gray-200 p-3 w-80 flex flex-col gap-2">
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe what to draw..."
              className="w-full text-sm p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none resize-none h-24"
              disabled={isGenerating}
            />
            <div className="flex justify-end gap-2">
              <button 
                onClick={() => setShowPromptInput(false)}
                className="text-xs px-3 py-1 text-gray-500 hover:bg-gray-100 rounded"
                disabled={isGenerating}
              >
                Cancel
              </button>
              <button 
                onClick={handleGenerateClick}
                className="text-xs px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-700 flex items-center gap-1"
                disabled={isGenerating || !prompt.trim()}
              >
                {isGenerating ? (
                  <>
                    <svg className="animate-spin h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating...
                  </>
                ) : (
                  'Generate'
                )}
              </button>
            </div>
          </div>
        ) : (
          <button 
            onClick={() => setShowPromptInput(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-4 py-2 rounded-full hover:shadow-lg transition-all transform hover:-translate-y-0.5"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span className="font-medium text-sm">AI Fill</span>
          </button>
        )}
      </div>
    </div>
  );
};
