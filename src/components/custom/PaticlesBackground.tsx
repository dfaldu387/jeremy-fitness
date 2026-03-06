import React, { useState } from "react";
import { StyleSheet } from "react-native";
import WebView from "react-native-webview";
import { Appearance } from "react-native";
import { useTheme } from "@context/ThemeContext";

const ParticleBackground = () => {
  const { theme } = useTheme();
  const [loaded, setLoaded] = useState(false);
  const colorScheme = Appearance.getColorScheme();

  const particleHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Particle Interaction</title>
<style>
  body, html {
    margin: 0;
    padding: 0;
    overflow: hidden;
    width: 100%;
    height: 100%;
    touch-action: none;
    background: ${theme.appBackground};
  }
  canvas {
    display: block;
    position: absolute;
    top: 0; left: 0;
  }
</style>
</head>
<body>
<canvas id="particles"></canvas>
<script>
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');

  const particleLineColor = "${colorScheme === 'light' ? 'rgba(138, 114, 114, 0.3)' : 'rgba(255, 255, 255, 0.3)'}";

  let particles = [];
  let rippleCircles = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    particles = Array.from({ length: 100 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4,
      radius: Math.random() * 2 + 1.5
    }));
  }

  window.addEventListener('resize', resize);
  resize();

  // Repel particles from touch/click
  function repelParticles(x, y) {
    particles.forEach(p => {
      const dx = p.x - x;
      const dy = p.y - y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 200) { // Increased touch area from 120 → 200
        const force = (200 - dist) / 200;
        const angle = Math.atan2(dy, dx);
        p.vx += Math.cos(angle) * force * 6;
        p.vy += Math.sin(angle) * force * 6;
      }
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw particles
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
    });

    // Draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 150) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = particleLineColor;
          ctx.stroke();
        }
      }
    }

    // Draw green ripple effect
    rippleCircles.forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
       ctx.fillStyle = "${colorScheme === 'light' ? "rgba(236, 227, 227, 0.3)" : "rgba(19, 18, 18, 0.3)"}";
      ctx.fill();
      r.radius += 4; // expand
      r.alpha -= 0.03; // fade
      if (r.alpha <= 0) rippleCircles.splice(idx, 1);
    });

    requestAnimationFrame(draw);
  }

  draw();

  function createRipple(x, y) {
    rippleCircles.push({ x, y, radius: 60, alpha: 0.6 }); 
    repelParticles(x, y);
  }

  window.addEventListener('click', e => createRipple(e.clientX, e.clientY));
  window.addEventListener('touchstart', e => {
    const t = e.touches[0];
    createRipple(t.clientX, t.clientY);
  });

  window.addEventListener('dblclick', e => e.preventDefault());
  window.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
</script>
</body>
</html>
`;

  return (
    <WebView
      originWhitelist={["*"]}
      source={{ html: particleHTML }}
      style={styles.webView}
      scrollEnabled={false}
      onLoad={() => setLoaded(true)}
    />
  );
};

export default ParticleBackground;

const styles = StyleSheet.create({
  webView: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
    flex: 1,
  },
});
