import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Custom hook for detecting and preventing cheating during interviews
 * Implements fullscreen API, tab visibility detection, window focus tracking
 */
export function useCheatingPrevention() {
  // Cheating detection state
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [windowFocused, setWindowFocused] = useState(true);
  const [violations, setViolations] = useState([]);
  const [warningCount, setWarningCount] = useState(0);
  const [isInterviewActive, setIsInterviewActive] = useState(false);

  // Refs
  const violationCallbackRef = useRef(null);
  const maxWarnings = 3;

  /**
   * Request fullscreen mode
   */
  const requestFullscreen = useCallback(async () => {
    try {
      const element = document.documentElement;
      
      if (element.requestFullscreen) {
        await element.requestFullscreen();
      } else if (element.webkitRequestFullscreen) {
        await element.webkitRequestFullscreen();
      } else if (element.msRequestFullscreen) {
        await element.msRequestFullscreen();
      } else if (element.mozRequestFullScreen) {
        await element.mozRequestFullScreen();
      }
      
      setIsFullscreen(true);
      return true;
    } catch (err) {
      console.error('Fullscreen request failed:', err);
      return false;
    }
  }, []);

  /**
   * Exit fullscreen mode
   */
  const exitFullscreen = useCallback(async () => {
    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        await document.webkitExitFullscreen();
      } else if (document.msExitFullscreen) {
        await document.msExitFullscreen();
      } else if (document.mozCancelFullScreen) {
        await document.mozCancelFullScreen();
      }
      
      setIsFullscreen(false);
    } catch (err) {
      console.error('Exit fullscreen failed:', err);
    }
  }, []);

  /**
   * Log a violation event
   */
  const logViolation = useCallback((type, details = {}) => {
    const violation = {
      type,
      timestamp: new Date().toISOString(),
      details
    };

    setViolations(prev => [...prev, violation]);
    setWarningCount(prev => prev + 1);

    // Call violation callback if set
    if (violationCallbackRef.current) {
      violationCallbackRef.current(violation, warningCount + 1);
    }

    return violation;
  }, [warningCount]);

  /**
   * Set callback for when violations occur
   */
  const onViolation = useCallback((callback) => {
    violationCallbackRef.current = callback;
  }, []);

  /**
   * Start interview protection (enable all monitoring)
   */
  const startProtection = useCallback(async () => {
    setIsInterviewActive(true);
    setViolations([]);
    setWarningCount(0);
    
    // Request fullscreen
    const fullscreenSuccess = await requestFullscreen();
    
    return fullscreenSuccess;
  }, [requestFullscreen]);

  /**
   * Stop interview protection
   */
  const stopProtection = useCallback(() => {
    setIsInterviewActive(false);
    exitFullscreen();
  }, [exitFullscreen]);

  /**
   * Check if user has exceeded max warnings
   */
  const hasExceededWarnings = useCallback(() => {
    return warningCount >= maxWarnings;
  }, [warningCount]);

  /**
   * Get violation summary
   */
  const getViolationSummary = useCallback(() => {
    const summary = {
      total: violations.length,
      byType: {},
      timeline: violations
    };

    violations.forEach(v => {
      summary.byType[v.type] = (summary.byType[v.type] || 0) + 1;
    });

    return summary;
  }, [violations]);

  // Handle fullscreen change
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.msFullscreenElement ||
        document.mozFullScreenElement
      );

      setIsFullscreen(isCurrentlyFullscreen);

      // Log violation if exited fullscreen during active interview
      if (isInterviewActive && !isCurrentlyFullscreen) {
        logViolation('fullscreen_exit', {
          message: 'User exited fullscreen mode'
        });
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('msfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
    };
  }, [isInterviewActive, logViolation]);

  // Handle visibility change (tab switching)
  useEffect(() => {
    const handleVisibilityChange = () => {
      const isVisible = document.visibilityState === 'visible';
      setTabVisible(isVisible);

      if (isInterviewActive && !isVisible) {
        logViolation('tab_switch', {
          message: 'User switched to another tab'
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isInterviewActive, logViolation]);

  // Handle window focus/blur (window minimization)
  useEffect(() => {
    const handleFocus = () => {
      setWindowFocused(true);
    };

    const handleBlur = () => {
      setWindowFocused(false);

      if (isInterviewActive) {
        logViolation('window_blur', {
          message: 'User minimized or unfocused the window'
        });
      }
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
    };
  }, [isInterviewActive, logViolation]);

  // Prevent right-click during active interview
  useEffect(() => {
    const handleContextMenu = (e) => {
      if (isInterviewActive) {
        e.preventDefault();
        logViolation('right_click', {
          message: 'User attempted right-click'
        });
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [isInterviewActive, logViolation]);

  // Prevent certain keyboard shortcuts during active interview
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isInterviewActive) return;

      // Prevent common cheating shortcuts
      const blockedCombinations = [
        { ctrl: true, key: 'Tab' },      // Switch tabs
        { alt: true, key: 'Tab' },       // Switch windows
        { ctrl: true, key: 'n' },        // New window
        { ctrl: true, key: 't' },        // New tab
        { ctrl: true, key: 'w' },        // Close tab
        { ctrl: true, shift: true, key: 'i' }, // Dev tools
        { key: 'F12' },                  // Dev tools
        { key: 'Escape' }                // Exit fullscreen (we handle this differently)
      ];

      for (const combo of blockedCombinations) {
        const ctrlMatch = combo.ctrl ? (e.ctrlKey || e.metaKey) : true;
        const altMatch = combo.alt ? e.altKey : true;
        const shiftMatch = combo.shift ? e.shiftKey : true;
        const keyMatch = e.key === combo.key;

        if (ctrlMatch && altMatch && shiftMatch && keyMatch) {
          if (e.key !== 'Escape') { // Allow escape for accessibility
            e.preventDefault();
            logViolation('blocked_shortcut', {
              message: `User attempted blocked shortcut: ${e.key}`,
              key: e.key,
              ctrl: e.ctrlKey,
              alt: e.altKey,
              shift: e.shiftKey
            });
          }
          break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isInterviewActive, logViolation]);

  // Handle beforeunload (prevent closing)
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isInterviewActive) {
        e.preventDefault();
        e.returnValue = 'You have an interview in progress. Are you sure you want to leave?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isInterviewActive]);

  return {
    // State
    isFullscreen,
    tabVisible,
    windowFocused,
    violations,
    warningCount,
    maxWarnings,
    isInterviewActive,
    // Methods
    requestFullscreen,
    exitFullscreen,
    startProtection,
    stopProtection,
    logViolation,
    onViolation,
    hasExceededWarnings,
    getViolationSummary
  };
}

export default useCheatingPrevention;
