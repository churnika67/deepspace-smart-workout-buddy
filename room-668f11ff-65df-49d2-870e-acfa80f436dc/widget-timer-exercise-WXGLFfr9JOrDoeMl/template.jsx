import React, { useState, useEffect, useRef } from 'react';

function TimerExercise() {
  const [tailwindLoaded, setTailwindLoaded] = useState(false);
  
  // Shared FitnessContext global storage (read-only for most, write on specific events)
  const [workoutPlan] = useGlobalStorage('fitness.workoutPlan', []);
  const [activeExerciseIndex, setActiveExerciseIndex] = useGlobalStorage('fitness.activeExerciseIndex', 0);
  const [timerMode, setTimerMode] = useGlobalStorage('fitness.timerMode', 'Interval');
  const [, setGlobalElapsedSeconds] = useGlobalStorage('fitness.elapsedSeconds', 0);
  const [uiMessage, setUiMessage] = useGlobalStorage('fitness.uiMessage', '');

  // LOCAL state for timer ticking (independent of global state updates)
  const [elapsedSecondsLocal, setElapsedSecondsLocal] = useState(0);
  const [runningLocal, setRunningLocal] = useState(false);
  
  const intervalRef = useRef(null);
  const prevPlanRef = useRef(workoutPlan);

  useEffect(() => {
    if (!document.getElementById('tailwind-script')) {
      const tailwindScript = document.createElement('script');
      tailwindScript.id = 'tailwind-script';
      tailwindScript.src = 'https://cdn.tailwindcss.com';
      tailwindScript.onload = () => {
        setTimeout(() => setTailwindLoaded(true), 100);
      };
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

  // Detect plan change and reset timer
  useEffect(() => {
    if (prevPlanRef.current !== workoutPlan && workoutPlan.length > 0) {
      // Clear any running interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setRunningLocal(false);
      setElapsedSecondsLocal(0);
      setGlobalElapsedSeconds(0);
      setUiMessage('Workout changed — timer reset');
    }
    prevPlanRef.current = workoutPlan;
  }, [workoutPlan, setGlobalElapsedSeconds, setUiMessage]);

  // Safely get active exercise
  const safeIndex = Math.min(Math.max(0, activeExerciseIndex), workoutPlan.length - 1);
  const activeExercise = workoutPlan.length > 0 ? workoutPlan[safeIndex] : null;

  // Cleanup interval on exercise change or unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [activeExerciseIndex]);

  // Local timer engine - ticks independently using local state
  useEffect(() => {
    // Clear any existing interval first
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (runningLocal && activeExercise) {
      intervalRef.current = setInterval(() => {
        setElapsedSecondsLocal(prev => {
          const newValue = prev + 1;
          
          // For Interval mode: auto-stop at target duration
          if (timerMode === 'Interval') {
            const targetSeconds = activeExercise.durationSec || 60;
            if (newValue >= targetSeconds) {
              // Stop the timer
              setRunningLocal(false);
              setGlobalElapsedSeconds(targetSeconds);
              setUiMessage('Exercise complete!');
              // Clear interval will happen in next effect cycle
              return targetSeconds;
            }
          }
          
          return newValue;
        });
      }, 1000);
    }

    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [runningLocal, timerMode, activeExercise, setGlobalElapsedSeconds, setUiMessage]);

  const handleStartPause = () => {
    if (!workoutPlan || workoutPlan.length === 0 || !activeExercise) {
      setUiMessage('No workout plan - click Update Workout');
      return;
    }

    if (runningLocal) {
      // Pause
      setRunningLocal(false);
      setGlobalElapsedSeconds(elapsedSecondsLocal);
    } else {
      // Start
      setRunningLocal(true);
    }
  };

  const handleReset = () => {
    setRunningLocal(false);
    setElapsedSecondsLocal(0);
    setGlobalElapsedSeconds(0);
  };

  const handleNext = () => {
    if (workoutPlan.length === 0) return;
    
    // Stop timer and reset
    setRunningLocal(false);
    setElapsedSecondsLocal(0);
    setGlobalElapsedSeconds(0);
    
    // Cycle to next exercise (wrap around)
    const nextIndex = (activeExerciseIndex + 1) % workoutPlan.length;
    setActiveExerciseIndex(nextIndex);
    setUiMessage(`Next: ${workoutPlan[nextIndex].name}`);
  };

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
        <h2 className="text-2xl font-black mb-8" style={{ color: '#fff', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Timer & Active Exercise
        </h2>
        
        {workoutPlan.length === 0 || !activeExercise ? (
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
                    setTimerMode(mode);
                    setRunningLocal(false);
                    setElapsedSecondsLocal(0);
                    setGlobalElapsedSeconds(0);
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
                  {formatTime(elapsedSecondsLocal)}
                </div>
                {timerMode === 'Interval' && activeExercise.durationSec && (
                  <div className="text-sm font-bold mb-2" style={{ color: '#666', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    Target: {activeExercise.durationSec}s
                  </div>
                )}
                {/* Debug line - shows local state is working */}
                <div className="text-xs mt-2" style={{ color: '#444', fontFamily: 'monospace' }}>
                  {runningLocal ? '● Running' : '○ Stopped'} • Local: {elapsedSecondsLocal}s
                </div>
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
                  onClick={handleStartPause}
                  disabled={workoutPlan.length === 0 || !activeExercise}
                  className="px-10 py-4 rounded-xl font-bold text-base transition-all"
                  style={{
                    background: (workoutPlan.length === 0 || !activeExercise) ? 'rgba(255, 255, 255, 0.05)' : 'linear-gradient(135deg, #00ff87 0%, #60efff 100%)',
                    color: (workoutPlan.length === 0 || !activeExercise) ? '#444' : '#000',
                    fontSize: '15px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    border: 'none',
                    cursor: (workoutPlan.length === 0 || !activeExercise) ? 'not-allowed' : 'pointer',
                    boxShadow: (workoutPlan.length === 0 || !activeExercise) ? 'none' : '0 8px 32px rgba(0, 255, 135, 0.4)'
                  }}
                  onMouseOver={(e) => {
                    if (workoutPlan.length > 0 && activeExercise) {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 12px 40px rgba(0, 255, 135, 0.5)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (workoutPlan.length > 0 && activeExercise) {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 8px 32px rgba(0, 255, 135, 0.4)';
                    }
                  }}
                >
                  {runningLocal ? 'Pause' : 'Start'}
                </button>
                
                <button
                  onClick={handleReset}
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
                  onClick={handleNext}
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
