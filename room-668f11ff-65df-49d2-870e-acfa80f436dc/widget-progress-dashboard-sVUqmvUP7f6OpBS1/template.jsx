import React, { useState, useEffect, useMemo } from 'react';

function ProgressDashboard() {
  const [tailwindLoaded, setTailwindLoaded] = useState(false);
  
  // Shared FitnessContext global storage
  const [sessionLogs] = useGlobalStorage('fitness.sessionLogs', []);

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

  // Calculate statistics
  const stats = useMemo(() => {
    if (!sessionLogs || sessionLogs.length === 0) {
      return {
        totalWorkouts: 0,
        totalMinutesLast7Days: 0,
        streak: 0,
        recentSessions: []
      };
    }

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Total workouts
    const totalWorkouts = sessionLogs.length;

    // Total minutes last 7 days
    const totalMinutesLast7Days = sessionLogs
      .filter(log => new Date(log.dateISO) >= sevenDaysAgo)
      .reduce((sum, log) => sum + (log.timeAvailable || 0), 0);

    // Calculate streak (consecutive days)
    const sortedLogs = [...sessionLogs].sort((a, b) => 
      new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()
    );

    // Get unique workout dates (date only, no time)
    const workoutDates = new Set();
    sortedLogs.forEach(log => {
      const d = new Date(log.dateISO);
      d.setHours(0, 0, 0, 0);
      workoutDates.add(d.getTime());
    });

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Start from today or yesterday (grace period)
    let checkDate = new Date(today);
    if (!workoutDates.has(today.getTime())) {
      checkDate.setDate(checkDate.getDate() - 1);
      if (!workoutDates.has(checkDate.getTime())) {
        // No workout today or yesterday, streak is 0
        streak = 0;
      }
    }
    
    // Count consecutive days backward
    if (workoutDates.has(checkDate.getTime())) {
      while (workoutDates.has(checkDate.getTime())) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      }
    }

    // Recent 5 sessions
    const recentSessions = sortedLogs.slice(0, 5).map(log => ({
      ...log,
      dateFormatted: new Date(log.dateISO).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      })
    }));

    return {
      totalWorkouts,
      totalMinutesLast7Days,
      streak,
      recentSessions
    };
  }, [sessionLogs]);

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
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
          maxHeight: 'calc(100vh - 64px)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <h2 className="text-2xl font-black mb-8" style={{ color: '#fff', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Progress Dashboard
        </h2>
        
        {sessionLogs.length === 0 ? (
          <div className="text-center py-12" style={{ color: '#666' }}>
            No workouts logged yet — log your first session.
          </div>
        ) : (
          <div className="space-y-8 overflow-y-auto pr-2" style={{ flex: 1 }}>
            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div 
                className="p-6 rounded-xl text-center backdrop-blur-sm"
                style={{ 
                  backgroundColor: 'rgba(0, 255, 135, 0.05)',
                  border: '1px solid rgba(0, 255, 135, 0.2)',
                  boxShadow: '0 8px 32px rgba(0, 255, 135, 0.1)'
                }}
              >
                <div className="text-5xl font-black mb-2" style={{ color: '#00ff87', textShadow: '0 0 20px rgba(0, 255, 135, 0.5)' }}>
                  {stats.totalWorkouts}
                </div>
                <div className="text-xs font-bold" style={{ color: '#666', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Total Workouts
                </div>
              </div>

              <div 
                className="p-6 rounded-xl text-center backdrop-blur-sm"
                style={{ 
                  backgroundColor: 'rgba(96, 239, 255, 0.05)',
                  border: '1px solid rgba(96, 239, 255, 0.2)',
                  boxShadow: '0 8px 32px rgba(96, 239, 255, 0.1)'
                }}
              >
                <div className="text-5xl font-black mb-2" style={{ color: '#60efff', textShadow: '0 0 20px rgba(96, 239, 255, 0.5)' }}>
                  {stats.totalMinutesLast7Days}
                </div>
                <div className="text-xs font-bold" style={{ color: '#666', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Minutes (7d)
                </div>
              </div>

              <div 
                className="p-6 rounded-xl text-center backdrop-blur-sm"
                style={{ 
                  backgroundColor: 'rgba(255, 215, 0, 0.05)',
                  border: '1px solid rgba(255, 215, 0, 0.2)',
                  boxShadow: '0 8px 32px rgba(255, 215, 0, 0.1)'
                }}
              >
                <div className="text-5xl font-black mb-2" style={{ color: '#ffd700', textShadow: '0 0 20px rgba(255, 215, 0, 0.5)' }}>
                  {stats.streak}
                </div>
                <div className="text-xs font-bold" style={{ color: '#666', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Day Streak
                </div>
              </div>
            </div>

            {/* Recent Sessions */}
            <div>
              <h3 className="text-sm font-bold mb-4" style={{ color: '#888', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Recent Sessions
              </h3>
              <div className="space-y-3">
                {stats.recentSessions.map((session, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-xl backdrop-blur-sm"
                    style={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)'
                    }}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="font-bold mb-1" style={{ color: '#fff', fontSize: '15px' }}>
                          {session.dateFormatted}
                        </div>
                        <div className="text-sm" style={{ color: '#999' }}>
                          {session.goal} · {session.level}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-black" style={{ color: '#00ff87', fontSize: '20px' }}>
                          {session.completionPercent}%
                        </div>
                        <div className="text-xs" style={{ color: '#666' }}>
                          {session.timeAvailable} min
                        </div>
                      </div>
                    </div>
                    {session.notes && (
                      <div className="text-sm mt-3 pt-3" style={{ 
                        color: '#888',
                        borderTop: '1px solid rgba(255, 255, 255, 0.08)'
                      }}>
                        {session.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProgressDashboard;
