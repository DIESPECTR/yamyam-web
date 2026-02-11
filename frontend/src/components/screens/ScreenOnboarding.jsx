import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IntroSlides } from './IntroSlides';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { getApiUrl } from '../../utils/api';
import { identifyUser } from '../../utils/analytics';
import { Flame, Dumbbell } from 'lucide-react';

export const ScreenOnboarding = ({ onComplete }) => {
  const [showIntro, setShowIntro] = useState(true);
  const [step, setStep] = useState(1);
  const [data, setData] = useState({
    name: '',
    gender: 'male',
    age: 25,
    weight: 75,
    height: 175,
    activity: 1.2,
    goal: 'lose'
  });

  useEffect(() => {
    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
    if (tgUser?.first_name) {
      setData(prev => ({ ...prev, name: tgUser.first_name }));
    }
  }, []);

  if (showIntro) {
    return <IntroSlides onComplete={() => setShowIntro(false)} />;
  }

  const handleFinish = async () => {
    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
    const initData = window.Telegram?.WebApp?.initData || '';
    const user_id = tgUser?.id?.toString() || `web_${Date.now()}`;

    const weight = parseFloat(data.weight) || 75;
    const height = parseFloat(data.height) || 175;
    const age = parseInt(data.age) || 25;
    const activity = parseFloat(data.activity) || 1.2;

    let bmr = (10 * weight) + (6.25 * height) - (5 * age);
    if (data.gender === 'male') bmr += 5; else bmr -= 161;
    const tdee = bmr * activity;

    let target = tdee;
    if (data.goal === 'lose') target = tdee - 500;
    else if (data.goal === 'gain') target = tdee + 500;

    const profile = {
      user_id,
      name: data.name || 'Champ',
      gender: data.gender,
      age,
      weight,
      height,
      activity,
      goal: data.goal,
      calorie_target: parseInt(target),
      protein_goal: 'normal',
      tg_username: tgUser?.username || null,
      tg_first_name: tgUser?.first_name || null,
      tg_last_name: tgUser?.last_name || null,
      tg_language_code: tgUser?.language_code || null,
      tg_is_premium: tgUser?.is_premium || false
    };

    try {
      const API_URL = getApiUrl();
      const res = await axios.post(`${API_URL}/user/create`, profile, {
        headers: { 'X-Telegram-Data': initData }
      });
      if (res.data && res.data.profile) {
        const serverProfile = res.data.profile;
        localStorage.setItem('yamyam_profile', JSON.stringify(serverProfile));
        identifyUser(serverProfile);
        onComplete(serverProfile);
        return;
      }
    } catch (e) {
      console.error("Server create failed, using local", e);
    }

    localStorage.setItem('yamyam_profile', JSON.stringify(profile));
    identifyUser(profile);
    onComplete(profile);
  };

  return (
    <div className="flex flex-col h-full p-6 justify-center relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
      
      <div className="max-w-md mx-auto w-full space-y-8 relative z-10">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-black tracking-[-0.04em] text-white uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
            YamYam.
          </h1>
          <p className="text-[10px] text-gray-400 font-mono font-bold uppercase tracking-[0.3em]">
            {step === 1 ? 'About You' : step === 2 ? 'Your Body' : 'Your Goal'}
          </p>
          {/* Progress */}
          <div className="flex gap-1.5 justify-center pt-2">
            {[1,2,3].map(s => (
              <div key={s} className={`h-1 rounded-full transition-all duration-500 ${s <= step ? 'w-12 bg-white shadow-glow' : 'w-4 bg-white/10'}`} />
            ))}
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
            <Input label="Your Name" value={data.name} onChange={v => setData({...data, name: v})} placeholder="What should we call you?" />
            <Select
              label="Gender"
              value={data.gender}
              onChange={v => setData({...data, gender: v})}
              options={[
                {label: 'Male', value: 'male'},
                {label: 'Female', value: 'female'}
              ]}
            />
            <Input label="Age" value={data.age} onChange={v => setData({...data, age: v})} type="number" />
            <Button onClick={() => setStep(2)} variant="primary" className="w-full py-4 text-lg font-bold uppercase tracking-wider mt-4">
              Next
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Weight (kg)" value={data.weight} onChange={v => setData({...data, weight: v})} type="number" />
              <Input label="Height (cm)" value={data.height} onChange={v => setData({...data, height: v})} type="number" />
            </div>
            <Select
              label="Activity Level"
              value={data.activity}
              onChange={v => setData({...data, activity: parseFloat(v)})}
              options={[
                {label: 'Sedentary', value: '1.2'},
                {label: 'Light', value: '1.375'},
                {label: 'Moderate', value: '1.55'},
                {label: 'Active', value: '1.725'},
                {label: 'Athlete', value: '1.9'}
              ]}
            />
            <div className="flex gap-4 pt-2">
              <Button onClick={() => setStep(1)} variant="ghost" className="flex-1 py-4 text-gray-500 hover:text-white">Back</Button>
              <Button onClick={() => setStep(3)} variant="primary" className="flex-1 py-4 text-lg font-bold uppercase tracking-wider">Next</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: 'lose', icon: Flame, label: 'Lose Weight', desc: 'Deficit' },
                { value: 'gain', icon: Dumbbell, label: 'Gain Mass', desc: 'Surplus' }
              ].map(g => {
                const Icon = g.icon;
                const isSelected = data.goal === g.value;
                return (
                  <button
                    key={g.value}
                    onClick={() => setData({...data, goal: g.value})}
                    className={`p-6 rounded-2xl border transition-all duration-300 flex flex-col items-center justify-center gap-3 ${
                      isSelected
                        ? 'border-white bg-white text-black shadow-glow scale-[1.02]'
                        : 'border-white/10 bg-white/5 text-gray-400 hover:bg-white/10 hover:border-white/20'
                    }`}
                  >
                    <Icon size={32} strokeWidth={1.5} className={isSelected ? 'text-black' : 'text-gray-500'} />
                    <div className="text-center">
                      <div className="font-bold text-sm uppercase tracking-wider">{g.label}</div>
                      <div className={`text-[10px] mt-1 ${isSelected ? 'text-gray-600' : 'text-gray-600'}`}>{g.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex gap-4 pt-2">
              <Button onClick={() => setStep(2)} variant="ghost" className="flex-1 py-4 text-gray-500 hover:text-white">Back</Button>
              <Button onClick={handleFinish} variant="liquid" className="flex-1 py-4 text-lg font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                Let's Go!
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
