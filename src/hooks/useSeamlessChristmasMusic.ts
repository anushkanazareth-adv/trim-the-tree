import {useCallback, useEffect, useRef, useState} from 'react';

/**
 * Automatically plays the full Christmas tune unmuted on load whenever allowed
 * by browser policy. If the browser blocks unmuted autoplay on a fresh visit,
 * any tap, click, or keypress anywhere on the page synchronously unlocks and
 * starts playback immediately in capture phase, then loops gaplessly.
 */
export function useSeamlessChristmasMusic(src: string) {
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const fallbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const loopBoundsRef = useRef<{start: number; end: number}>({start: 0, end: 0});
  const mutedRef = useRef(false);
  const webAudioStartedRef = useRef(false);

  const findAudibleBounds = (buffer: AudioBuffer): {start: number; end: number} => {
    const sampleRate = buffer.sampleRate;
    const length = buffer.length;
    const channels = buffer.numberOfChannels;
    const threshold = 0.003;

    let firstSample = 0;
    outerStart: for (let i = 0; i < length; i++) {
      for (let ch = 0; ch < channels; ch++) {
        if (Math.abs(buffer.getChannelData(ch)[i]) > threshold) {
          firstSample = i;
          break outerStart;
        }
      }
    }

    let lastSample = length - 1;
    outerEnd: for (let i = length - 1; i > firstSample; i--) {
      for (let ch = 0; ch < channels; ch++) {
        if (Math.abs(buffer.getChannelData(ch)[i]) > threshold) {
          lastSample = i;
          break outerEnd;
        }
      }
    }

    const start = Math.max(0, firstSample / sampleRate);
    const end = Math.min(buffer.duration, (lastSample + 1) / sampleRate);
    if (end - start < 1) {
      return {start: 0, end: buffer.duration};
    }
    return {start, end};
  };

  const startWebAudioAt = useCallback((offsetSeconds?: number) => {
    const ctx = ctxRef.current;
    const gain = gainRef.current;
    const buffer = bufferRef.current;
    if (!ctx || !gain || !buffer || webAudioStartedRef.current || mutedRef.current) {
      return false;
    }

    const {start, end} = loopBoundsRef.current;
    const span = Math.max(1, end - start);
    const rawOffset =
      typeof offsetSeconds === 'number' && offsetSeconds >= start && offsetSeconds < end
        ? offsetSeconds
        : start + ((offsetSeconds || 0) % span);

    if (fallbackAudioRef.current && !fallbackAudioRef.current.paused) {
      fallbackAudioRef.current.pause();
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = start;
    source.loopEnd = end;
    source.connect(gain);
    source.start(0, Math.max(start, Math.min(end - 0.05, rawOffset)));
    sourceRef.current = source;
    webAudioStartedRef.current = true;
    setIsPlaying(true);
    return true;
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fallbackAudio = new Audio(src);
    fallbackAudio.loop = true;
    fallbackAudio.volume = 0.55;
    fallbackAudio.preload = 'auto';
    fallbackAudio.setAttribute('playsinline', '');
    fallbackAudio.setAttribute('webkit-playsinline', '');
    fallbackAudioRef.current = fallbackAudio;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext})
        .webkitAudioContext;

    const ctx = AudioCtx ? new AudioCtx() : null;
    if (ctx) {
      const gain = ctx.createGain();
      gain.gain.value = 0.55;
      gain.connect(ctx.destination);
      ctxRef.current = ctx;
      gainRef.current = gain;
    }

    const gestureEvents: Array<keyof DocumentEventMap> = [
      'touchstart',
      'touchend',
      'pointerdown',
      'mousedown',
      'click',
      'keydown',
    ];

    const removeGestureListeners = () => {
      for (const ev of gestureEvents) {
        document.removeEventListener(ev, unlockSynchronously, {capture: true});
      }
    };

    // Must remain synchronous on the gesture tick so iOS Safari & Chrome unlock immediately
    function unlockSynchronously() {
      if (cancelled || mutedRef.current) return;

      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().then(() => {
          if (!cancelled && !mutedRef.current && bufferRef.current && !webAudioStartedRef.current) {
            const offset = !fallbackAudio.paused ? fallbackAudio.currentTime : undefined;
            if (startWebAudioAt(offset)) {
              removeGestureListeners();
            }
          }
        }).catch(() => {});
      }

      if (ctx && ctx.state === 'running' && bufferRef.current && !webAudioStartedRef.current) {
        const offset = !fallbackAudio.paused ? fallbackAudio.currentTime : undefined;
        if (startWebAudioAt(offset)) {
          removeGestureListeners();
          return;
        }
      }

      if (!webAudioStartedRef.current && fallbackAudio.paused) {
        const playPromise = fallbackAudio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              if (!cancelled && !mutedRef.current) {
                setIsPlaying(true);
                if (!ctx || webAudioStartedRef.current) {
                  removeGestureListeners();
                }
              }
            })
            .catch(() => {});
        }
      }
    }

    // Attempt immediate unmuted autoplay on initial load
    const initialPlay = fallbackAudio.play();
    if (initialPlay && typeof initialPlay.then === 'function') {
      initialPlay
        .then(() => {
          if (!cancelled && !mutedRef.current) {
            setIsPlaying(true);
          }
        })
        .catch(() => {
          // Blocked until first user interaction; capture listeners below will unlock on any tap
        });
    }

    if (ctx && ctx.state === 'running') {
      void ctx.resume().catch(() => {});
    }

    // Pre-decode full song for gapless Web Audio loop
    if (ctx) {
      void (async () => {
        try {
          const res = await fetch(src);
          const arrayBuf = await res.arrayBuffer();
          if (cancelled) return;
          const decoded = await ctx.decodeAudioData(arrayBuf);
          if (cancelled) return;
          bufferRef.current = decoded;
          loopBoundsRef.current = findAudibleBounds(decoded);
          if (ctx.state === 'running' && !mutedRef.current && !webAudioStartedRef.current) {
            const offset = !fallbackAudio.paused ? fallbackAudio.currentTime : undefined;
            if (startWebAudioAt(offset)) {
              removeGestureListeners();
            }
          }
        } catch {
          // Keep HTMLAudioElement loop active
        }
      })();
    }

    for (const ev of gestureEvents) {
      document.addEventListener(ev, unlockSynchronously, {capture: true, passive: true});
    }

    return () => {
      cancelled = true;
      removeGestureListeners();
      try {
        fallbackAudio.pause();
        fallbackAudio.src = '';
      } catch {
        // Ignore cleanup errors
      }
      try {
        sourceRef.current?.stop();
        sourceRef.current?.disconnect();
      } catch {
        // Ignore cleanup errors
      }
      if (ctx) {
        void ctx.close().catch(() => {});
      }
      ctxRef.current = null;
      gainRef.current = null;
      sourceRef.current = null;
      bufferRef.current = null;
      fallbackAudioRef.current = null;
      webAudioStartedRef.current = false;
    };
  }, [src, startWebAudioAt]);

  const toggleMute = useCallback(() => {
    const ctx = ctxRef.current;
    const fallbackAudio = fallbackAudioRef.current;

    // If audio was still waiting for a first gesture, treat click as unlock/play rather than mute
    if (!mutedRef.current && !isPlaying) {
      mutedRef.current = false;
      setIsMuted(false);
      if (ctx) {
        void ctx.resume().then(() => {
          if (bufferRef.current && !webAudioStartedRef.current) {
            startWebAudioAt();
          } else {
            setIsPlaying(true);
          }
        }).catch(() => {});
      }
      if (fallbackAudio && !webAudioStartedRef.current) {
        void fallbackAudio.play().then(() => setIsPlaying(true)).catch(() => {});
      }
      return;
    }

    if (!mutedRef.current) {
      mutedRef.current = true;
      setIsMuted(true);
      setIsPlaying(false);
      if (fallbackAudio && !fallbackAudio.paused) {
        fallbackAudio.pause();
      }
      if (ctx && ctx.state === 'running') {
        void ctx.suspend().catch(() => {});
      }
    } else {
      mutedRef.current = false;
      setIsMuted(false);
      if (ctx && webAudioStartedRef.current) {
        void ctx
          .resume()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      } else if (ctx && bufferRef.current) {
        void ctx
          .resume()
          .then(() => {
            startWebAudioAt();
          })
          .catch(() => {});
      } else if (fallbackAudio) {
        void fallbackAudio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    }
  }, [isPlaying, startWebAudioAt]);

  return {isMuted, isPlaying, toggleMute};
}
