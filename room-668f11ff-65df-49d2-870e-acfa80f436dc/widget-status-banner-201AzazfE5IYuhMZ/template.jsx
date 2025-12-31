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
    document.body.style.background = '#ffffff';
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
    return <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'Inter, Helvetica, sans-serif' }}>Loading...</div>;
  }

  if (!uiMessage) {
    return (
      <div className="p-4" style={{ fontFamily: 'Inter, Helvetica, sans-serif', minHeight: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="text-sm" style={{ color: '#ccc' }}>
          Smart Workout Buddy
        </div>
      </div>
    );
  }

  return (
    <div className="p-4" style={{ fontFamily: 'Inter, Helvetica, sans-serif' }}>
      <div 
        className="px-6 py-3 rounded-lg flex items-center justify-between"
        style={{
          backgroundColor: '#eff6ff',
          border: '1px solid #3b82f6',
          boxShadow: '0 4px 24px rgba(59, 130, 246, 0.1)'
        }}
      >
        <div className="flex items-center gap-3">
          <div style={{ 
            width: '8px', 
            height: '8px', 
            borderRadius: '50%', 
            backgroundColor: '#3b82f6' 
          }} />
          <span style={{ color: '#1e40af', fontSize: '15px', fontWeight: '500' }}>
            {uiMessage}
          </span>
        </div>
        <button
          onClick={() => setUiMessage('')}
          className="text-sm font-medium"
          style={{
            color: '#3b82f6',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px 8px'
          }}
          onMouseOver={(e) => e.target.style.color = '#2563eb'}
          onMouseOut={(e) => e.target.style.color = '#3b82f6'}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}

export default StatusBanner;
