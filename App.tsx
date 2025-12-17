import React, { useState } from 'react';
import { SetupModal } from './components/SetupModal';
import { CanvasWorkspace } from './components/CanvasWorkspace';
import { CanvasDimensions } from './types';

const App: React.FC = () => {
  const [dimensions, setDimensions] = useState<CanvasDimensions | null>(null);

  return (
    <div className="antialiased text-gray-800">
      {!dimensions ? (
        <SetupModal onConfirm={setDimensions} />
      ) : (
        <CanvasWorkspace 
          dimensions={dimensions} 
          onReset={() => setDimensions(null)} 
        />
      )}
    </div>
  );
};

export default App;
