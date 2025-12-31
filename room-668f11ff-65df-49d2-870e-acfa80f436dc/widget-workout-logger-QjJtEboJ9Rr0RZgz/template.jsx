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
    document.body.style.background = '#ffffff';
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
    return <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'Inter, Helvetica, sans-serif' }}>Loading...</div>;
  }

  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="p-8" style={{ fontFamily: 'Inter, Helvetica, sans-serif', minHeight: '100vh' }}>
      <h2 className="text-2xl font-light mb-8" style={{ color: '#000', letterSpacing: '-0.02em' }}>Workout Logger</h2>
      
      <div className="space-y-6 max-w-md">
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: '#666' }}>Date</label>
          <div className="px-4 py-3 rounded-lg" style={{ backgroundColor: '#fafafa', border: '1px solid #f0f0f0', fontSize: '15px', color: '#000' }}>
            {today}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: '#666' }}>
            Completion: {completionPercent}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            step="10"
            value={completionPercent}
            onChange={(e) => setCompletionPercent(Number(e.target.value))}
            className="w-full"
            style={{ accentColor: '#3b82f6' }}
          />
          <div className="flex justify-between text-xs mt-1" style={{ color: '#999' }}>
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: '#666' }}>Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="How did the workout feel? Any achievements?"
            rows={4}
            className="w-full px-4 py-3 rounded-lg border resize-none"
            style={{ 
              borderColor: '#f0f0f0',
              backgroundColor: '#fff',
              fontSize: '15px',
              fontFamily: 'inherit'
            }}
          />
        </div>

        <button
          onClick={handleSaveLog}
          className="w-full px-6 py-3 rounded-lg font-medium transition-all"
          style={{
            backgroundColor: '#3b82f6',
            color: '#fff',
            fontSize: '15px',
            boxShadow: '0 4px 24px rgba(59, 130, 246, 0.15)',
            border: 'none',
            cursor: 'pointer'
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
        >
          Save Log
        </button>

        {/* Current Session Info */}
        <div className="p-4 rounded-lg" style={{ backgroundColor: '#fafafa', border: '1px solid #f0f0f0' }}>
          <div className="text-xs mb-2" style={{ color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Current Session
          </div>
          <div className="space-y-1 text-sm" style={{ color: '#666' }}>
            <div><span style={{ color: '#999' }}>Goal:</span> {goal}</div>
            <div><span style={{ color: '#999' }}>Level:</span> {level}</div>
            <div><span style={{ color: '#999' }}>Time:</span> {timeAvailable} min</div>
            <div><span style={{ color: '#999' }}>Equipment:</span> {equipment}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WorkoutLogger;
