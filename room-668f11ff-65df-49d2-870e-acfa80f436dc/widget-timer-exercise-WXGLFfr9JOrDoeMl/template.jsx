import React, { useState, useEffect, useRef } from 'react';

function TimerExercise() {
  const [tailwindLoaded, setTailwindLoaded] = useState(false);
  
  // Shared FitnessContext global storage
  const [workoutPlan] = useGlobalStorage('fitness.workoutPlan', []);
  const [activeExerciseIndex, setActiveExerciseIndex] = useGlobalStorage('fitness.activeExerciseIndex', 0);
  const [timerMode, setTimerMode] = useGlobalStorage('fitness.timerMode', 'Interval');
  const [timerRunning, setTimerRunning] = useGlobalStorage('fitness.timerRunning', false);
  const [elapsedSeconds, setElapsedSeconds] = useGlobalStorage('fitness.elapsedSeconds', 0);
  const [uiMessage, setUiMessage] = useGlobalStorage('fitness.uiMessage', '');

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
    document.body.style.background = '#ffffff';
    document.documentElement.style.minHeight = '100%';
    return () => {
      document.body.style.background = '';
      document.documentElement.style.minHeight = '';
    };
  }, []);

  // Detect plan change and reset timer
  useEffect(() => {
    if (prevPlanRef.current !== workoutPlan && workoutPlan.length > 0) {
      setTimerRunning(false);
      setElapsedSeconds(0);
      setUiMessage('Workout changed — timer reset');
    }
    prevPlanRef.current = workoutPlan;
  }, [workoutPlan]);

  // Timer logic
  useEffect(() => {
    if (timerRunning) {
      intervalRef.current = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerRunning]);

  const handleStartPause = () => {
    if (workoutPlan.length === 0) return;
    setTimerRunning(!timerRunning);
  };

  const handleReset = () => {
    setTimerRunning(false);
    setElapsedSeconds(0);
  };

  const handleNext = () => {
    if (workoutPlan.length === 0) return;
    const nextIndex = (activeExerciseIndex + 1) % workoutPlan.length;
    setActiveExerciseIndex(nextIndex);
    setElapsedSeconds(0);
    setTimerRunning(false);
    setUiMessage(`Next: ${workoutPlan[nextIndex].name}`);
  };

  // Safely get active exercise
  const safeIndex = Math.min(Math.max(0, activeExerciseIndex), workoutPlan.length - 1);
  const activeExercise = workoutPlan[safeIndex];

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (!tailwindLoaded) {
    return <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'Inter, Helvetica, sans-serif' }}>Loading...</div>;
  }

  return (
    <div className="p-8" style={{ fontFamily: 'Inter, Helvetica, sans-serif', minHeight: '100vh' }}>
      <h2 className="text-2xl font-light mb-8" style={{ color: '#000', letterSpacing: '-0.02em' }}>Timer & Active Exercise</h2>
      
      {workoutPlan.length === 0 ? (
        <div className="text-center py-12" style={{ color: '#999' }}>
          No plan yet
        </div>
      ) : (
        <div className="space-y-6">
          {/* Mode Toggle */}
          <div className="flex gap-2 p-1 rounded-lg" style={{ backgroundColor: '#f9fafb', width: 'fit-content' }}>
            {['Interval', 'Stopwatch'].map(mode => (
              <button
                key={mode}
                onClick={() => setTimerMode(mode)}
                className="px-4 py-2 rounded-md text-sm font-medium transition-all"
                style={{
                  backgroundColor: timerMode === mode ? '#fff' : 'transparent',
                  color: timerMode === mode ? '#000' : '#666',
                  boxShadow: timerMode === mode ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Active Exercise Card */}
          <div className="p-8 rounded-xl" style={{ backgroundColor: '#fafafa', border: '1px solid #f0f0f0' }}>
            <div className="text-center mb-8">
              <div className="text-4xl font-light mb-2" style={{ color: '#000' }}>
                {activeExercise.name}
              </div>
              <div className="text-sm" style={{ color: '#666' }}>
                {activeExercise.instruction}
              </div>
            </div>

            {/* Timer Display */}
            <div className="text-center mb-8">
              <div className="text-6xl font-light" style={{ color: '#3b82f6', fontVariantNumeric: 'tabular-nums' }}>
                {formatTime(elapsedSeconds)}
              </div>
              {timerMode === 'Interval' && activeExercise.durationSec && (
                <div className="text-sm mt-2" style={{ color: '#999' }}>
                  Target: {activeExercise.durationSec}s
                </div>
              )}
            </div>

            {/* Exercise Details */}
            <div className="flex justify-center gap-6 text-sm mb-8" style={{ color: '#666' }}>
              {activeExercise.sets > 1 && (
                <div>
                  <span style={{ color: '#999' }}>Sets:</span> {activeExercise.sets}
                </div>
              )}
              {activeExercise.reps && (
                <div>
                  <span style={{ color: '#999' }}>Reps:</span> {activeExercise.reps}
                </div>
              )}
              {activeExercise.restSec > 0 && (
                <div>
                  <span style={{ color: '#999' }}>Rest:</span> {activeExercise.restSec}s
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleStartPause}
                disabled={workoutPlan.length === 0}
                className="px-8 py-3 rounded-lg font-medium transition-all"
                style={{
                  backgroundColor: workoutPlan.length === 0 ? '#f0f0f0' : '#3b82f6',
                  color: workoutPlan.length === 0 ? '#ccc' : '#fff',
                  fontSize: '15px',
                  border: 'none',
                  cursor: workoutPlan.length === 0 ? 'not-allowed' : 'pointer',
                  boxShadow: workoutPlan.length === 0 ? 'none' : '0 4px 24px rgba(59, 130, 246, 0.15)'
                }}
                onMouseOver={(e) => {
                  if (workoutPlan.length > 0) e.target.style.backgroundColor = '#2563eb';
                }}
                onMouseOut={(e) => {
                  if (workoutPlan.length > 0) e.target.style.backgroundColor = '#3b82f6';
                }}
              >
                {timerRunning ? 'Pause' : 'Start'}
              </button>
              
              <button
                onClick={handleReset}
                className="px-6 py-3 rounded-lg font-medium transition-all"
                style={{
                  backgroundColor: '#fff',
                  color: '#666',
                  fontSize: '15px',
                  border: '1px solid #f0f0f0',
                  cursor: 'pointer'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = '#f9fafb'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#fff'}
              >
                Reset
              </button>

              <button
                onClick={handleNext}
                disabled={workoutPlan.length === 0}
                className="px-6 py-3 rounded-lg font-medium transition-all"
                style={{
                  backgroundColor: '#fff',
                  color: workoutPlan.length === 0 ? '#ccc' : '#666',
                  fontSize: '15px',
                  border: '1px solid #f0f0f0',
                  cursor: workoutPlan.length === 0 ? 'not-allowed' : 'pointer'
                }}
                onMouseOver={(e) => {
                  if (workoutPlan.length > 0) e.target.style.backgroundColor = '#f9fafb';
                }}
                onMouseOut={(e) => e.target.style.backgroundColor = '#fff'}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TimerExercise;
