import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Crop, X, ZoomIn } from "lucide-react";

/* Hallmark · component: modal · genre: modern-minimal · design-system: design.md */

interface ImageCropperModalProps {
  imageSrc: string;
  isOpen: boolean;
  onClose: () => void;
  onCropComplete: (croppedImage: File) => void;
}

export const ImageCropperModal = ({
  imageSrc,
  isOpen,
  onClose,
  onCropComplete,
}: ImageCropperModalProps) => {
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const drawCanvas = (
    img: HTMLImageElement,
    offsetX: number,
    offsetY: number,
    currentZoom: number,
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 300;
    canvas.width = size;
    canvas.height = size;

    ctx.clearRect(0, 0, size, size);
    ctx.save();

    // Máscara circular
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, 0, size, size);

    const aspectRatio = img.width / img.height;
    let drawWidth = size * currentZoom;
    let drawHeight = size * currentZoom;

    if (aspectRatio > 1) {
      drawWidth = size * aspectRatio * currentZoom;
    } else {
      drawHeight = (size / aspectRatio) * currentZoom;
    }

    const drawX = (size - drawWidth) / 2 + offsetX;
    const drawY = (size - drawHeight) / 2 + offsetY;

    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);

    ctx.restore();
  };

  useEffect(() => {
    if (!imageSrc || !isOpen) return;
    const img = new Image();
    // El nuevo objeto de posición activa el dibujo incluso si el zoom ya era 1.
    img.onload = () => {
      imageRef.current = img;
      setPosition({ x: 0, y: 0 });
      setZoom(1);
    };
    img.src = imageSrc;
    return () => {
      img.onload = null;
      imageRef.current = null;
    };
  }, [imageSrc, isOpen]);

  useEffect(() => {
    if (imageRef.current) {
      drawCanvas(imageRef.current, position.x, position.y, zoom);
    }
  }, [position, zoom]);

  // Arrastre (Pan)
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Exportar Blob recortando en HD
  const handleCropSave = () => {
    const img = imageRef.current;
    if (!img) return;

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = 512;
    exportCanvas.height = 512;

    const ctx = exportCanvas.getContext("2d");
    if (!ctx) return;

    ctx.beginPath();
    ctx.arc(256, 256, 256, 0, Math.PI * 2);
    ctx.clip();

    const size = 512;
    const aspectRatio = img.width / img.height;
    let drawWidth = size * zoom;
    let drawHeight = size * zoom;

    if (aspectRatio > 1) {
      drawWidth = size * aspectRatio * zoom;
    } else {
      drawHeight = (size / aspectRatio) * zoom;
    }

    const scaleFactor = 512 / 300;
    const drawX = (size - drawWidth) / 2 + position.x * scaleFactor;
    const drawY = (size - drawHeight) / 2 + position.y * scaleFactor;

    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);

    exportCanvas.toBlob(
      (blob) => {
        if (!blob) return;
        const croppedFile = new File([blob], "avatar_cropped.png", {
          type: "image/png",
        });
        onCropComplete(croppedFile);
        onClose();
      },
      "image/png",
      0.95,
    );
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-modal-backdrop">
      <div className="bg-paper-2 border border-rule rounded-2xl p-6 shadow-xl max-w-md w-full text-left space-y-5 animate-modal-card">
        <div className="flex justify-between items-center pb-3 border-b border-rule">
          <div className="flex items-center space-x-2.5">
            <Crop className="w-5 h-5 text-accent stroke-2" />
            <h2 className="font-display text-lg font-bold text-ink tracking-tight">
              Ajustar Foto de Perfil
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-ink-2 hover:text-ink hover:bg-paper-3 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[1.75]" />
          </button>
        </div>

        {/* Visor Interactivo de Canvas */}
        <div
          className="relative flex justify-center items-center cursor-grab active:cursor-grabbing select-none"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <canvas
            ref={canvasRef}
            width={300}
            height={300}
            className="rounded-full border-2 border-accent shadow-inner bg-paper-3"
          />
        </div>

        {/* Controles de Zoom */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold text-ink-2">
            <span className="flex items-center space-x-1">
              <ZoomIn className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>Zoom</span>
            </span>
            <span className="font-mono">{Math.round(zoom * 100)}%</span>
          </div>
          <input
            type="range"
            min="1"
            max="3"
            step="0.05"
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="w-full accent-accent cursor-pointer"
          />
        </div>

        {/* Botones de Acción */}
        <div className="flex justify-end space-x-3 pt-3 border-t border-rule">
          <button
            onClick={onClose}
            className="px-4 py-2.5 bg-paper-3 hover:bg-paper text-ink font-semibold rounded-xl transition-colors cursor-pointer text-sm"
          >
            Cancelar
          </button>
          <button
            onClick={handleCropSave}
            className="px-4 py-2.5 bg-accent hover:bg-accent-hover text-accent-ink font-semibold rounded-xl shadow-xs transition-colors cursor-pointer text-sm"
          >
            Guardar Foto
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
