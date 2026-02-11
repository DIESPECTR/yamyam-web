import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

export const SettingsModal = ({ isOpen, onClose, profile, onSave }) => {
  const [data, setData] = React.useState({});

  React.useEffect(() => {
    if (profile) {
      setData({
        weight: profile.weight || '',
        height: profile.height || '',
        goal: profile.goal || 'lose',
        protein_goal: profile.protein_goal || 'normal',
        target_weight: profile.target_weight || '',
        target_date: profile.target_date ? profile.target_date.split('T')[0] : '',
        age: profile.age || 25,
        gender: profile.gender || 'male',
        activity: profile.activity || 1.2,
        name: profile.name || ''
      });
    }
  }, [profile, isOpen]);

  const handleSave = () => {
    onSave(data);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6 space-y-6">
        <div className="text-center space-y-2 mb-2">
          <h3 className="text-2xl font-black uppercase tracking-tight text-white drop-shadow-glow">
            Settings
          </h3>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em]">Your Profile</p>
        </div>
        
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Weight (kg)" value={data.weight} onChange={v => setData({...data, weight: v})} type="number" />
            <Input label="Height (cm)" value={data.height} onChange={v => setData({...data, height: v})} type="number" />
          </div>
          
          <Select 
            label="Goal" 
            value={data.goal} 
            onChange={v => setData({...data, goal: v})}
            options={[
              {label: 'Lose Weight', value: 'lose'},
              {label: 'Gain Mass', value: 'gain'}
            ]}
          />

          <Select 
            label="Protein Target" 
            value={data.protein_goal} 
            onChange={v => setData({...data, protein_goal: v})}
            options={[
              {label: 'Normal (1g/kg)', value: 'normal'},
              {label: 'Active (1.6g/kg)', value: 'active'},
              {label: 'Mass Gain (2g/kg)', value: 'gain'}
            ]}
          />
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider text-center -mt-2">
            {data.protein_goal === 'normal' && 'For regular lifestyle'}
            {data.protein_goal === 'active' && 'For active training'}
            {data.protein_goal === 'gain' && 'For muscle building'}
          </p>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
            <Input 
              label="Target Weight (kg)" 
              value={data.target_weight} 
              onChange={v => setData({...data, target_weight: v})} 
              type="number" 
            />
            <Input 
              label="By when?" 
              value={data.target_date} 
              onChange={v => setData({...data, target_date: v})} 
              type="date" 
            />
          </div>
        </div>
        
        <Button onClick={handleSave} variant="liquid" className="w-full py-4 text-lg font-bold uppercase tracking-wider mt-2">
          Save Changes
        </Button>
        
        <div className="text-center pt-2">
          <p className="text-[9px] text-gray-600 font-mono tracking-widest">
            ID: {profile?.user_id}
          </p>
        </div>
      </div>
    </Modal>
  );
};
