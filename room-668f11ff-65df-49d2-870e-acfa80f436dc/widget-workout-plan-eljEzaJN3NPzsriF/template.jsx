import React, { useState, useEffect } from 'react';

function WorkoutPlan() {
  const [tailwindLoaded, setTailwindLoaded] = useState(false);
  
  // Shared FitnessContext global storage
  const [workoutPlan] = useGlobalStorage('fitness.workoutPlan', []);
  const [activeExerciseIndex, setActiveExerciseIndex] = useGlobalStorage('fitness.activeExerciseIndex', 0);
  const [uiMessage, setUiMessage] = useGlobalStorage('fitness.uiMessage', '');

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

  const handleSelectExercise = (index) => {
    setActiveExerciseIndex(index);
    setUiMessage(`Selected: ${workoutPlan[index].name}`);
  };

  if (!tailwindLoaded) {
    return <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'Inter, Helvetica, sans-serif', color: '#fff' }}>Loading...</div>;
  }

  // Group exercises by block
  const groupedPlan = workoutPlan.reduce((acc, exercise, idx) => {
    if (!acc[exercise.block]) {
      acc[exercise.block] = [];
    }
    acc[exercise.block].push({ ...exercise, originalIndex: idx });
    return acc;
  }, {});

  const blockOrder = ['Warm-up', 'Main', 'Cooldown'];

  const blockIcons = {
    'Warm-up': '🔥',
    'Main': '💪',
    'Cooldown': '🧘'
  };

  return (
    <div className="p-8" style={{ fontFamily: 'Inter, Helvetica, sans-serif', minHeight: '100vh' }}>
      <div 
        className="p-8 rounded-2xl backdrop-blur-sm"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
          maxHeight: 'calc(100vh - 64px)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <h2 className="text-2xl font-black mb-8" style={{ color: '#fff', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Today's Workout Plan
        </h2>
        
        {workoutPlan.length === 0 ? (
          <div className="text-center py-12" style={{ color: '#666' }}>
            Click Update Workout to generate a plan.
          </div>
        ) : (
          <div className="space-y-8 overflow-y-auto pr-2" style={{ flex: 1 }}>
            {blockOrder.map(blockName => {
              const exercises = groupedPlan[blockName];
              if (!exercises) return null;
              
              return (
                <div key={blockName}>
                  <h3 className="text-sm font-bold mb-4 flex items-center gap-2" style={{ color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    <span>{blockIcons[blockName]}</span>
                    {blockName}
                  </h3>
                  <div className="space-y-3">
                    {exercises.map((exercise) => {
                      const isActive = exercise.originalIndex === activeExerciseIndex;
                      return (
                        <div
                          key={exercise.originalIndex}
                          onClick={() => handleSelectExercise(exercise.originalIndex)}
                          className="px-6 py-4 rounded-xl cursor-pointer transition-all backdrop-blur-sm"
                          style={{
                            backgroundColor: isActive ? 'rgba(0, 255, 135, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                            border: isActive ? '2px solid rgba(0, 255, 135, 0.6)' : '1px solid rgba(255, 255, 255, 0.08)',
                            boxShadow: isActive ? '0 0 30px rgba(0, 255, 135, 0.3), inset 0 0 20px rgba(0, 255, 135, 0.1)' : 'none'
                          }}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="font-bold mb-2" style={{ color: isActive ? '#00ff87' : '#fff', fontSize: '15px' }}>
                                {exercise.name}
                              </div>
                              <div className="text-sm mb-3" style={{ color: '#999' }}>
                                {exercise.instruction}
                              </div>
                              <div className="flex gap-3 text-xs font-semibold" style={{ color: '#666' }}>
                                {exercise.sets > 1 && <span>{exercise.sets} sets</span>}
                                {exercise.reps && <span>{exercise.reps} reps</span>}
                                {exercise.restSec > 0 && <span>{exercise.restSec}s rest</span>}
                              </div>
                            </div>
                            <div 
                              className="px-4 py-2 rounded-lg font-bold text-sm"
                              style={{
                                backgroundColor: isActive ? 'rgba(0, 255, 135, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                                color: isActive ? '#00ff87' : '#aaa',
                                minWidth: '60px',
                                textAlign: 'center'
                              }}
                            >
                              {exercise.durationSec}s
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default WorkoutPlan;
