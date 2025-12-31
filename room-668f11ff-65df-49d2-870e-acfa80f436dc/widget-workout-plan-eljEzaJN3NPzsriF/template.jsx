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
    document.body.style.background = '#ffffff';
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
    return <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'Inter, Helvetica, sans-serif' }}>Loading...</div>;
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

  return (
    <div className="p-8" style={{ fontFamily: 'Inter, Helvetica, sans-serif', minHeight: '100vh' }}>
      <h2 className="text-2xl font-light mb-8" style={{ color: '#000', letterSpacing: '-0.02em' }}>Today's Workout Plan</h2>
      
      {workoutPlan.length === 0 ? (
        <div className="text-center py-12" style={{ color: '#999' }}>
          Click Update Workout to generate a plan.
        </div>
      ) : (
        <div className="space-y-8">
          {blockOrder.map(blockName => {
            const exercises = groupedPlan[blockName];
            if (!exercises) return null;
            
            return (
              <div key={blockName}>
                <h3 className="text-sm font-semibold mb-4" style={{ color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {blockName}
                </h3>
                <div className="space-y-2">
                  {exercises.map((exercise) => {
                    const isActive = exercise.originalIndex === activeExerciseIndex;
                    return (
                      <div
                        key={exercise.originalIndex}
                        onClick={() => handleSelectExercise(exercise.originalIndex)}
                        className="px-6 py-4 rounded-lg cursor-pointer transition-all"
                        style={{
                          border: isActive ? '2px solid #3b82f6' : '1px solid #f0f0f0',
                          backgroundColor: isActive ? '#eff6ff' : '#fff',
                          boxShadow: isActive ? '0 4px 24px rgba(59, 130, 246, 0.08)' : '0 2px 8px rgba(0,0,0,0.02)'
                        }}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="font-medium mb-1" style={{ color: '#000', fontSize: '15px' }}>
                              {exercise.name}
                            </div>
                            <div className="text-sm mb-2" style={{ color: '#666' }}>
                              {exercise.instruction}
                            </div>
                            <div className="flex gap-4 text-xs" style={{ color: '#999' }}>
                              {exercise.sets > 1 && <span>{exercise.sets} sets</span>}
                              {exercise.reps && <span>{exercise.reps} reps</span>}
                              <span>{exercise.durationSec}s</span>
                              {exercise.restSec > 0 && <span>{exercise.restSec}s rest</span>}
                            </div>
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
  );
}

export default WorkoutPlan;
