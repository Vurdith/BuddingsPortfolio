'use client';

import { useRef, useEffect, memo } from 'react';
import { usePerformance } from '@/hooks/usePerformance';

const RealityText = memo(function RealityText() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const config = usePerformance();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // For reduced motion or low-end, just render static text
    if (config.prefersReducedMotion || !config.enableComplexAnimations) {
      canvas.width = window.innerWidth;
      canvas.height = 500;
      ctx.fillStyle = 'white';
      ctx.font = window.innerWidth < 600 ? '900 60px Inter, sans-serif' : '900 130px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = ["BEYOND", "REALITY"];
      const lineHeight = 140;
      const centerY = canvas.height / 2;
      lines.forEach((line, i) => {
        const y = centerY - (lineHeight * (lines.length - 1)) / 2 + (i * lineHeight);
        ctx.fillText(line, canvas.width / 2, y);
      });
      return;
    }

    let animationFrameId: number;
    let particles: Particle[] = [];
    let mouse = { x: -9999, y: -9999, radius: 100 };
    let isMouseActive = false;

    const textString = "BEYOND\nREALITY";
    
    // Adjust particle density based on performance tier
    const particleStep = config.tier === 'high' ? 5 : config.tier === 'medium' ? 7 : 10;
    
    class Particle {
      x: number;
      y: number;
      baseX: number;
      baseY: number;
      size: number;
      density: number;
      color: string;

      constructor(x: number, y: number, color: string) {
        this.x = x;
        this.y = y;
        this.baseX = x;
        this.baseY = y;
        this.size = 2;
        this.density = (Math.random() * 30) + 1;
        this.color = color;
      }

      draw() {
        if (!ctx) return;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      }

      update() {
        // Skip mouse interaction if not active (performance optimization)
        if (!isMouseActive) {
          // Just return to base position
          if (this.x !== this.baseX) {
            this.x -= (this.x - this.baseX) / 10;
          }
          if (this.y !== this.baseY) {
            this.y -= (this.y - this.baseY) / 10;
          }
          return;
        }

        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouse.radius) {
          const forceDirectionX = dx / distance;
          const forceDirectionY = dy / distance;
          const force = (mouse.radius - distance) / mouse.radius;
          this.x -= forceDirectionX * force * this.density * 0.5;
          this.y -= forceDirectionY * force * this.density * 0.5;
          this.color = `hsl(${260 + Math.random() * 60}, 100%, 75%)`;
        } else {
          if (this.x !== this.baseX) {
            this.x -= (this.x - this.baseX) / 10;
          }
          if (this.y !== this.baseY) {
            this.y -= (this.y - this.baseY) / 10;
          }
          if (distance > mouse.radius + 50 && Math.random() > 0.98) {
            this.color = Math.random() > 0.8 ? '#a855f7' : 'white';
          }
        }
      }
    }

    function init() {
      if (!canvas || !ctx) return;
      
      canvas.width = window.innerWidth;
      canvas.height = 500;
      
      ctx.fillStyle = 'white';
      ctx.font = window.innerWidth < 600 ? '900 60px Inter, sans-serif' : '900 130px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const lines = textString.split('\n');
      const lineHeight = 140;
      const centerY = canvas.height / 2;
      
      lines.forEach((line, i) => {
        const y = centerY - (lineHeight * (lines.length - 1)) / 2 + (i * lineHeight);
        ctx.fillText(line, canvas.width / 2, y);
      });

      const textCoordinates = ctx.getImageData(0, 0, canvas.width, canvas.height);
      particles = [];

      for (let y = 0; y < textCoordinates.height; y += particleStep) {
        for (let x = 0; x < textCoordinates.width; x += particleStep) {
          if (textCoordinates.data[(y * 4 * textCoordinates.width) + (x * 4) + 3] > 128) {
            const color = Math.random() > 0.8 ? '#a855f7' : 'white';
            particles.push(new Particle(x, y, color));
          }
        }
      }
    }

    function animate() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const len = particles.length;
      for (let i = 0; i < len; i++) {
        particles[i].update();
        particles[i].draw();
      }
      animationFrameId = requestAnimationFrame(animate);
    }

    init();
    animate();

    // Debounced resize
    let resizeTimeout: NodeJS.Timeout;
    const onResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(init, 200);
    };
    
    // Throttled mouse move
    let moveTimeout = false;
    const onMove = (e: MouseEvent) => {
      if (moveTimeout) return;
      moveTimeout = true;
      
      requestAnimationFrame(() => {
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        isMouseActive = true;
        moveTimeout = false;
      });
    };
    
    const onLeave = () => {
      isMouseActive = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };
    
    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove, { passive: true });
    canvas.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(animationFrameId);
      clearTimeout(resizeTimeout);
    };
  }, [config.prefersReducedMotion, config.enableComplexAnimations, config.tier]);

  return (
    <div ref={containerRef} className="relative z-20 w-full flex items-center justify-center">
      <canvas 
        ref={canvasRef} 
        className="touch-none"
        style={{ 
          filter: config.enableBlur ? 'drop-shadow(0 0 10px rgba(168, 85, 247, 0.6))' : 'none'
        }}
      />
    </div>
  );
});

export default RealityText;
