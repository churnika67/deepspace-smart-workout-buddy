import React, { useState, useEffect } from 'react';

function WorkoutLogger() {
  const [tailwindLoaded, setTailwindLoaded] = useState(false);
  
  // Shared FitnessContext global storage
  const [goal] = useGlobalStorage('fitness.goal', 'Fat loss');
  const [level] = useGlobalStorage('fitness.level', 'Beginner');
  const [timeAvailable] = useGlobalStorage('fitness.timeAvailable', 30);
  const [equipment] = useGlobalStorage('fitness.equipment', 'None');
  const [sessionLogs, setSessionLogs] = useGlobalStorage('fitness.sessionLogs', []);
  const [uiMessage, setUiMessage] = useGlobalStorage('fitness.uiMessage', '');

  // Local form state
  const [completionPercent, setCompletionPercent] = useState(100);
  const [notes, setNotes] = useState('');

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

  const handleSaveLog = () => {
    const newLog = {
      dateISO: new Date().toISOString(),
      goal,
      level,
      timeAvailable,
      equipment,
      completionPercent,
      notes
    };
    setSessionLogs([...sessionLogs, newLog]);
    setUiMessage('Workout logged');
    setNotes('');
    setCompletionPercent(100);
  };

  if (!tailwindLoaded) {
    return <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'Inter, Helvetica, sans-serif', color: '#fff' }}>Loading...</div>;
  }

  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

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
          Workout Logger
        </h2>
        
        <div className="space-y-6 max-w-md">
          <div>
            <label className="block text-xs font-bold mb-3" style={{ color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Date
            </label>
            <div 
              className="px-5 py-4 rounded-xl"
              style={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                fontSize: '15px',
                color: '#aaa',
                fontWeight: '500'
              }}
            >
              {today}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-3" style={{ color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Completion: <span style={{ color: '#00ff87' }}>{completionPercent}%</span>
            </label>
            <input
              type="range"
              min="0"
              max="100"
              step="10"
              value={completionPercent}
              onChange={(e) => setCompletionPercent(Number(e.target.value))}
              className="w-full"
              style={{ 
                accentColor: '#00ff87',
                height: '8px',
                borderRadius: '4px'
              }}
            />
            <div className="flex justify-between text-xs mt-2 font-bold" style={{ color: '#555' }}>
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-3" style={{ color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How did the workout feel? Any achievements?"
              rows={4}
              className="w-full px-5 py-4 rounded-xl resize-none backdrop-blur-sm"
              style={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#fff',
                fontSize: '15px',
                fontFamily: 'inherit',
                outline: 'none'
              }}
            />
          </div>

          <button
            onClick={handleSaveLog}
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
            Save Log
          </button>

          {/* Current Session Info */}
          <div 
            className="p-5 rounded-xl"
            style={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}
          >
            <div className="text-xs font-bold mb-3" style={{ color: '#666', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Current Session
            </div>
            <div className="space-y-2 text-sm" style={{ color: '#999', fontWeight: '500' }}>
              <div className="flex justify-between">
                <span style={{ color: '#666' }}>Goal:</span>
                <span style={{ color: '#fff' }}>{goal}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: '#666' }}>Level:</span>
                <span style={{ color: '#fff' }}>{level}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: '#666' }}>Time:</span>
                <span style={{ color: '#fff' }}>{timeAvailable} min</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: '#666' }}>Equipment:</span>
                <span style={{ color: '#fff' }}>{equipment}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WorkoutLogger;
