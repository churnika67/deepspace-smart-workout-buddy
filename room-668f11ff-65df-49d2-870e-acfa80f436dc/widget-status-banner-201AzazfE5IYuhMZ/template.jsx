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
    return null;
  }

  const hasMessage = uiMessage && uiMessage.trim().length > 0;

  return (
    <div 
      className="px-4 py-2 flex items-center justify-center" 
      style={{ 
        fontFamily: 'Inter, Helvetica, sans-serif',
        height: '44px',
        minHeight: '44px',
        maxHeight: '44px'
      }}
    >
      <div 
        className="px-5 py-2 rounded-lg flex items-center gap-3 backdrop-blur-sm"
        style={{
          backgroundColor: hasMessage ? 'rgba(0, 255, 135, 0.1)' : 'rgba(255, 255, 255, 0.03)',
          border: hasMessage ? '1px solid rgba(0, 255, 135, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: hasMessage ? '0 4px 20px rgba(0, 255, 135, 0.2)' : 'none',
          height: '36px',
          minWidth: '200px'
        }}
      >
        {/* Indicator Dot */}
        <div style={{ 
          width: hasMessage ? '8px' : '6px', 
          height: hasMessage ? '8px' : '6px', 
          borderRadius: '50%', 
          backgroundColor: hasMessage ? '#00ff87' : '#444',
          boxShadow: hasMessage ? '0 0 10px rgba(0, 255, 135, 0.6)' : 'none',
          flexShrink: 0
        }} />
        
        {/* Message Text */}
        <span 
          style={{ 
            color: hasMessage ? '#00ff87' : '#666', 
            fontSize: '13px', 
            fontWeight: '600', 
            letterSpacing: '0.02em',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            flex: 1
          }}
        >
          {hasMessage ? uiMessage : 'Ready'}
        </span>
        
        {/* Dismiss button - only show when there's a message */}
        {hasMessage && (
          <button
            onClick={() => setUiMessage('')}
            className="text-xs font-semibold"
            style={{
              color: '#00ff87',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '2px 6px',
              opacity: 0.7,
              flexShrink: 0
            }}
            onMouseOver={(e) => e.target.style.opacity = '1'}
            onMouseOut={(e) => e.target.style.opacity = '0.7'}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

export default StatusBanner;
