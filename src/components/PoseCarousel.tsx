import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { POSE_TEMPLATES, POSE_CATEGORIES, PoseTemplate } from '../models/PoseTemplates';
import { X, ChevronLeft, Sparkles } from 'lucide-react';

interface PoseCarouselProps {
  selectedTemplate: PoseTemplate | null;
  onSelect: (template: PoseTemplate | null) => void;
  matchScore: number;
}

export const PoseCarousel: React.FC<PoseCarouselProps> = ({ selectedTemplate, onSelect, matchScore }) => {
  const [activeCategory, setActiveCategory] = useState<string>(POSE_CATEGORIES[0]);

  const filteredTemplates = POSE_TEMPLATES.filter(t => t.category === activeCategory);

  return (
    <div className="absolute bottom-0 inset-x-0 pb-6 pt-4 px-4 pointer-events-auto z-30">
      
      {/* Bottom Panel */}
      <AnimatePresence>
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-[#1A1A1A]/95 backdrop-blur-xl rounded-3xl p-4 shadow-2xl border border-white/10"
        >
          {/* Panel Header */}
          <div className="flex items-center justify-between mb-4 px-2">
            <button className="text-white/60 hover:text-white transition-colors">
              <ChevronLeft size={24} />
            </button>
            
            {/* Category Pills */}
            <div className="flex bg-black/40 rounded-full p-1 border border-white/5 overflow-x-auto scrollbar-hide max-w-[60vw]">
              {POSE_CATEGORIES.map((category) => (
                <button 
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1 transition-colors",
                    activeCategory === category 
                      ? "bg-[#333333] text-white shadow-sm" 
                      : "text-white/50 hover:text-white/80"
                  )}
                >
                  {category === "AI Poses" && <Sparkles size={12} className={activeCategory === category ? "text-amber-400" : "text-white/50"} />}
                  {category}
                </button>
              ))}
            </div>

            <button 
              onClick={() => onSelect(null)}
              className="text-white/60 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Templates Carousel */}
          <div className="flex overflow-x-auto gap-3 snap-x snap-mandatory scrollbar-hide pb-2 min-h-[96px]">
            {filteredTemplates.length > 0 ? filteredTemplates.map(template => {
              const isSelected = selectedTemplate?.id === template.id;
              return (
                <motion.button
                  key={template.id}
                  onClick={() => onSelect(template)}
                  className={cn(
                    "relative flex-shrink-0 w-20 h-24 rounded-2xl overflow-hidden snap-center outline-none transition-all duration-300",
                    isSelected ? "border-2 border-white scale-100 shadow-md" : "border border-white/10 opacity-60 scale-95 hover:opacity-80"
                  )}
                  whileTap={{ scale: 0.9 }}
                >
                  <img 
                    src={template.thumbnail} 
                    alt={template.name}
                    className="w-full h-full object-cover"
                  />
                  
                  {isSelected && (
                    <div className="absolute inset-0 border-[3px] border-black/20 rounded-2xl pointer-events-none" />
                  )}
                </motion.button>
              )
            }) : (
              <div className="flex items-center justify-center w-full h-24 text-white/40 text-sm">
                No poses found in this category
              </div>
            )}
          </div>

          {/* Bottom Action Button */}
          <div className="mt-4 px-2">
            <button className="w-full py-3 bg-[#2A2A2A] hover:bg-[#333333] active:bg-[#444444] rounded-2xl text-white font-medium text-sm transition-colors border border-white/5">
              More Options
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
