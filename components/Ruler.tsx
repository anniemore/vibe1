import React, { useEffect, useRef } from 'react';
import { RulerProps } from '../types';

export const Ruler: React.FC<RulerProps> = ({ orientation, zoom, offset, length, mousePos }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isHorizontal = orientation === 'horizontal';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle High DPI displays
    const dpr = window.devicePixelRatio || 1;
    // Ruler breadth (thickness)
    const breadth = 24;
    const width = isHorizontal ? length : breadth;
    const height = isHorizontal ? breadth : length;
    
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    // --- Styling ---
    ctx.fillStyle = '#1f2937'; // Tailwind gray-800
    ctx.fillRect(0, 0, width, height);
    
    ctx.strokeStyle = '#9ca3af'; // Tailwind gray-400
    ctx.fillStyle = '#9ca3af';
    ctx.lineWidth = 1;
    ctx.font = '10px sans-serif';
    ctx.textBaseline = 'top';

    // --- Logic to determine tick spacing ---
    // We want a major label roughly every 50-100 pixels visually
    const minVisualSpacing = 50;
    
    // Available steps: 10, 20, 50, 100, 200, 500, etc.
    // Calculate "Canvas Unit" that corresponds to minVisualSpacing pixels
    // pixel = unit * zoom -> unit = pixel / zoom
    const minUnitSpacing = minVisualSpacing / zoom;

    let step = 1;
    const multipliers = [1, 2, 5];
    let mIdx = 0;
    let power = 1;

    // Find smallest nice step >= minUnitSpacing
    while (true) {
      const candidate = multipliers[mIdx] * power;
      if (candidate >= minUnitSpacing) {
        step = candidate;
        break;
      }
      mIdx++;
      if (mIdx >= multipliers.length) {
        mIdx = 0;
        power *= 10;
      }
    }

    // --- Rendering Ticks ---
    // Visible pixel range: 0 to length
    // Corresponding canvas coordinates:
    // Pixel = offset + CanvasCoord * zoom
    // CanvasCoord = (Pixel - offset) / zoom
    
    const startCanvas = (0 - offset) / zoom;
    const endCanvas = (length - offset) / zoom;
    
    // Align start to the step grid
    const startTick = Math.floor(startCanvas / step) * step;

    for (let current = startTick; current <= endCanvas; current += step) {
      const pixelPos = Math.floor(offset + current * zoom) + 0.5; // +0.5 for crisp lines
      
      if (pixelPos < 0 || pixelPos > length) continue;

      // Draw Major Tick
      const tickLen = 8;
      if (isHorizontal) {
        ctx.beginPath();
        ctx.moveTo(pixelPos, height - tickLen);
        ctx.lineTo(pixelPos, height);
        ctx.stroke();
        
        // Label
        ctx.fillText(current.toString(), pixelPos + 4, 2);
      } else {
        ctx.beginPath();
        ctx.moveTo(width - tickLen, pixelPos);
        ctx.lineTo(width, pixelPos);
        ctx.stroke();
        
        // Vertical Label (rotated)
        ctx.save();
        ctx.translate(2, pixelPos + 4);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(current.toString(), 0, 0);
        ctx.restore();
      }

      // Draw Subdivisions (if space permits)
      const subDivs = 5; // 4 small ticks between majors
      const subStep = step / subDivs;
      
      // Only draw subdivisions if they are at least 5px apart visually
      if (subStep * zoom >= 6) {
        for (let s = 1; s < subDivs; s++) {
          const subVal = current + s * subStep;
          const subPixel = Math.floor(offset + subVal * zoom) + 0.5;
          
          if (subPixel > length) break;
          
          const subTickLen = 4;
          if (isHorizontal) {
            ctx.beginPath();
            ctx.moveTo(subPixel, height - subTickLen);
            ctx.lineTo(subPixel, height);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.moveTo(width - subTickLen, subPixel);
            ctx.lineTo(width, subPixel);
            ctx.stroke();
          }
        }
      }
    }

    // --- Mouse Indicator ---
    if (mousePos !== null) {
      ctx.fillStyle = '#ef4444'; // red-500
      // Draw a line across the breadth
      if (isHorizontal) {
        ctx.fillRect(mousePos, 0, 1, height);
      } else {
        ctx.fillRect(0, mousePos, width, 1);
      }
    }

  }, [zoom, offset, length, mousePos, isHorizontal]);

  return <canvas ref={canvasRef} className="block select-none pointer-events-none" />;
};
