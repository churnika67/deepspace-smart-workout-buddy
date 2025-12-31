import React, { useState, useEffect } from 'react';

function HeroHeader() {
  const [tailwindLoaded, setTailwindLoaded] = useState(false);
  
  // Shared FitnessContext global storage (read-only)
  const [goal] = useGlobalStorage('fitness.goal', 'Fat loss');
  const [level] = useGlobalStorage('fitness.level', 'Beginner');
  const [timeAvailable] = useGlobalStorage('fitness.timeAvailable', 30);
  const [equipment] = useGlobalStorage('fitness.equipment', 'None');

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

  if (!tailwindLoaded) {
    return <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'Inter, Helvetica, sans-serif', color: '#fff' }}>Loading...</div>;
  }

  return (
    <div style={{ fontFamily: 'Inter, Helvetica, sans-serif', minHeight: '100vh' }}>
      <div className="px-12 py-8">
        <div className="flex items-center justify-between">
          {/* Left: Title + Subtitle */}
          <div>
            <h1 
              className="text-5xl font-black mb-2" 
              style={{ 
                color: '#ffffff',
                letterSpacing: '0.02em',
                textTransform: 'uppercase'
              }}
            >
              SMART WORKOUT BUDDY
            </h1>
            <div 
              className="h-1 rounded-full mb-4" 
              style={{ 
                width: '120px',
                background: 'linear-gradient(90deg, #00ff87 0%, #60efff 100%)'
              }}
            />
            <p 
              className="text-lg font-light" 
              style={{ 
                color: '#888',
                letterSpacing: '0.15em'
              }}
            >
              PLAN • TRAIN • LOG • IMPROVE
            </p>
          </div>

          {/* Right: Live Stats Chips */}
          <div className="flex gap-3">
            <div 
              className="px-5 py-3 rounded-lg backdrop-blur-sm"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
              }}
            >
              <div className="text-xs font-semibold mb-1" style={{ color: '#666', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Goal
              </div>
              <div className="text-sm font-bold" style={{ color: '#fff' }}>
                {goal}
              </div>
            </div>

            <div 
              className="px-5 py-3 rounded-lg backdrop-blur-sm"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
              }}
            >
              <div className="text-xs font-semibold mb-1" style={{ color: '#666', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Level
              </div>
              <div className="text-sm font-bold" style={{ color: '#fff' }}>
                {level}
              </div>
            </div>

            <div 
              className="px-5 py-3 rounded-lg backdrop-blur-sm"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
              }}
            >
              <div className="text-xs font-semibold mb-1" style={{ color: '#666', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Session
              </div>
              <div className="text-sm font-bold" style={{ color: '#fff' }}>
                {timeAvailable} min • {equipment}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroHeader;
