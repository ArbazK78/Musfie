import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import {
  Calculator,
  Utensils,
  Dumbbell,
  TrendingUp,
  Sun,
  Moon,
  Database,
  Sliders,
  Trash2,
  Plus,
  RotateCcw,
  Camera,
  X,
  Download,
  Upload,
  CheckCircle2,
  Circle,
  Box,
  Flame,
  Trophy,
  Sparkles,
  FileText,
} from 'lucide-react';

// ==========================================
// TYPES & INTERFACES
// ==========================================
type TabId = 'calculator' | 'meals' | 'workout' | 'progress';
type MealSlot = 'breakfast' | 'lunch' | 'snack' | 'dinner';
type SplitId = 'upper_lower' | 'full_body' | 'home_db';
type AnimType = 'press' | 'shoulder_press' | 'lateral' | 'pull' | 'curl' | 'squat' | 'hinge' | 'core' | 'sprint';

interface Profile {
  weight: number;
  height: number;
  currBf: number;
  targetBf: number;
  activity: number;
  deficit: number;
  proteinMult: number;
}

interface FoodItem {
  id: string;
  name: string;
  unit: string;
  category: 'eggs' | 'dairy' | 'dal' | 'carbs' | 'fats';
  pro: number;
  carb: number;
  fat: number;
}

interface MealEntry extends FoodItem {
  qty: number;
}

interface ExerciseItem {
  id: string;
  name: string;
  sets: string;
  note: string;
  anim: AnimType;
  badge?: string;
  isCustom?: boolean;
  dayKey?: string;
}

interface ProgressLog {
  id: string;
  date: string;
  weight: number;
  waist: number;
  note: string;
  photo?: string;
}

interface AppState {
  profile: Profile;
  meals: Record<MealSlot, MealEntry[]>;
  customFoods: FoodItem[];
  customExercises: ExerciseItem[];
  checkedExercises: Record<string, boolean>;
  progressLogs: ProgressLog[];
  selectedSplit: SplitId;
  sundaySteps: number;
  sundaySprintRounds: number;
}

// ==========================================
// DEFAULT DATA (100% EGGITARIAN • ZERO SOYA)
// ==========================================
const DEFAULT_FOODS: FoodItem[] = [
  { id: 'egg_whole', name: 'Boiled Whole Egg', unit: '1 large egg', category: 'eggs', pro: 6.3, carb: 0.6, fat: 5.3 },
  { id: 'egg_white', name: 'Boiled Egg White', unit: '1 egg white', category: 'eggs', pro: 3.6, carb: 0.2, fat: 0.1 },
  { id: 'egg_bhurji', name: 'Egg Bhurji (3 eggs, 1 tsp oil)', unit: '1 bowl', category: 'eggs', pro: 19, carb: 4, fat: 16 },
  { id: 'paneer_low', name: 'Low-Fat Paneer', unit: '100g', category: 'dairy', pro: 22, carb: 3, fat: 4 },
  { id: 'paneer_reg', name: 'Regular Paneer', unit: '100g', category: 'dairy', pro: 18, carb: 2, fat: 20 },
  { id: 'dahi_thick', name: 'Thick Dahi / Curd', unit: '1 bowl (200g)', category: 'dairy', pro: 7, carb: 9, fat: 6 },
  { id: 'whey_scoop', name: 'Whey Protein Isolate', unit: '1 scoop (30g)', category: 'dairy', pro: 24, carb: 2, fat: 1 },
  { id: 'moong_dal', name: 'Yellow Moong Dal (Cooked)', unit: '1 katori (150g)', category: 'dal', pro: 9, carb: 22, fat: 2 },
  { id: 'rajma_chole', name: 'Rajma / Chole (Cooked)', unit: '1 katori (150g)', category: 'dal', pro: 10, carb: 28, fat: 3 },
  { id: 'besan_chilla', name: 'Besan Chilla (Minimal Oil)', unit: '1 medium', category: 'dal', pro: 6, carb: 16, fat: 3 },
  { id: 'roti_wheat', name: 'Whole Wheat Roti', unit: '1 medium', category: 'carbs', pro: 3, carb: 18, fat: 0.5 },
  { id: 'rice_cooked', name: 'Steamed Rice (Cooked)', unit: '1 katori (150g)', category: 'carbs', pro: 3.5, carb: 40, fat: 0.5 },
  { id: 'oats_dry', name: 'Rolled Oats (Dry)', unit: '50g', category: 'carbs', pro: 6.5, carb: 33, fat: 3.5 },
  { id: 'almonds', name: 'Almonds / Walnuts', unit: '10g (~8 almonds)', category: 'fats', pro: 2, carb: 2, fat: 5 },
  { id: 'banana', name: 'Banana (Medium)', unit: '1 piece', category: 'fats', pro: 1.3, carb: 27, fat: 0.4 },
];

const WEDNESDAY_APPLE_NOTES: ExerciseItem[] = [
  { id: 'an_1', name: 'Dips Push Ups', sets: '5 Sets - 10 Reps', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'press', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
  { id: 'an_2', name: 'Knees Push Ups', sets: '4 Sets - 10 Reps', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'press', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
  { id: 'an_3', name: 'French Bench', sets: '4 Sets - 10 Reps', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'curl', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
  { id: 'an_4', name: 'Forearm Curls', sets: '3 Sets - 10 Reps', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'curl', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
  { id: 'an_5', name: 'Bicep Curls In Tilt', sets: '4 Sets - 10 Reps', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'curl', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
  { id: 'an_6', name: 'Push Ups To Wall', sets: '5 Sets - 10 Reps', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'press', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
  { id: 'an_7', name: 'Single DB Curls', sets: '4x12', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'curl', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
  { id: 'an_8', name: 'Sitting Behind Head Extension', sets: '4x14', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'curl', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
  { id: 'an_9', name: 'Concentration Curls', sets: '4x11', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'curl', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
  { id: 'an_10', name: 'Sitting DB Kickback', sets: '4x9', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'curl', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
  { id: 'an_11', name: 'Sitting Curls with Turns', sets: '5x10', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'curl', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
  { id: 'an_12', name: 'Lateral DB Rows', sets: '4x12', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'pull', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
  { id: 'an_13', name: 'Front DB Rows', sets: '4x13', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'pull', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
  { id: 'an_14', name: 'Wrist Curls with DB', sets: '3x20', note: '⏱️ 2-Minutes Rest Time Between Sets & Reps', anim: 'curl', badge: 'Already Doing • Apple Notes 2026', isCustom: true, dayKey: 'wed' },
];

const WORKOUT_SPLITS: Record<SplitId, { dayKey: string; title: string; subtitle: string; exercises: ExerciseItem[] }[]> = {
  upper_lower: [
    {
      dayKey: 'mon', title: 'Day 1 (Monday) — Upper Strength', subtitle: 'Shoulders & Chest',
      exercises: [
        { id: 'ul_1', name: 'Incline Dumbbell Press', sets: '4 × 8–10', note: 'Upper chest thickness', anim: 'press' },
        { id: 'ul_2', name: 'Dumbbell Shoulder Press', sets: '3 × 10–12', note: 'Overhead delts', anim: 'shoulder_press' },
        { id: 'ul_3', name: 'Lateral Raises', sets: '4 × 15', note: 'V-taper side delts', anim: 'lateral' },
      ],
    },
    {
      dayKey: 'tue', title: 'Day 2 (Tuesday) — Lower Strength', subtitle: 'Quads, Glutes & Core',
      exercises: [
        { id: 'ul_4', name: 'Goblet / Dumbbell Squats', sets: '4 × 10–12', note: 'Full depth control', anim: 'squat' },
        { id: 'ul_5', name: 'Romanian Deadlift (RDL)', sets: '3 × 10–12', note: 'Hamstrings & lower back', anim: 'hinge' },
        { id: 'ul_6', name: 'Plank Hold', sets: '3 × 45–60s', note: 'Tight core bracing', anim: 'core' },
      ],
    },
    {
      dayKey: 'wed', title: 'Day 3 (Wednesday) — Arms & Triceps', subtitle: 'Apple Notes 2026 + Suggestions',
      exercises: [
        { id: 'ul_7', name: 'Bent-Over Dumbbell Row', sets: '3 × 12', note: 'Lats & mid-back', anim: 'pull' },
      ],
    },
    {
      dayKey: 'thu', title: 'Day 4 (Thursday) — Wrist & Biceps', subtitle: 'Upper Hypertrophy',
      exercises: [
        { id: 'ul_8', name: 'Hammer Curls', sets: '3 × 12–15', note: 'Brachialis & forearm', anim: 'curl' },
      ],
    },
    {
      dayKey: 'fri', title: 'Day 5 (Friday) — Abs & Belly', subtitle: 'Core Conditioning',
      exercises: [
        { id: 'ul_9', name: 'Hanging / Lying Leg Raises', sets: '3 × 15', note: 'Lower abs', anim: 'core' },
      ],
    },
    {
      dayKey: 'sat', title: 'Day 6 (Saturday) — Legs & Lower Body', subtitle: 'Full Recovery / Light Mobility',
      exercises: [
        { id: 'ul_10', name: 'Bodyweight Lunges', sets: '3 × 12/leg', note: 'Light recovery flush', anim: 'squat' },
      ],
    },
  ],
  full_body: [
    {
      dayKey: 'mon', title: 'Day 1 (Monday) — Full Body A', subtitle: 'Push + Squat Focus',
      exercises: [
        { id: 'fb_1', name: 'Dumbbell Squats', sets: '3 × 12', note: 'Legs & core', anim: 'squat' },
        { id: 'fb_2', name: 'Push-Ups / Floor Press', sets: '3 × 12–15', note: 'Chest & triceps', anim: 'press' },
      ],
    },
    {
      dayKey: 'wed', title: 'Day 3 (Wednesday) — Arms & Triceps', subtitle: 'Full Body B + Apple Notes',
      exercises: [
        { id: 'fb_3', name: 'Single Arm DB Row', sets: '3 × 12', note: 'Upper back', anim: 'pull' },
      ],
    },
    {
      dayKey: 'fri', title: 'Day 5 (Friday) — Full Body C', subtitle: 'Shoulders & Core',
      exercises: [
        { id: 'fb_4', name: 'Lateral Raises', sets: '4 × 15', note: 'Side delts', anim: 'lateral' },
      ],
    },
  ],
  home_db: [
    {
      dayKey: 'mon', title: 'Day 1 (Monday) — Shoulders & Chest', subtitle: 'Home Workout',
      exercises: [
        { id: 'hm_1', name: 'Decline Push-Ups', sets: '4 × 12–15', note: 'Upper chest', anim: 'press' },
        { id: 'hm_2', name: 'DB Lateral Raises', sets: '4 × 15', note: 'Width', anim: 'lateral' },
      ],
    },
    {
      dayKey: 'tue', title: 'Day 2 (Tuesday) — Chest & Back', subtitle: 'Home Workout',
      exercises: [
        { id: 'hm_3', name: 'Bent-Over DB Row', sets: '4 × 12', note: 'Back thickness', anim: 'pull' },
      ],
    },
    {
      dayKey: 'wed', title: 'Day 3 (Wednesday) — Arms & Triceps', subtitle: 'Apple Notes 2026 Routine',
      exercises: [],
    },
    {
      dayKey: 'thu', title: 'Day 4 (Thursday) — Wrist & Biceps', subtitle: 'Home Workout',
      exercises: [
        { id: 'hm_4', name: 'Hammer Curls', sets: '4 × 12', note: 'Bicep peak', anim: 'curl' },
      ],
    },
    {
      dayKey: 'fri', title: 'Day 5 (Friday) — Abs & Belly', subtitle: 'Home Workout',
      exercises: [
        { id: 'hm_5', name: 'Plank & Crunches', sets: '3 × 45s', note: 'Core stability', anim: 'core' },
      ],
    },
  ],
};

const STORAGE_KEY = 'rizwan_recomp_react_v1';

// ==========================================
// 3D MUSCULAR BIOMECHANICS VIEWER COMPONENT
// ==========================================
const Exercise3DModal: React.FC<{
  open: boolean;
  title: string;
  animType: AnimType;
  note: string;
  onClose: () => void;
}> = ({ open, title, animType, note, onClose }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rotationRef = useRef({ x: 0.08, y: 0.45 });
  const dragRef = useRef({ active: false, prevX: 0, prevY: 0 });

  useEffect(() => {
    if (!open || !containerRef.current) return;
    const container = containerRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 0.35, 3.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const keyLight = new THREE.DirectionalLight(0x34d399, 1.3);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xfbbf24, 0.8);
    rimLight.position.set(-3, 2, -3);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(4, 12, 0x10b981, 0x1e293b);
    grid.position.y = -1.05;
    scene.add(grid);

    const root = new THREE.Group();
    scene.add(root);

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.3, metalness: 0.25 });
    const targetMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.6, roughness: 0.25 });
    const jointMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });

    const pelvis = new THREE.Group();
    root.add(pelvis);
    pelvis.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.22), bodyMat));

    const torso = new THREE.Group();
    torso.position.set(0, 0.08, 0);
    pelvis.add(torso);
    torso.add(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.56, 0.24), animType === 'pull' ? targetMat : bodyMat));

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.28), animType === 'press' ? targetMat : bodyMat);
    chest.position.set(0, 0.4, 0.02);
    torso.add(chest);

    const abs = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.25), animType === 'core' ? targetMat : bodyMat);
    abs.position.set(0, 0.15, 0.02);
    torso.add(abs);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 20), jointMat);
    head.position.set(0, 0.76, 0);
    torso.add(head);

    const makeArm = (side: number) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.3, 0.5, 0);
      torso.add(shoulder);
      shoulder.add(new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), animType === 'shoulder_press' || animType === 'lateral' ? targetMat : jointMat));
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.34, 12), animType === 'curl' ? targetMat : bodyMat);
      upper.position.y = -0.17;
      shoulder.add(upper);

      const elbow = new THREE.Group();
      elbow.position.y = -0.34;
      shoulder.add(elbow);
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.32, 12), bodyMat);
      forearm.position.y = -0.16;
      elbow.add(forearm);
      return { shoulder, elbow };
    };

    const makeLeg = (side: number) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.13, -0.05, 0);
      pelvis.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.45, 12), animType === 'squat' || animType === 'hinge' || animType === 'sprint' ? targetMat : bodyMat);
      thigh.position.y = -0.22;
      hip.add(thigh);
      const knee = new THREE.Group();
      knee.position.y = -0.45;
      hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.05, 0.42, 12), bodyMat);
      shin.position.y = -0.21;
      knee.add(shin);
      return { hip, knee };
    };

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);
    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    const onDown = (e: MouseEvent) => {
      dragRef.current = { active: true, prevX: e.clientX, prevY: e.clientY };
    };
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current.active) return;
      rotationRef.current.y += (e.clientX - dragRef.current.prevX) * 0.01;
      rotationRef.current.x = Math.max(-0.4, Math.min(0.5, rotationRef.current.x + (e.clientY - dragRef.current.prevY) * 0.008));
      dragRef.current.prevX = e.clientX;
      dragRef.current.prevY = e.clientY;
    };
    const onUp = () => { dragRef.current.active = false; };

    renderer.domElement.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = performance.now() * 0.003;
      const wave = (Math.sin(t) + 1) / 2;

      root.rotation.y = rotationRef.current.y;
      root.rotation.x = rotationRef.current.x;

      pelvis.position.y = 0;
      torso.rotation.x = 0;
      [leftArm, rightArm].forEach(a => { a.shoulder.rotation.set(0, 0, 0); a.elbow.rotation.set(0, 0, 0); });
      [leftLeg, rightLeg].forEach(l => { l.hip.rotation.set(0, 0, 0); l.knee.rotation.set(0, 0, 0); });

      if (animType === 'shoulder_press') {
        leftArm.shoulder.rotation.z = -1.35 - wave * 1.3;
        rightArm.shoulder.rotation.z = 1.35 + wave * 1.3;
      } else if (animType === 'lateral') {
        leftArm.shoulder.rotation.z = -0.15 - wave * 1.4;
        rightArm.shoulder.rotation.z = 0.15 + wave * 1.4;
      } else if (animType === 'press') {
        leftArm.shoulder.rotation.x = -0.6 - wave * 0.9;
        rightArm.shoulder.rotation.x = -0.6 - wave * 0.9;
      } else if (animType === 'pull') {
        torso.rotation.x = 0.55;
        leftArm.shoulder.rotation.x = -0.4 + wave * 1.0;
        rightArm.shoulder.rotation.x = -0.4 + wave * 1.0;
      } else if (animType === 'curl') {
        leftArm.elbow.rotation.x = -0.2 - wave * 1.85;
        rightArm.elbow.rotation.x = -0.2 - wave * 1.85;
      } else if (animType === 'squat') {
        pelvis.position.y = -wave * 0.45;
        leftLeg.hip.rotation.x = -wave * 1.2;
        rightLeg.hip.rotation.x = -wave * 1.2;
        leftLeg.knee.rotation.x = wave * 1.9;
        rightLeg.knee.rotation.x = wave * 1.9;
      } else if (animType === 'sprint') {
        const run = Math.sin(t * 2.2);
        torso.rotation.x = 0.2;
        pelvis.position.y = Math.abs(run) * 0.06;
        leftLeg.hip.rotation.x = run * 0.75;
        rightLeg.hip.rotation.x = -run * 0.75;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      renderer.dispose();
    };
  }, [open, animType]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase">
              Interactive 3D Biomechanics • Drag to Rotate
            </span>
            <h3 className="text-lg font-bold text-white mt-0.5">{title}</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="relative h-80 sm:h-96 bg-gradient-to-b from-slate-950 to-slate-900">
          <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
            <div className="bg-slate-900/90 border border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-300">
              <span className="text-amber-400 font-bold mr-1">Highlighted Target:</span> {note}
            </div>
            <div className="flex gap-1.5">
              {(['front', 'side', 'iso'] as const).map((view) => (
                <button
                  key={view}
                  onClick={() => {
                    if (view === 'front') rotationRef.current = { x: 0.05, y: 0 };
                    if (view === 'side') rotationRef.current = { x: 0.05, y: Math.PI / 2 };
                    if (view === 'iso') rotationRef.current = { x: 0.1, y: 0.55 };
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white text-xs font-semibold capitalize border border-slate-700"
                >
                  {view}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// MAIN APPLICATION
// ==========================================
export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('calculator');
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch { /* fallback below */ }
    return {
      profile: {
        weight: 63.5,
        height: 175,
        currBf: 22.5,
        targetBf: 13.5,
        activity: 1.52,
        deficit: 350,
        proteinMult: 2.1,
      },
      meals: { breakfast: [], lunch: [], snack: [], dinner: [] },
      customFoods: [],
      customExercises: [...WEDNESDAY_APPLE_NOTES],
      checkedExercises: {},
      progressLogs: [],
      selectedSplit: 'upper_lower',
      sundaySteps: 6000,
      sundaySprintRounds: 2,
    };
  });

  const [mealSlot, setMealSlot] = useState<MealSlot>('breakfast');
  const [foodSearch, setFoodSearch] = useState('');
  const [foodCat, setFoodCat] = useState('all');

  // Modals
  const [viewer3D, setViewer3D] = useState<{ open: boolean; title: string; anim: AnimType; note: string }>({
    open: false, title: '', anim: 'press', note: '',
  });
  const [showDataModal, setShowDataModal] = useState(false);

  // Check-in form state
  const [logDate, setLogDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [logWeight, setLogWeight] = useState('63.5');
  const [logWaist, setLogWaist] = useState('32.5');
  const [logNote, setLogNote] = useState('');
  const [logPhoto, setLogPhoto] = useState<string | undefined>(undefined);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* ignore quota issues */ }
  }, [state]);

  // Body & Macro Calculations (Mifflin-St Jeor + Katch-McArdle avg)
  const metrics = useMemo(() => {
    const { weight, height, currBf, targetBf, activity, deficit, proteinMult } = state.profile;
    const lbm = weight * (1 - currBf / 100);
    const fatMass = weight - lbm;
    const katchBmr = 370 + 21.6 * lbm;
    const mifflinBmr = 10 * weight + 6.25 * height - 5 * 23 + 5;
    const bmr = Math.round((katchBmr + mifflinBmr) / 2);
    const tdee = Math.round(bmr * activity);
    const targetCal = Math.max(1400, tdee - deficit);

    const proGrams = Math.round(weight * proteinMult);
    const proCal = proGrams * 4;
    const fatCal = Math.round(targetCal * 0.25);
    const fatGrams = Math.round(fatCal / 9);
    const carbCal = Math.max(0, targetCal - proCal - fatCal);
    const carbGrams = Math.round(carbCal / 4);

    const goalWeight = lbm / (1 - targetBf / 100);
    const fatToLose = Math.max(0, weight - goalWeight);
    const weeklyFatLoss = (deficit * 7) / 7700;
    const weeks = weeklyFatLoss > 0 ? Math.round(fatToLose / weeklyFatLoss) : 0;

    return {
      bmr, tdee, targetCal,
      proGrams, proCal, fatGrams, fatCal, carbGrams, carbCal,
      lbm, fatMass, goalWeight, fatToLose, weeks,
    };
  }, [state.profile]);

  const allFoods = useMemo(() => [...DEFAULT_FOODS, ...state.customFoods], [state.customFoods]);
  const filteredFoods = useMemo(() => {
    return allFoods.filter(f => {
      const matchCat = foodCat === 'all' || f.category === foodCat;
      const matchSearch = f.name.toLowerCase().includes(foodSearch.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [allFoods, foodCat, foodSearch]);

  const consumedTotals = useMemo(() => {
    let cal = 0, pro = 0, carb = 0, fat = 0;
    (Object.values(state.meals) as MealEntry[][]).forEach(list => {
      list.forEach(item => {
        pro += item.pro * item.qty;
        carb += item.carb * item.qty;
        fat += item.fat * item.qty;
      });
    });
    cal = Math.round(pro * 4 + carb * 4 + fat * 9);
    return { cal, pro: Math.round(pro), carb: Math.round(carb), fat: Math.round(fat) };
  }, [state.meals]);

  const addFoodToSlot = (food: FoodItem) => {
    setState(prev => {
      const list = [...prev.meals[mealSlot]];
      const existing = list.find(x => x.id === food.id);
      if (existing) existing.qty += 1;
      else list.push({ ...food, qty: 1 });
      return { ...prev, meals: { ...prev.meals, [mealSlot]: list } };
    });
  };

  const removeFoodFromSlot = (slot: MealSlot, id: string) => {
    setState(prev => ({
      ...prev,
      meals: { ...prev.meals, [slot]: prev.meals[slot].filter(x => x.id !== id) },
    }));
  };

  const generateSamplePlan = (type: 'egg_paneer' | 'egg_dal' | 'whey_egg') => {
    const find = (id: string, qty: number): MealEntry => {
      const base = DEFAULT_FOODS.find(f => f.id === id)!;
      return { ...base, qty };
    };
    if (type === 'egg_dal') {
      setState(prev => ({
        ...prev,
        meals: {
          breakfast: [find('egg_whole', 3), find('egg_white', 4), find('oats_dry', 1)],
          lunch: [find('roti_wheat', 2), find('moong_dal', 2), find('dahi_thick', 1)],
          snack: [find('banana', 1), find('almonds', 1)],
          dinner: [find('paneer_low', 1), find('roti_wheat', 1), find('moong_dal', 1)],
        },
      }));
    } else if (type === 'egg_paneer') {
      setState(prev => ({
        ...prev,
        meals: {
          breakfast: [find('egg_whole', 2), find('egg_white', 3), find('roti_wheat', 2)],
          lunch: [find('paneer_low', 1), find('rice_cooked', 1), find('moong_dal', 1)],
          snack: [find('dahi_thick', 1), find('almonds', 1)],
          dinner: [find('egg_bhurji', 1), find('roti_wheat', 2)],
        },
      }));
    } else {
      setState(prev => ({
        ...prev,
        meals: {
          breakfast: [find('egg_whole', 3), find('oats_dry', 1)],
          lunch: [find('paneer_low', 1), find('roti_wheat', 2), find('moong_dal', 1)],
          snack: [find('whey_scoop', 1), find('banana', 1)],
          dinner: [find('egg_white', 4), find('roti_wheat', 2), find('dahi_thick', 1)],
        },
      }));
    }
    setActiveTab('meals');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 420;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        setLogPhoto(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const saveProgressEntry = () => {
    const entry: ProgressLog = {
      id: Date.now().toString(),
      date: logDate,
      weight: parseFloat(logWeight) || state.profile.weight,
      waist: parseFloat(logWaist) || 0,
      note: logNote || 'Consistent day',
      photo: logPhoto,
    };
    setState(prev => ({ ...prev, progressLogs: [entry, ...prev.progressLogs] }));
    setLogNote('');
    setLogPhoto(undefined);
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rizwan-recomp-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        setState(parsed);
        setShowDataModal(false);
      } catch {
        alert('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  const sundayBurn = Math.round(state.sundaySteps * 0.036 + state.sundaySprintRounds * 22);

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        {/* Top Navbar */}
        <header className="sticky top-0 z-40 backdrop-blur-lg bg-white/85 dark:bg-slate-900/85 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                <Dumbbell className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-bold text-lg">Rizwan's Recomp Hub</h1>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30">
                    6–8 Eggs/Day • Zero Soya
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  React + TypeScript Edition • 23yo • 175cm • Cut to 12–15% BF
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowDataModal(true)}
                className="text-xs px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-semibold flex items-center gap-1.5"
              >
                <Database className="w-3.5 h-3.5 text-emerald-500" /> Backup / Sync
              </button>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 flex overflow-x-auto border-t border-slate-100 dark:border-slate-800/60">
            {[
              { id: 'calculator', label: '1. Body & Macro Calculator', icon: Calculator },
              { id: 'meals', label: `2. Eggitarian Meal Planner (${consumedTotals.cal} kcal)`, icon: Utensils },
              { id: 'workout', label: '3. Exercise & Step Protocol', icon: Dumbbell },
              { id: 'progress', label: '4. Progress & Check-In', icon: TrendingUp },
            ].map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabId)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                    active
                      ? 'border-emerald-500 text-emerald-500'
                      : 'border-transparent text-slate-500 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
          {/* TAB 1: BODY & MACRO CALCULATOR */}
          {activeTab === 'calculator' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white rounded-2xl p-6 border border-emerald-500/25 flex flex-col lg:flex-row justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                    <Sparkles className="w-3.5 h-3.5" /> Custom Strategy for Rizwan (62–65 kg)
                  </div>
                  <h2 className="text-2xl font-bold">Why Your Cut Needs "Recomposition" Instead of a Crash Diet</h2>
                  <p className="text-sm text-slate-300">
                    At <strong>62–65 kg</strong> and <strong>~22–25% body fat</strong>, a controlled <strong>300–400 kcal deficit</strong> with <strong>~130–140g Egg + Dairy/Dal protein</strong> lets you drop pure fat to <strong>12–15% body fat</strong> while looking broader and more muscular.
                  </p>
                </div>
                <button
                  onClick={() => generateSamplePlan('egg_dal')}
                  className="shrink-0 self-start lg:self-center px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/25"
                >
                  <Sparkles className="w-4 h-4" /> Generate 6–8 Eggs Plan
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Sliders */}
                <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-5">
                  <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      <Sliders className="w-5 h-5 text-emerald-500" /> Your Body Metrics & Goals
                    </h3>
                    <button
                      onClick={() =>
                        setState(prev => ({
                          ...prev,
                          profile: { weight: 63.5, height: 175, currBf: 22.5, targetBf: 13.5, activity: 1.52, deficit: 350, proteinMult: 2.1 },
                        }))
                      }
                      className="text-xs text-slate-400 hover:text-emerald-500 flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold uppercase text-slate-400">Weight (kg)</span>
                        <input
                          type="number"
                          step="0.5"
                          value={state.profile.weight}
                          onChange={e => setState(prev => ({ ...prev, profile: { ...prev.profile, weight: parseFloat(e.target.value) || 63.5 } }))}
                          className="w-24 text-right font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-emerald-500"
                        />
                      </div>
                      <input
                        type="range" min={50} max={85} step={0.5}
                        value={state.profile.weight}
                        onChange={e => setState(prev => ({ ...prev, profile: { ...prev.profile, weight: parseFloat(e.target.value) } }))}
                        className="w-full accent-emerald-500"
                      />
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold uppercase text-amber-500">Height (cm)</span>
                        <input
                          type="number"
                          value={state.profile.height}
                          onChange={e => setState(prev => ({ ...prev, profile: { ...prev.profile, height: parseInt(e.target.value) || 175 } }))}
                          className="w-24 text-right font-bold bg-white dark:bg-slate-900 border border-amber-500/40 rounded-lg px-2 py-1 text-amber-500"
                        />
                      </div>
                      <input
                        type="range" min={155} max={195} step={1}
                        value={state.profile.height}
                        onChange={e => setState(prev => ({ ...prev, profile: { ...prev.profile, height: parseInt(e.target.value) } }))}
                        className="w-full accent-amber-500"
                      />
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs font-semibold uppercase text-slate-400">Current Body Fat</span>
                        <span className="font-bold text-rose-500">{state.profile.currBf}%</span>
                      </div>
                      <input
                        type="range" min={16} max={30} step={0.5}
                        value={state.profile.currBf}
                        onChange={e => setState(prev => ({ ...prev, profile: { ...prev.profile, currBf: parseFloat(e.target.value) } }))}
                        className="w-full accent-rose-500"
                      />
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs font-semibold uppercase text-slate-400">Target Body Fat</span>
                        <span className="font-bold text-emerald-500">{state.profile.targetBf}%</span>
                      </div>
                      <input
                        type="range" min={10} max={18} step={0.5}
                        value={state.profile.targetBf}
                        onChange={e => setState(prev => ({ ...prev, profile: { ...prev.profile, targetBf: parseFloat(e.target.value) } }))}
                        className="w-full accent-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Outputs */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      <Flame className="w-5 h-5 text-amber-500" /> Your Daily Calorie Blueprint
                    </h3>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                        <div className="text-[11px] text-slate-400">BMR</div>
                        <div className="text-xl font-extrabold">{metrics.bmr}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                        <div className="text-[11px] text-slate-400">Maintenance</div>
                        <div className="text-xl font-extrabold text-blue-500">{metrics.tdee}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40">
                        <div className="text-[11px] text-emerald-500 font-bold">Eat Daily</div>
                        <div className="text-xl font-extrabold text-emerald-500">{metrics.targetCal}</div>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-sm">
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex justify-between">
                        <span className="font-semibold text-amber-500">Protein</span>
                        <span className="font-bold">{metrics.proGrams}g ({metrics.proCal} kcal)</span>
                      </div>
                      <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 flex justify-between">
                        <span className="font-semibold text-blue-500">Carbs</span>
                        <span className="font-bold">{metrics.carbGrams}g ({metrics.carbCal} kcal)</span>
                      </div>
                      <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex justify-between">
                        <span className="font-semibold text-rose-500">Fats</span>
                        <span className="font-bold">{metrics.fatGrams}g ({metrics.fatCal} kcal)</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs text-slate-400">Estimated Timeline to {state.profile.targetBf}% BF (~{metrics.goalWeight.toFixed(1)} kg)</div>
                      <div className="text-lg font-extrabold text-emerald-500 mt-0.5">~{metrics.weeks} Weeks ({Math.round(metrics.weeks / 4.3)} Months)</div>
                    </div>
                    <Trophy className="w-8 h-8 text-amber-400" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EGGITARIAN MEAL PLANNER */}
          {activeTab === 'meals' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold text-lg">Daily Eggitarian Meal Builder (Zero Soya)</h2>
                  <p className="text-xs text-slate-400">Consumed: {consumedTotals.cal} / {metrics.targetCal} kcal • {consumedTotals.pro}g P • {consumedTotals.carb}g C • {consumedTotals.fat}g F</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => generateSamplePlan('egg_paneer')} className="px-3 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-semibold">Plan A: Egg & Paneer</button>
                  <button onClick={() => generateSamplePlan('egg_dal')} className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-semibold">Plan B: 6–8 Eggs Benchmark</button>
                  <button onClick={() => generateSamplePlan('whey_egg')} className="px-3 py-1.5 rounded-xl bg-blue-500 text-white text-xs font-semibold">Plan C: Eggs + Whey</button>
                  <button
                    onClick={() => setState(prev => ({ ...prev, meals: { breakfast: [], lunch: [], snack: [], dinner: [] } }))}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:text-rose-400 text-xs"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <select value={mealSlot} onChange={e => setMealSlot(e.target.value as MealSlot)} className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-semibold">
                      <option value="breakfast">🌅 Breakfast</option>
                      <option value="lunch">☀️ Lunch</option>
                      <option value="snack">☕ Snack</option>
                      <option value="dinner">🌙 Dinner</option>
                    </select>
                    <select value={foodCat} onChange={e => setFoodCat(e.target.value)} className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-semibold">
                      <option value="all">All Categories</option>
                      <option value="eggs">Eggs</option>
                      <option value="dairy">Dairy / Whey</option>
                      <option value="dal">Dal / Besan</option>
                      <option value="carbs">Carbs</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Search egg, paneer, dal, roti..."
                    value={foodSearch}
                    onChange={e => setFoodSearch(e.target.value)}
                    className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                  <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
                    {filteredFoods.map(food => (
                      <div key={food.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-sm">{food.name}</div>
                          <div className="text-[11px] text-slate-400">{food.unit} • {food.pro}g P / {food.carb}g C / {food.fat}g F</div>
                        </div>
                        <button onClick={() => addFoodToSlot(food)} className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-500 text-xs font-bold flex items-center gap-1">
                          <Plus className="w-3.5 h-3.5" /> Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  {(['breakfast', 'lunch', 'snack', 'dinner'] as MealSlot[]).map(slot => (
                    <div key={slot} className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-2">
                      <h4 className="font-bold capitalize text-sm">{slot}</h4>
                      {state.meals[slot].length === 0 ? (
                        <p className="text-xs text-slate-500">No items added yet.</p>
                      ) : (
                        state.meals[slot].map(item => (
                          <div key={item.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center text-xs">
                            <span><strong>{item.qty}×</strong> {item.name} ({Math.round((item.pro * 4 + item.carb * 4 + item.fat * 9) * item.qty)} kcal)</span>
                            <button onClick={() => removeFoodFromSlot(slot, item.id)} className="text-rose-400 hover:text-rose-500">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: WORKOUT & STEP PROTOCOL */}
          {activeTab === 'workout' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold text-lg">Day-Wise Workout & 3D Form Protocol</h2>
                  <p className="text-xs text-slate-400">Your 14 Wednesday Apple Notes exercises are pinned to the top of Wednesday with the gold badge.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {([
                    { id: 'upper_lower', label: '4-Day Upper / Lower' },
                    { id: 'full_body', label: '3-Day Full Body' },
                    { id: 'home_db', label: '5-Day Home Workout' },
                  ] as const).map(s => (
                    <button
                      key={s.id}
                      onClick={() => setState(prev => ({ ...prev, selectedSplit: s.id }))}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
                        state.selectedSplit === s.id ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {WORKOUT_SPLITS[state.selectedSplit].map(day => {
                  const customForDay = state.customExercises.filter(e => e.dayKey === day.dayKey);
                  const allDayExercises = [...customForDay, ...day.exercises];
                  return (
                    <div key={day.dayKey} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="border-b border-slate-200 dark:border-slate-800 pb-2">
                        <h3 className="font-bold text-base">{day.title}</h3>
                        <p className="text-xs text-slate-400">{day.subtitle}</p>
                      </div>
                      <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                        {allDayExercises.map(ex => {
                          const checked = !!state.checkedExercises[ex.id];
                          return (
                            <div key={ex.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2.5">
                                <button
                                  onClick={() =>
                                    setState(prev => ({
                                      ...prev,
                                      checkedExercises: { ...prev.checkedExercises, [ex.id]: !checked },
                                    }))
                                  }
                                  className="mt-0.5 text-emerald-500"
                                >
                                  {checked ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4 text-slate-500" />}
                                </button>
                                <div>
                                  <div className={`text-sm font-semibold ${checked ? 'line-through text-slate-500' : ''}`}>{ex.name}</div>
                                  <div className="text-[11px] text-slate-400">{ex.sets} • {ex.note}</div>
                                  {ex.badge && (
                                    <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[10px] font-bold">
                                      <FileText className="w-2.5 h-2.5" /> {ex.badge}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <button
                                onClick={() => setViewer3D({ open: true, title: ex.name, anim: ex.anim, note: ex.note })}
                                className="shrink-0 px-2.5 py-1 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 text-[11px] font-bold flex items-center gap-1"
                              >
                                <Box className="w-3 h-3" /> 3D Form
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {/* Full-Width Dedicated Sunday Card (Amber/Orange Theme) */}
                <div className="col-span-full bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/40 rounded-2xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Day 7 (Sunday) • Exclusive Cardio Protocol</span>
                      <h3 className="text-xl font-bold text-white mt-0.5">Park Walk (5k–6k Steps) + 200m Sprint Intervals</h3>
                    </div>
                    <button
                      onClick={() => setViewer3D({ open: true, title: 'Sunday 200m Park Sprint', anim: 'sprint', note: 'Quads, Core & Calves — High VO2 Max ROI' })}
                      className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5"
                    >
                      <Box className="w-3.5 h-3.5" /> Preview 3D Sprint Form
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-amber-300 font-semibold">Park Steps</span>
                        <span className="font-bold text-white">{state.sundaySteps.toLocaleString()} steps</span>
                      </div>
                      <input
                        type="range" min={3000} max={12000} step={500}
                        value={state.sundaySteps}
                        onChange={e => setState(prev => ({ ...prev, sundaySteps: parseInt(e.target.value) }))}
                        className="w-full accent-amber-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-amber-300 font-semibold">200m Sprint Rounds</span>
                        <span className="font-bold text-white">{state.sundaySprintRounds} rounds</span>
                      </div>
                      <input
                        type="range" min={1} max={5} step={1}
                        value={state.sundaySprintRounds}
                        onChange={e => setState(prev => ({ ...prev, sundaySprintRounds: parseInt(e.target.value) }))}
                        className="w-full accent-amber-500"
                      />
                    </div>

                    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-center">
                      <div className="text-xs text-amber-300">Estimated Session Burn</div>
                      <div className="text-2xl font-extrabold text-amber-400">~{sundayBurn} kcal</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PROGRESS & SELFIE CHECK-IN */}
          {activeTab === 'progress' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="font-bold text-lg">Weekly Check-In & Progress Selfie</h3>
                <div className="space-y-3 text-sm">
                  <input type="date" value={logDate} onChange={e => setLogDate(e.target.value)} className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2" />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="number" step="0.1" placeholder="Weight (kg)" value={logWeight} onChange={e => setLogWeight(e.target.value)} className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 font-bold" />
                    <input type="number" step="0.25" placeholder="Waist (in)" value={logWaist} onChange={e => setLogWaist(e.target.value)} className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 font-bold" />
                  </div>
                  <label className="cursor-pointer flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-emerald-500/50 bg-emerald-500/5 text-emerald-500 font-semibold text-xs">
                    <Camera className="w-4 h-4" />
                    <span>{logPhoto ? 'Selfie Selected (Ready to Save)' : 'Upload / Take Progress Selfie'}</span>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                  <input type="text" placeholder="Notes (energy, pump, eggs eaten)" value={logNote} onChange={e => setLogNote(e.target.value)} className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2" />
                  <button onClick={saveProgressEntry} className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold">
                    + Save Check-In Entry
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="font-bold text-lg">Check-In History</h3>
                {state.progressLogs.length === 0 ? (
                  <p className="text-sm text-slate-400">No check-ins logged yet.</p>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {state.progressLogs.map(log => (
                      <div key={log.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center gap-3">
                        {log.photo && (
                          <img
                            src={log.photo}
                            alt="Progress"
                            onClick={() => setLightboxPhoto(log.photo!)}
                            className="w-12 h-12 rounded-lg object-cover border border-emerald-500/50 cursor-pointer"
                          />
                        )}
                        <div>
                          <div className="text-sm font-bold">{log.date} — {log.weight} kg • {log.waist}" waist</div>
                          <div className="text-xs text-slate-400">{log.note}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>

        {/* 3D Viewer Modal */}
        <Exercise3DModal
          open={viewer3D.open}
          title={viewer3D.title}
          animType={viewer3D.anim}
          note={viewer3D.note}
          onClose={() => setViewer3D(prev => ({ ...prev, open: false }))}
        />

        {/* Backup / Sync Modal */}
        {showDataModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold">Zero-Cost Storage & JSON Backup</h3>
                <button onClick={() => setShowDataModal(false)}><X className="w-4 h-4" /></button>
              </div>
              <p className="text-xs text-slate-400">
                All data persists locally in your browser with $0 backend/database cost. Use JSON export/import to sync between phone and laptop.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={exportBackup} className="py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5">
                  <Download className="w-4 h-4" /> Export JSON
                </button>
                <label className="cursor-pointer py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5">
                  <Upload className="w-4 h-4 text-amber-400" /> Restore JSON
                  <input type="file" accept=".json" onChange={importBackup} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Lightbox */}
        {lightboxPhoto && (
          <div onClick={() => setLightboxPhoto(null)} className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4 cursor-zoom-out">
            <img src={lightboxPhoto} alt="Progress Fullscreen" className="max-h-[85vh] rounded-2xl border border-slate-700" />
          </div>
        )}
      </div>
    </div>
  );
}