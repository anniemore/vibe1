import React, { useEffect, useRef, useState, useCallback } from 'react';
import { CanvasWorkspaceProps } from '../types';
import { Toolbar } from './Toolbar';
import { generateImageContent } from '../services/geminiService';
import { Ruler } from './Ruler';

export const CanvasWorkspace: React.FC<CanvasWorkspaceProps> = ({ dimensions, onReset }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Viewport State
  const viewportRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 });
  
  // Interaction State
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [mouseCursorPos, setMouseCursorPos] = useState<{x: number, y: number} | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Initial Setup: Center the canvas
  useEffect(() => {
    if (viewportRef.current) {
      const { clientWidth, clientHeight } = viewportRef.current;
      setViewportSize({ width: clientWidth, height: clientHeight });
      
      const startX = (clientWidth - dimensions.width) / 2;
      const startY = (clientHeight - dimensions.height) / 2;
      setPan({ x: startX, y: startY });
      
      // Initialize Canvas Context
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, dimensions.width, dimensions.height);
        }
      }
    }
    
    // Resize observer to update viewport size on window resize
    const handleResize = () => {
       if (viewportRef.current) {
         setViewportSize({ 
           width: viewportRef.current.clientWidth, 
           height: viewportRef.current.clientHeight 
         });
       }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [dimensions]); // Run once when dimensions change

  // --- Keyboard Handling (Space, +, -) ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Spacebar for Panning
      if (e.code === 'Space' && !e.repeat && !(e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement)) {
        setIsSpacePressed(true);
      }
      
      // Zoom Shortcuts (+/-)
      if (e.key === '=' || e.key === '+') {
         // Zoom In
         e.preventDefault();
         handleZoom(1.1);
      } else if (e.key === '-' || e.key === '_') {
         // Zoom Out
         e.preventDefault();
         handleZoom(0.9);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
        setIsDragging(false); // Stop dragging if space released
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [zoom]); // Dep on zoom for handleZoom current value access if used inside closure, 
              // but cleaner to use functional update in handleZoom.

  // --- Zoom Logic ---
  const handleZoom = useCallback((factor: number, center?: { x: number, y: number }) => {
    setZoom((prevZoom) => {
      const newZoom = Math.max(0.1, Math.min(5, prevZoom * factor));
      
      // If a center point is provided (mouse wheel), zoom towards that point
      // Otherwise zoom towards center of viewport (keyboard)
      
      if (center) {
        // We want the point (center.x, center.y) on screen to remain at the same "Canvas Coordinate"
        // CanvasCoord = (ScreenCoord - Pan) / OldZoom
        // NewPan = ScreenCoord - CanvasCoord * NewZoom
        
        setPan(prevPan => {
          const canvasX = (center.x - prevPan.x) / prevZoom;
          const canvasY = (center.y - prevPan.y) / prevZoom;
          
          return {
            x: center.x - canvasX * newZoom,
            y: center.y - canvasY * newZoom
          };
        });
      } else {
        // Center zoom logic
        // Approximate center of viewport
        setPan(prevPan => {
            if (!viewportRef.current) return prevPan;
            const cx = viewportRef.current.clientWidth / 2;
            const cy = viewportRef.current.clientHeight / 2;
            
            const canvasX = (cx - prevPan.x) / prevZoom;
            const canvasY = (cy - prevPan.y) / prevZoom;

            return {
                x: cx - canvasX * newZoom,
                y: cy - canvasY * newZoom
            };
        });
      }
      
      return newZoom;
    });
  }, []);


  // --- Event Handlers ---
  
  const onWheel = (e: React.WheelEvent) => {
    // If Ctrl/Cmd key is pressed, Zoom
    if (e.ctrlKey || e.metaKey) {
       e.preventDefault();
       const zoomFactor = e.deltaY < 0 ? 1.05 : 0.95;
       const rect = viewportRef.current?.getBoundingClientRect();
       if (rect) {
         handleZoom(zoomFactor, { x: e.clientX - rect.left, y: e.clientY - rect.top });
       }
    } else {
       // Otherwise Pan (Standard scrolling behavior, but we handle it manually for infinite canvas)
       // Or if user just scrolls, we can map to pan.
       setPan(prev => ({
         x: prev.x - e.deltaX,
         y: prev.y - e.deltaY
       }));
    }
  };

  const onMouseDown = (e: React.MouseEvent) => {
    // Start Panning if Space is held
    if (isSpacePressed) {
      setIsDragging(true);
      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const onMouseMove = (e: React.MouseEvent) => {
    // Update Ruler Mouse Position
    const rect = viewportRef.current?.getBoundingClientRect();
    if (rect) {
        setMouseCursorPos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        });
    }

    // Handle Pan Drag
    if (isDragging) {
      const dx = e.clientX - lastMousePos.x;
      const dy = e.clientY - lastMousePos.y;
      setPan(prev => ({ x: prev.x + dx, y: prev.y + dy }));
      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const onMouseUp = () => {
    setIsDragging(false);
  };

  // --- Toolbar Actions ---

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `canvas-${dimensions.width}x${dimensions.height}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleGenerate = async (prompt: string) => {
    if (!process.env.API_KEY) {
      alert("API Key is missing.");
      return;
    }
    setIsGenerating(true);
    try {
      const base64Data = await generateImageContent(prompt);
      if (base64Data) {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (canvas && ctx) {
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, 0, 0, dimensions.width, dimensions.height);
          };
          img.src = `data:image/png;base64,${base64Data}`;
        }
      } else {
        alert("Generation failed.");
      }
    } catch (e) {
      console.error(e);
      alert("Error generating image.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-screen h-screen flex flex-col overflow-hidden bg-gray-900 select-none">
      
      {/* Grid Layout for Rulers and Viewport */}
      {/* 24px is ruler breadth */}
      <div 
        className="flex-1 grid" 
        style={{ 
          gridTemplateColumns: '24px 1fr', 
          gridTemplateRows: '24px 1fr' 
        }}
      >
        
        {/* Top-Left Corner */}
        <div className="bg-gray-800 border-r border-b border-gray-700 z-10"></div>
        
        {/* Top Ruler */}
        <div className="relative bg-gray-800 border-b border-gray-700 overflow-hidden">
          <Ruler 
            orientation="horizontal" 
            zoom={zoom} 
            offset={pan.x} 
            length={viewportSize.width} 
            mousePos={mouseCursorPos ? mouseCursorPos.x : null}
          />
        </div>
        
        {/* Left Ruler */}
        <div className="relative bg-gray-800 border-r border-gray-700 overflow-hidden">
          <Ruler 
            orientation="vertical" 
            zoom={zoom} 
            offset={pan.y} 
            length={viewportSize.height} 
            mousePos={mouseCursorPos ? mouseCursorPos.y : null}
          />
        </div>
        
        {/* Main Viewport */}
        <div 
          ref={viewportRef}
          className={`relative overflow-hidden bg-gray-200 ${isSpacePressed ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'}`}
          onWheel={onWheel}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
        >
          {/* Transform Container */}
          <div 
            style={{ 
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, 
              transformOrigin: '0 0',
              willChange: 'transform'
            }}
            className="absolute top-0 left-0 w-full h-full pointer-events-none" // Disable pointer events on wrapper so we can drag pan anywhere
          >
             {/* Canvas Container - Enable pointer events here for drawing interaction later */}
             <div 
               className="bg-white shadow-2xl"
               style={{ 
                 width: dimensions.width, 
                 height: dimensions.height,
                 pointerEvents: isSpacePressed ? 'none' : 'auto' // Pass through events if panning
               }}
             >
                <canvas
                  ref={canvasRef}
                  width={dimensions.width}
                  height={dimensions.height}
                  className="block"
                />
             </div>
          </div>
        </div>

      </div>

      <Toolbar 
        onGenerate={handleGenerate}
        isGenerating={isGenerating}
        onReset={onReset}
        onDownload={handleDownload}
      />
      
      {/* Zoom Indicator Toast */}
      <div className="fixed top-20 right-6 bg-gray-800/80 text-white px-3 py-1 rounded text-xs backdrop-blur pointer-events-none z-50">
         {Math.round(zoom * 100)}%
      </div>
    </div>
  );
};
