import React, { useState, useRef, useEffect, useCallback } from 'react';

interface VisualSliderProps {
  imageUrl: string;
  bottleName: string;
  onSave: (percentage: number) => void;
  onCancel: () => void;
}

const VisualSlider: React.FC<VisualSliderProps> = ({ imageUrl, bottleName, onSave, onCancel }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [positionY, setPositionY] = useState<number>(50); // Percentage from top (0 to 100)

  const handleMove = useCallback((clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relativeY = clientY - rect.top;
    
    // Clamp between 0 and height
    const clampedY = Math.max(0, Math.min(relativeY, rect.height));
    const percentage = (clampedY / rect.height) * 100;
    
    setPositionY(percentage);
  }, []);

  // Touch events
  const onTouchMove = (e: React.TouchEvent) => {
    handleMove(e.touches[0].clientY);
  };

  // Mouse events (for desktop testing)
  const onMouseMove = (e: React.MouseEvent) => {
    if (e.buttons === 1) { // Only if left mouse button is pressed
      handleMove(e.clientY);
    }
  };

  const handleSave = () => {
    // Invert logic: 0% from top means 100% full. 100% from top means 0% full.
    // So fill percentage = 100 - positionY
    const fillLevel = 100 - positionY;
    onSave(fillLevel / 100); // Return 0.0 to 1.0
  };

  // Prevent body scroll when dragging
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col h-screen w-screen">
      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-surface border-b border-zinc-800">
        <h2 className="text-xl font-bold text-white">{bottleName}</h2>
        <button 
          onClick={onCancel}
          className="text-gray-400 hover:text-white px-3 py-1"
        >
          Cancel
        </button>
      </div>

      {/* Slider Area */}
      <div 
        ref={containerRef}
        className="relative flex-1 bg-zinc-900 overflow-hidden touch-none select-none cursor-crosshair"
        onTouchMove={onTouchMove}
        onMouseMove={onMouseMove}
        onClick={(e) => handleMove(e.clientY)} // Tap to jump
      >
        {/* Bottle Image - Centered and Contained */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
           <img 
            src={imageUrl} 
            alt={bottleName} 
            className="h-full w-auto object-contain opacity-80"
          />
        </div>

        {/* The Draggable Line */}
        <div 
          className="absolute left-0 right-0 h-1 bg-primary shadow-[0_0_10px_rgba(255,0,0,0.8)] z-10"
          style={{ top: `${positionY}%` }}
        >
          {/* Handle for better visibility */}
          <div className="absolute right-2 -top-3 bg-primary text-black font-bold text-xs px-2 py-1 rounded">
             DRAG ME
          </div>
          <div className="absolute left-0 -top-6 text-white text-xs opacity-50 px-2">
            (Blind Audit)
          </div>
        </div>

        {/* Liquid Simulation (Optional Visual Aid) */}
        <div 
          className="absolute left-0 right-0 bottom-0 bg-primary opacity-10 pointer-events-none transition-all duration-75"
          style={{ height: `${100 - positionY}%` }}
        />
      </div>

      {/* Footer Controls */}
      <div className="p-6 bg-surface border-t border-zinc-800">
        <p className="text-center text-gray-400 text-sm mb-4">
          Drag the red line to the liquid level.
        </p>
        <button 
          onClick={handleSave}
          className="w-full bg-primary text-white font-bold text-xl py-4 rounded-lg shadow-lg active:scale-95 transition-transform"
        >
          CONFIRM LEVEL
        </button>
      </div>
    </div>
  );
};

export default VisualSlider;