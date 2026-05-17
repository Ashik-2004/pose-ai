import React, { useRef, useState, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import type { PoseLandmarker, PoseLandmarkerResult } from '@mediapipe/tasks-vision';
import { FilesetResolver, PoseLandmarker as MPMediaPipePose } from '@mediapipe/tasks-vision';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, FlipHorizontal, Zap, ZapOff, Image as ImageIcon, Settings } from 'lucide-react';
import { cn } from '../lib/utils';
import { PoseTemplate } from '../models/PoseTemplates';

interface CameraViewProps {
  selectedTemplate: PoseTemplate | null;
  onPoseMatch: (score: number, perfect: boolean) => void;
  onCapture: (imageSrc: string) => void;
  triggerCapture?: boolean;
}

export const CameraView: React.FC<CameraViewProps> = ({ selectedTemplate, onPoseMatch, onCapture, triggerCapture }) => {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [poseLandmarker, setPoseLandmarker] = useState<PoseLandmarker | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [isReady, setIsReady] = useState(false);
  const [feedback, setFeedback] = useState("");
  
  const requestRef = useRef<number>();
  const lastVideoTimeRef = useRef<number>(-1);

  // Initialize MediaPipe Pose
  useEffect(() => {
    let active = true;
    const initModel = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        
        const landmarker = await MPMediaPipePose.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numPoses: 1,
        });

        if (active) {
          setPoseLandmarker(landmarker);
        }
      } catch (error) {
        console.error("Error initializing MediaPipe:", error);
      }
    };
    initModel();

    return () => {
      active = false;
      if (poseLandmarker) {
        poseLandmarker.close();
      }
    };
  }, []);

  // Drawing and inference loop
  const drawPose = useCallback(() => {
    if (
      !poseLandmarker || 
      !webcamRef.current || 
      !webcamRef.current.video || 
      webcamRef.current.video.readyState !== 4 ||
      !canvasRef.current
    ) {
      requestRef.current = requestAnimationFrame(drawPose);
      return;
    }

    const video = webcamRef.current.video;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Match canvas dimensions to video
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    // Run inference
    const startTimeMs = performance.now();
    if (lastVideoTimeRef.current !== video.currentTime) {
      lastVideoTimeRef.current = video.currentTime;
      let result: PoseLandmarkerResult | null = null;
      try {
        result = poseLandmarker.detectForVideo(video, startTimeMs);
      } catch(e) {
        // Handle inference errors silently
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (result && result.landmarks && result.landmarks.length > 0) {
        const landmarks = result.landmarks[0];
        
        // Evaluate Pose if a template is selected
        if (selectedTemplate) {
          const evalResult = selectedTemplate.evaluatePose(landmarks);
          onPoseMatch(evalResult.score, evalResult.isPerfect);
          setFeedback(selectedTemplate.instruction);
        } else {
          setFeedback(""); // No feedback if no pose selected
        }

        // Draw basic skeleton (faint, not distracting)
        drawSkeletonAndLandmarks(ctx, landmarks, canvas.width, canvas.height);
      } else {
        if (selectedTemplate) {
          setFeedback("Align body in frame");
        }
        onPoseMatch(0, false);
      }
    }

    requestRef.current = requestAnimationFrame(drawPose);
  }, [poseLandmarker, selectedTemplate, onPoseMatch]);

  useEffect(() => {
    if (poseLandmarker && isReady) {
      requestRef.current = requestAnimationFrame(drawPose);
    }
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [poseLandmarker, isReady, drawPose]);

  const drawSkeletonAndLandmarks = (ctx: CanvasRenderingContext2D, landmarks: any[], width: number, height: number) => {
    // Faint subtle lines for current skeleton
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    
    // Connections based on MediaPipe Pose topology
    const connections = [
      [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], // Arms & Shoulders
      [11, 23], [12, 24], [23, 24], // Torso
      [23, 25], [25, 27], [24, 26], [26, 28] // Legs
    ];

    connections.forEach(([i, j]) => {
      const p1 = landmarks[i];
      const p2 = landmarks[j];
      if (p1 && p2 && p1.visibility > 0.5 && p2.visibility > 0.5) {
        ctx.beginPath();
        // Flip X if using front camera
        const x1 = facingMode === "user" ? (1 - p1.x) * width : p1.x * width;
        const x2 = facingMode === "user" ? (1 - p2.x) * width : p2.x * width;
        ctx.moveTo(x1, p1.y * height);
        ctx.lineTo(x2, p2.y * height);
        ctx.stroke();
      }
    });

    landmarks.forEach((landmark, index) => {
      if (index > 10 && landmark.visibility > 0.5) {
        const cx = facingMode === "user" ? (1 - landmark.x) * width : landmark.x * width;
        const cy = landmark.y * height;
        ctx.beginPath();
        ctx.arc(cx, cy, 3, 0, 2 * Math.PI);
        ctx.fill();
      }
    });
  };

  const handleCapture = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        // Stop evaluation on capture
        onCapture(imageSrc);
      }
    }
  }, [webcamRef, onCapture]);

  useEffect(() => {
    if (triggerCapture) {
      handleCapture();
    }
  }, [triggerCapture, handleCapture]);

  // We manage the toggle camera function separately from the top bar so it can be used below too if needed
  const toggleCamera = () => {
    setFacingMode(prev => prev === "user" ? "environment" : "user");
  };

  return (
    <div className="relative w-full h-full bg-black overflow-hidden flex flex-col items-center justify-center">
      {/* @ts-ignore */}
      <Webcam
        ref={webcamRef}
        audio={false}
        videoConstraints={{ facingMode, width: 1080, height: 1920 }}
        screenshotFormat="image/jpeg"
        onUserMedia={() => setIsReady(true)}
        className={cn(
          "absolute inset-0 min-w-full min-h-full object-cover",
          facingMode === "user" && "scale-x-[-1]"
        )}
      />
      
      {/* Canvas Overlay for Live Skeleton */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none z-10"
      />

      {/* Static Target Pose Overlay */}
      {selectedTemplate && selectedTemplate.svgOverlay && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 opacity-70 drop-shadow-[0_0_10px_rgba(255,255,255,0.8)] pb-32">
           <div className="w-5/6 h-5/6 max-w-sm">
             {selectedTemplate.svgOverlay}
           </div>
        </div>
      )}

      {/* Top Bar Constraints (Like original image) */}
      <div className="absolute top-0 inset-x-0 pt-12 pb-4 px-6 flex justify-between items-center z-20 bg-gradient-to-b from-black/60 to-transparent">
        <button className="text-white drop-shadow-md">
          <Zap size={22} className="stroke-[1.5]" />
        </button>
        <button className="text-white drop-shadow-md">
          <div className="w-8 h-8 rounded-full bg-black/40 border border-white/20 flex items-center justify-center text-xs">
            16:9
          </div>
        </button>
        <button className="text-white drop-shadow-md">
          <Settings size={22} className="stroke-[1.5]" />
        </button>
      </div>

      {/* Center Guidance Feedback Text overlapping the top-left area */}
      <AnimatePresence>
        {selectedTemplate && feedback && (
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="absolute top-32 left-6 right-16 z-20"
          >
            <p className="text-white text-shadow-sm font-medium tracking-wide text-sm bg-black/30 w-fit px-3 py-1.5 rounded-lg border border-white/10 backdrop-blur-md">
              {feedback}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading State Overlay */}
      {!isReady && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black">
          <div className="w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
        </div>
      )}
    </div>
  );
};
