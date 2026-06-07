import { useEffect, useRef, useState } from 'react';

export default function useAvatarAudioMeter(audioElement, enabled = true) {
  const [mouthOpen, setMouthOpen] = useState(0);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    let isCancelled = false;

    const stopMetering = () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setMouthOpen(0);
    };

    const cleanupGraph = async () => {
      stopMetering();

      if (sourceRef.current) {
        try {
          sourceRef.current.disconnect();
        } catch {
          // no-op
        }
        sourceRef.current = null;
      }

      if (analyserRef.current) {
        try {
          analyserRef.current.disconnect();
        } catch {
          // no-op
        }
        analyserRef.current = null;
      }

      if (audioContextRef.current) {
        try {
          await audioContextRef.current.close();
        } catch {
          // no-op
        }
        audioContextRef.current = null;
      }
    };

    if (!audioElement || !enabled) {
      cleanupGraph();
      return () => {};
    }

    const startMetering = () => {
      if (!analyserRef.current || !audioElement || audioElement.paused || audioElement.ended) {
        stopMetering();
        return;
      }

      const data = new Uint8Array(analyserRef.current.frequencyBinCount);

      const tick = () => {
        if (!audioElement || audioElement.paused || audioElement.ended || !enabled) {
          stopMetering();
          return;
        }

        analyserRef.current.getByteTimeDomainData(data);
        let sumSquares = 0;
        for (let i = 0; i < data.length; i += 1) {
          const normalized = (data[i] - 128) / 128;
          sumSquares += normalized * normalized;
        }
        const rms = Math.sqrt(sumSquares / data.length);
        const normalizedRms = Math.max(0, Math.min(1, rms * 6));
        setMouthOpen(normalizedRms);
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    const setupGraph = async () => {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
          return;
        }

        const context = new AudioContextClass();
        audioContextRef.current = context;

        const analyser = context.createAnalyser();
        analyser.fftSize = 256;
        analyserRef.current = analyser;

        const source = context.createMediaElementSource(audioElement);
        sourceRef.current = source;

        source.connect(analyser);
        analyser.connect(context.destination);

        if (!audioElement.paused) {
          startMetering();
        }
      } catch {
        // If the analyser fails (CORS restrictions), skip metering.
      }
    };

    const handlePlay = () => startMetering();
    const handlePause = () => stopMetering();

    setupGraph();

    audioElement.addEventListener('play', handlePlay);
    audioElement.addEventListener('pause', handlePause);
    audioElement.addEventListener('ended', handlePause);

    return () => {
      if (isCancelled) return;
      audioElement.removeEventListener('play', handlePlay);
      audioElement.removeEventListener('pause', handlePause);
      audioElement.removeEventListener('ended', handlePause);
      cleanupGraph();
      isCancelled = true;
    };
  }, [audioElement, enabled]);

  return mouthOpen;
}
