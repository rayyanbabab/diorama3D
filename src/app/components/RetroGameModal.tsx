import React, { useRef, useEffect, useState } from "react";
import { X, Trophy, Play, RotateCcw } from "lucide-react";
import { audioService } from "../diorama/audioService";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const RetroGameModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<"menu" | "playing" | "gameover">("menu");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem("elevasi_game_highscore") || 0);
    } catch {
      return 0;
    }
  });

  const stateRef = useRef({
    planeY: 150,
    velocity: 0,
    pipes: [] as { x: number; top: number; bottom: number; passed: boolean }[],
    score: 0,
    isRunning: false,
    timer: 0,
  });

  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    let animId = 0;
    const gravity = 0.35;
    const jump = -6.5;

    const spawnPipe = () => {
      const gap = 110;
      const top = 40 + Math.random() * (canvas.height - gap - 80);
      stateRef.current.pipes.push({
        x: canvas.width,
        top,
        bottom: top + gap,
        passed: false,
      });
    };

    const loop = () => {
      // Background (retro sunset gradient)
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, "#1e1b4b");
      grad.addColorStop(0.6, "#db2777");
      grad.addColorStop(1, "#f59e0b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Distant retro city skyline / clouds
      ctx.fillStyle = "rgba(15, 23, 42, 0.4)";
      ctx.fillRect(0, canvas.height - 35, canvas.width, 35);

      if (stateRef.current.isRunning) {
        stateRef.current.velocity += gravity;
        stateRef.current.planeY += stateRef.current.velocity;

        // Pipe spawning
        stateRef.current.timer++;
        if (stateRef.current.timer % 85 === 0) {
          spawnPipe();
        }

        // Update pipes
        for (let i = stateRef.current.pipes.length - 1; i >= 0; i--) {
          const p = stateRef.current.pipes[i];
          p.x -= 2.6;

          // Draw Pipes (pastel study book stacks)
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(p.x, 0, 42, p.top);
          ctx.fillStyle = "#0284c7";
          ctx.fillRect(p.x - 3, p.top - 12, 48, 12);

          ctx.fillStyle = "#fb7185";
          ctx.fillRect(p.x, p.bottom, 42, canvas.height - p.bottom);
          ctx.fillStyle = "#e11d48";
          ctx.fillRect(p.x - 3, p.bottom, 48, 12);

          // Score check
          if (!p.passed && p.x + 42 < 60) {
            p.passed = true;
            stateRef.current.score++;
            setScore(stateRef.current.score);
            audioService.play8bitScore();
          }

          // Collision check
          const planeX = 60;
          const planeR = 12;
          const planeY = stateRef.current.planeY;

          if (
            planeX + planeR > p.x &&
            planeX - planeR < p.x + 42 &&
            (planeY - planeR < p.top || planeY + planeR > p.bottom)
          ) {
            // Hit!
            gameOver();
          }

          // Remove off-screen pipes
          if (p.x < -50) {
            stateRef.current.pipes.splice(i, 1);
          }
        }

        // Floor / ceiling collision
        if (stateRef.current.planeY > canvas.height - 20 || stateRef.current.planeY < 10) {
          gameOver();
        }
      }

      // Draw Paper Airplane
      ctx.save();
      ctx.translate(60, stateRef.current.planeY);
      const angle = Math.min(Math.PI / 4, Math.max(-Math.PI / 4, stateRef.current.velocity * 0.08));
      ctx.rotate(angle);

      // Low poly dart shape
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(-14, -12);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#f1f5f9";
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(-8, 0);
      ctx.lineTo(-14, 12);
      ctx.closePath();
      ctx.fill();

      // Wing fold
      ctx.fillStyle = "#f43f5e";
      ctx.fillRect(-2, -3, 6, 6);
      ctx.restore();

      // Score HUD
      if (stateRef.current.isRunning) {
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 24px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${stateRef.current.score}`, canvas.width / 2, 45);
      }

      animId = requestAnimationFrame(loop);
    };

    const gameOver = () => {
      stateRef.current.isRunning = false;
      setGameState("gameover");
      audioService.playPop();

      const finalScore = stateRef.current.score;
      if (finalScore > highScore) {
        setHighScore(finalScore);
        try {
          localStorage.setItem("elevasi_game_highscore", finalScore.toString());
        } catch {}
      }
    };

    loop();

    return () => cancelAnimationFrame(animId);
  }, [isOpen, highScore]);

  const startGame = () => {
    stateRef.current = {
      planeY: 150,
      velocity: 0,
      pipes: [],
      score: 0,
      isRunning: true,
      timer: 0,
    };
    setScore(0);
    setGameState("playing");
    audioService.play8bitJump();
  };

  const handleFlap = () => {
    if (gameState === "playing") {
      stateRef.current.velocity = -6.5;
      audioService.play8bitJump();
    } else if (gameState === "menu" || gameState === "gameover") {
      startGame();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex flex-col items-center">
        {/* RETRO CRT TV CABINET */}
        <div className="relative w-[360px] sm:w-[420px] rounded-3xl border-4 border-[#3a2820] bg-gradient-to-b from-[#5c4033] to-[#2e1d15] p-5 shadow-2xl">
          {/* TV Brand Plate */}
          <div className="flex items-center justify-between pb-2">
            <span className="font-mono text-[10px] tracking-widest text-amber-200 uppercase font-bold">
              ELEVASIVISION 1986 · RETRO ARCADE
            </span>
            <button
              onClick={onClose}
              className="flex size-6 items-center justify-center rounded-full bg-black/40 text-neutral-300 hover:text-white"
            >
              <X className="size-3.5" />
            </button>
          </div>

          {/* CRT Curved Screen */}
          <div
            onClick={handleFlap}
            className="relative cursor-pointer overflow-hidden rounded-2xl border-4 border-black/80 bg-black shadow-inner"
          >
            <canvas ref={canvasRef} width={380} height={340} className="w-full h-auto block" />

            {/* CRT Scanline Overlay Effect */}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px]" />

            {/* Menu Overlay */}
            {gameState === "menu" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 p-4 text-center">
                <span className="text-3xl mb-1">✈️</span>
                <h3 className="font-mono font-bold text-lg text-amber-300 tracking-wider">
                  FLAPPY LOVE PLANE
                </h3>
                <p className="font-mono text-xs text-white/80 mt-1 max-w-[240px]">
                  Klik / Tap untuk kepakkan sayap & lewati tumpukan buku!
                </p>
                <button
                  onClick={startGame}
                  className="mt-4 flex items-center gap-1.5 rounded-xl bg-pink-500 px-5 py-2 font-mono text-xs font-bold text-white shadow-lg hover:bg-pink-600 active:scale-95 transition"
                >
                  <Play className="size-3.5" /> MULAI GAME
                </button>
              </div>
            )}

            {/* Game Over Overlay */}
            {gameState === "gameover" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 p-4 text-center">
                <span className="text-3xl mb-1">💥</span>
                <h3 className="font-mono font-bold text-lg text-rose-400 tracking-wider">
                  GAME OVER!
                </h3>
                <div className="my-2 rounded-xl bg-black/60 p-3 font-mono text-xs text-white border border-white/10">
                  <div>Skor Akhir: <span className="font-bold text-amber-300">{score}</span></div>
                  <div>Rekor Terbaik: <span className="font-bold text-emerald-400">{highScore}</span></div>
                </div>
                <button
                  onClick={startGame}
                  className="mt-2 flex items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2 font-mono text-xs font-bold text-white shadow-lg hover:bg-amber-600 active:scale-95 transition"
                >
                  <RotateCcw className="size-3.5" /> MAIN LAGI
                </button>
              </div>
            )}
          </div>

          {/* Bottom TV Knobs & High Score Badge */}
          <div className="mt-3 flex items-center justify-between text-xs text-amber-200/90 font-mono">
            <div className="flex items-center gap-1.5">
              <Trophy className="size-3.5 text-amber-400" />
              <span>HIGH SCORE: {highScore}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-rose-500 animate-pulse" />
              <span className="text-[10px]">CH-01</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
