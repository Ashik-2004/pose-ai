/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect, useRef } from 'react';
import { CameraView } from './components/CameraView';
import { PoseCarousel } from './components/PoseCarousel';
import { ResultScreen } from './components/ResultScreen';
import { PoseTemplate } from './models/PoseTemplates';
import { Image as ImageIcon, FlipHorizontal } from 'lucide-react';

export default function App() {
  const [selectedTemplate, setSelectedTemplate] = useState<PoseTemplate | null>(null);
  const [matchScore, setMatchScore] = useState<number>(0);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  
  // Auto-capture logic
  const perfectFramesCount = useRef(0);
  const [isAutoCapturing, setIsAutoCapturing] = useState(false);

  const handlePoseMatch = (score: number, perfect: boolean) => {
    setMatchScore(score);

    if (perfect && !capturedImage && !isAutoCapturing) {
      perfectFramesCount.current += 1;
      if (perfectFramesCount.current > 30) {
        setIsAutoCapturing(true);
      }
    } else {
      perfectFramesCount.current = 0;
    }
  };

  const handleCapture = (imageSrc: string) => {
    setCapturedImage(imageSrc);
    setIsAutoCapturing(false);
    perfectFramesCount.current = 0;
  };

  return (
    <main className="relative w-full h-full bg-black overflow-hidden flex flex-col font-sans text-white">
      {/* Viewport for Camera */}
      <div className="flex-1 relative">
        <CameraView 
          selectedTemplate={selectedTemplate}
          onPoseMatch={handlePoseMatch}
          onCapture={handleCapture}
          triggerCapture={isAutoCapturing}
        />
        
        {/* Flash Effect during Auto Capture */}
        {isAutoCapturing && (
          <div className="absolute inset-0 bg-white z-40 animate-pulse pointer-events-none" />
        )}
      </div>

      {/* Floating Action Buttons above the carousel */}
      {!capturedImage && (
        <div className="absolute bottom-[280px] inset-x-0 px-8 flex justify-between items-center z-30 pointer-events-none">
          {/* Gallery Button */}
          <button className="w-12 h-12 bg-black/40 backdrop-blur-md rounded-full border border-white/20 flex items-center justify-center pointer-events-auto shadow-lg active:scale-95 transition-transform">
             <div className="w-8 h-8 rounded-full overflow-hidden">
               <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=100" alt="Gallery" className="w-full h-full object-cover" />
             </div>
          </button>

          {/* Capture Button */}
          <div className="relative w-[72px] h-[72px] flex items-center justify-center pointer-events-auto">
             <div className="absolute inset-0 rounded-full border-[3px] border-white drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]" />
             {/* Progress ring for score feedback */}
             {selectedTemplate && (
                 <svg className="absolute inset-0 w-full h-full -rotate-90 text-white opacity-80 drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" viewBox="0 0 100 100">
                   <circle
                     cx="50"
                     cy="50"
                     r="47"
                     fill="none"
                     stroke="currentColor"
                     strokeWidth="4"
                     strokeDasharray={`${(matchScore / 100) * 295} 295`}
                     className="transition-all duration-300"
                   />
                 </svg>
             )}
             <button 
               className="w-14 h-14 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.4)] active:scale-90 transition-transform"
               onClick={() => setIsAutoCapturing(true)}
             />
          </div>

          {/* Flip Camera Button */}
          <button className="w-12 h-12 bg-black/40 backdrop-blur-md rounded-full border border-white/20 flex items-center justify-center pointer-events-auto shadow-lg active:scale-95 transition-transform">
             <FlipHorizontal size={20} className="text-white drop-shadow-md" />
          </button>
        </div>
      )}

      {/* Bottom Overlays */}
      {!capturedImage ? (
        <PoseCarousel 
          selectedTemplate={selectedTemplate}
          onSelect={setSelectedTemplate}
          matchScore={matchScore}
        />
      ) : (
        <ResultScreen 
          imageSrc={capturedImage}
          onRetake={() => {
            setCapturedImage(null);
            setMatchScore(0);
            perfectFramesCount.current = 0;
            setIsAutoCapturing(false);
          }}
        />
      )}
    </main>
  );
}
