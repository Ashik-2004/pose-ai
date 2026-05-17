export interface PoseTemplate {
  id: string;
  name: string;
  category: string;
  thumbnail: string;
  instruction: string;
  // A simple function to evaluate pose match based on landmarks
  // landmarks is an array of {x, y, z, visibility}
  evaluatePose: (landmarks: any[]) => {
    score: number;
    feedback: string;
    isPerfect: boolean;
  };
  svgOverlay?: React.ReactNode;
}

// MediaPipe Pose Landmark Indices (subset for heuristics)
// 0: nose, 11: left shoulder, 12: right shoulder, 15: left wrist, 16: right wrist
// 23: left hip, 24: right hip

export const POSE_CATEGORIES = [
  "AI Poses",
  "Trending",
  "Graduation",
  "Gym",
  "Café",
  "Kerala Traditional",
  "Streetwear",
  "Couples"
];

export const POSE_TEMPLATES: PoseTemplate[] = [
  {
    id: "hands_up",
    name: "Victory Pose",
    category: "Graduation",
    thumbnail: "https://images.unsplash.com/photo-1545912452-8aea7e25a3d3?auto=format&fit=crop&q=80&w=200&h=300",
    instruction: "Raise your hands and smile",
    evaluatePose: (landmarks) => {
      if (!landmarks || landmarks.length === 0) return { score: 0, feedback: "No body detected", isPerfect: false };
      
      const leftShoulder = landmarks[11];
      const rightShoulder = landmarks[12];
      const leftWrist = landmarks[15];
      const rightWrist = landmarks[16];

      if (!leftShoulder || !rightShoulder || !leftWrist || !rightWrist) {
         return { score: 0, feedback: "Full body not visible", isPerfect: false };
      }

      let score = 50;
      let feedback = "Raise both hands";
      
      const leftUp = leftWrist.y < leftShoulder.y;
      const rightUp = rightWrist.y < rightShoulder.y;

      if (leftUp && rightUp) {
        score = 100;
        feedback = "Perfect! Hold it.";
      } else if (leftUp || rightUp) {
        score = 75;
        feedback = `Raise your ${!leftUp ? 'left' : 'right'} hand`;
      } else {
        score = 40;
      }

      return {
        score,
        feedback,
        isPerfect: score > 90,
      };
    },
    svgOverlay: (
      <svg viewBox="0 0 100 100" className="w-full h-full stroke-white fill-none stroke-[2] opacity-80" style={{ filter: "drop-shadow(0 0 10px rgba(0,0,0,0.5))" }}>
        <circle cx="50" cy="20" r="5" className="fill-transparent stroke-white stroke-[2]" />
        <path d="M 50 25 L 50 55" />
        <path d="M 50 30 L 30 15" />
        <path d="M 50 30 L 70 15" />
        <path d="M 50 55 L 35 90" />
        <path d="M 50 55 L 65 90" />
      </svg>
    )
  },
  {
    id: "cool_lean",
    name: "Casual Lean",
    category: "AI Poses",
    thumbnail: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=200&h=300",
    instruction: "One hand up, body tilted right",
    evaluatePose: (landmarks) => {
      if (!landmarks || landmarks.length === 0) return { score: 0, feedback: "No body detected", isPerfect: false };
      
      const nose = landmarks[0];
      const leftShoulder = landmarks[11];
      const rightShoulder = landmarks[12];

      const shoulderDiff = Math.abs(leftShoulder.y - rightShoulder.y);
      let score = 50;
      let feedback = "Tilt your body slightly";

      if (shoulderDiff > 0.05) {
        score = 80;
        feedback = "Nice angle. Look at camera.";
        if (nose.visibility > 0.8) {
          score = 100;
          feedback = "Perfect! Hold it.";
        }
      }

      return {
        score,
        feedback,
        isPerfect: score > 90,
      };
    },
    svgOverlay: (
      <svg viewBox="0 0 100 100" className="w-full h-full stroke-white fill-none stroke-[2] opacity-80" style={{ filter: "drop-shadow(0 0 10px rgba(0,0,0,0.5))" }}>
        <circle cx="45" cy="25" r="5" className="fill-transparent stroke-white" />
        <path d="M 45 30 L 55 60" />
        <path d="M 47 35 L 30 20" />
        <path d="M 49 40 L 70 50" />
        <path d="M 55 60 L 40 90" />
        <path d="M 55 60 L 75 90" />
      </svg>
    )
  },
  {
    id: "power_stance",
    name: "Power Stance",
    category: "Trending",
    thumbnail: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=200&h=300",
    instruction: "Hands on hips",
    evaluatePose: (landmarks) => {
      if (!landmarks || landmarks.length === 0) return { score: 0, feedback: "No body detected", isPerfect: false };

      const leftWrist = landmarks[15];
      const rightWrist = landmarks[16];
      const leftHip = landmarks[23];
      const rightHip = landmarks[24];

      let score = 50;
      let feedback = "Bring hands to hips";

      const leftOnHip = Math.abs(leftWrist.x - leftHip.x) < 0.1 && Math.abs(leftWrist.y - leftHip.y) < 0.15;
      const rightOnHip = Math.abs(rightWrist.x - rightHip.x) < 0.1 && Math.abs(rightWrist.y - rightHip.y) < 0.15;

      if (leftOnHip && rightOnHip) {
        score = 100;
        feedback = "Perfect! Hold it.";
      } else if (leftOnHip || rightOnHip) {
        score = 75;
        feedback = "Both hands on hips";
      }

      return { score, feedback, isPerfect: score > 90 };
    },
    svgOverlay: (
      <svg viewBox="0 0 100 100" className="w-full h-full stroke-white fill-none stroke-[2] opacity-80" style={{ filter: "drop-shadow(0 0 10px rgba(0,0,0,0.5))" }}>
        <circle cx="50" cy="20" r="5" className="fill-transparent stroke-white" />
        <path d="M 50 25 L 50 60" />
        <path d="M 50 30 L 35 45 L 45 55" />
        <path d="M 50 30 L 65 45 L 55 55" />
        <path d="M 50 60 L 35 95" />
        <path d="M 50 60 L 65 95" />
      </svg>
    )
  },
  {
    id: "peace_sign",
    name: "Peace Sign",
    category: "Streetwear",
    thumbnail: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&q=80&w=200&h=300",
    instruction: "One hand up with peace sign",
    evaluatePose: (landmarks) => {
      if (!landmarks || landmarks.length === 0) return { score: 0, feedback: "No body detected", isPerfect: false };

      const leftWrist = landmarks[15];
      const rightWrist = landmarks[16];
      const nose = landmarks[0];

      let score = 50;
      let feedback = "Raise one hand up near your face";

      const leftUp = leftWrist && leftWrist.y < nose.y;
      const rightUp = rightWrist && rightWrist.y < nose.y;

      if (leftUp || rightUp) {
        score = 100;
        feedback = "Perfect! Hold it.";
      } else if (leftWrist && rightWrist && (leftWrist.y < landmarks[11].y || rightWrist.y < landmarks[12].y)) {
        score = 75;
        feedback = "Raise hand higher";
      }

      return { score, feedback, isPerfect: score > 90 };
    },
    svgOverlay: (
      <svg viewBox="0 0 100 100" className="w-full h-full stroke-white fill-none stroke-[2] opacity-80" style={{ filter: "drop-shadow(0 0 10px rgba(0,0,0,0.5))" }}>
        <circle cx="50" cy="20" r="5" className="fill-transparent stroke-white" />
        <path d="M 50 25 L 50 60" />
        <path d="M 50 30 L 35 45 L 45 55" />
        <path d="M 50 30 L 70 20" />
        <path d="M 50 60 L 35 95" />
        <path d="M 50 60 L 65 95" />
      </svg>
    )
  },
  {
    id: "namaste",
    name: "Namaste",
    category: "Kerala Traditional",
    thumbnail: "https://images.unsplash.com/photo-1628154562098-b80ee9cfcf2c?auto=format&fit=crop&q=80&w=200&h=300",
    instruction: "Bring hands together at chest",
    evaluatePose: (landmarks) => {
      if (!landmarks || landmarks.length === 0) return { score: 0, feedback: "No body detected", isPerfect: false };

      const leftWrist = landmarks[15];
      const rightWrist = landmarks[16];
      const leftShoulder = landmarks[11];

      let score = 50;
      let feedback = "Bring hands together";

      if (leftWrist && rightWrist && leftShoulder) {
          const distance = Math.sqrt(Math.pow(leftWrist.x - rightWrist.x, 2) + Math.pow(leftWrist.y - rightWrist.y, 2));
          const handsHeight = (leftWrist.y + rightWrist.y) / 2;
          
          if (distance < 0.1 && handsHeight > leftShoulder.y && handsHeight < leftShoulder.y + 0.3) {
            score = 100;
            feedback = "Perfect! Hold it.";
          } else if (distance < 0.2) {
            score = 80;
            feedback = "Hands closer to chest";
          }
      }

      return { score, feedback, isPerfect: score > 90 };
    },
    svgOverlay: (
      <svg viewBox="0 0 100 100" className="w-full h-full stroke-white fill-none stroke-[2] opacity-80" style={{ filter: "drop-shadow(0 0 10px rgba(0,0,0,0.5))" }}>
        <circle cx="50" cy="20" r="5" className="fill-transparent stroke-white" />
        <path d="M 50 25 L 50 60" />
        <path d="M 50 30 L 40 45 L 50 40" />
        <path d="M 50 30 L 60 45 L 50 40" />
        <path d="M 50 60 L 35 95" />
        <path d="M 50 60 L 65 95" />
      </svg>
    )
  },
  {
    id: "hand_on_head",
    name: "Model Pose",
    category: "AI Poses",
    thumbnail: "https://images.unsplash.com/photo-1510832842233-03099ac5c613?auto=format&fit=crop&q=80&w=200&h=300",
    instruction: "Hand behind head, look forward",
    evaluatePose: (landmarks) => {
      if (!landmarks || landmarks.length === 0) return { score: 0, feedback: "No body detected", isPerfect: false };

      const leftWrist = landmarks[15];
      const rightWrist = landmarks[16];
      const nose = landmarks[0];

      let score = 50;
      let feedback = "Bring one hand behind head";

      if (leftWrist && rightWrist && nose) {
          const leftNearHead = Math.abs(leftWrist.y - nose.y) < 0.15;
          const rightNearHead = Math.abs(rightWrist.y - nose.y) < 0.15;

          if (leftNearHead || rightNearHead) {
            score = 100;
            feedback = "Perfect! Hold it.";
          } else if (leftWrist.y < landmarks[11].y || rightWrist.y < landmarks[12].y) {
            score = 75;
            feedback = "Hand closer to head";
          }
      }

      return { score, feedback, isPerfect: score > 90 };
    },
    svgOverlay: (
      <svg viewBox="0 0 100 100" className="w-full h-full stroke-white fill-none stroke-[2] opacity-80" style={{ filter: "drop-shadow(0 0 10px rgba(0,0,0,0.5))" }}>
        <circle cx="50" cy="20" r="5" className="fill-transparent stroke-white" />
        <path d="M 50 25 L 50 60" />
        <path d="M 50 30 L 30 25 L 50 15" />
        <path d="M 50 30 L 70 45 L 55 55" />
        <path d="M 50 60 L 35 95" />
        <path d="M 50 60 L 65 95" />
      </svg>
    )
  },
  {
    id: "bicep_flex",
    name: "Bicep Flex",
    category: "Gym",
    thumbnail: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=200&h=300",
    instruction: "Flex one arm up",
    evaluatePose: (landmarks) => {
      if (!landmarks || landmarks.length === 0) return { score: 0, feedback: "No body detected", isPerfect: false };

      const leftWrist = landmarks[15];
      const rightWrist = landmarks[16];
      const leftShoulder = landmarks[11];
      const rightShoulder = landmarks[12];
      const nose = landmarks[0];

      let score = 50;
      let feedback = "Raise an arm and flex";

      if (leftWrist && rightWrist && nose) {
          const leftFlexed = leftWrist.y < leftShoulder.y && leftWrist.x > leftShoulder.x;
          const rightFlexed = rightWrist.y < rightShoulder.y && rightWrist.x < rightShoulder.x;

          if (leftFlexed || rightFlexed) {
            score = 100;
            feedback = "Perfect! Hold it.";
          } else if (leftWrist.y < landmarks[11].y || rightWrist.y < landmarks[12].y) {
            score = 75;
            feedback = "Bend your elbow";
          }
      }

      return { score, feedback, isPerfect: score > 90 };
    },
    svgOverlay: (
      <svg viewBox="0 0 100 100" className="w-full h-full stroke-white fill-none stroke-[2] opacity-80" style={{ filter: "drop-shadow(0 0 10px rgba(0,0,0,0.5))" }}>
        <circle cx="50" cy="20" r="5" className="fill-transparent stroke-white" />
        <path d="M 50 25 L 50 60" />
        <path d="M 50 30 L 30 25 L 35 15" />
        <path d="M 50 30 L 65 45 L 55 55" />
        <path d="M 50 60 L 35 95" />
        <path d="M 50 60 L 65 95" />
      </svg>
    )
  },
  {
    id: "cafe_sit",
    name: "Cafe Relax",
    category: "Café",
    thumbnail: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=200&h=300",
    instruction: "Rest elbow on table",
    evaluatePose: (landmarks) => {
      if (!landmarks || landmarks.length === 0) return { score: 0, feedback: "No body detected", isPerfect: false };

      const leftWrist = landmarks[15];
      const rightWrist = landmarks[16];
      const leftElbow = landmarks[13];
      const rightElbow = landmarks[14];

      let score = 50;
      let feedback = "Bring hand close to face";

      if (leftWrist && rightWrist && leftElbow && rightElbow) {
          const leftBent = Math.abs(leftWrist.x - leftElbow.x) < 0.1 && leftWrist.y < leftElbow.y;
          const rightBent = Math.abs(rightWrist.x - rightElbow.x) < 0.1 && rightWrist.y < rightElbow.y;

          if (leftBent || rightBent) {
            score = 100;
            feedback = "Perfect! Hold it.";
          } else {
            score = 75;
            feedback = "Bend your elbow more";
          }
      }

      return { score, feedback, isPerfect: score > 90 };
    },
    svgOverlay: (
      <svg viewBox="0 0 100 100" className="w-full h-full stroke-white fill-none stroke-[2] opacity-80" style={{ filter: "drop-shadow(0 0 10px rgba(0,0,0,0.5))" }}>
        <circle cx="50" cy="20" r="5" className="fill-transparent stroke-white" />
        <path d="M 50 25 L 50 70" />
        <path d="M 50 30 L 40 50 L 45 30" />
        <path d="M 50 30 L 60 50 L 65 60" />
        <path d="M 50 70 L 40 95" />
        <path d="M 50 70 L 70 80" />
      </svg>
    )
  }
];
