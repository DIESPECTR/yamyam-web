import { Coffee, Sun, Moon, Cookie, Utensils } from 'lucide-react';

export const getMealIcon = (type) => {
     switch(type) {
       case 'Breakfast': return <Coffee size={24} className="text-[#FFD60A]" />;
       case 'Lunch': return <Sun size={24} className="text-primary" />;
       case 'Dinner': return <Moon size={24} className="text-secondary" />;
       case 'Snack': return <Cookie size={24} className="text-cyan" />;
       default: return <Utensils size={24} className="text-white" />;
     }
};
