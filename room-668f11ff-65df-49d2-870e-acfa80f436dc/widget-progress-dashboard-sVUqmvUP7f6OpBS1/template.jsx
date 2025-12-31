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
    document.body.style.background = '#ffffff';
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
    return <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'Inter, Helvetica, sans-serif' }}>Loading...</div>;
  }

  return (
    <div className="p-8" style={{ fontFamily: 'Inter, Helvetica, sans-serif', minHeight: '100vh' }}>
      <h2 className="text-2xl font-light mb-8" style={{ color: '#000', letterSpacing: '-0.02em' }}>Progress Dashboard</h2>
      
      {sessionLogs.length === 0 ? (
        <div className="text-center py-12" style={{ color: '#999' }}>
          No workouts logged yet.
        </div>
      ) : (
        <div className="space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-6 rounded-xl text-center" style={{ backgroundColor: '#fafafa', border: '1px solid #f0f0f0' }}>
              <div className="text-4xl font-light mb-2" style={{ color: '#3b82f6' }}>
                {stats.totalWorkouts}
              </div>
              <div className="text-sm" style={{ color: '#666' }}>Total Workouts</div>
            </div>

            <div className="p-6 rounded-xl text-center" style={{ backgroundColor: '#fafafa', border: '1px solid #f0f0f0' }}>
              <div className="text-4xl font-light mb-2" style={{ color: '#3b82f6' }}>
                {stats.totalMinutesLast7Days}
              </div>
              <div className="text-sm" style={{ color: '#666' }}>Minutes (Last 7 Days)</div>
            </div>

            <div className="p-6 rounded-xl text-center" style={{ backgroundColor: '#fafafa', border: '1px solid #f0f0f0' }}>
              <div className="text-4xl font-light mb-2" style={{ color: '#3b82f6' }}>
                {stats.streak}
              </div>
              <div className="text-sm" style={{ color: '#666' }}>Day Streak</div>
            </div>
          </div>

          {/* Recent Sessions */}
          <div>
            <h3 className="text-sm font-semibold mb-4" style={{ color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Recent Sessions
            </h3>
            <div className="space-y-2">
              {stats.recentSessions.map((session, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg"
                  style={{ 
                    backgroundColor: '#fff',
                    border: '1px solid #f0f0f0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
                  }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-medium mb-1" style={{ color: '#000', fontSize: '15px' }}>
                        {session.dateFormatted}
                      </div>
                      <div className="text-sm" style={{ color: '#666' }}>
                        {session.goal} · {session.level}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium" style={{ color: '#3b82f6', fontSize: '15px' }}>
                        {session.completionPercent}%
                      </div>
                      <div className="text-xs" style={{ color: '#999' }}>
                        {session.timeAvailable} min
                      </div>
                    </div>
                  </div>
                  {session.notes && (
                    <div className="text-sm mt-2 pt-2" style={{ 
                      color: '#999',
                      borderTop: '1px solid #f0f0f0'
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
  );
}

export default ProgressDashboard;
