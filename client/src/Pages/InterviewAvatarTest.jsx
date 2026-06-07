import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FaMicrophoneAlt, FaPlayCircle, FaStepForward, FaStopCircle } from 'react-icons/fa';
import { generateInterviewPromptAudio as requestInterviewPromptAudio } from '../services/InterviewService';
import useAuth from '../hooks/useAuth';
import styles from './InterviewAvatarTest.module.css';

const TEST_QUESTIONS = [
  'Tell me about yourself in one minute.',
  'Why do you want to work with our team?',
  'Describe a challenge you solved recently.',
  'How do you handle feedback in fast projects?',
];

const DEFAULT_STREAM_URL = 'https://grad-upload2026.s3.eu-north-1.amazonaws.com/interview-audio/1769631637721-q697a6f3c0456af9645c43b9a-697a35fba72d87afc17495c5.mp3';

export default function InterviewAvatarTest() {
  const { auth } = useAuth();

  const [started, setStarted] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [promptText, setPromptText] = useState(TEST_QUESTIONS[0]);
  const [audioUrl, setAudioUrl] = useState('');
  const [status, setStatus] = useState('Idle');
  const [isTalking, setIsTalking] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [mouthOpen, setMouthOpen] = useState(0);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [streamUrl, setStreamUrl] = useState(DEFAULT_STREAM_URL);
  const [unityReady, setUnityReady] = useState(false);

  const audioRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const rafRef = useRef(null);
  const unityIframeRef = useRef(null);

  const currentQuestion = useMemo(() => TEST_QUESTIONS[questionIndex], [questionIndex]);

  const stopMetering = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setMouthOpen(0);
  }, []);

  const cleanupAudioGraph = useCallback(async () => {
    stopMetering();

    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }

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

    setIsTalking(false);
    setStatus('Idle');
  }, [stopMetering]);

  const playWithLipSync = useCallback(async (url) => {
    await cleanupAudioGraph();

    const audio = new Audio(url);
    audio.crossOrigin = 'anonymous';
    audioRef.current = audio;

    setStatus('Talking');
    setIsTalking(true);

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        const context = new AudioContextClass();
        audioContextRef.current = context;

        const analyser = context.createAnalyser();
        analyser.fftSize = 256;
        analyserRef.current = analyser;

        const source = context.createMediaElementSource(audio);
        sourceRef.current = source;

        source.connect(analyser);
        analyser.connect(context.destination);

        const data = new Uint8Array(analyser.frequencyBinCount);

        const tick = () => {
          analyser.getByteTimeDomainData(data);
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
      }
    } catch {
      // If analyser creation fails (CORS/WebGL browser limits), keep plain playback.
    }

    audio.onended = () => {
      setIsTalking(false);
      setStatus('Idle');
      stopMetering();
    };

    audio.onerror = () => {
      setIsTalking(false);
      setStatus('Audio Error');
      stopMetering();
      setError('Audio playback failed. If this is a browser build, verify S3 CORS allows GET from this origin.');
    };

    await audio.play();
  }, [cleanupAudioGraph, stopMetering]);

  const handleStart = useCallback(() => {
    setStarted(true);
    setStatus('Session Ready');
    setError('');
    setPromptText(TEST_QUESTIONS[0]);
  }, []);

  const sendAudioToUnity = useCallback((url) => {
    if (unityIframeRef.current?.contentWindow) {
      unityIframeRef.current.contentWindow.postMessage(
        { method: 'PlayInterviewResponse', url },
        '*'
      );
      return true;
    }
    return false;
  }, []);

  const handleGenerateAndPlay = useCallback(async () => {
    if (!promptText.trim() || isGenerating) {
      return;
    }

    if (!auth?.accessToken) {
      setError('Missing auth token. Please login to call the backend endpoint.');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const response = await requestInterviewPromptAudio(promptText.trim(), auth.accessToken, null);
      setAudioUrl(response.audioUrl);
      setStreamUrl(response.audioUrl);
      if (unityReady && sendAudioToUnity(response.audioUrl)) {
        await cleanupAudioGraph();
        setStatus('Unity Playing');
        return;
      }
      await playWithLipSync(response.audioUrl);
    } catch (requestError) {
      setError(requestError?.response?.data?.error || requestError.message || 'Failed to generate prompt audio.');
      setStatus('Idle');
      setIsTalking(false);
    } finally {
      setIsGenerating(false);
    }
  }, [auth?.accessToken, cleanupAudioGraph, isGenerating, playWithLipSync, promptText, sendAudioToUnity, unityReady]);

  const handleStreamUrlPlay = useCallback(async () => {
    if (!streamUrl.trim()) {
      setError('Please provide a valid mp3 URL first.');
      return;
    }

    setError('');
    setAudioUrl(streamUrl.trim());

    if (unityReady && sendAudioToUnity(streamUrl.trim())) {
      await cleanupAudioGraph();
      setStatus('Unity Playing');
      return;
    }

    await playWithLipSync(streamUrl.trim());
  }, [cleanupAudioGraph, playWithLipSync, sendAudioToUnity, streamUrl, unityReady]);

  const handleNextQuestion = useCallback(() => {
    const nextIndex = (questionIndex + 1) % TEST_QUESTIONS.length;
    setQuestionIndex(nextIndex);
    setPromptText(TEST_QUESTIONS[nextIndex]);
    setError('');
  }, [questionIndex]);

  useEffect(() => {
    const handleMessage = (event) => {
      // Handle messages from Unity iframe
      if (event.data?.type === 'unity-ready') {
        console.log('Unity iframe initialized');
        setUnityReady(true);
        setStatus('Unity Ready');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    return () => {
      cleanupAudioGraph();
    };
  }, [cleanupAudioGraph]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Interview Avatar Sandbox</h1>
        <p>Standalone test flow that mimics interview TTS playback without entering the real interview route.</p>
      </header>

      {!started ? (
        <section className={styles.startCard}>
          <h2>Ready to test Eric?</h2>
          <p>Start a local interview simulation, generate TTS from text, and validate avatar lip-sync behavior.</p>
          <button className={styles.startBtn} onClick={handleStart}>
            <FaPlayCircle />
            <span>Start Test Session</span>
          </button>
        </section>
      ) : (
        <main className={styles.grid}>
          <div className={styles.avatarPanel}>
            <iframe
              ref={unityIframeRef}
              src="https://grad-upload2026.s3.eu-north-1.amazonaws.com/unity/index.html"
              title="Eric Avatar - WebGL"
              className={styles.unityIframe}
              allow="autoplay"
            />

            <div className={styles.avatarMeta}>
              <h3>Eric Avatar (Unity WebGL)</h3>
              <span>{status}</span>
            </div>
          </div>

          <section className={styles.controlCard}>
            <div className={styles.rowTitle}>
              <h2>Mock Interview Prompt</h2>
              <span>
                Question {questionIndex + 1} / {TEST_QUESTIONS.length}
              </span>
            </div>

            <div className={styles.questionHint}>{currentQuestion}</div>

            <label className={styles.inputLabel} htmlFor="avatarPrompt">Prompt for TTS</label>
            <textarea
              id="avatarPrompt"
              className={styles.textarea}
              value={promptText}
              onChange={(event) => setPromptText(event.target.value)}
              rows={5}
              placeholder="Type what the interviewer avatar should say..."
              disabled={isGenerating}
            />

            <label className={styles.inputLabel} htmlFor="streamUrlInput">Stream Existing MP3 URL</label>
            <input
              id="streamUrlInput"
              className={styles.urlInput}
              value={streamUrl}
              onChange={(event) => setStreamUrl(event.target.value)}
              placeholder="Paste your direct mp3/s3 URL here..."
              autoComplete="off"
            />

            {audioUrl && <div className={styles.urlPreview}>Last audio: {audioUrl}</div>}
            {error && <div className={styles.error}>{error}</div>}

            <div className={styles.actions}>
              <button
                className={styles.primaryBtn}
                onClick={handleGenerateAndPlay}
                disabled={isGenerating || !promptText.trim()}
              >
                <FaMicrophoneAlt />
                <span>{isGenerating ? 'Generating...' : 'Generate & Play'}</span>
              </button>

              <button className={styles.secondaryBtn} onClick={handleNextQuestion}>
                <FaStepForward />
                <span>Next Mock Question</span>
              </button>

              <button className={styles.secondaryBtn} onClick={handleStreamUrlPlay}>
                <FaPlayCircle />
                <span>Play URL Stream</span>
              </button>

              <button className={styles.stopBtn} onClick={cleanupAudioGraph}>
                <FaStopCircle />
                <span>Stop Audio</span>
              </button>
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
