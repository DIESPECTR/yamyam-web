import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Home, Utensils, Calendar as CalendarIcon, Loader2 } from 'lucide-react';

// Utils
import { cn } from './utils/cn';
import { getApiUrl } from './utils/api';
import { triggerHaptic } from './utils/haptics';
import { compressImage } from './utils/image';
import { initAnalytics, trackAppOpened, trackMealAdded, trackAiAnalysis, trackWeighInCompleted, identifyUser } from './utils/analytics';

// Components
import { Button } from './components/ui/Button';
import { ScreenToday } from './components/screens/ScreenToday';
import { ScreenRation } from './components/screens/ScreenRation';
import { ScreenCalendar } from './components/screens/ScreenCalendar';
import { ScreenOnboarding } from './components/screens/ScreenOnboarding';

// Modals
import { SettingsModal } from './components/modals/SettingsModal';
import { WeighInModal } from './components/modals/WeighInModal';
import { PreUploadModal } from './components/modals/PreUploadModal';
import { AnalysisModal } from './components/modals/AnalysisModal';
import { MealDetailModal } from './components/shared/MealDetailModal';
import { ToastContainer } from './components/ui/Toast';
import { useToast } from './hooks/useToast';

function App() {
  const [screen, setScreen] = useState('today');
  const toast = useToast();
  
  // Load meals & profile lazily to avoid flickering
  const [profile, setProfile] = useState(() => {
      const saved = localStorage.getItem('yamyam_profile');
      return saved ? JSON.parse(saved) : null;
  });
  
  const [meals, setMeals] = useState(() => {
    const saved = localStorage.getItem('yamyam_meals');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    // 1. Load Profile from Server (to ensure freshness)
    const fetchProfile = async () => {
         const localUser = JSON.parse(localStorage.getItem('yamyam_profile') || '{}');
         
         const tgUserId = window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString();
         const userId = tgUserId || localUser?.user_id;
         
         if (userId) {
             try {
                const API_URL = getApiUrl();
                const initData = window.Telegram?.WebApp?.initData || '';
                
                const res = await axios.get(`${API_URL}/user/${userId}`, {
                    headers: { 'X-Telegram-Data': initData }
                });
                if (res.data && !res.data.error) {
                    setProfile(res.data);
                    localStorage.setItem('yamyam_profile', JSON.stringify(res.data));
                } else if (res.data && res.data.error === "User not found") {
                     if (tgUserId && localUser?.user_id !== tgUserId) {
                         console.log("Switching to real Telegram ID. Resetting profile.");
                         setProfile(null); 
                     }
                }
             } catch(e) { console.error("Profile sync error", e); }
         }
    };
    if (profile) fetchProfile();

    // 2. Sync Meals from Server
    const fetchHistory = async () => {
        const localUser = JSON.parse(localStorage.getItem('yamyam_profile') || '{}');
        const tgUserId = window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString();
        const userId = tgUserId || localUser?.user_id;
        
        if (!userId) return;

        try {
            const API_URL = getApiUrl();
            const initData = window.Telegram?.WebApp?.initData || '';

            const res = await axios.get(`${API_URL}/meals/${userId}?limit=300`, {
                headers: { 'X-Telegram-Data': initData }
            });
            
            if (res.data && Array.isArray(res.data)) {
                // SMART SYNC: If server is empty BUT we have local data -> Migrate to Server
                const currentLocal = JSON.parse(localStorage.getItem('yamyam_meals') || '[]');
                
                if (res.data.length === 0 && currentLocal.length > 0) {
                    console.log("Migration: Server empty, syncing local meals...");
                    syncLocalMeals(currentLocal, userId, API_URL);
                } else {
                    setMeals(res.data);
                    localStorage.setItem('yamyam_meals', JSON.stringify(res.data));
                }
            }
        } catch (e) {
            console.error("Failed to sync history", e);
        }
    };
    
    if (profile) fetchHistory();
  }, [profile]); // Depend on profile so we fetch when profile is set (e.g. after onboarding)

  // Helper to migrate legacy local data to Postgres
  const syncLocalMeals = async (localMeals, userId, apiUrl) => {
      for (const meal of localMeals.reverse()) {
          try {
             const payload = {
                 ...meal,
                 user_id: userId,
                 date: meal.date || new Date(meal.id).toISOString()
             };
             
             await axios.post(`${apiUrl}/meals/add`, payload, {
                 headers: { 'X-Telegram-Data': window.Telegram?.WebApp?.initData || '' }
             });
          } catch (e) {
             console.error("Migration failed for meal", meal.id, e);
          }
      }
      console.log("Migration finished");
  };

  useEffect(() => {
    localStorage.setItem('yamyam_meals', JSON.stringify(meals));
  }, [meals]);
  
  // Analysis State
  const [isPreUploadOpen, setIsPreUploadOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);
  const [pendingFile, setPendingFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  const [selectedMealType, setSelectedMealType] = useState('Snack');
  const [selectedMeal, setSelectedMeal] = useState(null); 
  const [userDesc, setUserDesc] = useState('');
  const [userGrams, setUserGrams] = useState('');
  const [portionSize, setPortionSize] = useState(null); // S/M/L palm-based portion selector
  const [originalAiValues, setOriginalAiValues] = useState(null); // AI tracking (Phase 1)
  
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Weigh-In Feature
  const [isWeighInOpen, setIsWeighInOpen] = useState(false);
  const [weighInWeight, setWeighInWeight] = useState('');
  const [weighInResult, setWeighInResult] = useState(null);

  const fileInputRef = useRef(null);

  // Check for weekly weigh-in
  useEffect(() => {
     if (!profile) return;
     
     const timer = setTimeout(() => {
         const lastDateStr = profile.last_weigh_in_date;
         let shouldPrompt = false;
         
         if (!lastDateStr) {
             shouldPrompt = true;
         } else {
             const lastDate = new Date(lastDateStr);
             const now = new Date();
             const diffTime = Math.abs(now - lastDate);
             const diffDays = diffTime / (1000 * 60 * 60 * 24); 
             if (diffDays >= 7) shouldPrompt = true;
         }
         
         if (shouldPrompt) {
             setWeighInWeight(profile.weight?.toString() || '');
             setIsWeighInOpen(true);
         }
     }, 2000); 
     
     return () => clearTimeout(timer);
  }, [profile]);

  const handleWeighInSubmit = async () => {
      if (!weighInWeight) return;
      
      try {
          const user_id = profile?.user_id || window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString();
          const API_URL = getApiUrl();
          const initData = window.Telegram?.WebApp?.initData || '';
          
          const res = await axios.post(`${API_URL}/user/weigh-in`, {
              user_id: user_id,
              weight: parseFloat(weighInWeight)
          }, {
              headers: { 'X-Telegram-Data': initData }
          });
          
          if (res.data.status === 'success') {
              // Update local profile with new weight AND last_weigh_in_date
              const now = new Date().toISOString();
              const newProfile = res.data.profile || { 
                  ...profile, 
                  weight: parseFloat(weighInWeight),
                  last_weigh_in_date: now  // Ensure date is updated even if backend doesn't return profile
              };
              // Always ensure last_weigh_in_date is set
              if (!newProfile.last_weigh_in_date) {
                  newProfile.last_weigh_in_date = now;
              }
              setProfile(newProfile);
              localStorage.setItem('yamyam_profile', JSON.stringify(newProfile));
              
              // Show result feedback
              setWeighInResult({
                  old_target: res.data.old_target || profile.calorie_target,
                  new_target: res.data.new_target || profile.calorie_target,
                  diff: (parseFloat(weighInWeight) - (profile.weight || parseFloat(weighInWeight))).toFixed(1),
                  ...res.data
              });
              
              // Track weigh-in event
              trackWeighInCompleted(
                  profile.weight || parseFloat(weighInWeight),
                  parseFloat(weighInWeight),
                  profile.target_weight
              );
          }
      } catch (e) {
          console.error("Weigh-in failed", e);
          setError("Failed to save weight. Try again later.");
      }
  };

  const handleSaveSettings = async (data) => {
    try {
        const updatedPayload = { 
            ...profile, 
            ...data,
            weight: parseFloat(data.weight) || profile.weight,
            height: parseFloat(data.height) || profile.height,
            age: parseInt(data.age) || profile.age || 25,
            activity: parseFloat(data.activity) || profile.activity || 1.2,
            target_weight: data.target_weight ? parseFloat(data.target_weight) : null
        };
        
        if (updatedPayload.target_date === '') updatedPayload.target_date = null;

        const API_URL = getApiUrl();
        const initData = window.Telegram?.WebApp?.initData || '';
        
        const res = await axios.post(`${API_URL}/user/update`, updatedPayload, { 
            headers: { 'X-Telegram-Data': initData } 
        });
        
        if (res.data && res.data.profile) {
            const newProfile = res.data.profile;
            setProfile(newProfile);
            localStorage.setItem('yamyam_profile', JSON.stringify(newProfile));
            setIsSettingsOpen(false);
            triggerHaptic();
            toast.success('⚙️ Settings saved');
        }
    } catch(e) { 
        console.error("Sync error", e);
        // Fallback: Local Update (dumb calc)
        const updated = { ...profile, ...data };
        // Basic Calc
        const weight = parseFloat(updated.weight) || 70;
        const height = parseFloat(updated.height) || 170;
        const age = parseInt(updated.age) || 25;
        const activity = parseFloat(updated.activity) || 1.2;
        
        let bmr = (10 * weight) + (6.25 * height) - (5 * age);
        if (updated.gender === 'male') bmr += 5; else bmr -= 161;
        const tdee = bmr * activity;
        
        let target = tdee;
        if (updated.goal === 'lose') target = tdee - 500;
        else if (updated.goal === 'gain') target = tdee + 500;
        updated.calorie_target = parseInt(target);
        
        setProfile(updated);
        localStorage.setItem('yamyam_profile', JSON.stringify(updated));
        setIsSettingsOpen(false);
    }
  };

  // Calculate today's calories
  const today = new Date().toISOString().split('T')[0];
  const dailyCals = meals
    .filter(m => (m.date ? m.date.split('T')[0] : new Date(m.id).toISOString().split('T')[0]) === today)
    .reduce((acc, curr) => acc + (curr.calories || 0), 0);
    
  const targetCals = profile?.calorie_target;

  useEffect(() => {
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand();
      document.documentElement.style.setProperty('--tg-theme-bg-color', '#000000');
      document.documentElement.style.setProperty('--tg-theme-text-color', '#ffffff');
    }
    
    // Initialize analytics on app start
    const userId = profile?.user_id || window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString();
    if (userId) {
        initAnalytics(userId);
        trackAppOpened();
    }
  }, [profile?.user_id]);

  const handleAddFoodClick = (type) => {
    triggerHaptic();
    setSelectedMealType(type);
    setUserDesc('');
    setUserGrams('');
    setPortionSize(null); // Reset portion size
    setPendingFile(null);
    setPreviewUrl(null);
    setOriginalAiValues(null); // Reset AI tracking for new analysis
    setIsPreUploadOpen(true);
  };

  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    
    try {
        const compressed = await compressImage(file);
        setPendingFile(compressed);
    } catch (err) {
        console.error("Compression failed", err);
        setPendingFile(file);
    }
    
    e.target.value = '';
  };
  
  const handleAnalyzeClick = () => {
    if (pendingFile || userDesc.trim()) {
        setIsPreUploadOpen(false);
        processFile(pendingFile, userDesc, userGrams);
    }
  };
  
  const processFile = async (file, desc, grams) => {
    setIsAnalyzing(true);
    setCurrentFile(file); 
    setError(null);
    setAnalysisResult(null);

    const formData = new FormData();
    if (file) formData.append('file', file);
    if (desc) formData.append('description', desc);
    if (grams) formData.append('grams', grams);
    if (portionSize) formData.append('portion_size', portionSize);
    
    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
    const initData = window.Telegram?.WebApp?.initData || '';
    
    const user_id = profile?.user_id || 
                    tgUser?.id?.toString() || 
                    (JSON.parse(localStorage.getItem('yamyam_profile') || '{}')).user_id ||
                    'test_user_1';
    
    formData.append('user_id', user_id);
    formData.append('user_goal', profile?.goal || 'lose');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);

    const API_URL = getApiUrl(); 
    try {
      const response = await axios.post(`${API_URL}/analyze-food`, formData, {
        signal: controller.signal,
        headers: { 
          'Content-Type': 'multipart/form-data',
          'X-Telegram-Data': initData
        }
      });
      clearTimeout(timeoutId);
      setAnalysisResult(response.data);
      
      // Track AI analysis result
      const inputType = file && desc ? 'both' : (file ? 'photo' : 'text');
      trackAiAnalysis(response.data, inputType);
    } catch (err) {
      console.error(err);
      clearTimeout(timeoutId);
      if (err.name === 'CanceledError' || err.code === 'ECONNABORTED') {
         setError("Server is taking too long (might be sleeping). Try again!");
      } else if (err.response && err.response.status === 403) {
         setError(err.response.data.detail || "Subscription expired. Please renew access.");
      } else if (err.response) {
         setError(`Server error (${err.response.status}): ${err.response.data?.detail || err.message}`);
      } else {
         setError(`Connection error: ${err.message}.`);
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRetry = () => {
    if (currentFile || userDesc.trim()) {
        setError(null); 
        setAnalysisResult(null);
        processFile(currentFile, userDesc, userGrams);
    } else {
        setAnalysisResult(null);
        setError(null);
        setIsPreUploadOpen(true);
    }
  };

  const switchToManual = () => {
      setAnalysisResult({
          is_food: true,
          food_name: userDesc || 'My food',
          calories: 0,
          analysis: 'Manual entry'
      });
  };

  // Delete meal handler
  const handleDeleteMeal = async (mealId) => {
    const user_id = profile?.user_id || window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString();
    if (!user_id) return;
    
    const API_URL = getApiUrl();
    const initData = window.Telegram?.WebApp?.initData || '';
    
    const mealToDelete = meals.find(m => m.id === mealId);
    
    await axios.delete(`${API_URL}/meals/${mealId}?user_id=${user_id}`, {
      headers: { 'X-Telegram-Data': initData }
    });
    
    // Remove from local state
    setMeals(prev => prev.filter(m => m.id !== mealId));
    setSelectedMeal(null);
    
    // Show toast
    toast.info(`🗑️ ${mealToDelete?.name || 'Entry'} deleted`);
  };

  // Update meal handler
  const handleUpdateMeal = async (mealId, updates) => {
    const user_id = profile?.user_id || window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString();
    if (!user_id) return;
    
    const API_URL = getApiUrl();
    const initData = window.Telegram?.WebApp?.initData || '';
    
    await axios.put(`${API_URL}/meals/${mealId}?user_id=${user_id}`, updates, {
      headers: { 'X-Telegram-Data': initData }
    });
    
    // Update local state
    setMeals(prev => prev.map(m => m.id === mealId ? { ...m, ...updates } : m));
    setSelectedMeal(prev => prev ? { ...prev, ...updates } : null);
  };

  // Update original AI values when we get a new analysis result
  useEffect(() => {
    if (analysisResult && analysisResult.is_food && !originalAiValues) {
      setOriginalAiValues({
        ai_calories: analysisResult.calories,
        ai_proteins: analysisResult.proteins,
        ai_fats: analysisResult.fats,
        ai_carbs: analysisResult.carbs
      });
    }
  }, [analysisResult]);

  const saveResult = async () => {
    if (analysisResult) {
      // Get AI values (original if edited, or current if not)
      const aiCals = originalAiValues?.ai_calories ?? (parseInt(analysisResult.calories) || 0);
      const aiProts = originalAiValues?.ai_proteins ?? (parseInt(analysisResult.proteins) || 0);
      const aiFats = originalAiValues?.ai_fats ?? (parseInt(analysisResult.fats) || 0);
      const aiCarbs = originalAiValues?.ai_carbs ?? (parseInt(analysisResult.carbs) || 0);
      
      const newMeal = {
        id: Date.now(), 
        date: new Date().toISOString(), 
        type: selectedMealType,
        name: analysisResult.food_name,
        calories: parseInt(analysisResult.calories) || 0,
        proteins: parseInt(analysisResult.proteins) || 0,
        fats: parseInt(analysisResult.fats) || 0,
        carbs: parseInt(analysisResult.carbs) || 0,
        // Use user-specified weight OR AI-estimated weight
        weight_grams: parseInt(userGrams) || analysisResult.estimated_weight_grams || null,
        analysis: analysisResult.analysis,
        // AI tracking fields (Phase 1: Closed Beta)
        ai_calories: aiCals,
        ai_proteins: aiProts,
        ai_fats: aiFats,
        ai_carbs: aiCarbs
      };

      setMeals(prev => [newMeal, ...prev]);
      setAnalysisResult(null);
      setOriginalAiValues(null); // Reset for next analysis
      setScreen('today');
      
      // Show success toast
      toast.success(`✅ ${newMeal.name} — ${newMeal.calories} kcal`);
      
      // Track meal added event
      const wasEdited = aiCals !== newMeal.calories || aiProts !== newMeal.proteins || 
                        aiFats !== newMeal.fats || aiCarbs !== newMeal.carbs;
      trackMealAdded(newMeal, wasEdited);
      
      try {
          const user_id = profile?.user_id || window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString();
          if (user_id) {
             const API_URL = getApiUrl();
             const initData = window.Telegram?.WebApp?.initData || '';
             
             await axios.post(`${API_URL}/meals/add`, {
                 ...newMeal,
                 user_id: user_id
             }, {
                 headers: { 'X-Telegram-Data': initData }
             });
          }
      } catch (e) {
          console.error("Failed to save meal to server", e);
      }
    }
  };

  const handleOnboardingComplete = (newProfile) => {
    setProfile(newProfile);
    localStorage.setItem('yamyam_profile', JSON.stringify(newProfile));
    setScreen('today');
  };

  if (!profile) {
    return <ScreenOnboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="fixed inset-0 bg-black text-white font-sans flex flex-col">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />

      {/* Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {screen === 'today' && (
            <ScreenToday 
                onAddFood={handleAddFoodClick} 
                dailyCals={dailyCals} 
                targetCals={targetCals} 
                meals={meals} 
                goal={profile?.goal} 
                userName={profile?.name || 'Champ'} 
                onOpenSettings={() => setIsSettingsOpen(true)} 
            />
        )}
        {screen === 'ration' && (
            <ScreenRation 
                meals={meals} 
                dailyCals={dailyCals} 
                targetCals={targetCals} 
                onMealClick={setSelectedMeal}
                userWeight={profile?.weight || 70}
                goal={profile?.goal || 'lose'}
                proteinGoal={profile?.protein_goal || 'normal'}
            />
        )}
        {screen === 'calendar' && (
            <ScreenCalendar 
                meals={meals} 
                targetCals={targetCals} 
                user_id={profile?.user_id}
                goal={profile?.goal || 'lose'}
            />
        )}
      </main>

      {/* Bottom Navigation */}
      <div className="h-20 bg-[#0A0A0A]/90 backdrop-blur-xl border-t border-white/5 shadow-[0_-5px_20px_rgba(0,0,0,0.5)] flex items-center justify-around px-8 absolute bottom-0 w-full z-50 pb-4">
        {[
          { id: 'today', icon: Home, label: 'Today' },
          { id: 'ration', icon: Utensils, label: 'Nutrition' },
          { id: 'calendar', icon: CalendarIcon, label: 'History' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { triggerHaptic(); setScreen(tab.id); }}
            className={cn(
              "flex flex-col items-center gap-1 transition-all duration-300 relative py-1",
              screen === tab.id ? "text-white" : "text-gray-500 hover:text-gray-300"
            )}
          >
            <div className={cn(
              "p-1 rounded-xl transition-all duration-300",
              screen === tab.id && "bg-white/10 shadow-glow"
            )}>
              <tab.icon size={22} strokeWidth={screen === tab.id ? 2.5 : 1.5} />
            </div>
            <span className={cn(
              "text-[9px] uppercase tracking-[0.1em] font-mono",
              screen === tab.id ? "font-bold text-white shadow-glow-text" : "font-medium"
            )}>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* --- Modals --- */}
      
      <SettingsModal 
          isOpen={isSettingsOpen} 
          onClose={() => setIsSettingsOpen(false)} 
          profile={profile} 
          onSave={handleSaveSettings} 
      />

      <WeighInModal 
          isOpen={isWeighInOpen} 
          onClose={() => setIsWeighInOpen(false)} 
          onSubmit={handleWeighInSubmit} 
          result={weighInResult} 
          weight={weighInWeight} 
          setWeight={setWeighInWeight} 
      />

      <PreUploadModal 
          isOpen={isPreUploadOpen} 
          onClose={() => setIsPreUploadOpen(false)} 
          mealType={selectedMealType}
          onPhotoCapture={async (file) => {
            setIsPreUploadOpen(false);
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
            try {
              const compressed = await compressImage(file);
              setPendingFile(compressed);
              processFile(compressed, '', '');
            } catch (err) {
              console.error("Compression failed", err);
              setPendingFile(file);
              processFile(file, '', '');
            }
          }}
          onManualEntry={(data) => {
            setIsPreUploadOpen(false);
            const newMeal = {
              id: Date.now(),
              date: new Date().toISOString(),
              type: data.type || selectedMealType,
              name: data.name,
              calories: data.calories,
              proteins: data.proteins,
              fats: data.fats,
              carbs: data.carbs,
              weight_grams: null,
              analysis: 'Manual entry'
            };
            setMeals(prev => [newMeal, ...prev]);
            setScreen('today');
            toast.success(`✅ ${newMeal.name} — ${newMeal.calories} kcal`);
            trackMealAdded(newMeal, false);
            // Save to server
            const user_id = profile?.user_id || window.Telegram?.WebApp?.initDataUnsafe?.user?.id?.toString();
            if (user_id) {
              const API_URL = getApiUrl();
              const initData = window.Telegram?.WebApp?.initData || '';
              axios.post(`${API_URL}/meals/add`, { ...newMeal, user_id }, {
                headers: { 'X-Telegram-Data': initData }
              }).catch(e => console.error("Failed to save meal to server", e));
            }
          }}
      />

      <AnalysisModal 
          isOpen={isAnalyzing || analysisResult || error} 
          onClose={() => { setAnalysisResult(null); setError(null); setIsAnalyzing(false); }} 
          isAnalyzing={isAnalyzing} 
          error={error} 
          result={analysisResult} 
          userDesc={userDesc} 
          setUserDesc={setUserDesc} 
          onRetry={handleRetry} 
          onSwitchManual={switchToManual} 
          onCameraClick={handleCameraClick} 
          onSave={saveResult} 
          setResult={setAnalysisResult} 
          userGrams={userGrams} 
          onRecalculate={(name) => processFile(currentFile, name, userGrams)} 
      />

      <MealDetailModal 
          isOpen={!!selectedMeal} 
          onClose={() => setSelectedMeal(null)} 
          meal={selectedMeal}
          onDelete={handleDeleteMeal}
          onUpdate={handleUpdateMeal}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toast.toasts} removeToast={toast.removeToast} />

    </div>
  );
}

export default App;
