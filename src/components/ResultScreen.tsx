import React from 'react';
import { motion } from 'motion/react';
import { Download, Share2, CornerUpLeft, Heart } from 'lucide-react';

interface ResultScreenProps {
  imageSrc: string;
  onRetake: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({ imageSrc, onRetake }) => {
  return (
    <motion.div 
      className="absolute inset-0 z-50 bg-black flex flex-col"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
    >
      {/* Top Bar */}
      <div className="flex justify-between items-center p-6 z-10 bg-gradient-to-b from-black/60 to-transparent absolute top-0 inset-x-0">
        <button onClick={onRetake} className="p-3 rounded-full bg-black/40 backdrop-blur-md text-white border border-white/10">
          <CornerUpLeft size={24} />
        </button>
        <div className="flex gap-4">
          <button className="p-3 rounded-full bg-black/40 backdrop-blur-md text-white border border-white/10">
            <Heart size={24} />
          </button>
        </div>
      </div>

      {/* Main Image */}
      <div className="flex-1 w-full relative">
        <img 
          src={imageSrc} 
          alt="Captured Pose" 
          className="w-full h-full object-cover"
        />
        {/* Aesthetic Overlay */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black via-black/40 to-transparent pointer-events-none" />
      </div>

      {/* Action Area */}
      <div className="absolute bottom-0 inset-x-0 p-8 flex gap-4">
        <a 
          href={imageSrc} 
          download="poseai-capture.jpg"
          className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-white/10 backdrop-blur-lg border border-white/20 text-white font-semibold text-lg active:scale-95 transition-transform"
        >
          <Download size={22} />
          Save
        </a>
        <button className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-amber-500 text-black font-bold text-lg shadow-[0_0_20px_rgba(245,158,11,0.4)] active:scale-95 transition-transform">
          <Share2 size={22} />
          Share to Social
        </button>
      </div>
    </motion.div>
  );
};
