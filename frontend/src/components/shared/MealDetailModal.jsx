import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { getMealIcon } from '../../utils/icons';
import { MEAL_TRANSLATIONS } from '../../utils/constants';
import { triggerHaptic } from '../../utils/haptics';
import { Trash2, Edit2, Check, X, Loader2 } from 'lucide-react';

export const MealDetailModal = ({ meal, isOpen, onClose, onDelete, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState({});

  if (!isOpen || !meal) return null;

  const startEditing = () => {
    setEditData({
      name: meal.name,
      calories: meal.calories,
      proteins: meal.proteins,
      fats: meal.fats,
      carbs: meal.carbs
    });
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditData({});
  };

  const handleSave = async () => {
    if (!onUpdate) return;
    triggerHaptic('light');
    setIsSaving(true);
    try {
      await onUpdate(meal.id, editData);
      setIsEditing(false);
    } catch (e) {
      console.error('Update failed', e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    triggerHaptic('medium');
    setIsDeleting(true);
    try {
      await onDelete(meal.id);
      onClose();
    } catch (e) {
      console.error('Delete failed', e);
    } finally {
      setIsDeleting(false);
    }
  };

  const macros = [
    { key: 'proteins', label: 'Protein', color: 'text-purple-500' },
    { key: 'fats', label: 'Fats', color: 'text-pink-500' },
    { key: 'carbs', label: 'Carbs', color: 'text-gray-500' }
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6 space-y-5">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-full bg-gray-100 flex items-center justify-center">
            {getMealIcon(meal.type)}
          </div>
          
          <h3 className="text-2xl font-black uppercase tracking-tight text-black">
            {meal.name}
          </h3>
          <p className="text-[10px] text-gray-400 font-mono font-bold uppercase tracking-widest">
            {MEAL_TRANSLATIONS[meal.type] || meal.type}
          </p>
        </div>

        {/* Macros Grid */}
        <div className="grid grid-cols-3 gap-2">
          {macros.map(m => (
            <div key={m.key} className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-center">
              {isEditing ? (
                <input 
                  type="number" 
                  value={editData[m.key]} 
                  onChange={(e) => setEditData({...editData, [m.key]: parseInt(e.target.value) || 0})}
                  className="text-xl font-black text-black bg-transparent w-full text-center outline-none border-b-2 border-gray-200 focus:border-purple-500 transition-colors"
                />
              ) : (
                <div className="text-xl font-black text-black">{meal[m.key]}</div>
              )}
              <div className={`text-[9px] font-mono font-bold uppercase tracking-wider mt-1 ${m.color}`}>{m.label}</div>
            </div>
          ))}
        </div>
        
        {/* Total Calories */}
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex justify-between items-center">
          <span className="text-xs text-gray-400 font-mono font-bold uppercase tracking-wider">Energy</span>
          {isEditing ? (
            <div className="flex items-baseline gap-1">
              <input 
                type="number" 
                value={editData.calories} 
                onChange={(e) => setEditData({...editData, calories: parseInt(e.target.value) || 0})}
                className="text-2xl font-black text-black bg-transparent w-20 text-right outline-none border-b-2 border-gray-200 focus:border-purple-500 transition-colors"
              />
              <span className="text-sm text-gray-400 font-mono">kcal</span>
            </div>
          ) : (
            <div className="text-2xl font-black text-black">{meal.calories} <span className="text-sm font-normal text-gray-400 font-mono">kcal</span></div>
          )}
        </div>

        {/* AI Analysis Text */}
        {meal.analysis && (
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <p className="text-sm text-gray-500 leading-relaxed">
              💡 {meal.analysis}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        {isEditing ? (
          <div className="flex gap-3">
            <Button onClick={cancelEditing} variant="ghost" className="flex-1">
              <X size={18} className="mr-2" />
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="flex-1">
              {isSaving ? <Loader2 size={18} className="mr-2 animate-spin" /> : <Check size={18} className="mr-2" />}
              Save
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex gap-3">
              {onUpdate && (
                <Button onClick={startEditing} variant="secondary" className="flex-1">
                  <Edit2 size={16} className="mr-2" />
                  Edit
                </Button>
              )}
              {onDelete && (
                <Button onClick={handleDelete} variant="danger" disabled={isDeleting} className="flex-1">
                  {isDeleting ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Trash2 size={16} className="mr-2" />}
                  Delete
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
