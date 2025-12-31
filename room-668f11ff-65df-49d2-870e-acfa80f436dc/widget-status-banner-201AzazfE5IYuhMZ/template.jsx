import React, { useState, useEffect } from 'react';

function StatusBanner() {
  const [tailwindLoaded, setTailwindLoaded] = useState(false);
  
  // Shared FitnessContext global storage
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

  // Auto-clear message after 4 seconds
  useEffect(() => {
    if (uiMessage) {
      const timer = setTimeout(() => {
        setUiMessage('');
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [uiMessage]);

  if (!tailwindLoaded) {
    return <div style={{ padding: '12px', textAlign: 'center', fontFamily: 'Inter, Helvetica, sans-serif', color: '#fff' }}>Loading...</div>;
  }

  return (
    <div className="px-6 py-3" style={{ fontFamily: 'Inter, Helvetica, sans-serif' }}>
      {uiMessage ? (
        <div 
          className="px-6 py-3 rounded-lg flex items-center justify-between backdrop-blur-sm"
          style={{
            backgroundColor: 'rgba(0, 255, 135, 0.1)',
            border: '1px solid rgba(0, 255, 135, 0.3)',
            boxShadow: '0 4px 24px rgba(0, 255, 135, 0.2)'
          }}
        >
          <div className="flex items-center gap-3">
            <div style={{ 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              backgroundColor: '#00ff87',
              boxShadow: '0 0 10px rgba(0, 255, 135, 0.6)'
            }} />
            <span style={{ color: '#00ff87', fontSize: '14px', fontWeight: '600', letterSpacing: '0.02em' }}>
              {uiMessage}
            </span>
          </div>
          <button
            onClick={() => setUiMessage('')}
            className="text-sm font-medium"
            style={{
              color: '#00ff87',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 8px',
              opacity: 0.7
            }}
            onMouseOver={(e) => e.target.style.opacity = '1'}
            onMouseOut={(e) => e.target.style.opacity = '0.7'}
          >
            Dismiss
          </button>
        </div>
      ) : (
        <div 
          className="px-6 py-3 rounded-lg flex items-center backdrop-blur-sm"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}
        >
          <div className="flex items-center gap-3">
            <div style={{ 
              width: '6px', 
              height: '6px', 
              borderRadius: '50%', 
              backgroundColor: '#444'
            }} />
            <span style={{ color: '#666', fontSize: '14px', fontWeight: '500' }}>
              Ready
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default StatusBanner;
