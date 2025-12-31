import React, { useState, useEffect, useRef } from 'react';

function TimerExercise() {
  const [tailwindLoaded, setTailwindLoaded] = useState(false);
  
  // Global storage - read only, write on specific events
  const [workoutPlan] = useGlobalStorage('fitness.workoutPlan', []);
  const [activeExerciseIndex, setActiveExerciseIndex] = useGlobalStorage('fitness.activeExerciseIndex', 0);
  const [timerMode, setTimerMode] = useGlobalStorage('fitness.timerMode', 'Interval');
  const [, setGlobalElapsedSeconds] = useGlobalStorage('fitness.elapsedSeconds', 0);
  const [, setUiMessage] = useGlobalStorage('fitness.uiMessage', '');

  // LOCAL state - display only, NOT used for timing
  const [elapsedSec, setElapsedSec] = useState(0);
  const [runningUi, setRunningUi] = useState(false);
  const [devMode, setDevMode] = useState(false);
  
  // Refs for RAF timer - isolated from React render cycle
  const rafIdRef = useRef(null);
  const runningRef = useRef(false);
  const startTimeRef = useRef(0);
  const accumMsRef = useRef(0);
  const lastSecRef = useRef(-1);

  useEffect(() => {
    if (!document.getElementById('tailwind-script')) {
      const tailwindScript = document.createElement('script');
      tailwindScript.id = 'tailwind-script';
      tailwindScript.src = 'https://cdn.tailwindcss.com';
      tailwindScript.onload = () => setTimeout(() => setTailwindLoaded(true), 100);
      document.head.appendChild(tailwindScript);
    } else {
      setTailwindLoaded(true);
    }
  }, []);

  useEffect(() => {
    document.body.style.background = 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 50%, #0f0f0f 100%)';
    document.documentElement.style.minHeight = '100%';
    return () => {
      document.body.style.background = '';
      document.documentElement.style.minHeight = '';
    };
  }, []);

  // Get active exercise safely
  const safeIndex = workoutPlan.length > 0 ? Math.min(Math.max(0, activeExerciseIndex), workoutPlan.length - 1) : 0;
  const activeExercise = workoutPlan.length > 0 ? workoutPlan[safeIndex] : null;

  // RAF Loop - self-contained, no external dependencies
  const tick = useRef(() => {
    if (!runningRef.current) return;
    
    const now = performance.now();
    const totalMs = accumMsRef.current + (now - startTimeRef.current);
    const sec = Math.floor(totalMs / 1000);
    
    // Update display only when second changes
    if (sec !== lastSecRef.current) {
      setElapsedSec(sec);
      lastSecRef.current = sec;
    }
    
    // Auto-stop for Interval mode
    if (timerMode === 'Interval' && activeExercise) {
      const target = activeExercise.durationSec || 60;
      if (sec >= target) {
        setElapsedSec(target);
        lastSecRef.current = target;
        accumMsRef.current = target * 1000;
        runningRef.current = false;
        setRunningUi(false);
        rafIdRef.current = null;
        setGlobalElapsedSeconds(target);
        setUiMessage('Exercise complete!');
        return;
      }
    }
    
    rafIdRef.current = requestAnimationFrame(tick.current);
  });

  // Start timer
  const start = () => {
    if (runningRef.current) return; // Already running
    if (!workoutPlan || workoutPlan.length === 0 || !activeExercise) {
      setUiMessage('No workout plan - click Update Workout');
      return;
    }
    
    runningRef.current = true;
    setRunningUi(true);
    startTimeRef.current = performance.now();
    rafIdRef.current = requestAnimationFrame(tick.current);
  };

  // Pause timer
  const pause = () => {
    if (!runningRef.current) return;
    
    const now = performance.now();
    accumMsRef.current += (now - startTimeRef.current);
    runningRef.current = false;
    setRunningUi(false);
    
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    
    setGlobalElapsedSeconds(Math.floor(accumMsRef.current / 1000));
  };

  // Reset timer
  const reset = () => {
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    
    runningRef.current = false;
    setRunningUi(false);
    accumMsRef.current = 0;
    startTimeRef.current = 0;
    lastSecRef.current = -1;
    setElapsedSec(0);
    setGlobalElapsedSeconds(0);
  };

  // Next exercise
  const next = () => {
    if (workoutPlan.length === 0) return;
    
    reset();
    const nextIndex = (activeExerciseIndex + 1) % workoutPlan.length;
    setActiveExerciseIndex(nextIndex);
    setUiMessage(`Next: ${workoutPlan[nextIndex].name}`);
  };

  // Cleanup ONLY on unmount, exercise change, or mode change
  useEffect(() => {
    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [activeExerciseIndex, timerMode]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (!tailwindLoaded) {
    return <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'Inter, Helvetica, sans-serif', color: '#fff' }}>Loading...</div>;
  }

  return (
    <div className="p-8" style={{ fontFamily: 'Inter, Helvetica, sans-serif', minHeight: '100vh' }}>
      <div 
        className="p-8 rounded-2xl backdrop-blur-sm"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)'
        }}
      >
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-black" style={{ color: '#fff', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Timer & Active Exercise
          </h2>
          {/* Developer Mode Toggle */}
          <button
            onClick={() => setDevMode(!devMode)}
            className="text-xs px-3 py-1 rounded"
            style={{
              backgroundColor: devMode ? 'rgba(0, 255, 135, 0.2)' : 'rgba(255, 255, 255, 0.05)',
              color: devMode ? '#00ff87' : '#666',
              border: devMode ? '1px solid rgba(0, 255, 135, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
              cursor: 'pointer',
              fontFamily: 'monospace'
            }}
          >
            Dev
          </button>
        </div>
        
        {!activeExercise ? (
          <div className="text-center py-12" style={{ color: '#666' }}>
            No plan yet
          </div>
        ) : (
          <div className="space-y-6">
            {/* Mode Toggle */}
            <div className="flex gap-2 p-1 rounded-xl" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', width: 'fit-content' }}>
              {['Interval', 'Stopwatch'].map(mode => (
                <button
                  key={mode}
                  onClick={() => {
                    reset();
                    setTimerMode(mode);
                  }}
                  className="px-6 py-3 rounded-lg text-sm font-bold transition-all"
                  style={{
                    backgroundColor: timerMode === mode ? 'rgba(0, 255, 135, 0.2)' : 'transparent',
                    color: timerMode === mode ? '#00ff87' : '#666',
                    border: timerMode === mode ? '1px solid rgba(0, 255, 135, 0.3)' : 'none',
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em'
                  }}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Active Exercise Card */}
            <div className="p-10 rounded-2xl" style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <div className="text-center mb-10">
                <div className="text-4xl font-black mb-3" style={{ color: '#fff', letterSpacing: '0.02em', textTransform: 'uppercase' }}>
                  {activeExercise.name}
                </div>
                <div className="text-base font-medium" style={{ color: '#999' }}>
                  {activeExercise.instruction}
                </div>
              </div>

              {/* Timer Display */}
              <div className="text-center mb-10">
                <div 
                  className="text-8xl font-black mb-3" 
                  style={{ 
                    color: '#00ff87',
                    fontVariantNumeric: 'tabular-nums',
                    textShadow: '0 0 40px rgba(0, 255, 135, 0.5)'
                  }}
                >
                  {formatTime(elapsedSec)}
                </div>
                {timerMode === 'Interval' && activeExercise.durationSec && (
                  <div className="text-sm font-bold" style={{ color: '#666', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    Target: {activeExercise.durationSec}s
                  </div>
                )}
                {/* Developer Mode Debug Info */}
                {devMode && (
                  <div className="text-xs mt-2" style={{ color: '#444', fontFamily: 'monospace', fontSize: '10px' }}>
                    runningUi: {runningUi ? 'true' : 'false'} | raf: {rafIdRef.current ? 'on' : 'off'} | elapsed: {elapsedSec}s
                  </div>
                )}
              </div>

              {/* Exercise Details */}
              <div className="flex justify-center gap-8 text-sm font-bold mb-10" style={{ color: '#888' }}>
                {activeExercise.sets > 1 && (
                  <div className="text-center">
                    <div style={{ color: '#666', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Sets</div>
                    <div style={{ color: '#fff', fontSize: '18px' }}>{activeExercise.sets}</div>
                  </div>
                )}
                {activeExercise.reps && (
                  <div className="text-center">
                    <div style={{ color: '#666', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Reps</div>
                    <div style={{ color: '#fff', fontSize: '18px' }}>{activeExercise.reps}</div>
                  </div>
                )}
                {activeExercise.restSec > 0 && (
                  <div className="text-center">
                    <div style={{ color: '#666', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Rest</div>
                    <div style={{ color: '#fff', fontSize: '18px' }}>{activeExercise.restSec}s</div>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="flex gap-4 justify-center">
                <button
                  onClick={runningUi ? pause : start}
                  disabled={!activeExercise}
                  className="px-10 py-4 rounded-xl font-bold text-base transition-all"
                  style={{
                    background: !activeExercise ? 'rgba(255, 255, 255, 0.05)' : 'linear-gradient(135deg, #00ff87 0%, #60efff 100%)',
                    color: !activeExercise ? '#444' : '#000',
                    fontSize: '15px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    border: 'none',
                    cursor: !activeExercise ? 'not-allowed' : 'pointer',
                    boxShadow: !activeExercise ? 'none' : '0 8px 32px rgba(0, 255, 135, 0.4)'
                  }}
                  onMouseOver={(e) => {
                    if (activeExercise) {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 12px 40px rgba(0, 255, 135, 0.5)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (activeExercise) {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 8px 32px rgba(0, 255, 135, 0.4)';
                    }
                  }}
                >
                  {runningUi ? 'Pause' : 'Start'}
                </button>
                
                <button
                  onClick={reset}
                  className="px-8 py-4 rounded-xl font-bold text-base transition-all"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    color: '#aaa',
                    fontSize: '15px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    cursor: 'pointer'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
                    e.target.style.color = '#fff';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                    e.target.style.color = '#aaa';
                  }}
                >
                  Reset
                </button>

                <button
                  onClick={next}
                  disabled={workoutPlan.length === 0}
                  className="px-8 py-4 rounded-xl font-bold text-base transition-all"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    color: workoutPlan.length === 0 ? '#444' : '#aaa',
                    fontSize: '15px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    cursor: workoutPlan.length === 0 ? 'not-allowed' : 'pointer'
                  }}
                  onMouseOver={(e) => {
                    if (workoutPlan.length > 0) {
                      e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
                      e.target.style.color = '#fff';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (workoutPlan.length > 0) {
                      e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                      e.target.style.color = '#aaa';
                    }
                  }}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TimerExercise;
