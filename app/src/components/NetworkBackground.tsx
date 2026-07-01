import { useRef, useEffect } from 'react';

interface NetworkBackgroundProps {
  opacity?: number;
  particleCount?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  originalX: number;
  originalY: number;
  displacementX: number;
  displacementY: number;
}

export default function NetworkBackground({ opacity = 0.3, particleCount = 100 }: NetworkBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Initialize particles
    const particles: Particle[] = [];
    for (let i = 0; i < particleCount; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: 2 + Math.random() * 2,
        originalX: x,
        originalY: y,
        displacementX: 0,
        displacementY: 0,
      });
    }
    particlesRef.current = particles;

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const particles = particlesRef.current;
      const mouse = mouseRef.current;

      // Update and draw particles
      for (const p of particles) {
        // Random drift
        p.x += p.vx;
        p.y += p.vy;

        // Bounce off edges
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        // Mouse interaction - attraction
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          const force = (100 - dist) / 100 * 0.02;
          p.displacementX += dx * force;
          p.displacementY += dy * force;
        }

        // Lerp decay
        p.displacementX *= 0.95;
        p.displacementY *= 0.95;

        const finalX = p.x + p.displacementX;
        const finalY = p.y + p.displacementY;

        // Draw particle
        ctx.beginPath();
        ctx.arc(finalX, finalY, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(37, 99, 235, ${0.15 * opacity})`;
        ctx.fill();
      }

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i];
          const p2 = particles[j];
          const ddx = (p1.x + p1.displacementX) - (p2.x + p2.displacementX);
          const ddy = (p1.y + p1.displacementY) - (p2.y + p2.displacementY);
          const dist = Math.sqrt(ddx * ddx + ddy * ddy);

          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p1.x + p1.displacementX, p1.y + p1.displacementY);
            ctx.lineTo(p2.x + p2.displacementX, p2.y + p2.displacementY);
            ctx.strokeStyle = `rgba(37, 99, 235, ${0.05 * opacity * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // Mouse connections
      for (const p of particles) {
        const ddx = (p.x + p.displacementX) - mouse.x;
        const ddy = (p.y + p.displacementY) - mouse.y;
        const dist = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(p.x + p.displacementX, p.y + p.displacementY);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(37, 99, 235, ${0.1 * opacity * (1 - dist / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }

      animRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [opacity, particleCount]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
