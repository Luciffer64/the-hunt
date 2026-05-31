import { useCallback, useEffect, useMemo, useRef } from 'react';

export function useAudio(enabled: boolean) {
  const contextRef = useRef<AudioContext | null>(null);
  const ambientRef = useRef<{ oscillator: OscillatorNode; gain: GainNode } | null>(null);

  const getContext = useCallback(() => {
    if (!contextRef.current) {
      contextRef.current = new AudioContext();
    }
    return contextRef.current;
  }, []);

  const playTone = useCallback(
    (frequency: number, duration: number, type: OscillatorType, gainValue = 0.04) => {
      if (!enabled) return;
      const context = getContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(gainValue, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + duration);
    },
    [enabled, getContext]
  );

  const sounds = useMemo(
    () => ({
      move: () => playTone(188, 0.18, 'triangle', 0.035),
      capture: () => {
        playTone(72, 0.22, 'sawtooth', 0.055);
        setTimeout(() => playTone(124, 0.16, 'triangle', 0.035), 80);
      },
      victory: () => {
        playTone(294, 0.22, 'triangle', 0.045);
        setTimeout(() => playTone(440, 0.26, 'triangle', 0.04), 170);
        setTimeout(() => playTone(587, 0.34, 'sine', 0.035), 340);
      },
      defeat: () => {
        playTone(164, 0.2, 'sawtooth', 0.045);
        setTimeout(() => playTone(96, 0.38, 'sawtooth', 0.035), 180);
      }
    }),
    [playTone]
  );

  useEffect(() => {
    if (!enabled) {
      ambientRef.current?.oscillator.stop();
      ambientRef.current = null;
      return;
    }

    const context = getContext();
    if (ambientRef.current) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = 55;
    gain.gain.value = 0.012;
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    ambientRef.current = { oscillator, gain };

    return () => {
      try {
        oscillator.stop();
      } catch {
        // The oscillator may already be stopped when toggling sound quickly.
      }
      ambientRef.current = null;
    };
  }, [enabled, getContext]);

  return sounds;
}
