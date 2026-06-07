import { useCallback, useEffect, useRef, useState } from 'react';

const UNITY_IFRAME_URL = 'https://grad-upload2026.s3.eu-north-1.amazonaws.com/unity/index.html';

export default function useUnityAvatar(active) {
  const unityIframeRef = useRef(null);
  const [unityReady, setUnityReady] = useState(false);

  useEffect(() => {
    if (!active) {
      setUnityReady(false);
      return undefined;
    }

    const handleMessage = (event) => {
      if (event.data?.type === 'unity-ready') {
        setUnityReady(true);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [active]);

  const sendAudioToUnity = useCallback(
    (url) => {
      if (!active || !url) return false;
      const target = unityIframeRef.current?.contentWindow;
      if (!target) return false;

      target.postMessage({ method: 'PlayInterviewResponse', url }, '*');
      return true;
    },
    [active]
  );

  return {
    unityIframeRef,
    unityReady,
    unityUrl: UNITY_IFRAME_URL,
    sendAudioToUnity,
  };
}
