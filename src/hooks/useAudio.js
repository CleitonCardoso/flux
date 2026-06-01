import { useState, useRef, useEffect, useCallback } from 'react';

export function useAudio() {
  const [musicPlaying, setMusicPlaying] = useState(true); // intent: on from the start
  const musicRef = useRef(null);
  const ctxRef   = useRef(null);

  useEffect(() => {
    const audio = new Audio('/music.webm');
    audio.loop   = true;
    audio.volume = 0.4;
    musicRef.current = audio;

    // Try immediate autoplay; if the browser blocks it, start on first interaction.
    function tryPlay() {
      audio.play()
        .then(() => {
          setMusicPlaying(true);
          document.removeEventListener('pointerdown', tryPlay);
          document.removeEventListener('keydown',     tryPlay);
        })
        .catch(() => {});
    }

    tryPlay();
    document.addEventListener('pointerdown', tryPlay);
    document.addEventListener('keydown',     tryPlay);

    return () => {
      audio.pause();
      document.removeEventListener('pointerdown', tryPlay);
      document.removeEventListener('keydown',     tryPlay);
    };
  }, []);

  const getCtx = useCallback(async () => {
    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    } else if (ctxRef.current.state === 'suspended') {
      await ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const playSelectionSound = useCallback(() => {
    getCtx().then(ctx => {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.connect(g); g.connect(ctx.destination);
      osc.frequency.value = 800; osc.type = 'sine';
      g.gain.setValueAtTime(0.22, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start(); osc.stop(ctx.currentTime + 0.1);
    }).catch(() => {});
  }, [getCtx]);

  const playExplosionSound = useCallback(() => {
    getCtx().then(ctx => {
      const osc = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      osc.connect(f); f.connect(g); g.connect(ctx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.3);
      f.type = 'lowpass';
      f.frequency.setValueAtTime(2200, ctx.currentTime);
      f.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);
      g.gain.setValueAtTime(0.35, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start(); osc.stop(ctx.currentTime + 0.3);
    }).catch(() => {});
  }, [getCtx]);

  const toggleMusic = useCallback(() => {
    if (!musicRef.current) return;
    if (musicPlaying) {
      musicRef.current.pause();
      setMusicPlaying(false);
    } else {
      musicRef.current.play().catch(() => {});
      setMusicPlaying(true);
    }
  }, [musicPlaying]);

  return { musicPlaying, toggleMusic, playSelectionSound, playExplosionSound };
}
