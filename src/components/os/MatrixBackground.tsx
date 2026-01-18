import React, { useEffect, useRef } from 'react';

interface MatrixBackgroundProps {
  opacity?: number;
  speed?: number;
  density?: number;
}

export function MatrixBackground({ opacity = 0.15, speed = 1, density = 0.5 }: MatrixBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ<>{}[]|/\\=+-*&^%$#@!';
    const charArray = chars.split('');
    
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize * density);
    const drops: number[] = [];
    const speeds: number[] = [];
    const opacities: number[] = [];

    for (let i = 0; i < columns; i++) {
      drops[i] = Math.random() * -100;
      speeds[i] = Math.random() * 0.5 + 0.5;
      opacities[i] = Math.random() * 0.5 + 0.5;
    }

    let animationId: number;

    const draw = () => {
      ctx.fillStyle = 'rgba(10, 10, 10, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < drops.length; i++) {
        const x = (i / density) * fontSize;
        const y = drops[i] * fontSize;

        // Create gradient effect for each column
        const gradient = ctx.createLinearGradient(x, y - fontSize * 10, x, y);
        gradient.addColorStop(0, 'rgba(0, 255, 136, 0)');
        gradient.addColorStop(0.8, `rgba(0, 255, 136, ${0.3 * opacities[i]})`);
        gradient.addColorStop(1, `rgba(180, 255, 220, ${0.8 * opacities[i]})`);

        ctx.fillStyle = gradient;

        // Draw trail
        for (let j = 0; j < 15; j++) {
          const trailY = y - j * fontSize;
          if (trailY > 0 && trailY < canvas.height) {
            const trailOpacity = (1 - j / 15) * opacities[i];
            const char = charArray[Math.floor(Math.random() * charArray.length)];
            
            if (j === 0) {
              // Head of the stream - brightest
              ctx.fillStyle = `rgba(180, 255, 220, ${trailOpacity})`;
            } else {
              ctx.fillStyle = `rgba(0, 255, 136, ${trailOpacity * 0.4})`;
            }
            
            ctx.fillText(char, x, trailY);
          }
        }

        drops[i] += speeds[i] * speed;

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.98) {
          drops[i] = 0;
          speeds[i] = Math.random() * 0.5 + 0.5;
          opacities[i] = Math.random() * 0.5 + 0.5;
        }
      }

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationId);
    };
  }, [opacity, speed, density]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ opacity, zIndex: 0 }}
    />
  );
}
