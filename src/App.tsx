import React, { useState, useEffect } from 'react';
import { useAuth } from './hooks/useAuth';
import { useSavings } from './hooks/useSavings';
import type { SavingsRecord } from './types/supabase';
import { getWeekStart, formatDate } from './utils/dateUtils';
import { TodaysSavings } from './components/TodaysSavings';
import { Statistics } from './components/Statistics';
import { Calendar } from './components/Calendar';
import { EditModal } from './components/EditModal';
import { MessageDisplay } from './components/MessageDisplay';
import { Auth } from './components/Auth';
import { Header } from './components/Header';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Settings, SettingsProvider, useSettings } from './components/Settings';

interface UseSavingsReturn {
  savings: SavingsRecord[];
  loading: boolean;
  error: string | null;
  saveSavingsRecord: (date: string, amount: number, saved: boolean) => Promise<boolean>;
  refetch: () => Promise<SavingsRecord[]>;
  refreshSavings: () => Promise<SavingsRecord[]>;
}

// Main app content component that uses settings
const AppContent: React.FC<{
  user: any;
  savings: SavingsRecord[];
  loading: boolean;
  saveSavingsRecord: (date: string, amount: number, saved: boolean) => Promise<boolean>;
  refreshSavings: () => Promise<SavingsRecord[]>;
}> = ({ user, savings, loading, saveSavingsRecord, refreshSavings }) => {
  const { settings } = useSettings();
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    return getWeekStart(new Date(), settings?.startingDayOfWeek || 'MON');
  });
  
  // Update current week when settings change
  useEffect(() => {
    setCurrentWeekStart(getWeekStart(new Date(), settings?.startingDayOfWeek || 'MON'));
  }, [settings?.startingDayOfWeek]);
  
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [hasSavedToday, setHasSavedToday] = useState(false);
  
  // Update hasSavedToday when savings data changes
  useEffect(() => {
    if (savings.length > 0) {
      const today = formatDate(new Date());
      const todayRecord = savings.find(record => record.date === today);
      setHasSavedToday(!!todayRecord?.saved);
    }
  }, [savings]);
  
  const showMessage = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };
  
  const clearMessage = () => setMessage(null);
  
  const handlePrevWeek = () => {
    const newWeek = new Date(currentWeekStart);
    newWeek.setDate(currentWeekStart.getDate() - 7);
    setCurrentWeekStart(getWeekStart(newWeek, settings.startingDayOfWeek));
  };
  
  const handleNextWeek = () => {
    const newWeek = new Date(currentWeekStart);
    newWeek.setDate(currentWeekStart.getDate() + 7);
    setCurrentWeekStart(getWeekStart(newWeek, settings.startingDayOfWeek));
  };
  
  const handleBackToToday = () => {
    setCurrentWeekStart(getWeekStart(new Date(), settings.startingDayOfWeek));
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="loading w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }
  

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        <Header onOpenSettings={() => setShowSettings(true)} />
        <div className="container mx-auto px-4 pt-3 sm:pt-6 pb-6 max-w-md lg:max-w-4xl xl:max-w-6xl">
          {/* Message Display */}
          {message && (
            <MessageDisplay 
              message={message.text} 
              type={message.type} 
              onClear={clearMessage} 
            />
          )}

          {/* Today's Savings - Only show if not saved yet */}
          {!hasSavedToday && (
            <TodaysSavings 
              savings={savings}
              onSave={async (date: string, amount: number, saved: boolean) => {
                const success = await saveSavingsRecord(date, amount, saved);
                if (success) {
                  showMessage('Savings updated successfully!');
                  setHasSavedToday(saved);
                } else {
                  showMessage('Failed to update savings', 'error');
                }
                return success;
              }}
              onSuccess={(msg: string) => showMessage(msg, 'success')}
              onError={(msg: string) => showMessage(msg, 'error')}
            />
          )}

          {/* Statistics */}
          <Statistics savings={savings} currentWeekStart={currentWeekStart} />

          {/* Calendar */}
          <Calendar 
            savings={savings}
            currentWeekStart={currentWeekStart}
            onDateClick={setSelectedDate}
            onPrevWeek={handlePrevWeek}
            onNextWeek={handleNextWeek}
            onBackToToday={handleBackToToday}
          />

          {/* Edit Modal */}
          <EditModal 
            isOpen={!!selectedDate}
            selectedDate={selectedDate}
            savings={savings}
            onClose={() => setSelectedDate(null)}
            onSave={saveSavingsRecord}
            onSuccess={(msg) => showMessage(msg, 'success')}
            onError={(msg) => showMessage(msg, 'error')}
          />

          {/* Settings Modal */}
          <Settings 
            isOpen={showSettings} 
            onClose={() => setShowSettings(false)} 
            userId={user?.id} 
          />
        </div>
      </div>
    </ErrorBoundary>
  );
};

// Main App component
function App() {
  console.log('App component rendering...');
  const { user, loading: authLoading } = useAuth();
  const { savings, loading, saveSavingsRecord, refreshSavings } = useSavings() as UseSavingsReturn;
  
  if (authLoading) {
    console.log('Auth loading, showing loading spinner...');
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="loading w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-600">Loading your savings data...</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Refresh Page
        </button>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }
  
  return (
    <SettingsProvider>
      <AppContent 
        user={user}
        savings={savings}
        loading={loading}
        saveSavingsRecord={saveSavingsRecord}
        refreshSavings={refreshSavings}
      />
    </SettingsProvider>
  );
}

export default App;