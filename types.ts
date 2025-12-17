export interface CanvasDimensions {
  width: number;
  height: number;
}

export interface SetupModalProps {
  onConfirm: (dimensions: CanvasDimensions) => void;
}

export interface CanvasWorkspaceProps {
  dimensions: CanvasDimensions;
  onReset: () => void;
}

export interface ToolBarProps {
  onGenerate: (prompt: string) => Promise<void>;
  isGenerating: boolean;
  onReset: () => void;
  onDownload: () => void;
}

export interface RulerProps {
  orientation: 'horizontal' | 'vertical';
  zoom: number;
  offset: number; // The visual pixel offset of the canvas origin relative to viewport 0
  length: number; // Length of the ruler in pixels
  mousePos: number | null; // Current mouse position in pixels along the ruler
}
