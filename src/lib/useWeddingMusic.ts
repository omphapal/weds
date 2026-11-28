import { useCallback, useEffect, useRef, useState } from 'react';
import { music } from './audio.config';

type Preference = 'on' | 'off';
type AudioContextCtor = typeof AudioContext;

function readPreference(): Preference {
  try {
    return window.localStorage.getItem(music.storageKey) === 'off' ? 'off' : 'on';
  } catch {
    return 'on';
  }
}

function writePreference(value: Preference) {
  try {
    window.localStorage.setItem(music.storageKey, value);
  } catch {
    /* private mode or blocked storage: the choice simply is not remembered */
  }
}

/**
 * Looping, low-volume background music.
 * - `begin()` must be called from a tap/click (browsers block autoplay with sound).
 * - Volume is applied through a Web Audio gain node so it also works on iPhone,
 *   where `HTMLMediaElement.volume` is read-only. Falls back to element volume.
 * - A missing or unplayable file never throws; `available` becomes false instead.
 */
export function useWeddingMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const fadeTimer = useRef<number | null>(null);
  const pauseTimer = useRef<number | null>(null);
  const resumeAfterHidden = useRef(false);
  const [preference, setPreference] = useState<Preference>(readPreference);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.preload = 'none';
    audio.src = music.src;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onError = () => { setAvailable(false); setPlaying(false); };
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    audioRef.current = audio;
    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
      audio.pause();
      if (fadeTimer.current) window.clearInterval(fadeTimer.current);
      if (pauseTimer.current) window.clearTimeout(pauseTimer.current);
      void contextRef.current?.close().catch(() => undefined);
      contextRef.current = null;
      gainRef.current = null;
      audioRef.current = null;
    };
  }, []);

  const rampTo = useCallback((target: number, seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const gain = gainRef.current;
    const context = contextRef.current;
    if (gain && context) {
      const now = context.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(target, now + seconds);
      return;
    }
    if (fadeTimer.current) window.clearInterval(fadeTimer.current);
    const from = audio.volume;
    const startedAt = performance.now();
    fadeTimer.current = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - startedAt) / (seconds * 1000));
      audio.volume = Math.min(1, Math.max(0, from + (target - from) * progress));
      if (progress >= 1 && fadeTimer.current) window.clearInterval(fadeTimer.current);
    }, 60);
  }, []);

  const start = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !available) return false;
    if (pauseTimer.current) { window.clearTimeout(pauseTimer.current); pauseTimer.current = null; }
    try {
      if (!contextRef.current) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
        if (Ctor) {
          const context = new Ctor();
          const gain = context.createGain();
          gain.gain.value = 0;
          context.createMediaElementSource(audio).connect(gain).connect(context.destination);
          contextRef.current = context;
          gainRef.current = gain;
        }
      }
    } catch {
      contextRef.current = null;
      gainRef.current = null;
    }
    if (!gainRef.current) audio.volume = 0;
    try {
      // play() and resume() both run inside the guest's tap so iOS and Android allow them.
      const played = audio.play();
      void contextRef.current?.resume();
      await played;
      rampTo(music.volume, music.fadeInSeconds);
      return true;
    } catch {
      setPlaying(false);
      return false;
    }
  }, [available, rampTo]);

  const stop = useCallback(() => {
    rampTo(0, 0.6);
    pauseTimer.current = window.setTimeout(() => audioRef.current?.pause(), 650);
  }, [rampTo]);

  /** Called when the guest opens the invitation. Respects an earlier "off" choice. */
  const begin = useCallback(async () => {
    if (readPreference() === 'off') { setPreference('off'); return; }
    setPreference('on');
    await start();
  }, [start]);

  const toggle = useCallback(async () => {
    if (playing) {
      writePreference('off');
      setPreference('off');
      stop();
      return;
    }
    writePreference('on');
    setPreference('on');
    await start();
  }, [playing, start, stop]);

  useEffect(() => {
    function onVisibility() {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) {
        resumeAfterHidden.current = !audio.paused;
        if (!audio.paused) audio.pause();
      } else if (resumeAfterHidden.current && readPreference() === 'on') {
        resumeAfterHidden.current = false;
        void audio.play().catch(() => undefined);
      }
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return { begin, toggle, on: playing && preference === 'on', available };
}
