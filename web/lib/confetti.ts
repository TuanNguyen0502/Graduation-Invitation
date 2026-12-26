const COLORS = ["#3b5bff", "#d4f42a", "#ff7ac6", "#ff9a3d", "#8fd3ff", "#c9b8ff"];

export async function popConfetti(big = false) {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const confetti = (await import("canvas-confetti")).default;
  const shot = (o: object) => confetti({ colors: COLORS, disableForReducedMotion: true, ...o });
  if (!big) return void shot({ particleCount: 70, spread: 70, origin: { y: 0.7 } });
  shot({ particleCount: 120, spread: 90, origin: { x: 0.2, y: 0.8 }, angle: 60 });
  shot({ particleCount: 120, spread: 90, origin: { x: 0.8, y: 0.8 }, angle: 120 });
  setTimeout(() => shot({ particleCount: 100, spread: 120, startVelocity: 35, origin: { y: 0.5 } }), 250);
}
