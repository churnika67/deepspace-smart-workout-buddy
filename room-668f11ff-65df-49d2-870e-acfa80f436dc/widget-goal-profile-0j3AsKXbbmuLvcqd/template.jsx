import React, { useState, useEffect } from 'react';

function GoalProfile() {
  const [tailwindLoaded, setTailwindLoaded] = useState(false);
  
  // Shared FitnessContext global storage
  const [goal, setGoal] = useGlobalStorage('fitness.goal', 'Fat loss');
  const [level, setLevel] = useGlobalStorage('fitness.level', 'Beginner');
  const [timeAvailable, setTimeAvailable] = useGlobalStorage('fitness.timeAvailable', 30);
  const [equipment, setEquipment] = useGlobalStorage('fitness.equipment', 'None');
  const [workoutPlan, setWorkoutPlan] = useGlobalStorage('fitness.workoutPlan', []);
  const [activeExerciseIndex, setActiveExerciseIndex] = useGlobalStorage('fitness.activeExerciseIndex', 0);
  const [timerRunning, setTimerRunning] = useGlobalStorage('fitness.timerRunning', false);
  const [elapsedSeconds, setElapsedSeconds] = useGlobalStorage('fitness.elapsedSeconds', 0);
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

  // Deterministic workout plan generator
  const generateWorkoutPlan = () => {
    const plans = {
      'Fat loss_Beginner_None': [
        { name: 'Arm Circles', block: 'Warm-up', instruction: 'Rotate arms forward and backward', durationSec: 60, sets: 1, reps: null, restSec: 0 },
        { name: 'Jumping Jacks', block: 'Warm-up', instruction: 'Jump with arms overhead', durationSec: 60, sets: 1, reps: null, restSec: 0 },
        { name: 'Bodyweight Squats', block: 'Main', instruction: 'Squat down keeping chest up', durationSec: 45, sets: 3, reps: 15, restSec: 30 },
        { name: 'Push-ups', block: 'Main', instruction: 'Lower chest to ground, push up', durationSec: 45, sets: 3, reps: 12, restSec: 30 },
        { name: 'Mountain Climbers', block: 'Main', instruction: 'Alternate driving knees to chest', durationSec: 60, sets: 3, reps: null, restSec: 30 },
        { name: 'High Knees', block: 'Main', instruction: 'Run in place with high knees', durationSec: 45, sets: 3, reps: null, restSec: 30 },
        { name: 'Standing Forward Fold', block: 'Cooldown', instruction: 'Reach towards toes, breathe deeply', durationSec: 60, sets: 1, reps: null, restSec: 0 },
        { name: 'Quad Stretch', block: 'Cooldown', instruction: 'Pull heel to glutes, hold', durationSec: 60, sets: 1, reps: null, restSec: 0 }
      ],
      'Fat loss_Intermediate_None': [
        { name: 'Jump Rope', block: 'Warm-up', instruction: 'Mimic jump rope motion', durationSec: 120, sets: 1, reps: null, restSec: 0 },
        { name: 'Burpees', block: 'Main', instruction: 'Jump, plank, push-up, jump up', durationSec: 60, sets: 4, reps: 15, restSec: 30 },
        { name: 'Jump Squats', block: 'Main', instruction: 'Squat and jump explosively', durationSec: 60, sets: 4, reps: 12, restSec: 30 },
        { name: 'Plank to Push-up', block: 'Main', instruction: 'Transition from plank to push-up', durationSec: 60, sets: 4, reps: 10, restSec: 30 },
        { name: 'Bicycle Crunches', block: 'Main', instruction: 'Alternate elbow to opposite knee', durationSec: 60, sets: 4, reps: 20, restSec: 30 },
        { name: 'Child Pose', block: 'Cooldown', instruction: 'Sit back on heels, arms extended', durationSec: 90, sets: 1, reps: null, restSec: 0 }
      ],
      'Muscle gain_Beginner_Dumbbells': [
        { name: 'Light Cardio', block: 'Warm-up', instruction: 'Walk or march in place', durationSec: 120, sets: 1, reps: null, restSec: 0 },
        { name: 'Dumbbell Goblet Squats', block: 'Main', instruction: 'Hold dumbbell at chest, squat', durationSec: 90, sets: 4, reps: 12, restSec: 60 },
        { name: 'Dumbbell Chest Press', block: 'Main', instruction: 'Press dumbbells up from chest', durationSec: 90, sets: 4, reps: 10, restSec: 60 },
        { name: 'Dumbbell Rows', block: 'Main', instruction: 'Pull dumbbell to hip, squeeze', durationSec: 90, sets: 4, reps: 12, restSec: 60 },
        { name: 'Dumbbell Shoulder Press', block: 'Main', instruction: 'Press dumbbells overhead', durationSec: 90, sets: 4, reps: 10, restSec: 60 },
        { name: 'Dumbbell Bicep Curls', block: 'Main', instruction: 'Curl dumbbells to shoulders', durationSec: 60, sets: 3, reps: 12, restSec: 45 },
        { name: 'Static Stretching', block: 'Cooldown', instruction: 'Hold major muscle groups', durationSec: 120, sets: 1, reps: null, restSec: 0 }
      ],
      'Muscle gain_Intermediate_Gym': [
        { name: 'Treadmill Walk', block: 'Warm-up', instruction: 'Brisk walk 5 min', durationSec: 300, sets: 1, reps: null, restSec: 0 },
        { name: 'Barbell Squats', block: 'Main', instruction: 'Squat to parallel with barbell', durationSec: 120, sets: 5, reps: 8, restSec: 90 },
        { name: 'Bench Press', block: 'Main', instruction: 'Press barbell from chest', durationSec: 120, sets: 5, reps: 8, restSec: 90 },
        { name: 'Deadlifts', block: 'Main', instruction: 'Hinge and lift barbell', durationSec: 120, sets: 5, reps: 8, restSec: 90 },
        { name: 'Pull-ups', block: 'Main', instruction: 'Pull chin over bar', durationSec: 90, sets: 4, reps: 10, restSec: 60 },
        { name: 'Foam Rolling', block: 'Cooldown', instruction: 'Roll major muscle groups', durationSec: 180, sets: 1, reps: null, restSec: 0 }
      ],
      'Endurance_Beginner_None': [
        { name: 'Dynamic Stretches', block: 'Warm-up', instruction: 'Leg swings, arm circles', durationSec: 120, sets: 1, reps: null, restSec: 0 },
        { name: 'Jog in Place', block: 'Main', instruction: 'Light jog, steady pace', durationSec: 180, sets: 3, reps: null, restSec: 60 },
        { name: 'Step-ups', block: 'Main', instruction: 'Step up on elevated surface', durationSec: 120, sets: 3, reps: 20, restSec: 60 },
        { name: 'Jumping Jacks', block: 'Main', instruction: 'Continuous jumping jacks', durationSec: 120, sets: 3, reps: null, restSec: 60 },
        { name: 'Walk & Breathe', block: 'Cooldown', instruction: 'Slow walk, deep breaths', durationSec: 180, sets: 1, reps: null, restSec: 0 }
      ],
      'Endurance_Intermediate_None': [
        { name: 'Light Jog', block: 'Warm-up', instruction: 'Easy jog 5 min', durationSec: 300, sets: 1, reps: null, restSec: 0 },
        { name: 'Sprint Intervals', block: 'Main', instruction: 'Sprint 30s, rest 30s', durationSec: 30, sets: 10, reps: null, restSec: 30 },
        { name: 'Box Jumps', block: 'Main', instruction: 'Jump onto elevated surface', durationSec: 60, sets: 4, reps: 12, restSec: 45 },
        { name: 'Burpees', block: 'Main', instruction: 'Full burpee with jump', durationSec: 60, sets: 4, reps: 15, restSec: 45 },
        { name: 'Cool Down Jog', block: 'Cooldown', instruction: 'Very slow jog or walk', durationSec: 300, sets: 1, reps: null, restSec: 0 }
      ],
      'Mobility_Beginner_None': [
        { name: 'Neck Rolls', block: 'Warm-up', instruction: 'Gentle neck circles', durationSec: 60, sets: 1, reps: null, restSec: 0 },
        { name: 'Cat-Cow Stretch', block: 'Main', instruction: 'Arch and round spine', durationSec: 90, sets: 3, reps: 10, restSec: 30 },
        { name: 'Hip Circles', block: 'Main', instruction: 'Make circles with hips', durationSec: 60, sets: 3, reps: null, restSec: 30 },
        { name: 'World Greatest Stretch', block: 'Main', instruction: 'Lunge with rotation', durationSec: 90, sets: 3, reps: 8, restSec: 30 },
        { name: 'Seated Forward Fold', block: 'Main', instruction: 'Reach for toes, breathe', durationSec: 120, sets: 2, reps: null, restSec: 30 },
        { name: 'Supine Twist', block: 'Cooldown', instruction: 'Lying spinal twist', durationSec: 120, sets: 1, reps: null, restSec: 0 }
      ]
    };

    const key = `${goal}_${level}_${equipment}`;
    let plan = plans[key];

    if (!plan) {
      plan = plans['Fat loss_Beginner_None'];
    }

    return plan;
  };

  const handleUpdateWorkout = () => {
    const newPlan = generateWorkoutPlan();
    setWorkoutPlan(newPlan);
    setActiveExerciseIndex(0);
    setTimerRunning(false);
    setElapsedSeconds(0);
    setUiMessage('Workout updated');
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
          Goal & Profile
        </h2>
        
        <div className="space-y-6 max-w-md">
          <div>
            <label className="block text-xs font-bold mb-3" style={{ color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Goal
            </label>
            <select 
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-5 py-4 rounded-xl backdrop-blur-sm"
              style={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#fff',
                fontSize: '15px',
                fontWeight: '500',
                outline: 'none'
              }}
            >
              <option style={{ backgroundColor: '#1a1a1a' }}>Fat loss</option>
              <option style={{ backgroundColor: '#1a1a1a' }}>Muscle gain</option>
              <option style={{ backgroundColor: '#1a1a1a' }}>Endurance</option>
              <option style={{ backgroundColor: '#1a1a1a' }}>Mobility</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-3" style={{ color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Fitness Level
            </label>
            <select 
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full px-5 py-4 rounded-xl backdrop-blur-sm"
              style={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#fff',
                fontSize: '15px',
                fontWeight: '500',
                outline: 'none'
              }}
            >
              <option style={{ backgroundColor: '#1a1a1a' }}>Beginner</option>
              <option style={{ backgroundColor: '#1a1a1a' }}>Intermediate</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-3" style={{ color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Time Available (minutes)
            </label>
            <select 
              value={timeAvailable}
              onChange={(e) => setTimeAvailable(Number(e.target.value))}
              className="w-full px-5 py-4 rounded-xl backdrop-blur-sm"
              style={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#fff',
                fontSize: '15px',
                fontWeight: '500',
                outline: 'none'
              }}
            >
              <option value={15} style={{ backgroundColor: '#1a1a1a' }}>15</option>
              <option value={30} style={{ backgroundColor: '#1a1a1a' }}>30</option>
              <option value={45} style={{ backgroundColor: '#1a1a1a' }}>45</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-3" style={{ color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Equipment
            </label>
            <select 
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              className="w-full px-5 py-4 rounded-xl backdrop-blur-sm"
              style={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#fff',
                fontSize: '15px',
                fontWeight: '500',
                outline: 'none'
              }}
            >
              <option style={{ backgroundColor: '#1a1a1a' }}>None</option>
              <option style={{ backgroundColor: '#1a1a1a' }}>Dumbbells</option>
              <option style={{ backgroundColor: '#1a1a1a' }}>Gym</option>
            </select>
          </div>

          <button
            onClick={handleUpdateWorkout}
            className="w-full px-6 py-4 rounded-xl font-bold text-base transition-all"
            style={{
              background: 'linear-gradient(135deg, #00ff87 0%, #60efff 100%)',
              color: '#000',
              fontSize: '15px',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              boxShadow: '0 8px 32px rgba(0, 255, 135, 0.4)',
              border: 'none',
              cursor: 'pointer'
            }}
            onMouseOver={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 12px 40px rgba(0, 255, 135, 0.5)';
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 32px rgba(0, 255, 135, 0.4)';
            }}
          >
            Update Workout
          </button>
        </div>
      </div>
    </div>
  );
}

export default GoalProfile;
