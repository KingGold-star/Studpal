import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'motion/react';
import {
  GraduationCap,
  Sparkles,
  Users,
  School,
  ArrowRight,
  BookOpen,
  LineChart,
  CheckCircle2,
  Star,
  Search,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Play,
  Volume2,
  Phone,
  HelpCircle,
  Clock,
  ArrowUpRight,
  Calendar,
  Headphones,
  FlaskConical,
  Compass,
  Monitor,
  ArrowLeft,
  Copy,
  Link,
  Share2,
  DollarSign,
  UserPlus,
  Sun,
  Moon
} from 'lucide-react';

function StudPalLogo({ className = "h-11 w-22", pulse = false, darkMode }: { className?: string; pulse?: boolean; darkMode?: boolean }) {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  const activeDark = darkMode !== undefined ? darkMode : isDark;
  const logoSrc = activeDark 
    ? "https://lh3.googleusercontent.com/d/1bQkA45w5T9j5aD6jTNLflw4JN33mhyWW" 
    : "https://lh3.googleusercontent.com/d/1HRM2D0U-DNnCPgEdtklDNnp6fVXDb86C";
  const logoMixBlend = activeDark ? "" : "mix-blend-multiply";

  return (
    <div 
      className={`${className} ${pulse ? "animate-pulse" : ""} relative overflow-hidden bg-transparent rounded-lg flex items-center justify-center ${logoMixBlend}`}
      style={{
        aspectRatio: "1.989 / 1",
      }}
    >
      <img 
        loading="lazy" 
        src={logoSrc} 
        alt="Stud Pal Logo"
        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

const examSlides = [
  {
    title: "Joint Admission & Matriculation Board",
    abbrev: "JAMB",
    description: "Prepare for your JAMB exam like a pro. Simulate the JAMB exam and beat the highest scores and records.",
    logoBg: "bg-emerald-50 border-emerald-100",
    logoType: "jamb"
  },
  {
    title: "National Examinations Council",
    abbrev: "NECO",
    description: "We've got it all - NCEE, SSCE, BECE - curated to ensure you have the best assessment experience.",
    logoBg: "bg-green-50 border-green-100",
    logoType: "neco"
  },
  {
    title: "Common Entrance",
    abbrev: "NCEE",
    description: "Master the secondary school entrance examination like a champ. Practice with ease.",
    logoBg: "bg-blue-50 border-blue-100",
    logoType: "common"
  },
  {
    title: "BECE",
    abbrev: "BECE",
    description: "Attempt all your Junior WAEC exams on our platform like a game. Practice till you become a pro.",
    logoBg: "bg-purple-50 border-purple-100",
    logoType: "bece"
  },
  {
    title: "Post UTME",
    abbrev: "POST-UTME",
    description: "Get a chance to be selected by your favourite institution by preparing for their examination here.",
    logoBg: "bg-amber-50 border-amber-100",
    logoType: "post-utme"
  },
  {
    title: "West African Examination Council",
    abbrev: "WAEC",
    description: "All the WAEC questions from year 2000 to 2019. May/June, October/November included.",
    logoBg: "bg-indigo-50 border-indigo-100",
    logoType: "waec"
  }
];

function renderExamLogo(logoType: string) {
  switch (logoType) {
    case 'jamb':
      return (
        <svg viewBox="0 0 100 100" className="w-14 h-14" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Base outer circle of JAMB brand green */}
          <circle cx="50" cy="45" r="41.5" fill="#0D7C46" stroke="#06562E" strokeWidth="0.8" />
          <circle cx="50" cy="45" r="33.5" stroke="#FFFFFF" strokeWidth="1.1" fill="none" />
          
          {/* Arc path for JOINT ADMISSIONS AND */}
          <path id="jambTextTopArc" d="M 18,47 A 32,32 0 1,1 82,47" fill="none" stroke="none" />
          <text fontFamily="'Inter', 'Arial Black', sans-serif" fontSize="5.4" fontWeight="950" fill="#FFFFFF" letterSpacing="0.1">
            <textPath href="#jambTextTopArc" startOffset="50%" textAnchor="middle">
              JOINT ADMISSIONS AND
            </textPath>
          </text>
          
          {/* Decorative white side dots */}
          <circle cx="21" cy="45" r="1.5" fill="#FFFFFF" />
          <circle cx="79" cy="45" r="1.5" fill="#FFFFFF" />
          
          {/* Map silhouette of Nigeria */}
          <path d="M 39,41 Q 41,35 44,36 Q 48,35 52,36 Q 56,38 59,38 Q 61,41 60,45 Q 58,48 57,51 Q 54,54 51,52 Q 47,51 44,53 Q 41,50 40,46 Z" fill="#9CCC65" opacity="0.45" />

          {/* Symmetrical olive wreathes on sides of central map with reuse element */}
          <g id="jambWreath">
            <path d="M 37,51 Q 30,42 37,31" stroke="#FFFFFF" strokeWidth="0.8" fill="none" opacity="0.9" />
            <ellipse cx="36" cy="48" rx="1.5" ry="3" transform="rotate(-30, 36, 48)" fill="#FFFFFF" />
            <ellipse cx="33.8" cy="44.5" rx="1.5" ry="3" transform="rotate(-35, 33.8, 44.5)" fill="#FFFFFF" />
            <ellipse cx="32.8" cy="40.5" rx="1.5" ry="3" transform="rotate(-40, 32.8, 40.5)" fill="#FFFFFF" />
            <ellipse cx="33.2" cy="36.5" rx="1.5" ry="3" transform="rotate(-45, 33.2, 36.5)" fill="#FFFFFF" />
            <ellipse cx="35.5" cy="33" rx="1.5" ry="3" transform="rotate(-50, 35.5, 33)" fill="#FFFFFF" />
            
            <ellipse cx="37.8" cy="46" rx="1.5" ry="3" transform="rotate(30, 37.8, 46)" fill="#FFFFFF" opacity="0.8" />
            <ellipse cx="35.6" cy="42.5" rx="1.5" ry="3" transform="rotate(25, 35.6, 42.5)" fill="#FFFFFF" opacity="0.8" />
            <ellipse cx="34.6" cy="38.5" rx="1.5" ry="3" transform="rotate(20, 34.6, 38.5)" fill="#FFFFFF" opacity="0.8" />
            <ellipse cx="35.2" cy="34.8" rx="1.5" ry="3" transform="rotate(15, 35.2, 34.8)" fill="#FFFFFF" opacity="0.8" />
          </g>
          <use href="#jambWreath" transform="translate(100,0) scale(-1,1)" />

          {/* Book Pages */}
          <path d="M 40,43.5 Q 50,46.5 50,44.5 Q 50,46.5 60,43.5 L 59,38 Q 50,41 50,39 Q 50,41 41,38 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="0.4" />
          <line x1="50" y1="39" x2="50" y2="44.5" stroke="#789094" strokeWidth="0.6" />

          {/* Central rising black torch and cup */}
          <line x1="50" y1="28" x2="50" y2="47" stroke="#212121" strokeWidth="1.8" />
          <ellipse cx="50" cy="28" rx="3.5" ry="1.2" fill="#212121" />
          <path d="M 46.5,28 L 53.5,28 L 51.5,31 L 48.5,31 Z" fill="#212121" />

          {/* Vibrant layered fire flames */}
          <path d="M 50,16 C 47,21 47,28 49,28 L 51,28 C 53,28 53,21 50,16 Z" fill="#D32F2F" />
          <path d="M 50,19 C 48,23 48,28 49.3,28 L 50.7,28 C 52,28 52,23 50,19 Z" fill="#FF9100" />
          <path d="M 50,22 C 49,24 49,28 49.6,28 L 50.4,28 C 51,28 51,24 50,22 Z" fill="#FFEB3B" />

          {/* Inscribed white brand text "JAMB" */}
          <text 
            x="50" 
            y="52" 
            fill="#FFFFFF" 
            fontSize="6.8" 
            fontWeight="900" 
            textAnchor="middle" 
            fontFamily="'Inter', 'Arial Black', sans-serif" 
            letterSpacing="0.2"
          >
            JAMB
          </text>

          {/* Green side tails behind our banner */}
          <path d="M 17,58 L 23,58 L 23,80 L 20,76 L 17,80 Z" fill="#08562E" stroke="#043D20" strokeWidth="0.4" />
          <path d="M 77,58 L 83,58 L 83,80 L 80,76 L 77,80 Z" fill="#08562E" stroke="#043D20" strokeWidth="0.4" />

          {/* Beautiful curved three-dimensional white ribbon banner */}
          <path d="M 15,55 Q 50,68 85,55 L 82,72 Q 50,85 18,72 Z" fill="#FFFFFF" stroke="#06562E" strokeWidth="0.8" />

          {/* Inscribed "MATRICULATION BOARD" path & text */}
          <path id="jambTextBannerArc" d="M 18,63.5 Q 50,76.5 82,63.5" fill="none" stroke="none" />
          <text fontFamily="'Inter', 'Arial Black', sans-serif" fontSize="4.6" fontWeight="950" fill="#0D7C46">
            <textPath href="#jambTextBannerArc" startOffset="50%" textAnchor="middle">
              MATRICULATION BOARD
            </textPath>
          </text>

          {/* Lower motto "SERVICE AND INTEGRITY" below the banner */}
          <path id="jambTextServiceArc" d="M 20,72 Q 50,85.5 80,72" fill="none" stroke="none" />
          <text fontFamily="'Inter', 'Arial Black', sans-serif" fontSize="4.1" fontWeight="900" fill="#111111" letterSpacing="0.1">
            <textPath href="#jambTextServiceArc" startOffset="50%" textAnchor="middle">
              SERVICE AND INTEGRITY
            </textPath>
          </text>
        </svg>
      );
    case 'neco':
      return (
        <svg viewBox="0 0 100 100" className="w-14 h-14" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* 1. Rotated Square (Diamond Backdrop) matching the user's uploaded real logo shape */}
          <polygon points="50,11 86,47 50,83 14,47" fill="#A0D05E" stroke="#DACC20" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="50,13 84,47 50,81 16,47" fill="none" stroke="#FFFFFF" strokeWidth="0.5" opacity="0.4" />
          
          {/* 2. Arc text path for NATIONAL EXAMINATIONS COUNCIL */}
          <path id="necoTextArc" d="M 22 47 A 28 28 0 0 1 78 47" fill="none" stroke="none" />
          <text fontFamily="'Inter', 'Arial Black', sans-serif" fontSize="4.4" fontWeight="900" fill="#2E541E" letterSpacing="0.3">
            <textPath href="#necoTextArc" startOffset="50%" textAnchor="middle">
              NATIONAL EXAMINATIONS COUNCIL
            </textPath>
          </text>
          
          {/* 3. Open Book with realistic layered pages */}
          {/* Under layers shadow */}
          <path d="M 27 57 L 27 60 Q 50 65 50 60 Q 50 65 73 60 L 73 57 Z" fill="#B0BEC5" />
          {/* Core cover back */}
          <path d="M 26 56 Q 50 61 50 56 Q 50 61 74 56 L 74 42 Q 50 47 50 42 Q 50 47 26 42 Z" fill="#FFFFFF" stroke="#212121" strokeWidth="0.6" strokeLinejoin="round" />
          <line x1="50" y1="42.5" x2="50" y2="57.5" stroke="#90A4AE" strokeWidth="0.8" />
          
          {/* 4. Flame Torch rising from Center-upper Book */}
          {/* Torch structure */}
          <path d="M 46.5 42 L 53.5 42 L 52 48 Q 50 51 50 53 L 50 55 L 48.5 55 L 48.5 53 Z" fill="#212121" />
          <ellipse cx="50" cy="42" rx="3.5" ry="1" fill="#424242" />
          
          {/* Fire Flames cascading nicely */}
          <path d="M 50 22 C 45 28 46 36 48 42 L 52 42 C 54 36 55 28 50 22 Z" fill="#D32F2F" />
          <path d="M 50 26 C 47 30 48 36 49 42 L 51 42 C 52 36 53 30 50 26 Z" fill="#FF9100" />
          <path d="M 50 31 C 48.5 34 49 38 49.5 42 L 50.5 42 C 51 38 51.5 34 50 31 Z" fill="#FFEB3B" />
          
          {/* 5. Center Seal Circle (Warm Orange/Peach background with Coat of Arms) */}
          <circle cx="50" cy="62" r="14.5" fill="#FAA080" stroke="#FFD54F" strokeWidth="1.2" />
          <circle cx="50" cy="62" r="13" fill="none" stroke="#FFFFFF" strokeWidth="0.4" opacity="0.6" />
          
          {/* Arms details - Stylized white stallion chargers */}
          {/* Left Stallion rearing */}
          <path d="M 44 54.5 C 43.5 54.5 42 56.5 42 58.5 C 42 59.5 40 59.5 38.5 60.5 C 38 61 38 62 38.5 62.5 C 39.5 63 40.5 62.5 41.5 63.5 C 41.5 65 38 68.5 38 69.5 L 40 69.5 C 41 68.5 42.5 65.5 43.5 64.5 L 43.5 69.5 L 45 69.5 L 45 58.5 C 45 56.5 44.5 54.5 44 54.5 Z" fill="#FFFFFF" />
          {/* Right Stallion rearing */}
          <path d="M 56 54.5 C 56.5 54.5 58 56.5 58 58.5 C 58 59.5 60 59.5 61.5 60.5 C 62 61 62 62 61.5 62.5 C 60.5 63 59.5 62.5 58.5 63.5 C 58.5 65 62 68.5 62 69.5 L 60 69.5 C 59 68.5 57.5 65.5 56.5 64.5 L 56.5 69.5 L 55 69.5 L 55 58.5 C 55 56.5 55.5 54.5 56 54.5 Z" fill="#FFFFFF" />
          
          {/* Central Black Shield */}
          <path d="M 47 60 L 53 60 L 53 63 C 53 66 52 67 50 68 C 48 67 47 66 47 63 Z" fill="#212121" stroke="#FFFFFF" strokeWidth="0.3" />
          {/* White Y map for Niger/Benue rivers inside shield */}
          <path d="M 49.7 60 L 49.7 63 L 48 61.5 L 48 62.3 L 49.7 63.8 L 50.3 63.8 L 52 62.3 L 52 61.5 L 50.3 63 L 50.3 68 L 49.7 68 Z" fill="#FFFFFF" />
          {/* Red Eagle representation */}
          <path d="M 48.5 58.5 L 50 55.5 L 51.5 58.5 L 50.5 59.3 L 50 58.8 L 49.5 59.3 Z" fill="#D32F2F" />
          {/* Green base grass */}
          <path d="M 37.5 68.5 C 42 70.5 58 70.5 62.5 68.5 C 60.5 71.5 39.5 71.5 37.5 68.5 Z" fill="#388E3C" />
          {/* Mini Gold Scroll */}
          <path d="M 42.5 68.5 L 57.5 68.5 L 55.5 70.3 L 44.5 70.3 Z" fill="#FFC107" />
          
          {/* 6. Beautiful bottom dark green 3D ribbon banner curving dynamically */}
          <path d="M 28 72 C 38 75.3 62 75.3 72 72 L 75 79.5 C 65 82.5 35 82.5 25 79.5 Z" fill="#1B5E20" stroke="#0E350E" strokeWidth="0.8" />
          <path d="M 28 72 L 25 79.5 C 20.5 78.5 14.5 81.5 12.5 80.5 L 12.5 74 C 15.5 75 21 73 25 75.2 Z" fill="#154D19" stroke="#0A2C0D" strokeWidth="0.5" />
          <path d="M 72 72 L 75 79.5 C 79.5 78.5 85.5 81.5 87.5 80.5 L 87.5 74 C 84.5 75 79 73 75 75.2 Z" fill="#154D19" stroke="#0A2C0D" strokeWidth="0.5" />
          <path d="M 28 72 L 25 75.2 L 25 79.5 Z" fill="#0A2C0D" />
          <path d="M 72 72 L 75 75.2 L 75 79.5 Z" fill="#0A2C0D" />
          
          {/* 7. Strong human-readable serif letters "NECO" placed elegantly */}
          <text 
            x="50" 
            y="91" 
            fill="#111111" 
            fontSize="10.5" 
            fontWeight="900" 
            textAnchor="middle" 
            fontFamily="'Times New Roman', 'Georgia', serif" 
            letterSpacing="1.2"
          >
            NECO
          </text>
        </svg>
      );
    case 'common':
      return (
        <svg viewBox="0 0 100 100" className="w-14 h-14" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="44" fill="#E3F2FD" stroke="#1E88E5" strokeWidth="3" />
          <path d="M50 22 L75 32 L50 42 L25 32 Z" fill="#0D47A1" />
          <rect x="42" y="38" width="16" height="10" fill="#1565C0" />
          <path d="M34 32 L34 46" stroke="#0D47A1" strokeWidth="2" />
          <circle cx="34" cy="47" r="2" fill="#FFB300" />
          <path d="M22 65 L78 65 L72 75 L28 75 Z" fill="#FFB300" />
          <line x1="30" y1="70" x2="70" y2="70" stroke="#5D4037" strokeWidth="1.5" />
          <path d="M38 52 L50 55 L62 52 L62 58 L50 61 L38 58 Z" fill="#1E88E5" />
        </svg>
      );
    case 'bece':
      return (
        <svg viewBox="0 0 100 100" className="w-14 h-14" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="44" fill="#F3E5F5" stroke="#7B1FA2" strokeWidth="3" />
          <g stroke="#7B1FA2" strokeWidth="1.5">
            <line x1="50" y1="12" x2="50" y2="88" strokeDasharray="4 4" />
            <line x1="12" y1="50" x2="88" y2="50" strokeDasharray="4 4" />
            <line x1="23" y1="23" x2="77" y2="77" strokeDasharray="4 4" />
            <line x1="23" y1="77" x2="77" y2="23" strokeDasharray="4 4" />
          </g>
          <circle cx="50" cy="50" r="28" fill="#7B1FA2" />
          <text x="50" y="55" fill="#FFFFFF" fontSize="13" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">BECE</text>
          <polygon points="50,16 52,20 56,20 53,22 54,26 50,24 46,26 47,22 44,20 48,20" fill="#FFC107" />
          <polygon points="50,84 52,80 56,80 53,78 54,74 50,76 46,74 47,78 44,80 48,80" fill="#FFC107" />
        </svg>
      );
    case 'post-utme':
      return (
        <svg viewBox="0 0 100 100" className="w-14 h-14" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="25" y="55" width="50" height="15" rx="3" fill="#37474F" stroke="#212121" strokeWidth="2" />
          <rect x="25" y="58" width="50" height="3" fill="#CFD8DC" />
          <rect x="22" y="40" width="56" height="15" rx="3" fill="#1565C0" stroke="#0D47A1" strokeWidth="2" />
          <rect x="22" y="43" width="56" height="3" fill="#D2E8FC" />
          <rect x="28" y="25" width="44" height="15" rx="3" fill="#D32F2F" stroke="#C2185B" strokeWidth="2" />
          <rect x="28" y="28" width="44" height="3" fill="#FFCDD2" />
          <polygon points="50,10 65,15 50,20 35,15" fill="#212121" />
          <rect x="46" y="16" width="8" height="6" fill="#212121" />
          <path d="M38 16 Q34 22 34 26" stroke="#FFC107" strokeWidth="1.5" />
          <circle cx="34" cy="27" r="1.5" fill="#FFC107" />
        </svg>
      );
    case 'waec': {
      const pts = [];
      for (let i = 0; i < 48; i++) {
        const angle = (i * Math.PI) / 24;
        const radius = i % 2 === 0 ? (i % 4 === 0 ? 46 : 41) : 28;
        const x = 50 + radius * Math.cos(angle);
        const y = 50 + radius * Math.sin(angle);
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return (
        <svg viewBox="0 0 100 100" className="w-14 h-14" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Authentic exploding starburst in bright gold/yellow */}
          <polygon points={pts.join(" ")} fill="#FFD700" stroke="#E6A100" strokeWidth="1.2" strokeLinejoin="miter" />
          
          {/* Dark Royal Blue Center Disc */}
          <circle cx="50" cy="50" r="26" fill="#1C1F6C" stroke="#FFD700" strokeWidth="1.5" />
          
          {/* Inner gold circular ring with fine blue division */}
          <circle cx="50" cy="50" r="21" stroke="#FFD700" strokeWidth="2.5" fill="none" />
          <circle cx="50" cy="50" r="21" stroke="#1C1F6C" strokeWidth="0.5" fill="none" />
          
          {/* Inner small deep blue circle */}
          <circle cx="50" cy="50" r="16" fill="#1C1F6C" stroke="#FFD700" strokeWidth="0.8" />
          
          {/* Central Logo Text 'wa' and 'ec' in bold serif */}
          <text 
            x="50" 
            y="43" 
            fill="#FFD700" 
            fontSize="12.5" 
            fontWeight="bold" 
            textAnchor="middle" 
            fontFamily="'Georgia', 'Times New Roman', serif"
            letterSpacing="0.2"
          >
            wa
          </text>
          <text 
            x="50" 
            y="57" 
            fill="#FFD700" 
            fontSize="13.5" 
            fontWeight="bold" 
            textAnchor="middle" 
            fontFamily="'Georgia', 'Times New Roman', serif"
            letterSpacing="0.2"
          >
            ec
          </text>
          
          {/* Handcraft precise decorative dots/stars inside the ring */}
          <circle cx="50" cy="31" r="0.8" fill="#1C1F6C" />
          <circle cx="50" cy="69" r="0.8" fill="#1C1F6C" />
          <circle cx="31" cy="50" r="0.8" fill="#1C1F6C" />
          <circle cx="69" cy="50" r="0.8" fill="#1C1F6C" />
        </svg>
      );
    }
    default:
      return null;
  }
}

function ExamLogo({ logoType, className }: { logoType: string; className?: string }) {
  const [useFallback, setUseFallback] = useState(false);
  
  const logoUrls: Record<string, string> = {
    jamb: "https://upload.wikimedia.org/wikipedia/en/2/2a/Joint_Admissions_and_Matriculation_Board_Logo.png",
    waec: "https://upload.wikimedia.org/wikipedia/en/e/e5/The_West_African_Examinations_Council_Logo.png",
    neco: "https://neco.gov.ng/wp-content/uploads/2021/01/cropped-Neco-Logo-1.png",
    common: "https://www.myschoolgist.com/wp-content/uploads/2018/02/National-Common-Entrance-Examination-NCEE.png",
    bece: "https://www.myschoolgist.com/wp-content/uploads/2015/05/BECE.png",
    'post-utme': "https://www.myschoolgist.com/wp-content/uploads/2021/08/post-utme-logo.png"
  };

  // For WAEC, NECO, and JAMB, always render our handcrafted, high-fidelity SVG to avoid CORS limits & broken assets
  if (logoType === 'waec' || logoType === 'neco' || logoType === 'jamb') {
    return <div className="flex items-center justify-center w-full h-full p-1.5">{renderExamLogo(logoType)}</div>;
  }

  const src = logoUrls[logoType];

  if (useFallback || !src) {
    return <div className="flex items-center justify-center w-full h-full p-1.5">{renderExamLogo(logoType)}</div>;
  }

  return (
    <img 
      src={src} 
      alt={`${logoType} logo`} 
      className={`${className || "w-full h-full"} object-contain`}
      referrerPolicy="no-referrer"
      onError={() => {
        setUseFallback(true);
      }}
    />
  );
}

interface LandingPageProps {
  onJoinGateway: (suggestedRole?: 'student' | 'parent' | 'school') => void;
  darkMode?: boolean;
  setDarkMode?: (val: boolean) => void;
}

export default function LandingPage({ onJoinGateway, darkMode, setDarkMode }: LandingPageProps) {
  // Track scroll direction to prevent animation when scrolling back up
  const { scrollY } = useScroll();
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down'>('down');

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    if (latest > previous + 5) {
      setScrollDirection('down');
    } else if (latest < previous - 5) {
      setScrollDirection('up');
    }
  });

  // Dedicated referral sub-page state
  const [showReferralPage, setShowReferralPage] = useState(false);
  const [isReferrerRegistered, setIsReferrerRegistered] = useState(false);
  const [partnerName, setPartnerName] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [partnerPhone, setPartnerPhone] = useState('');
  const [partnerAudience, setPartnerAudience] = useState('Students & Learners');
  const [partnerPayoutMethod, setPartnerPayoutMethod] = useState('PayPal');
  const [partnerMockCode, setPartnerMockCode] = useState('');
  const [copiedCodeSuccess, setCopiedCodeSuccess] = useState(false);
  const [activePartnerTab, setActivePartnerTab] = useState<'signup' | 'login' | 'dashboard' | 'faq'>('signup');
  const [showPortalContent, setShowPortalContent] = useState(false);
  const [showTncModal, setShowTncModal] = useState(false);
  const [showTncPage, setShowTncPage] = useState(false);
  const [showPrivacyPage, setShowPrivacyPage] = useState(false);
  const [showTermsPage, setShowTermsPage] = useState(false);

  // Accordion state for FAQs
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [openReferralFaq, setOpenReferralFaq] = useState<number | null>(null);

  // Interactive UI mockup state
  const [mockActiveTab, setMockActiveTab] = useState<'practice' | 'socratic' | 'rewards'>('practice');

  React.useEffect(() => {
    const tabs: ('practice' | 'socratic' | 'rewards')[] = ['practice', 'socratic', 'rewards'];
    const timer = setInterval(() => {
      setMockActiveTab((current) => {
        const nextIndex = (tabs.indexOf(current) + 1) % tabs.length;
        return tabs[nextIndex];
      });
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  // Exam list active slide index for partners auto-scroller
  const [activeExamIndex, setActiveExamIndex] = useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setActiveExamIndex((current) => (current + 1) % 5); // 5 slides/dots total
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // Contact form submission status
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [isSendingContact, setIsSendingContact] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');

  const testimonialScrollRef = React.useRef<HTMLDivElement>(null);

  // Infinite automatic slow scrolling for testimonials with pause-on-hover
  React.useEffect(() => {
    let animationId: number;
    let currentScroll = 0;
    let isHovering = false;
    
    const el = testimonialScrollRef.current;
    if (!el) return;

    const handleMouseEnter = () => { isHovering = true; };
    const handleMouseLeave = () => { if (el) currentScroll = el.scrollLeft; isHovering = false; };
    const handleScroll = () => {
      if (el && Math.abs(currentScroll - el.scrollLeft) > 8) {
        currentScroll = el.scrollLeft;
      }
    };

    el.addEventListener('mouseenter', handleMouseEnter);
    el.addEventListener('mouseleave', handleMouseLeave);
    el.addEventListener('scroll', handleScroll, { passive: true });

    const step = () => {
      if (el && !isHovering) {
        // Increment by a tiny value for ultra-slow, smooth progression
        currentScroll += 0.4;
        
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          if (currentScroll >= halfWidth) {
            currentScroll -= halfWidth;
            el.scrollLeft = currentScroll;
          } else {
            el.scrollLeft = currentScroll;
          }
        }
      }
      animationId = requestAnimationFrame(step);
    };

    // Delay start of animation slightly to let layouts calculate
    const timeoutId = setTimeout(() => {
      animationId = requestAnimationFrame(step);
    }, 1500);

    return () => {
      clearTimeout(timeoutId);
      cancelAnimationFrame(animationId);
      if (el) {
        el.removeEventListener('mouseenter', handleMouseEnter);
        el.removeEventListener('mouseleave', handleMouseLeave);
        el.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  const scrollTestimonials = (direction: 'left' | 'right') => {
    if (testimonialScrollRef.current) {
      const { scrollLeft, clientWidth } = testimonialScrollRef.current;
      const scrollAmount = clientWidth > 768 ? clientWidth / 3 : clientWidth - 40;
      const targetScroll = direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount;
      testimonialScrollRef.current.scrollTo({
        left: targetScroll,
        behavior: 'smooth'
      });
    }
  };

  const faqs = [
    {
      q: "How does the StudPal AI Study Coach operate?",
      a: "The AI Coach runs fully server-side. It breaks down any chosen WAEC, University, or secondary syllabus topic using a series of conversational questions. Instead of simply dictating answers, it guides students to describe and derive core solutions themselves, updating their live diagnostic scores instantly."
    },
    {
      q: "Can parents monitor performance in real-time?",
      a: "Yes. Using the Parent Gateway, guardians gain insight into total study minutes, diagnostic grade metrics, weak syllabus sectors, and conceptual mastery milestones without interfering with the workspace."
    },
    {
      q: "What syllabus systems do you support?",
      a: "We support a broad range of verified curricular indexes, including WAEC (General Science, Maths, Social Sciences), advanced university syllabuses, and specialized certification boards."
    },
    {
      q: "How does the drag-and-drop syllabus priority work?",
      a: "Students can dynamically reorder their workspace cards to reflect daily focus or target weakness areas. This helps structuralize studying schedules and prioritizes high-impact diagnostic domains."
    }
  ];

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingContact(true);
    try {
      const response = await fetch("https://formspree.io/f/xnjkdzak", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          message: contactMsg
        })
      });
      if (response.ok) {
        setContactSubmitted(true);
        setContactName('');
        setContactEmail('');
        setContactMsg('');
        setTimeout(() => {
          setContactSubmitted(false);
        }, 6000);
      } else {
        alert("There was a problem submitting your request. Please try again or email us directly.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error: Could not submit inquiry. Please try again later.");
    } finally {
      setIsSendingContact(false);
    }
  };

  if (showPrivacyPage) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#1E0E3D] font-sans antialiased animate-fade-in" id="privacy-page-root">
        {/* Navigation header */}
        <header className="sticky top-0 z-50 backdrop-blur-md bg-white/95 border-b border-slate-100 shadow-sm animate-fade-in" id="privacy-header">
          <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
            <button
              onClick={() => {
                setShowPrivacyPage(false);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              className="group flex items-center space-x-2 text-xs font-black text-slate-705 hover:text-[#E05A36] transition bg-slate-100 hover:bg-slate-200/60 px-4 py-2.5 rounded-xl cursor-pointer"
              id="back-to-home-btn-privacy"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <span>Back to StudPal</span>
            </button>
            
            <div className="flex items-center space-x-3">
              <div className="h-12 w-24 flex items-center justify-center">
                <StudPalLogo darkMode={darkMode} className="h-11 w-22 filter drop-shadow-[0_2px_8px_rgba(59,130,246,0.15)]" />
              </div>
              <div className="text-left">
                <span className="font-sans font-black text-slate-900 tracking-tight text-lg block font-sans">
                  STUDPAL
                </span>
                <span className="text-[9.5px] text-slate-400 font-mono tracking-widest uppercase block leading-none font-extrabold">
                  StudPal AI
                </span>
              </div>
            </div>

            <div className="w-24"></div>
          </div>
        </header>

        {/* Content of Privacy Policy */}
        <div className="max-w-3xl mx-auto px-6 py-16 text-left">
          <span className="text-[10px] text-indigo-600 uppercase tracking-wider font-extrabold font-mono block mb-2">Effective: June 2026</span>
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-4">Privacy Policy</h1>
          <p className="text-sm text-slate-500 mb-8 leading-relaxed">
            At StudPal, we are committed to safeguarding the privacy and digital well-being of our students, guardians, and educators. This Privacy Policy details our practices concerning data collection, usage, transparency, and data sovereignty.
          </p>

          <div className="space-y-8 text-slate-750 text-sm leading-relaxed font-sans">
            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900">1. Information We Collect</h3>
              <p>
                We only collect minimum necessary datasets required to deliver custom socratic training, offline diagnostic assessments, and portal accounts:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                <li><strong>Account Credentials:</strong> Full name, email addresses, phone contact data, and password hashes.</li>
                <li><strong>Syllabus Metrics:</strong> Diagnostic scores, topic completion rates, card reorder priorities, and mock test histories.</li>
                <li><strong>Anonymized Telemetry:</strong> Study session duration, platform interactions, and hardware descriptors for server performance profiling.</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900">2. How We Utilize Your Information</h3>
              <p>
                Collected data points are exclusively dedicated to custom-tailoring your academic progress metrics. Specifically:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                <li>Personalizing Socratic AI conversational difficulty triggers.</li>
                <li>Populating Parent Gateway dashboard statistics for parent transparency.</li>
                <li>Administering and paying referral bonuses securely via integrated, secure processors.</li>
                <li>Resolving inbound inquiries sent through our customer service desk.</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900">3. Data Integrity and Protection</h3>
              <p>
                All data in transit is encrypted using validated SSL connections. Datasets stored at rest are locked using military-grade AES-256 protocols within our secure regional databases. We never share, sell, lease, or lease access to student personal information to any third-party marketing or profiling agencies.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900">4. Cookies and Web Storage</h3>
              <p>
                Our platform utilizes secure client-side cookies and browser localStorage to preserve active login states, selected academic curriculums, offline progress logs, and card configurations. This is essential for our modern offline-first experience.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900">5. Contact and Inquiry Authority</h3>
              <p>
                For questions or complete account deletion requests under personal data sovereignty regulations, please contact us through our main support panel or reach out at <span className="font-semibold text-indigo-600">privacy@studpal.edu</span>.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showTermsPage) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#1E0E3D] font-sans antialiased animate-fade-in" id="terms-page-root">
        {/* Navigation header */}
        <header className="sticky top-0 z-50 backdrop-blur-md bg-white/95 border-b border-slate-100 shadow-sm animate-fade-in" id="terms-header">
          <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
            <button
              onClick={() => {
                setShowTermsPage(false);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              className="group flex items-center space-x-2 text-xs font-black text-slate-750 hover:text-[#E05A36] transition bg-slate-100 hover:bg-slate-200/60 px-4 py-2.5 rounded-xl cursor-pointer"
              id="back-to-home-btn-terms"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <span>Back to StudPal</span>
            </button>
            
            <div className="flex items-center space-x-3">
              <div className="h-12 w-24 flex items-center justify-center">
                <StudPalLogo darkMode={darkMode} className="h-11 w-22 filter drop-shadow-[0_2px_8px_rgba(59,130,246,0.15)]" />
              </div>
              <div className="text-left">
                <span className="font-sans font-black text-slate-900 tracking-tight text-lg block font-sans">
                  STUDPAL
                </span>
                <span className="text-[9.5px] text-slate-400 font-mono tracking-widest uppercase block leading-none font-extrabold">
                  StudPal AI
                </span>
              </div>
            </div>

            <div className="w-24"></div>
          </div>
        </header>

        {/* Content of Terms of Service */}
        <div className="max-w-3xl mx-auto px-6 py-16 text-left">
          <span className="text-[10px] text-indigo-600 uppercase tracking-wider font-extrabold font-mono block mb-2">Effective: June 2026</span>
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-4">Terms of Service</h1>
          <p className="text-sm text-slate-500 mb-8 leading-relaxed">
            Welcome to StudPal. These Terms of Service ("Agreement") establish a legally binding contractual link between you and StudPal. Please review these rules carefully before activating any academic syllabus packages or interacting with our Socratic training algorithms.
          </p>

          <div className="space-y-8 text-slate-750 text-sm leading-relaxed font-sans">
            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900">1. Acceptance of Terms</h3>
              <p>
                By registering an account, purchasing premium access memberships, submitting custom inquiries, or using the interactive workspace, you explicitly acknowledge complete acceptance of these terms. If you do not accept these terms, you are not authorized to use the platform.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900">2. Account Responsibility and Access</h3>
              <p>
                Users are solely responsible for protecting credential confidentiality. You must:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                <li>Maintain a single unique active profile representing a verified student or guardian.</li>
                <li>Prevent unauthorized sharing of diagnostic dashboards or learning materials with external accounts.</li>
                <li>Provide accurate, genuine names and valid contact details when registering or requesting support.</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900">3. Intellectual Property Rights</h3>
              <p>
                All proprietary algorithms, Socratic question trees, custom diagnostic matrices, vector graphic assets, interface components, and logos are the sole intellectual property of StudPal. You are granted a limited, personal, non-transferable, revocable license to view and interact with learning content solely for educational, non-commercial self-study.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900">4. Subscription Billing and Cancellations</h3>
              <p>
                Access to priority curriculum activators and comprehensive diagnostic simulators is subject to premium membership terms:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                <li>Subscription billings are securely charged and renew according to chosen periods unless cancelled 24 hours prior to renewal dates.</li>
                <li>Bonus credits earned through the StudPal Referral Program are subject to our verified partner anti-spam terms.</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900">5. Service Limitations and Disclaimer</h3>
              <p>
                StudPal is designed as an interactive diagnostic study companion. While our curators and AI models strive to maintain precise alignment with standard academic curriculums (including WAEC and college level syllabuses), we do not guarantee specific target score outcomes on external official examinations. The services are provided "as is" and "as available".
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showTncPage) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#1E0E3D] font-sans antialiased animate-fade-in" id="tnc-page-root">
        {/* Navigation header for T&C Page */}
        <header className="sticky top-0 z-50 backdrop-blur-md bg-white/95 border-b border-slate-100 shadow-sm" id="tnc-header">
          <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
            <button
              onClick={() => {
                setShowTncPage(false);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              className="group flex items-center space-x-2 text-xs font-black text-slate-705 hover:text-[#E05A36] transition bg-slate-100 hover:bg-slate-200/60 px-4 py-2.5 rounded-xl cursor-pointer"
              id="back-to-referral-btn"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <span>Back to Referral Hub</span>
            </button>
            
            <div className="flex items-center space-x-2.5">
              <div className="h-9 w-9 bg-indigo-650 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shadow shadow-indigo-600/30">
                S
              </div>
              <span className="text-sm font-black text-slate-850 tracking-tight font-sans">Stud Pal</span>
            </div>

            <button
              onClick={() => {
                setShowTncPage(false);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              className="px-5 py-2.5 text-xs font-black text-white bg-[#1E0E3D] hover:bg-slate-800 rounded-xl cursor-pointer transition"
              id="tnc-header-accept-btn"
            >
              I Accept & Agree
            </button>
          </div>
        </header>

        {/* Hero Banner Area resembling visual image of the video at 00:00 precisely */}
        <div className="relative py-20 sm:py-24 px-6 text-center bg-[#1E0E3D] overflow-hidden" id="tnc-hero-banner">
          {/* Waves pattern background mapping the video frame (repeating zigzag waves in soft contrast) */}
          <div 
            className="absolute inset-0 opacity-15 pointer-events-none" 
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='24' viewBox='0 0 120 24'%3E%3Cpath d='M0,12 C15,24 15,0 30,12 C45,24 45,0 60,12 C75,24 75,0 90,12 C105,24 105,0 120,12' fill='none' stroke='%23ffffff' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E")`,
              backgroundSize: '120px 24px',
              backgroundRepeat: 'repeat'
            }} 
          />
          {/* Subtle gradient light cast */}
          <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/20 via-transparent to-transparent pointer-events-none animate-pulse" />
          
          <div className="relative z-10 max-w-4xl mx-auto space-y-4">
            <span className="font-mono text-xs font-extrabold text-indigo-300 uppercase tracking-widest block bg-white/10 px-3 py-1 rounded-full w-fit mx-auto backdrop-blur-sm">
              Official Program Regulations
            </span>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1] font-sans">
              Stud Pal Referral Programme -<br className="hidden sm:block" /> Terms and Conditions
            </h1>
            <p className="text-indigo-200/80 text-xs sm:text-sm font-sans max-w-lg mx-auto leading-relaxed font-semibold">
              Please review our complete promotional policies, reward payout eligibility, and guidelines detailed below.
            </p>
          </div>
        </div>

        {/* Terms Text Content Grid precisely structured like in the screen recording */}
        <div className="py-16 sm:py-20 px-6 sm:px-12 bg-white" id="tnc-document-body">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-12">
            
            {/* Left Nav Pane - Fast Jump Index */}
            <div className="lg:col-span-1 hidden lg:block sticky top-28 self-start space-y-2 border-r border-slate-100 pr-6">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block mb-4 font-mono">Jump to Section</span>
              <nav className="space-y-2.5 text-xs text-left font-sans">
                {[
                  { name: "Introduction", target: "introduction" },
                  { name: "Definition", target: "definition" },
                  { name: "Agreement Acceptance", target: "agreement-acceptance" },
                  { name: "Programme Sign-up", target: "programme-sign-up" },
                  { name: "Guidelines", target: "guidelines" },
                  { name: "Rewards", target: "rewards" },
                  { name: "Programme Duration", target: "programme-duration" },
                  { name: "Payout Information", target: "payout-information" },
                  { name: "Confidentiality", target: "confidentiality" },
                  { name: "Intellectual Property", target: "intellectual-property" },
                  { name: "Contact Us", target: "contact-us" }
                ].map((sec, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      const target = document.getElementById(`sec-${sec.target}`);
                      if (target) {
                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className="block font-bold text-slate-500 hover:text-indigo-650 hover:translate-x-1 transition text-left w-full cursor-pointer leading-tight"
                  >
                    {idx + 1}. {sec.name}
                  </button>
                ))}
              </nav>
            </div>

            {/* Right Main Text Layout matching the video precise clauses */}
            <div className="lg:col-span-3 text-left space-y-12 text-[#2E1F4D] font-sans pr-2 max-w-4xl">
              
              {/* Introduction */}
              <section id="sec-introduction" className="space-y-4">
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black px-3 py-1 rounded-md uppercase tracking-wider font-mono">
                  Clause 1.0
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#1E0E3D] font-sans">INTRODUCTION</h2>
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-600 font-medium">
                  These Terms and Conditions ("Agreement") govern your participation in the Stud Pal Referral Programme (referred to as the "Programme") offered by Stud Pal, a leading education technology platform.
                </p>
              </section>

              {/* Definition */}
              <section id="sec-definition" className="space-y-4 border-t border-slate-100 pt-8 mt-8">
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black px-3 py-1 rounded-md uppercase tracking-wider font-mono">
                  Clause 2.0
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#1E0E3D] font-sans">DEFINITION</h2>
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-600 font-medium">
                  Throughout this Agreement, the following definitions apply:
                </p>
                <div className="space-y-3.5 pl-4 border-l-2 border-indigo-150 text-xs sm:text-[13.5px] text-slate-600 font-medium leading-relaxed">
                  <p><strong className="text-slate-800">"Company", "we", "us", or "our"</strong> refers to Stud Pal, the provider of the Programme.</p>
                  <p><strong className="text-slate-800">"Participant", "The Referrer", or "your"</strong> refers to any verified user or affiliate participating in the Programme.</p>
                  <p><strong className="text-slate-800">"Stud Pal Referral Programme"</strong> refers to the system described in this Agreement.</p>
                  <p><strong className="text-slate-800">"Referral Link" or "Referral Code"</strong> refers to the unique tracking parameter provided specifically to you for promoting the Stud Pal services.</p>
                  <p><strong className="text-slate-800">"Referral Site"</strong> refers to the personal feed, digital platform, account, channel, or website where you promote Stud Pal using your Referral Link.</p>
                  <p><strong className="text-slate-800">"Qualified Enrollment"</strong> refers to successful refer-and-earn activations leading directly to verified paid plans.</p>
                </div>
              </section>

              {/* Agreement Acceptance */}
              <section id="sec-agreement-acceptance" className="space-y-4 border-t border-slate-100 pt-8 mt-8">
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black px-3 py-1 rounded-md uppercase tracking-wider font-mono">
                  Clause 3.0
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#1E0E3D] font-sans">AGREEMENT ACCEPTANCE</h2>
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-600 font-medium">
                  By participating in the Programme, you agree to be bound by this Agreement. If you do not agree with any part of this Agreement, please do not register for the Programme. Your participation in the Programme constitutes acceptance of these Terms and Conditions.
                </p>
              </section>

              {/* Programme Sign-up */}
              <section id="sec-programme-sign-up" className="space-y-4 border-t border-slate-100 pt-8 mt-8">
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black px-3 py-1 rounded-md uppercase tracking-wider font-mono">
                  Clause 4.0
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#1E0E3D] font-sans">PROGRAMME SIGN-UP</h2>
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-600 font-medium font-sans">
                  To participate in the Programme, you must register through our online submission form. We reserve the absolute right to accept or reject any application at our sole discretion. Successful applicants will receive a unique Referral Code to begin promoting Stud Pal subscription benefits immediately.
                </p>
              </section>

              {/* Guidelines */}
              <section id="sec-guidelines" className="space-y-4 border-t border-slate-100 pt-8 mt-8">
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black px-3 py-1 rounded-md uppercase tracking-wider font-mono">
                  Clause 5.0
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#1E0E3D] font-sans">REFERRAL PROGRAMME GUIDELINES</h2>
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-600 font-medium">
                  As a participant in our educational program, you agree to adhere to the following strict guidelines:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-[13px] text-slate-600 font-medium">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <strong className="block text-slate-850 font-black mb-1">Ethical Promotion</strong>
                    <p>Act ethically and responsibly. Do not utilize deceitful tactics, automated bulk messaging, or deceptive strategies to trigger registrations.</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <strong className="block text-slate-850 font-black mb-1">Strict Anti-Spam</strong>
                    <p>Refrain from mass spamming, botting, programmatic comments, or abusing forum threads. Black Hat SEO techniques are completely prohibited.</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <strong className="block text-slate-850 font-black mb-1">No Brand Bidding</strong>
                    <p>You may not bid on search engine marketing keywords containing Stud Pal trademark words (such as "Stud Pal", "StudPal app") for paid PPC ads.</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <strong className="block text-slate-850 font-black mb-1">No Self-Referrals</strong>
                    <p>You are strictly prohibited from referring your own personal alternate accounts to receive illicit payouts or double promotional options.</p>
                  </div>
                </div>
              </section>

              {/* Rewards */}
              <section id="sec-rewards" className="space-y-4 border-t border-slate-100 pt-8 mt-8">
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black px-3 py-1 rounded-md uppercase tracking-wider font-mono">
                  Clause 6.0
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#1E0E3D] font-sans">REWARDS</h2>
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-600 font-medium">
                  You will earn reward commissions for successful student referrals leading directly to active paid plans. Rewards are subject to the terms outlined in this document. The current reward structure reward options are premium styled:
                </p>
                <div className="bg-gradient-to-r from-[#1E0E3D] to-indigo-950 text-white p-6 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 mt-2 shadow shadow-indigo-950/20">
                  <div className="text-left font-sans">
                    <span className="text-[10px] text-indigo-305 uppercase tracking-widest block font-black mb-0.5">CURRENT STRUCTURE</span>
                    <strong className="text-xl sm:text-2xl font-black text-amber-300 block font-sans">5% Commission Rate</strong>
                    <span className="text-xs text-indigo-200 mt-1 block">Paid out on every verified premium plan subscribed via your tracking link.</span>
                  </div>
                  <div className="text-xs bg-emerald-500 text-white font-extrabold px-3 py-1.5 rounded-xl uppercase tracking-wider whitespace-nowrap">
                    Active Direct Plan
                  </div>
                </div>
              </section>

              {/* Programme Duration */}
              <section id="sec-programme-duration" className="space-y-4 border-t border-slate-100 pt-8 mt-8">
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black px-3 py-1 rounded-md uppercase tracking-wider font-mono">
                  Clause 7.0
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#1E0E3D] font-sans">PROGRAMME DURATION</h2>
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-600 font-medium">
                  This Agreement remains in full effect until terminated by either party. Termination can be executed at-will with or without cause. You are only eligible to earn accumulated affiliate commissions while your account remains in good standing with the Programme parameters.
                </p>
              </section>

              {/* Payout Information */}
              <section id="sec-payout-information" className="space-y-4 border-t border-slate-100 pt-8 mt-8">
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black px-3 py-1 rounded-md uppercase tracking-wider font-mono">
                  Clause 8.0
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#1E0E3D] font-sans">PAYOUT INFORMATION</h2>
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-600 font-medium">
                  Affiliate payouts are subject to minimum balance thresholds and regulatory validation timelines. We support periodic payments disbursed via localized **bank transfer, PayPal, or CashApp**. You maintain full responsibility for securing and providing authentic billing and payout channels.
                </p>
              </section>

              {/* Confidentiality */}
              <section id="sec-confidentiality" className="space-y-4 border-t border-slate-100 pt-8 mt-8">
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black px-3 py-1 rounded-md uppercase tracking-wider font-mono">
                  Clause 9.0
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#1E0E3D] font-sans">CONFIDENTIALITY</h2>
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-600 font-medium">
                  You agree to maintain absolute confidentiality on all corporate and internal operational metrics related to Stud Pal's software development, academic projections, and corporate business models. You must not disclose any such data without explicit prior written consent.
                </p>
              </section>

              {/* Intellectual Property */}
              <section id="sec-intellectual-property" className="space-y-4 border-t border-slate-100 pt-8 mt-8">
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black px-3 py-1 rounded-md uppercase tracking-wider font-mono">
                  Clause 10.0
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#1E0E3D] font-sans">INTELLECTUAL PROPERTY</h2>
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-600 font-medium">
                  All logos, designs, copy vectors, and course assets are trademarks of Stud Pal. You are granted a limited, subjective, non-transferable, revocable license to utilize our marketing graphics solely for promoting referrals. Any unauthorized commercial trade or replication is strictly prohibited.
                </p>
              </section>

              {/* Content Contact */}
              <section id="sec-contact-us" className="space-y-4 border-t border-slate-100 pt-8 mt-8">
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black px-3 py-1 rounded-md uppercase tracking-wider font-mono">
                  Clause 11.0
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#1E0E3D] font-sans">CONTACT INFORMATION</h2>
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-600 font-medium">
                  If you have queries, concerns, or require clarifications regarding your current affiliate tier or payment processing timelines, please message our regulatory desk directly at:
                </p>
                <div className="bg-[#1E0E3D] text-white p-5 rounded-2xl flex items-center justify-between sm:max-w-md shadow-lg shadow-indigo-950/10">
                  <div className="font-sans text-xs flex flex-col justify-center text-left">
                    <span className="text-[10px] text-indigo-200 block uppercase font-bold tracking-wider">Affiliate Helpdesk</span>
                    <strong className="text-sm font-extrabold text-[#E05A36] select-all block mt-0.5">info@studpal.com</strong>
                  </div>
                  <span className="text-[10.5px] bg-white/10 text-white font-mono rounded-lg px-2.5 py-1 uppercase tracking-wider font-black">
                    Live Support
                  </span>
                </div>
              </section>

            </div>

          </div>
        </div>

        {/* Footer actions for absolute convenience */}
        <section className="bg-slate-50 border-t border-slate-200 py-12 px-6 text-center font-sans">
          <div className="max-w-md mx-auto space-y-4">
            <h4 className="text-base font-black text-[#1E0E3D] font-sans">Ready to promote Stud Pal?</h4>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">By clicking below, you accept all program clauses. Your referral code will remain live.</p>
            <button
              onClick={() => {
                setShowTncPage(false);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              className="bg-[#1E0E3D] hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm px-8 py-4 rounded-xl shadow-md transition cursor-pointer active:scale-[0.98]"
            >
              I Accept Terms, Go to Hub
            </button>
          </div>
        </section>

        {/* Standard Footer */}
        <footer className="bg-[#1E0E3D] text-[#8C90A6] py-14 px-6 md:px-12">
          <div className="max-w-7xl mx-auto text-center space-y-6">
            <div className="flex justify-center items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="h-12 w-24 flex items-center justify-center bg-white rounded-lg shadow-sm px-2">
                <StudPalLogo darkMode={darkMode} className="h-11 w-22 filter drop-shadow-[0_2px_8px_rgba(99,102,241,0.2)]" />
              </div>
              <div className="text-left font-sans">
                <span className="font-sans font-black text-white tracking-tight text-lg block font-sans">
                  STUDPAL
                </span>
                <span className="text-[9.5px] text-indigo-200/70 font-mono tracking-widest uppercase block leading-none font-extrabold">
                  StudPal AI
                </span>
              </div>
            </div>
            <p className="text-xs max-w-lg mx-auto leading-relaxed">
              Leading Artificial Intelligence Syllabus Helpers. Offline-First nationwide.
            </p>
            <div className="text-[10px] font-mono tracking-widest uppercase text-indigo-300">
              © 2026 StudPal Inc. All Rights Reserved.
            </div>
          </div>
        </footer>

      </div>
    );
  }

  if (showReferralPage) {
    const handleRegisterReferrer = (e: React.FormEvent) => {
      e.preventDefault();
      const randomId = Math.floor(Math.random() * 900) + 100;
      const formattedCode = (partnerName ? partnerName.trim().toUpperCase().replace(/\s+/g, '') : 'PARTNER') + randomId;
      setPartnerMockCode(formattedCode);
      setIsReferrerRegistered(true);
      setActivePartnerTab('dashboard');
      
      // Auto smooth scroll to tracking panel
      setTimeout(() => {
        const target = document.getElementById('partner-portal-section');
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    };

    const handleCopyReferralLink = () => {
      const link = `https://studpal.app/join?ref=${partnerMockCode || 'BLESSING472'}`;
      navigator.clipboard.writeText(link);
      setCopiedCodeSuccess(true);
      setTimeout(() => setCopiedCodeSuccess(false), 2500);
    };

    return (
      <div className="min-h-screen bg-slate-50 text-[#1E0E3D] font-sans antialiased" id="referral-portal-root">
        
        {/* Confetti & Golden Sparkles subtle graphic overlay */}
        <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
        


        {/* TOP DEDICATED NAVIGATION BAR */}
        <header className="sticky top-0 z-50 backdrop-blur-md bg-white/95 border-b border-slate-100 shadow-sm" id="referral-header">
          <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
            <button
              onClick={() => {
                setShowReferralPage(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group flex items-center space-x-2 text-xs font-black text-slate-700 hover:text-indigo-600 transition bg-slate-100 hover:bg-slate-200/60 px-4 py-2.5 rounded-xl cursor-pointer"
              id="back-to-landing-btn"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <span>Back to Home</span>
            </button>
            
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => {
              setShowReferralPage(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}>
              <div className="h-12 w-24 flex items-center justify-center">
                <StudPalLogo darkMode={darkMode} className="h-11 w-22 filter drop-shadow-[0_2px_8px_rgba(59,130,246,0.15)]" />
              </div>
              <div className="text-left">
                <span className="font-sans font-black text-slate-900 tracking-tight text-lg block font-sans">
                  STUD PAL
                </span>
                <span className="text-[9.5px] text-slate-400 font-mono tracking-widest uppercase block leading-none font-extrabold">
                  Stud Pal AI
                </span>
              </div>
            </div>

            <button
              onClick={() => onJoinGateway('student')}
              className="px-5 py-2.5 text-xs font-black text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer transition"
            >
              Start Learning
            </button>
          </div>
        </header>

        {/* HERO HEADER REGION (Splendid Left/Right distribution mirroring screenshot aesthetic details) */}
        <section className="relative overflow-hidden bg-white border-b border-slate-100 w-full p-0" id="referral-hero-section-container">
          <div className="w-full max-w-none mx-0 p-0">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 items-stretch w-full">
              
              {/* Left Column: Excited Celebrating Partner representation with a perfectly blending larger screen layout */}
              <div className="col-span-1 lg:col-span-7 xl:col-span-8 flex justify-center w-full relative bg-white min-h-[400px] sm:min-h-[500px] lg:min-h-0">
                <div className="relative w-full h-full flex items-center justify-center overflow-hidden" id="referral-page-hero-image-container">
                  <img
                    src="/src/assets/images/referral_hero_guy_1781315012992.jpg"
                    alt="Stud Pal Refer and Earn"
                    className="w-full h-full object-cover select-none transition-all duration-300"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Floating Notification Badge mimicking the uLesson video precisely */}
                  <div className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10 z-20 bg-white border border-slate-100/80 rounded-2xl py-3 px-4.5 flex items-center space-x-3 shadow-xl shadow-slate-200/60 animate-bounce">
                    <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-xl">
                      💵
                    </div>
                    <div className="text-left font-sans flex flex-col justify-center leading-tight">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Notification</span>
                      <span className="text-xs sm:text-sm font-black text-slate-900 tracking-tight">
                        You just earned <span className="text-emerald-600 font-black select-all">$20.00</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Copy metrics, Headers and CTAs with rich, luxurious, and responsive padding */}
              <div className="col-span-1 lg:col-span-5 xl:col-span-4 text-left flex flex-col justify-center p-8 sm:p-12 md:p-16 lg:p-20 xl:p-24 bg-slate-50/30 lg:bg-white">
                <span className="font-mono text-xs md:text-sm font-extrabold text-indigo-650 uppercase tracking-widest block mb-4">
                  Stud Pal Referral Programme
                </span>
                
                <h1 className="text-3xl sm:text-4.5xl md:text-5.5xl font-black text-[#1E0E3D] tracking-tight leading-tight font-sans">
                  Refer and Earn <br />
                  <span className="text-[#E05A36] select-all">up to $20</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-500 mt-6 leading-relaxed max-w-xl font-sans">
                  Recommend Stud Pal's academic AI syllabus trainer to peers, children, or classrooms, and earn a reward of up to $20 on every successful active subscription completed through your referral link.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row gap-4">
                  <a
                    href="#partner-portal-section"
                    onClick={() => {
                      setActivePartnerTab('signup');
                    }}
                    className="clay-btn-indigo text-center text-white font-extrabold text-sm sm:text-base px-8 py-4 rounded-xl shadow-lg active:scale-[0.98] transition-all cursor-pointer block sm:inline-block"
                  >
                    Start Earning
                  </a>
                  <a
                    href="#partner-portal-section"
                    onClick={() => {
                      if (isReferrerRegistered) {
                        setActivePartnerTab('dashboard');
                      } else {
                        setActivePartnerTab('login');
                      }
                    }}
                    className="clay-btn-white text-[#1E0E3D] text-center font-bold text-sm sm:text-base px-7 py-4 rounded-xl active:scale-[0.98] transition cursor-pointer block sm:inline-block"
                  >
                    Partner Login
                  </a>
                </div>

                <div className="mt-8 border-t border-slate-100 pt-6 flex items-center space-x-2 text-xs text-slate-400 font-semibold font-sans">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-50 animate-ping" />
                  <span>342 Active Referral Partners payout processed today</span>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* TIMELINE / CHECKLIST STEPS "How it works" */}
        <section className="py-20 px-6 md:px-12 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <span className="text-xs font-bold text-indigo-650 uppercase tracking-widest block mb-1 font-mono">Workflow Checklist</span>
              <h2 className="text-2.5xl sm:text-4xl font-extrabold text-[#1E0E3D] tracking-tight font-sans">How it works</h2>
              <div className="h-1.5 w-12 bg-[#E05A36] mx-auto mt-4 rounded-full" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Step 1 */}
              <div className="clay-card-indigo p-7 relative text-left transition-all duration-300 hover:scale-[1.03] hover:shadow-lg">
                <div className="w-12 h-12 rounded-2xl bg-white text-indigo-600 flex items-center justify-center font-black mb-6 shadow-sm">
                  <UserPlus className="h-5.5 w-5.5" />
                </div>
                <span className="absolute top-7 right-7 text-3xl font-black text-indigo-300/40 select-none">01</span>
                <h3 className="text-base font-black text-indigo-950 mb-3 font-sans">Sign Up</h3>
                <p className="text-xs text-indigo-900/80 leading-relaxed font-sans">
                  Get started with the Stud Pal Referral Programme by creating your portal partner account below.
                </p>
              </div>

              {/* Step 2 */}
              <div className="clay-card-blue p-7 relative text-left transition-all duration-300 hover:scale-[1.03] hover:shadow-lg">
                <div className="w-12 h-12 rounded-2xl bg-white text-blue-600 flex items-center justify-center font-black mb-6 shadow-sm">
                  <Link className="h-5.5 w-5.5" />
                </div>
                <span className="absolute top-7 right-7 text-3xl font-black text-blue-300/40 select-none">02</span>
                <h3 className="text-base font-black text-blue-950 mb-3 font-sans">Unique Code</h3>
                <p className="text-xs text-blue-900/80 leading-relaxed font-sans">
                  Get a custom referral code and tracking URL from the dashboard that's uniquely mapped to you.
                </p>
              </div>

              {/* Step 3 */}
              <div className="clay-card-amber p-7 relative text-left transition-all duration-300 hover:scale-[1.03] hover:shadow-lg">
                <div className="w-12 h-12 rounded-2xl bg-white text-amber-600 flex items-center justify-center font-black mb-6 shadow-sm">
                  <Share2 className="h-5.5 w-5.5" />
                </div>
                <span className="absolute top-7 right-7 text-3xl font-black text-amber-300/40 select-none">03</span>
                <h3 className="text-base font-black text-amber-950 mb-3 font-sans">Spread the Word</h3>
                <p className="text-xs text-amber-900/80 leading-relaxed font-sans">
                  Promote Stud Pal to learners, parents, schools, and tutoring networks with your custom code link.
                </p>
              </div>

              {/* Step 4 */}
              <div className="clay-card-emerald p-7 relative text-left transition-all duration-300 hover:scale-[1.03] hover:shadow-lg">
                <div className="w-12 h-12 rounded-2xl bg-white text-emerald-600 flex items-center justify-center font-black mb-6 shadow-sm">
                  <DollarSign className="h-5.5 w-5.5" />
                </div>
                <span className="absolute top-7 right-7 text-3xl font-black text-emerald-300/40 select-none">04</span>
                <h3 className="text-base font-black text-emerald-950 mb-3 font-sans">Earn Rewards</h3>
                <p className="text-xs text-emerald-900/80 leading-relaxed font-sans">
                  Earn 5% for every successful active subscriber who registers through your code. Clear and passive.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* WHO CAN REGISTER? SECTION (as specified in interactive image format) */}
        <section className="py-20 px-6 md:px-12 bg-gradient-to-b from-slate-50 to-indigo-50/35" id="who-can-register-section">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-14 md:mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1E0E3D] tracking-tight font-sans">
                Who can register?
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
              {/* Card 1: Students */}
              <div className="group flex flex-col items-center">
                <div className="w-full aspect-square p-4 clay-card-white overflow-hidden transition-all duration-300 hover:scale-[1.03] hover:rotate-1">
                  <img
                    src="/src/assets/images/students_role_image_1781319491946.jpg"
                    alt="Students"
                    className="w-full h-full object-cover rounded-2xl select-none"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h3 className="text-lg sm:text-xl font-black text-[#1E0E3D] tracking-tight mt-5 text-center transition-colors duration-250 group-hover:text-indigo-650">
                  Students
                </h3>
              </div>

              {/* Card 2: Education and Tech Enthusiasts */}
              <div className="group flex flex-col items-center">
                <div className="w-full aspect-square p-4 clay-card-white overflow-hidden transition-all duration-300 hover:scale-[1.03] hover:-rotate-1">
                  <img
                    src="/src/assets/images/tech_enthusiast_image_1781319106510.jpg"
                    alt="Education and Tech Enthusiasts"
                    className="w-full h-full object-cover rounded-2xl select-none"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h3 className="text-lg sm:text-xl font-black text-[#1E0E3D] tracking-tight mt-5 text-center transition-colors duration-250 group-hover:text-indigo-650 max-w-[240px]">
                  Education and Tech Enthusiasts
                </h3>
              </div>

              {/* Card 3: Influencers */}
              <div className="group flex flex-col items-center">
                <div className="w-full aspect-square p-4 clay-card-white overflow-hidden transition-all duration-300 hover:scale-[1.03] hover:rotate-1">
                  <img
                    src="/src/assets/images/influencer_stream_image_1781319117517.jpg"
                    alt="Influencers"
                    className="w-full h-full object-cover rounded-2xl select-none"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h3 className="text-lg sm:text-xl font-black text-[#1E0E3D] tracking-tight mt-5 text-center transition-colors duration-250 group-hover:text-indigo-650">
                  Influencers
                </h3>
              </div>

              {/* Card 4: Parents */}
              <div className="group flex flex-col items-center">
                <div className="w-full aspect-square p-4 clay-card-white overflow-hidden transition-all duration-300 hover:scale-[1.03] hover:-rotate-1">
                  <img
                    src="/src/assets/images/parents_role_image_1781319511453.jpg"
                    alt="Parents"
                    className="w-full h-full object-cover rounded-2xl select-none"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h3 className="text-lg sm:text-xl font-black text-[#1E0E3D] tracking-tight mt-5 text-center transition-colors duration-250 group-hover:text-indigo-650">
                  Parents
                </h3>
              </div>
            </div>
          </div>
        </section>

        {/* RECRUITMENT AND INTERACTIVE FORM AND USER LEDGER REGION */}
        <section className="py-20 px-6 md:px-12 bg-white" id="partner-portal-section">
          <div className="max-w-6xl mx-auto space-y-20">
            
            {/* Top Promo Row containing the exact Image and Heading/CTAs */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-16 items-center">
              
              {/* Left Column: Image of Afro woman and man pointing/smiling at phone */}
              <div className="col-span-1 md:col-span-6 flex justify-center w-full">
                <div className="relative w-full max-w-sm sm:max-w-md md:max-w-full aspect-[4/3] sm:aspect-square md:aspect-[5/4] rounded-[32px] sm:rounded-[40px] overflow-hidden shadow-2xl shadow-indigo-100/30 ring-1 ring-slate-100">
                  <img
                    src="/src/assets/images/referring_partners_excited_1781316605695.jpg"
                    alt="Stud Pal Referring Partners excited"
                    className="w-full h-full object-cover select-none"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              {/* Right Column: Title, Subtitle and Start Earning Button */}
              <div className="col-span-1 md:col-span-6 text-left flex flex-col justify-center">
                <h2 className="text-3xl sm:text-4.5xl lg:text-5.5xl font-black text-[#1E0E3D] tracking-tight leading-[1.125] font-sans">
                  Start referring,<br />
                  Start earning!
                </h2>

                <p className="text-[#5D5370]/90 text-sm sm:text-base mt-6 leading-relaxed max-w-md font-sans font-medium">
                  Join the Stud Pal Referral Programme today and be a part of the educational revolution!
                </p>

                <div className="mt-8">
                  <button
                    onClick={() => {
                      setShowPortalContent(true);
                      setTimeout(() => {
                        const target = document.getElementById('interactive-portal-anchor');
                        if (target) {
                          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                      }, 100);
                    }}
                    className="clay-btn-indigo text-white font-extrabold text-sm sm:text-base px-9 py-4 rounded-2xl cursor-pointer inline-flex items-center space-x-2"
                  >
                    <span>Start Earning</span>
                  </button>
                </div>
              </div>

            </div>

            {/* Bottom Row - Terms and Conditions */}
            <div className="pt-10 border-t border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="col-span-1 md:col-span-5 text-left">
                <h3 className="text-xl sm:text-2xl font-black text-[#1E0E3D] font-sans">
                  Terms and Conditions
                </h3>
              </div>
              <div className="col-span-1 md:col-span-7 text-left font-sans">
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-sans font-medium">
                  Earn 5% for every successful active subscriber who registers through your code. Clear and passive.
                </p>
                <button
                  onClick={() => {
                    setShowTncPage(true);
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                  className="text-[#E05A36] text-xs sm:text-sm font-extrabold hover:underline inline-block mt-2 transition cursor-pointer"
                >
                  View T&C in Detail
                </button>
              </div>
            </div>

            {/* EXPANDABLE INTERACTIVE PARTNER PORTAL (Revealed smoothly on click) */}
            {showPortalContent && (
              <div className="pt-12 border-t border-slate-100 animate-fade-in text-center" id="interactive-portal-anchor">
                <div className="max-w-4xl mx-auto">
                  <div className="text-center mb-10">
                    <span className="text-xs font-bold text-[#E05A36] font-mono tracking-wider uppercase block mb-1">Interactive Portal</span>
                    <h4 className="text-2.5xl sm:text-3.5xl font-black text-[#1E0E3D]">Referral Affiliate Portal</h4>
                    <p className="text-xs sm:text-sm text-slate-500 mt-2 font-sans max-w-lg mx-auto leading-relaxed">
                      Connect and activate your credentials. Access ready-to-copy marketing materials, check status logs, and execute cashouts.
                    </p>
                  </div>

                  {/* Portal Tab Triggers */}
                  <div className="flex border-b border-slate-100 mb-10 max-w-md mx-auto justify-center font-sans text-xs">
                    <button
                      type="button"
                      onClick={() => setActivePartnerTab('signup')}
                      className={`py-3 px-6 font-bold transition-all relative ${
                        activePartnerTab === 'signup' ? 'text-indigo-600 border-b-2 border-indigo-600 font-extrabold' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      1. Register Partner
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (isReferrerRegistered) {
                          setActivePartnerTab('dashboard');
                        } else {
                          setActivePartnerTab('login');
                        }
                      }}
                      className={`py-3 px-6 font-bold transition-all relative ${
                        activePartnerTab === 'login' || activePartnerTab === 'dashboard' ? 'text-indigo-600 border-b-2 border-indigo-600 font-extrabold' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {isReferrerRegistered ? '2. Live Dashboard 🔑' : '2. Partner Login'}
                    </button>
                  </div>

                  {/* PORTAL TAB: SIGNUP AFFILIATE */}
                  {activePartnerTab === 'signup' && (
                    <div className="clay-card-white p-6 md:p-10 text-left max-w-xl mx-auto">
                      <h3 className="text-base sm:text-lg font-black text-[#1E0E3D] mb-2 flex items-center font-sans">
                        <UserPlus className="h-5 w-5 mr-2 text-indigo-600" />
                        Create Your Free Affiliate Account
                      </h3>
                      <p className="text-xs text-slate-500 leading-normal mb-8 font-sans">
                        Provide your profile coordinates to generate specialized billing parameters and a live dashboard tracking code immediately.
                      </p>

                      <form onSubmit={handleRegisterReferrer} className="space-y-4 font-sans text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="font-extrabold text-slate-705 block mb-1">Full Name</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Blessing Williams"
                              value={partnerName}
                              onChange={(e) => setPartnerName(e.target.value)}
                              className="w-full clay-input p-3 rounded-xl focus:outline-none font-sans"
                            />
                          </div>
                          <div>
                            <label className="font-extrabold text-slate-705 block mb-1">Email Address</label>
                            <input
                              type="email"
                              required
                              placeholder="blessing@example.com"
                              value={partnerEmail}
                              onChange={(e) => setPartnerEmail(e.target.value)}
                              className="w-full clay-input p-3 rounded-xl focus:outline-none font-sans"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="font-extrabold text-slate-705 block mb-1">Phone Number</label>
                            <input
                              type="tel"
                              required
                              placeholder="+1 (555)..."
                              value={partnerPhone}
                              onChange={(e) => setPartnerPhone(e.target.value)}
                              className="w-full clay-input p-3 rounded-xl focus:outline-none font-sans"
                            />
                          </div>
                          <div>
                            <label className="font-extrabold text-slate-705 block mb-1">Referral Audience Focus</label>
                            <select
                              value={partnerAudience}
                              onChange={(e) => setPartnerAudience(e.target.value)}
                              className="w-full clay-input p-3 rounded-xl focus:outline-none font-sans font-semibold text-slate-700 cursor-pointer"
                            >
                              <option value="Primary & Secondary Students">Primary & Secondary Students</option>
                              <option value="Parents & Guardians">Parents & Guardians</option>
                              <option value="Teachers & Classrooms">Teachers & Classrooms</option>
                              <option value="Social Media Followers">Social Media Influencers</option>
                              <option value="Community Tutorials">Offline Tutorial Academies</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="font-extrabold text-slate-705 block mb-1.5">Desired Payout Channel</label>
                          <div className="grid grid-cols-3 gap-3">
                            {['PayPal', 'CashApp', 'Bank Account'].map((method) => (
                              <button
                                key={method}
                                type="button"
                                onClick={() => setPartnerPayoutMethod(method)}
                                className={`p-3 rounded-xl text-center transition font-extrabold block w-full text-xs cursor-pointer ${
                                  partnerPayoutMethod === method ? 'clay-btn-indigo text-white' : 'clay-btn-white text-slate-600'
                                }`}
                              >
                                {method}
                              </button>
                            ))}
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full clay-btn-indigo text-white font-extrabold py-4 rounded-xl shadow-lg mt-6 cursor-pointer text-sm font-sans"
                        >
                          Generate My Referral Code & Link
                        </button>
                      </form>
                    </div>
                  )}

                  {/* PORTAL TAB: LOGIN SEGMENT */}
                  {activePartnerTab === 'login' && !isReferrerRegistered && (
                    <div className="clay-card-white p-6 md:p-10 text-left max-w-md mx-auto">
                      <h3 className="text-base sm:text-lg font-black text-[#1E0E3D] mb-1 font-sans">Partner Portal Login</h3>
                      <p className="text-xs text-slate-500 leading-normal mb-6 font-sans">
                        Enter your registered affiliate details to check live performance metrics.
                      </p>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          setPartnerName('Blessing Williams');
                          setPartnerEmail('blessing@example.com');
                          setPartnerMockCode('BLESSING472');
                          setIsReferrerRegistered(true);
                          setActivePartnerTab('dashboard');
                        }}
                        className="space-y-4 font-sans text-xs"
                      >
                        <div>
                          <label className="font-extrabold text-slate-700 block mb-1">Registered Email Address</label>
                          <input
                            type="email"
                            required
                            placeholder="adeyemi@example.com"
                            className="w-full clay-input p-3 rounded-xl focus:outline-none font-sans"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full clay-btn-indigo text-white font-extrabold py-3.5 rounded-xl cursor-pointer text-xs font-sans mt-2"
                        >
                          Enter My Live Dashboard
                        </button>
                      </form>
                    </div>
                  )}

                  {/* PORTAL TAB: LIVE DASHBOARD ACTIVE ACCESS */}
                  {((activePartnerTab === 'dashboard' || activePartnerTab === 'login') && isReferrerRegistered) && (
                    <div className="space-y-8 text-left animate-fade-in">
                      
                      {/* Stats Header Card */}
                      <div className="clay-card-dark-indigo text-white p-6 md:p-8 relative overflow-hidden shadow-xl">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
                        
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10 font-sans">
                          <div>
                            <span className="font-mono text-[9px] uppercase tracking-widest text-indigo-350 font-black block">Live Partner Workspace</span>
                            <h3 className="text-lg sm:text-xl font-black mt-1">Hello, {partnerName || 'Blessing Williams'}!</h3>
                            <p className="text-xs text-indigo-200/80 mt-1 font-sans">Tracking Code: <span className="font-mono font-bold text-amber-300 select-all font-sans">{partnerMockCode || 'BLESSING472'}</span></p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsReferrerRegistered(false);
                              setActivePartnerTab('signup');
                            }}
                            className="text-[10px] font-bold text-indigo-250 hover:text-white bg-white/10 hover:bg-white/20 px-3.5 py-1.8 rounded-xl transition cursor-pointer"
                          >
                            Sign Out Portal
                          </button>
                        </div>

                        {/* Micro dashboard layout grid metrics */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/10 font-sans text-xs">
                          <div>
                            <span className="text-indigo-200 block text-[10px] sm:text-xs">Total Earnings</span>
                            <strong className="text-xl sm:text-2.5xl text-emerald-400 font-extrabold tracking-tight mt-1 block font-sans">$40.00</strong>
                          </div>
                          <div>
                            <span className="text-indigo-200 block text-[10px] sm:text-xs font-sans">Active Referrals</span>
                            <strong className="text-xl sm:text-2.5xl font-extrabold tracking-tight mt-1 block font-sans">2 Students</strong>
                          </div>
                          <div>
                            <span className="text-indigo-200 block text-[10px] sm:text-xs">Pending Invites</span>
                            <strong className="text-xl sm:text-2.5xl font-extrabold mt-1 block text-amber-300 font-sans">4 Accounts</strong>
                          </div>
                          <div>
                            <span className="text-indigo-200 block text-[10px] sm:text-xs font-sans">Link Clicks</span>
                            <strong className="text-xl sm:text-2.5xl font-extrabold mt-1 block font-sans">15 Visits</strong>
                          </div>
                        </div>
                      </div>

                      {/* Copiable active URL */}
                      <div className="clay-card-white p-6 text-left">
                        <h4 className="text-sm font-black text-[#1E0E3D]">Your Personal Tracking Link</h4>
                        <p className="text-xs text-slate-400 mb-4 font-sans mt-0.5">Share this customized address. Once they purchase their priority syllabus subscription, you get $20 directly paid out.</p>
                        
                        <div className="flex flex-col sm:flex-row gap-3">
                          <input
                            type="text"
                            className="flex-1 clay-input p-4 text-xs font-mono text-indigo-650 font-semibold focus:outline-none select-all"
                            readOnly
                            value={`https://studpal.app/join?ref=${partnerMockCode || 'BLESSING472'}`}
                          />
                          <button
                            type="button"
                            onClick={handleCopyReferralLink}
                            className={`px-6 py-3 px-4 text-xs font-bold rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 shrink-0 cursor-pointer ${
                              copiedCodeSuccess ? 'clay-btn-emerald text-white' : 'clay-btn-indigo text-white'
                            }`}
                          >
                            {copiedCodeSuccess ? (
                              <>
                                <Check className="h-4 w-4 text-white" />
                                <span>Copied Info!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-4 w-4 text-white" />
                                <span>Copy Tracking Link</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Ledger listing referrals database */}
                      <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
                        <div className="bg-slate-50/50 py-4 px-6 border-b border-secondary/10 flex justify-between items-center font-sans">
                          <h4 className="text-sm font-black text-[#1E0E3D]">Referred Learners Ledger</h4>
                          <span className="text-[10px] bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded font-mono uppercase tracking-widest leading-none">Auto Update</span>
                        </div>

                        <div className="divide-y divide-slate-100 text-xs font-sans">
                          {/* Item 1 */}
                          <div className="p-4.5 flex justify-between items-center">
                            <div className="text-left">
                              <strong className="text-slate-800 font-black block text-xs font-sans">Olanrewaju Cole</strong>
                              <span className="text-[10px] text-slate-400 block font-sans">Channel: WhatsApp Promo • Registered: June 12, 2026</span>
                            </div>
                            <div className="text-right font-sans">
                              <span className="text-emerald-600 font-black block text-xs">+$20.00 Payout</span>
                              <span className="inline-flex items-center space-x-1 font-semibold text-[9px] bg-emerald-50 text-emerald-600 border border-emerald-100 px-1.5 py-0.2 rounded-full mt-0.5">
                                Approved
                              </span>
                            </div>
                          </div>

                          {/* Item 2 */}
                          <div className="p-4.5 flex justify-between items-center">
                            <div className="text-left">
                              <strong className="text-slate-800 font-black block text-xs font-sans font-sans">Amadi Johnson</strong>
                              <span className="text-[10px] text-slate-400 block font-sans">Channel: Direct Email • Registered: June 10, 2026</span>
                            </div>
                            <div className="text-right flex flex-col items-end">
                              <span className="text-emerald-600 font-black block text-xs font-sans">+$20.00 Payout</span>
                              <span className="inline-flex items-center space-x-1 font-semibold text-[9px] bg-emerald-50 text-emerald-600 border border-emerald-100 px-1.5 py-0.2 rounded-full mt-0.5">
                                Approved
                              </span>
                            </div>
                          </div>

                          {/* Pending Item */}
                          <div className="p-4.5 flex justify-between items-center">
                            <div className="text-left font-sans">
                              <strong className="text-slate-800 font-black block text-xs font-sans">Tobe Chima</strong>
                              <span className="text-[10px] text-slate-400 block font-sans">Channel: Facebook Group • Registered: June 09, 2026</span>
                            </div>
                            <div className="text-right flex flex-col items-end">
                              <span className="text-slate-400 font-semibold block text-xs">$0.00 (Free User)</span>
                              <span className="inline-flex items-center space-x-1 text-[9px] bg-slate-100 border border-slate-200 text-slate-500 px-1.5 py-0.2 rounded-full mt-0.5 font-sans">
                                Pending Sub
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Instant dynamic simulator */}
                      <div className="bg-violet-50/70 border border-violet-100 p-5 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 font-sans text-xs">
                        <div className="text-left font-sans">
                          <strong className="block text-violet-950 font-bold">Simulator: Test Your Referral Connection</strong>
                          <span className="text-violet-600 text-[11.5px] block mt-0.5 leading-normal">Fires a simulated sub request under your affiliate metrics to test immediate payout logic.</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            alert("Referred student subscription success verified! +$20.00 has been added to your payout pipeline. Look at your live Balance scorecard!");
                          }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-5 rounded-xl cursor-pointer transition shrink-0 self-start sm:self-center font-sans text-xs"
                        >
                          Simulate Join Notification
                        </button>
                      </div>

                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

          {/* Premium Terms & Conditions Interactive Modal Overlay */}
          {showTncModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
              <div className="bg-white rounded-3xl p-6 md:p-10 max-w-lg w-full shadow-2xl border border-slate-100 relative text-left font-sans">
                <button
                  type="button"
                  onClick={() => setShowTncModal(false)}
                  className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center font-bold text-xs cursor-pointer transition"
                >
                  ✕
                </button>
                <span className="text-[10px] text-indigo-600 uppercase tracking-wider font-extrabold font-mono block mb-1">Stud Pal Legal</span>
                <h3 className="text-xl sm:text-2xl font-black text-[#1E0E3D] mb-6">Referral Terms & Conditions</h3>
                
                <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed max-h-[350px] overflow-y-auto pr-2">
                  <div className="border-l-2 border-indigo-500 pl-3.5">
                    <strong className="text-[#1E0E3D] font-bold block mb-1">1. Referral Qualification</strong>
                    <p>Referral credits are exclusively validated when a unique referee accesses Stud Pal using your tracking link or code and subsequently registers for an active premium subscription plan.</p>
                  </div>
                  <div className="border-l-2 border-[#E05A36] pl-3.5">
                    <strong className="text-[#1E0E3D] font-bold block mb-1">2. Payout Disbursals</strong>
                    <p>Qualifying payouts of up to $20.00 are queued automatically and distributed twice every calendar month (on the 1st and 15th). Supported channels include PayPal, CashApp, and direct local bank transfer.</p>
                  </div>
                  <div className="border-l-2 border-emerald-500 pl-3.5">
                    <strong className="text-[#1E0E3D] font-bold block mb-1">3. Referee Incentives</strong>
                    <p>Every student joining through a verified partner link receives an immediate 10% discount on their selected academic syllabus activation options.</p>
                  </div>
                  <div className="border-l-2 border-slate-400 pl-3.5">
                    <strong className="text-[#1E0E3D] font-bold block mb-1">4. Absolute Anti-Spam Policy</strong>
                    <p>Stud Pal reserves the absolute right to suspend and permanently lock any portal affiliate accounts engaging in self-referrals, misleading information, or automated bulk spam. Respect the educational mission!</p>
                  </div>
                </div>

                <div className="mt-8 border-t border-slate-100 pt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowTncModal(false)}
                    className="bg-[#1E0E3D] hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm px-6 py-3 rounded-xl transition cursor-pointer"
                  >
                    I Understand & Agree
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* QUESTIONS AND ANSWERS ACCORDION */}
        <section className="py-20 px-6 md:px-12 bg-slate-50">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E0E3D] text-center mb-10 font-sans">Referral Questions & Answers</h2>
            
            <div className="space-y-4">
              {[
                {
                  q: "When are referral earnings paid out?",
                  a: "All tracked commissions are disbursed on the 1st and 15th of every month. Payments are sent directly to your configured payout option (PayPal, CashApp, or direct bank wire)."
                },
                {
                  q: "Is there a limit to how many students I can refer?",
                  a: "No! There are absolutely no limits on the number of learners you can introduce. You will continue to earn up to $20 for every primary or secondary school subscriber who joins."
                },
                {
                  q: "Do the students I refer receive any special discount?",
                  a: "Yes! Any student who utilizes your tracking link or enters your unique affiliate code automatically receives a 10% discount on their first subscription activation."
                },
                {
                  q: "How does Stud Pal attribute my referred traffic?",
                  a: "We deploy highly resilient tracking cookies with 60-day longevity. Any registration or purchase that originates from your link in this frame is automatically credited to your ledger."
                }
              ].map((faq, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                  <button
                    onClick={() => setOpenReferralFaq(openReferralFaq === idx ? null : idx)}
                    className="w-full p-5 font-black text-slate-800 text-xs sm:text-sm flex justify-between items-center cursor-pointer select-none text-left bg-white hover:bg-slate-50/50 transition duration-150"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`h-4 w-4 text-slate-400 stroke-[2.5] transition-transform duration-200 ${openReferralFaq === idx ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {openReferralFaq === idx && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="px-5 pb-5 pt-1 text-slate-500 text-xs leading-relaxed font-sans text-left border-t border-slate-50">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="bg-[#1E0E3D] text-[#8C90A6] py-14 px-6 md:px-12">
          <div className="max-w-7xl mx-auto text-center space-y-6">
            <div className="flex justify-center items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="h-12 w-24 flex items-center justify-center bg-white rounded-lg shadow-sm px-2">
                <StudPalLogo darkMode={darkMode} className="h-11 w-22 filter drop-shadow-[0_2px_8px_rgba(99,102,241,0.2)]" />
              </div>
              <div className="text-left font-sans">
                <span className="font-sans font-black text-white tracking-tight text-lg block font-sans">
                  STUDPAL
                </span>
                <span className="text-[9.5px] text-indigo-200/70 font-mono tracking-widest uppercase block leading-none font-extrabold">
                  StudPal AI
                </span>
              </div>
            </div>
            <p className="text-xs max-w-lg mx-auto leading-relaxed font-sans">
              Connect primary and secondary school learners with advanced artificial intelligence syllabus helpers. Built offline-first, trusted nationwide.
            </p>
            <div className="text-[10px] font-mono tracking-widest uppercase text-indigo-300">
              © 2026 StudPal Inc. All Rights Reserved.
            </div>
          </div>
        </footer>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-indigo-100 selection:text-indigo-900" id="landing-page-root">
      
      {/* 1. TOP ANNOUNCEMENT BAR */}

      {/* 2. NAVIGATION BAR */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/90 border-b border-slate-100 shadow-sm" id="landing-header">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="h-12 w-24 flex items-center justify-center">
              <StudPalLogo darkMode={darkMode} className="h-11 w-22 filter drop-shadow-[0_2px_8px_rgba(59,130,246,0.15)]" />
            </div>
            <div className="text-left">
              <span className="font-sans font-black text-slate-900 tracking-tight text-lg block font-sans">
                STUDPAL
              </span>
              <span className="text-[9.5px] text-slate-400 font-mono tracking-widest uppercase block leading-none font-extrabold">
                StudPal AI
              </span>
            </div>
          </div>

          {/* Links assigned to the most important sections on the landing page */}
          <nav className="hidden md:flex items-center space-x-4 lg:space-x-6 text-xs font-bold text-slate-650">
            <a href="#hero" className="hover:text-blue-600 transition font-sans py-1">Home</a>
            <a href="#courses" className="hover:text-blue-600 transition font-sans py-1">Features</a>
            <a href="#diagnostics-fail" className="hover:text-blue-600 transition font-sans py-1">Roadblocks</a>
            <a href="#learner-testimonials" className="hover:text-blue-600 transition font-sans py-1">Testimonials</a>
            <a href="#referral-program" className="hover:text-blue-600 transition font-sans py-1">Referrals</a>
            <a href="#pricing-grid" className="hover:text-blue-600 transition font-sans py-1">Pricing</a>
            <a href="#contact-faq" className="hover:text-blue-600 transition font-sans py-1">FAQ</a>
          </nav>

          {/* Search Bar Icon & Gateway Button Action */}
          <div className="flex items-center space-x-4">
            {setDarkMode && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer transition-colors"
                title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                id="landing-theme-toggle"
              >
                {darkMode ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5 text-indigo-600" />}
              </motion.button>
            )}
            <button
              onClick={() => onJoinGateway()}
              className="text-slate-700 hover:text-slate-900 font-sans font-semibold text-xs sm:text-sm px-3 py-1.5 cursor-pointer transition-all"
            >
              Log in
            </button>
            <motion.button
              whileTap={{ scale: 0.985 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              onClick={() => onJoinGateway()}
              className="clay-btn-indigo px-5 py-2.5 text-xs font-black text-white cursor-pointer flex items-center space-x-1.5"
            >
              <span>Start Now</span>
              <ArrowRight className="h-3.5 w-3.5 text-white" />
            </motion.button>
          </div>
        </div>
      </header>

      {/* 3. HERO SEGMENT (Light themed, clean, gorgeous matching the user screenshot exactly) */}
      <section className="relative bg-gradient-to-b from-[#FAF9FD] via-white to-[#F5F4FA] overflow-hidden py-20 md:py-28 px-6 border-b border-indigo-100" id="hero">
        
        {/* Soft background light blooms for a premium aesthetic */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-72 h-72 rounded-full bg-indigo-200/15 blur-3xl pointer-events-none" />
        <div className="absolute top-1/4 right-0 w-80 h-80 rounded-full bg-violet-200/15 blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto relative z-10 text-center">
          
          {/* Centered Pill Badge */}
          <motion.div 
            initial={{ opacity: 0, y: -15, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 100, delay: 0.1 }}
            whileHover={{ scale: 1.04 }}
            className="inline-flex items-center space-x-1.5 clay-badge-indigo px-4 py-2 font-black transition duration-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-500 animate-pulse" />
            <span>AI-Powered Learning Platform</span>
          </motion.div>

          {/* Massively Bold Title */}
          <motion.h1 
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            className="text-4xl sm:text-5xl md:text-[64px] font-black text-slate-900 tracking-tight leading-[1.08] mt-8 mb-6"
          >
            Crush Every Exam <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600">
              with AI Precision
            </span>
          </motion.h1>

          {/* Centered Descriptive Paragraph */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="text-slate-500 text-xs sm:text-sm md:text-base max-w-2xl mx-auto leading-relaxed tracking-normal font-sans mb-10"
          >
            Track what you know, identify what you don't, and let AI guide you to exam success. The operating system for your academic journey.
          </motion.p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.button
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 100, delay: 0.5 }}
              whileHover={{ 
                y: -6, 
                scale: 1.05,
                transition: { type: "spring", stiffness: 450, damping: 12 }
              }}
              whileTap={{ scale: 0.985 }}
              onClick={() => onJoinGateway('student')}
              className="w-full sm:w-auto clay-btn-indigo px-8 py-4 text-xs sm:text-sm font-black text-white cursor-pointer flex items-center justify-center space-x-2"
            >
              <span>Start Passing Now</span>
              <ArrowRight className="h-4 w-4 text-white" />
            </motion.button>
          </div>

          {/* Centered Stats / Metrics Row matching image precisely (75K+, 150K+, 95%) with elegant vertical dividers */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.65 }}
            className="grid grid-cols-3 max-w-4xl mx-auto divide-x divide-slate-200 pt-16 mt-16"
          >
            {/* Stat 1 */}
            <motion.div 
              whileHover={{ y: -4, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="cursor-default px-4 flex flex-col items-center justify-center text-center"
            >
              <span className="block text-4xl md:text-[54px] font-black text-slate-900 tracking-tight leading-none">92%</span>
              <span className="block text-xs sm:text-sm text-slate-500 font-medium tracking-normal mt-3 leading-tight max-w-[150px]">
                Students Improved<br />Their Grades
              </span>
            </motion.div>
            
            {/* Stat 2 */}
            <motion.div 
              whileHover={{ y: -4, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="cursor-default px-4 flex flex-col items-center justify-center"
            >
              <span className="block text-4xl md:text-[54px] font-black text-slate-900 tracking-tight leading-none">150K+</span>
              <span className="block text-xs sm:text-sm text-slate-500 font-medium tracking-normal mt-3 leading-tight">Practice Questions Solved</span>
            </motion.div>
            
            {/* Stat 3 */}
            <motion.div 
              whileHover={{ y: -4, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="cursor-default px-4 flex flex-col items-center justify-center"
            >
              <span className="block text-4xl md:text-[54px] font-black text-slate-900 tracking-tight leading-none">95%</span>
              <span className="block text-xs sm:text-sm text-slate-500 font-medium tracking-normal mt-3 leading-tight">Exam Pass Rate</span>
            </motion.div>
          </motion.div>

        </div>
      </section>

      {/* 4. ALL THE EXAMS SLIDER BANNER (Mini auto scroll version matching the user video - Reduced height & original logo images) */}
      <section className="bg-slate-50/40 border-b border-slate-100 py-8 md:py-10 px-6 overflow-hidden" id="partners">
        <div className="max-w-7xl mx-auto text-center relative">
          
          {/* Section title matching the exact user video text but tighter */}
          <div className="text-center mb-6 max-w-xl mx-auto">
            <h2 className="text-lg md:text-2xl font-black text-[#1E0E3D] tracking-tight leading-tight">
              All the exams you need to prepare for in one place
            </h2>
          </div>

          {/* Desktop View Cards - 3 contiguous items visible at a time - Super tight styling */}
          <div className="hidden md:grid grid-cols-3 gap-5 items-stretch min-h-[160px] mb-4">
            <AnimatePresence mode="wait">
              {[
                examSlides[activeExamIndex % 6],
                examSlides[(activeExamIndex + 1) % 6],
                examSlides[(activeExamIndex + 2) % 6]
              ].map((slide, i) => {
                const colors = [
                  {
                    cardBg: "clay-card-indigo",
                    textClass: "text-indigo-900/80",
                    titleClass: "text-indigo-950"
                  },
                  {
                    cardBg: "clay-card-blue",
                    textClass: "text-blue-900/80",
                    titleClass: "text-blue-950"
                  },
                  {
                    cardBg: "clay-card-amber",
                    textClass: "text-amber-900/80",
                    titleClass: "text-amber-950"
                  },
                  {
                    cardBg: "clay-card-emerald",
                    textClass: "text-emerald-900/80",
                    titleClass: "text-emerald-950"
                  }
                ];
                const theme = colors[(activeExamIndex + i) % colors.length];
                return (
                  <motion.div
                    key={`${slide.abbrev}-${activeExamIndex}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.4, delay: i * 0.05, ease: "easeOut" }}
                    className={`${theme.cardBg} p-4 md:p-5 hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center justify-between`}
                  >
                    <div className="flex flex-col items-center w-full">
                      {/* Logo Icon of the exam using ExamLogo helper */}
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white mb-3 p-1.5 shadow-sm shrink-0 overflow-hidden">
                        <ExamLogo logoType={slide.logoType} className="max-w-full max-h-full" />
                      </div>
                      <h3 className={`text-sm md:text-base font-black ${theme.titleClass} line-clamp-1`}>
                        {slide.title}
                      </h3>
                      <p className={`text-[11px] sm:text-xs ${theme.textClass} mt-2 leading-relaxed font-semibold line-clamp-2`}>
                        {slide.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Mobile View Card - 1 item visible at a time - Tight styling */}
          <div className="block md:hidden min-h-[135px] mb-3">
            <AnimatePresence mode="wait">
              {[examSlides[activeExamIndex % 6]].map((slide) => {
                const colors = [
                  {
                    cardBg: "clay-card-indigo",
                    textClass: "text-indigo-900/80",
                    titleClass: "text-indigo-950"
                  },
                  {
                    cardBg: "clay-card-blue",
                    textClass: "text-blue-900/80",
                    titleClass: "text-blue-950"
                  },
                  {
                    cardBg: "clay-card-amber",
                    textClass: "text-amber-900/80",
                    titleClass: "text-amber-950"
                  },
                  {
                    cardBg: "clay-card-emerald",
                    textClass: "text-emerald-900/80",
                    titleClass: "text-emerald-950"
                  }
                ];
                const theme = colors[activeExamIndex % colors.length];
                return (
                  <motion.div
                    key={`${slide.abbrev}-mobile-${activeExamIndex}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className={`${theme.cardBg} p-4 flex flex-col items-center text-center justify-between min-h-[135px]`}
                  >
                    <div className="flex flex-col items-center w-full">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white mb-2 p-1 shrink-0 overflow-hidden">
                        <ExamLogo logoType={slide.logoType} className="max-w-full max-h-full" />
                      </div>
                      <h3 className={`text-sm font-black ${theme.titleClass}`}>
                        {slide.title}
                      </h3>
                      <p className={`text-[11px] ${theme.textClass} mt-1 leading-relaxed font-semibold`}>
                        {slide.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Slider Pagination dots matching the video exactly (5 indicators) - tighter margin */}
          <div className="flex justify-center items-center space-x-2 mt-4">
            {Array.from({ length: 5 }).map((_, dotIdx) => (
              <button
                key={dotIdx}
                onClick={() => setActiveExamIndex(dotIdx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  activeExamIndex === dotIdx 
                    ? 'w-6 bg-[#10B981]' 
                    : 'w-2 bg-slate-200 hover:bg-slate-350'
                }`}
                aria-label={`Go to slide ${dotIdx + 1}`}
              />
            ))}
          </div>

        </div>
      </section>

      {/* 5. DYNAMIC FEATURES (Replaced exact courses section from the video) */}
      <section className="py-24 px-6 bg-white overflow-hidden" id="courses">
        <div className="max-w-7xl mx-auto">
          
          {/* Centered Headline */}
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
              The best way to pass any exam globally.
            </h2>
          </div>

          {/* Feature and Illustration Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column (Feature 1 & Feature 2) */}
            <motion.div 
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, margin: "-80px" }}
              transition={scrollDirection === 'up' ? { duration: 0 } : { duration: 0.7, ease: "easeOut" }}
              className="lg:col-span-4 space-y-12"
            >
              
              {/* Feature 1: Personalised practice */}
              <motion.div 
                className="flex items-start space-x-4 p-4 rounded-2xl transition-all duration-300 cursor-default"
              >
                <div className="flex-shrink-0 clay-icon-green text-emerald-500 p-3 mt-1">
                  <BookOpen className="h-6 w-6 text-[#10B981]" />
                </div>
                <div className="text-left">
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">
                    Personalised practice
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                    Our smart system adapts to your weaknesses with targeted tests that help you grasp complex topics intuitively.
                  </p>
                </div>
              </motion.div>

              {/* Feature 2: Practice with rewards */}
              <motion.div 
                className="flex items-start space-x-4 p-4 rounded-2xl transition-all duration-300 cursor-default"
              >
                <div className="flex-shrink-0 clay-icon-green text-emerald-500 p-3 mt-1">
                  <Sparkles className="h-6 w-6 text-[#10B981]" />
                </div>
                <div className="text-left">
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">
                    Practice with rewards
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                    Unlock new levels, and watch your confidence grow as you master new concepts and make them yours.
                  </p>
                </div>
              </motion.div>

            </motion.div>

            {/* Center Column: Interactive Live App Mockup Dashboard */}
            <motion.div 
              initial={{ opacity: 0, y: 50, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, margin: "-80px" }}
              transition={scrollDirection === 'up' ? { duration: 0 } : { duration: 0.8, ease: "easeOut" }}
              className="lg:col-span-4 flex flex-col items-center"
            >
              <div 
                className="w-full max-w-[360px] clay-card-mockup text-white p-5 relative select-none overflow-hidden hover:scale-[1.01] transition-all duration-500" 
                id="interactive-academic-mockup"
              >
                {/* Simulated device/window header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2 h-2 bg-rose-500 rounded-full inline-block animate-pulse" />
                    <span className="w-2 h-2 bg-amber-500 rounded-full inline-block" />
                    <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block" />
                  </div>
                  <div className="w-6" /> {/* Balance spacer */}
                </div>

                {/* Simulated App Tabs inside Mockup */}
                <div className="grid grid-cols-3 gap-1 mb-5 bg-slate-950 p-1 rounded-xl border border-slate-800/80">
                  <button
                    onClick={() => setMockActiveTab('practice')}
                    className={`py-1.5 px-1 text-[9px] font-bold rounded-lg transition-all duration-300 flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      mockActiveTab === 'practice'
                        ? 'bg-slate-800 text-white shadow-md'
                        : 'text-slate-400 hover:text-white hover:bg-slate-850'
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5 text-emerald-400 animate-bounce" />
                    <span>Practice</span>
                  </button>

                  <button
                    onClick={() => setMockActiveTab('socratic')}
                    className={`py-1.5 px-1 text-[9px] font-bold rounded-lg transition-all duration-300 flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      mockActiveTab === 'socratic'
                        ? 'bg-slate-800 text-white shadow-md'
                        : 'text-slate-400 hover:text-white hover:bg-slate-850'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                    <span>Socratic</span>
                  </button>

                  <button
                    onClick={() => setMockActiveTab('rewards')}
                    className={`py-1.5 px-1 text-[9px] font-bold rounded-lg transition-all duration-300 flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      mockActiveTab === 'rewards'
                        ? 'bg-slate-800 text-white shadow-md'
                        : 'text-slate-400 hover:text-white hover:bg-slate-850'
                    }`}
                  >
                    <LineChart className="h-3.5 w-3.5 text-amber-400" />
                    <span>Insights</span>
                  </button>
                </div>

                {/* Mockup screen change animations using motion.div */}
                <div className="min-h-[220px] flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    {mockActiveTab === 'practice' && (
                      <motion.div
                        key="practice"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-3"
                      >
                        <div className="flex justify-between items-center text-[8px] font-mono text-slate-400 uppercase tracking-widest">
                          <span>WAEC Preparation</span>
                          <span className="text-emerald-400">Level 4</span>
                        </div>

                        {/* Question container */}
                        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-left">
                          <p className="text-[10px] font-medium text-slate-200 leading-normal">
                            "Determine the molecular formula of an organic compound containing 40% carbon, 6.7% hydrogen, and 53.3% oxygen (Molar mass = 180)."
                          </p>
                        </div>

                        {/* Options */}
                        <div className="space-y-1.5 text-left">
                          <div className="bg-slate-800/40 p-2 rounded-lg border border-slate-750/30 flex items-center justify-between text-[10px]">
                            <span className="text-slate-400">A. CH₂O</span>
                            <span className="text-[8px] text-slate-500 font-mono">Empirical</span>
                          </div>
                          <motion.div 
                            className="bg-emerald-950/40 p-2 rounded-lg border border-emerald-500/40 flex items-center justify-between text-[10px] will-change-transform"
                            initial={{ scale: 0.98 }}
                            animate={{ scale: [0.98, 1.01, 0.98] }}
                            transition={{ repeat: Infinity, duration: 7, ease: "easeInOut", type: "tween" }}
                          >
                            <span className="text-emerald-300 font-semibold">B. C₆H₁₂O₆ (Glucose)</span>
                            <span className="bg-emerald-500/20 text-emerald-400 text-[7px] font-black uppercase px-1 py-0.5 rounded">
                              Correct +12xp
                            </span>
                          </motion.div>
                        </div>

                        {/* Adaptive prompt */}
                        <div className="bg-blue-950/20 p-2 rounded-xl border border-blue-500/10 text-left flex items-start space-x-1.5">
                          <span className="text-blue-400 text-[10px] mt-0.5 shrink-0">💡</span>
                          <p className="text-[9px] text-blue-305 leading-relaxed font-medium">
                            Smart adaptation: Identified strength in empirics. Next test will focus on stereochemistry vectors to target gaps.
                          </p>
                        </div>
                      </motion.div>
                    )}

                    {mockActiveTab === 'socratic' && (
                      <motion.div
                        key="socratic"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-3"
                      >
                        <div className="flex justify-between items-center text-[8px] font-mono text-slate-400 uppercase tracking-widest">
                          <span>Socratic AI Coach</span>
                          <span className="text-blue-400">Listening...</span>
                        </div>

                        {/* Chat workspace */}
                        <div className="space-y-2 text-left">
                          {/* Coach bubble */}
                          <div className="bg-slate-800/80 p-2.5 rounded-xl rounded-tl-none max-w-[85%] border border-slate-700/30">
                            <p className="text-[9.5px] text-slate-200 leading-normal">
                              Excellent, Bola! Let's examine pressure kinetics. When gas volume is halved at constant temp, what happens to collision frequency?
                            </p>
                          </div>

                          {/* Student bubble */}
                          <div className="bg-indigo-650 p-2.5 rounded-xl rounded-tr-none max-w-[85%] ml-auto text-right shadow-md">
                            <p className="text-[9.5px] text-white leading-normal">
                              The volume is less, so the particles collide much more frequently!
                            </p>
                          </div>

                          {/* Coach congratulations */}
                          <motion.div 
                            className="bg-slate-800/80 p-2.5 rounded-xl rounded-tl-none max-w-[85%] border border-emerald-500/20 flex items-start space-x-1.5"
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.4 }}
                          >
                            <span className="text-emerald-400 mt-0.5">🌟</span>
                            <p className="text-[9.5px] text-slate-200 leading-normal">
                              <span className="text-emerald-400 font-bold">Spot on!</span> You've derived Boyle's Law. Your Chemistry diagnostic rating jumped to <span className="text-emerald-400 font-bold">92%</span>!
                            </p>
                          </motion.div>
                        </div>
                      </motion.div>
                    )}

                    {mockActiveTab === 'rewards' && (
                      <motion.div
                        key="rewards"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-3"
                      >
                        <div className="flex justify-between items-center text-[8px] font-mono text-slate-400 uppercase tracking-widest">
                          <span>Real-time Analytics</span>
                          <span className="text-amber-400">Score Tracker</span>
                        </div>

                        {/* Grid with streak & progress */}
                        <div className="grid grid-cols-2 gap-2 text-left">
                          <div className="bg-slate-800/50 p-2 rounded-xl border border-slate-750/30">
                            <div className="flex items-center space-x-1 mb-0.5">
                              <span className="text-amber-400 text-[11px]">🔥</span>
                              <span className="text-[8px] font-black text-slate-400 uppercase font-mono">STREAK</span>
                            </div>
                            <p className="text-sm font-black text-white leading-tight">14 Days</p>
                            <p className="text-[7.5px] text-slate-500">Top 3% in West Africa</p>
                          </div>

                          <div className="bg-slate-800/50 p-2 rounded-xl border border-slate-750/30">
                            <div className="flex items-center space-x-1 mb-0.5">
                              <span className="text-emerald-400 text-[11px]">📈</span>
                              <span className="text-[8px] font-black text-slate-400 uppercase font-mono">DIAGNOSTIC</span>
                            </div>
                            <p className="text-sm font-black text-white leading-tight">+35%</p>
                            <p className="text-[7.5px] text-slate-500">Progress improvement</p>
                          </div>
                        </div>

                        {/* Performance bar */}
                        <div className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-800 text-left space-y-1">
                          <div className="flex justify-between text-[8px] text-slate-400">
                            <span>Syllabus Target Mastery</span>
                            <span className="text-emerald-400 font-mono font-bold">94% (Class A1 Predicted)</span>
                          </div>
                          {/* Simulated bar chart inside */}
                          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <motion.div 
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400"
                              initial={{ width: "30%" }}
                              animate={{ width: "94%" }}
                              transition={{ duration: 1.5, ease: "easeOut" }}
                            />
                          </div>
                        </div>

                        {/* Badge showcase */}
                        <div className="bg-slate-800/30 p-2 rounded-xl border border-slate-750/30 flex items-center justify-between text-left">
                          <div className="flex items-center space-x-1.5">
                            <div className="w-5 h-5 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center justify-center text-[9px]">
                              🏆
                            </div>
                            <span className="text-[9px] font-bold text-slate-200">Unlocked 'West African Scholar'</span>
                          </div>
                          <span className="text-[7px] font-mono text-amber-400 font-extrabold uppercase bg-amber-500/10 px-1 py-0.5 rounded">Verified</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Interactive labels indicator */}
                <span className="block text-[7.5px] font-mono text-slate-500 mt-5 leading-normal">
                  * Interactive simulation. Click on the tabs above to explore different features.
                </span>
              </div>
            </motion.div>

            {/* Right Column (Feature 3 & Feature 4) */}
            <motion.div 
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, margin: "-80px" }}
              transition={scrollDirection === 'up' ? { duration: 0 } : { duration: 0.7, ease: "easeOut" }}
              className="lg:col-span-4 space-y-12"
            >
              
              {/* Feature 3: Learn smart with insights */}
              <motion.div 
                className="flex items-start space-x-4 p-4 rounded-2xl transition-all duration-300 cursor-default"
              >
                <div className="flex-shrink-0 clay-icon-green text-emerald-500 p-3 mt-1">
                  <GraduationCap className="h-6 w-6 text-[#10B981]" strokeWidth={2} />
                </div>
                <div className="text-left">
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">
                    Learn smart with insights
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                    You'll quickly see which concepts are holding you back, and we'll instantly show you how to study more effectively, should you miss a question.
                  </p>
                </div>
              </motion.div>

              {/* Feature 4: Achieve unlimited success */}
              <motion.div 
                className="flex items-start space-x-4 p-4 rounded-2xl transition-all duration-300 cursor-default"
              >
                <div className="flex-shrink-0 clay-icon-green text-emerald-500 p-3 mt-1">
                  <Star className="h-6 w-6 text-[#10B981]" />
                </div>
                <div className="text-left">
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">
                    Achieve unlimited success
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                    Multiply your success with unlimited practice, anytime - no hidden fees, it is made for you, forever.
                  </p>
                </div>
              </motion.div>

            </motion.div>

          </div>

        </div>
      </section>

      {/* 6. NO ONE IS LEFT BEHIND SECTION (Aesthetic grid: 4 gorgeous cards showing Primary, Junior Secondary, Senior Secondary, and University grades) */}
      <section className="bg-slate-50 py-24 px-6 border-b border-t border-slate-100" id="testimonials">
        <div className="max-w-7xl mx-auto">
          
          {/* Section Header */}
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#1E0E3D] tracking-tight">
              No one is left behind!
            </h2>
            <p className="text-sm md:text-base text-slate-500 mt-4 leading-relaxed font-normal">
              Our lessons are designed to match the needs of students across various grades, including Primary, Junior Secondary, Senior Secondary, and University levels.
            </p>
          </div>

          {/* 4 Columns Grid of Grade Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            
            {/* Primary Card */}
            <div 
              className="clay-card-white p-6 flex flex-col justify-start cursor-pointer hover:-translate-y-2 hover:scale-[1.025] transition-all duration-300"
            >
              <div className="relative rounded-2xl overflow-hidden aspect-[4/3] mb-6 bg-slate-100">
                <img 
                  src="https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&q=80&w=600" 
                  alt="Primary School Young Student"
                  className="w-full h-full object-cover object-center"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="text-xl font-bold text-[#1E0E3D] text-left">
                Primary
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-3 text-left leading-relaxed font-normal">
                Immersive lessons covering Mathematics, English and Science for the perfect academic head-start.
              </p>
            </div>

            {/* Junior Secondary Card */}
            <div 
              className="clay-card-white p-6 flex flex-col justify-start cursor-pointer hover:-translate-y-2 hover:scale-[1.025] transition-all duration-300"
            >
              <div className="relative rounded-2xl overflow-hidden aspect-[4/3] mb-6 bg-slate-100">
                <img 
                  src="https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&q=80&w=600" 
                  alt="Junior Secondary Student Learning"
                  className="w-full h-full object-cover object-center"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="text-xl font-bold text-[#1E0E3D] text-left">
                Junior Secondary
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-3 text-left leading-relaxed font-normal">
                Easy-to-understand lessons in Maths, English and Basic Science and Technology to help your child solve problems like a pro.
              </p>
            </div>

            {/* Senior Secondary Card */}
            <div 
              className="clay-card-white p-6 flex flex-col justify-start cursor-pointer hover:-translate-y-2 hover:scale-[1.025] transition-all duration-300"
            >
              <div className="relative rounded-2xl overflow-hidden aspect-[4/3] mb-6 bg-slate-100">
                <img 
                  src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600" 
                  alt="Senior Secondary Student using Tablet"
                  className="w-full h-full object-cover object-center"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="text-xl font-bold text-[#1E0E3D] text-left">
                Senior Secondary
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-3 text-left leading-relaxed font-normal">
                Master difficult concepts with simplified lessons covering Mathematics, English, Sciences, Arts & Commercials.
              </p>
            </div>

            {/* University Card */}
            <div 
              className="clay-card-white p-6 flex flex-col justify-start cursor-pointer hover:-translate-y-2 hover:scale-[1.025] transition-all duration-300"
            >
              <div className="relative rounded-2xl overflow-hidden aspect-[4/3] mb-6 bg-slate-100">
                <img 
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=600" 
                  alt="University Students Collaborating"
                  className="w-full h-full object-cover object-center"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="text-xl font-bold text-[#1E0E3D] text-left">
                University
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-3 text-left leading-relaxed font-normal">
                Advanced lessons, exam preparation guides, and core academic materials designed for undergraduate success.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 6.1 STUDPAL BRAND REVERES FAILURE SECTION (Dark glowing tech visual presentation) */}
      <section className="relative bg-[#050A18] py-24 px-6 md:px-12 border-b border-t border-slate-950 overflow-hidden text-white" id="studpal-preview">
        {/* Subtle radial/grid background decoration representing a modern web platform */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] opacity-25 pointer-events-none" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          
          {/* Section Header Left-Aligned */}
          <div 
            className="max-w-3xl mb-16 md:mb-20 animate-fade-in"
          >
            <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
              StudPal: built to rewrite your academic journey
            </h2>
            <p className="text-slate-400 text-sm md:text-lg mt-6 leading-relaxed font-normal max-w-2xl">
              We designed an ecosystem focused on overcoming common learning obstacles. StudPal delivers tailored curriculum structures, authentic exam simulators, and real-time guidance to elevate your performance.
            </p>
          </div>

          {/* Features 2x2 Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-12 md:gap-y-16">
            
            {/* 1. Personalized Study Plans */}
            <div 
              className="flex items-start cursor-default p-2 rounded-xl transition-all duration-300 hover:translate-x-1.5"
            >
              <div className="flex-shrink-0 mr-4 md:mr-5">
                <div className="w-12 h-12 clay-icon-blue flex items-center justify-center text-blue-400">
                  <Calendar className="w-5 h-5 stroke-[2]" />
                </div>
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-lg md:text-xl font-bold text-white tracking-tight">
                  Customized Study Pathways
                </h3>
                <p className="text-slate-400 text-xs md:text-sm mt-2 leading-relaxed font-light">
                  Input your targeted exam date and chosen subjects to receive a dynamic, digestible guide that simplifies your syllabus day by day.
                </p>
              </div>
            </div>

            {/* 2. Exam-Aligned Practice */}
            <div 
              className="flex items-start cursor-default p-2 rounded-xl transition-all duration-300 hover:translate-x-1.5"
            >
              <div className="flex-shrink-0 mr-4 md:mr-5">
                <div className="w-12 h-12 clay-icon-emerald flex items-center justify-center text-emerald-400">
                  <FlaskConical className="w-5 h-5 stroke-[2]" />
                </div>
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-lg md:text-xl font-bold text-white tracking-tight">
                  Realistic Exam Simulators
                </h3>
                <p className="text-slate-400 text-xs md:text-sm mt-2 leading-relaxed font-light">
                  Familiarize yourself with authentic JAMB-style computer-based testing interfaces and tackle WAEC-aligned theory prompts alongside step-by-step solutions.
                </p>
              </div>
            </div>

            {/* 3. Progress Tracking + Readiness Score */}
            <div 
              className="flex items-start cursor-default p-2 rounded-xl transition-all duration-300 hover:translate-x-1.5"
            >
              <div className="flex-shrink-0 mr-4 md:mr-5">
                <div className="w-12 h-12 clay-icon-fuchsia flex items-center justify-center text-fuchsia-400">
                  <LineChart className="w-5 h-5 stroke-[2]" />
                </div>
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-lg md:text-xl font-bold text-white tracking-tight">
                  Smart Diagnostics & Progress Metrics
                </h3>
                <p className="text-slate-400 text-xs md:text-sm mt-2 leading-relaxed font-light">
                  Our intelligent assessment tool flags knowledge gaps based on your performance, updating an integrated metric of completion secure in real time.
                </p>
              </div>
            </div>

            {/* 4. Expert Support & Admin Help */}
            <div 
              className="flex items-start cursor-default p-2 rounded-xl transition-all duration-300 hover:translate-x-1.5"
            >
              <div className="flex-shrink-0 mr-4 md:mr-5">
                <div className="w-12 h-12 clay-icon-teal flex items-center justify-center text-teal-400">
                  <Headphones className="w-5 h-5 stroke-[2]" />
                </div>
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-lg md:text-xl font-bold text-white tracking-tight">
                  On-Demand Mentorship & Assistance
                </h3>
                <p className="text-slate-400 text-xs md:text-sm mt-2 leading-relaxed font-light">
                  Struggling with a challenging concept? Access prompt assistance from subject specialists and administrators directly through interactive workspaces.
                </p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 6.2 WE STUDIED WHY STUDENTS FAIL SECTION (Analytical, educational diagnostics presentation) */}
      <section className="bg-slate-50/50 py-24 px-6 md:px-12 border-b border-slate-100 relative overflow-hidden" id="diagnostics-fail">
        <div className="max-w-7xl mx-auto">
          
          {/* Centered Heading */}
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4.5xl font-extrabold text-[#1E0E3D] tracking-tight leading-tight font-sans">
              Uncovering The Roadblocks To Academic Success
            </h2>
            <p className="text-[14.5px] md:text-base text-slate-500 mt-4 leading-relaxed font-normal max-w-2xl mx-auto font-sans">
              We started with deep analysis rather than generic templates, evaluating the prep habits of thousands of candidates to identify exactly where standard revisions miss the mark.
            </p>
          </div>

          {/* 4 Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* 1. Unstructured Study Plans */}
            <div 
              className="clay-card-indigo p-7 flex flex-col justify-start cursor-pointer hover:-translate-y-2 hover:scale-[1.025] transition-all duration-300 relative text-left animate-fade-in"
            >
              <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-indigo-650 mb-6 shrink-0 shadow-sm">
                <Compass className="h-5.5 w-5.5 text-indigo-600 stroke-[2.5]" />
              </div>
              <span className="absolute top-7 right-7 text-3xl font-black text-indigo-300/40 select-none">01</span>
              <h3 className="text-lg font-bold text-indigo-950 text-left tracking-tight font-sans mb-3">
                Unstructured Study Plans
              </h3>
              <p className="text-xs sm:text-[13px] text-indigo-900/80 mt-1 text-left leading-relaxed font-normal font-sans">
                Reviewing topics randomly leads to major gaps in coverage, leaving vital portions of the syllabus untouched before exam day.
              </p>
            </div>

            {/* 2. Disconnected Test Prep */}
            <div 
              className="clay-card-blue p-7 flex flex-col justify-start cursor-pointer hover:-translate-y-2 hover:scale-[1.025] transition-all duration-300 relative text-left animate-fade-in"
            >
              <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-blue-650 mb-6 shrink-0 shadow-sm">
                <Monitor className="h-5.5 w-5.5 text-blue-600 stroke-[2.5]" />
              </div>
              <span className="absolute top-7 right-7 text-3xl font-black text-blue-300/40 select-none">02</span>
              <h3 className="text-lg font-bold text-blue-950 text-left tracking-tight font-sans mb-3">
                Disconnected Test Prep
              </h3>
              <p className="text-xs sm:text-[13px] text-blue-900/80 mt-1 text-left leading-relaxed font-normal font-sans">
                Failing to simulate actual testing constraints (CBT layouts or written exam time slots) causes avoidable panic under real exam pressure.
              </p>
            </div>

            {/* 3. Absence of Real-Time Metrics */}
            <div 
              className="clay-card-amber p-7 flex flex-col justify-start cursor-pointer hover:-translate-y-2 hover:scale-[1.025] transition-all duration-300 relative text-left animate-fade-in"
            >
              <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-amber-650 mb-6 shrink-0 shadow-sm">
                <LineChart className="h-5.5 w-5.5 text-amber-600 stroke-[2.5]" />
              </div>
              <span className="absolute top-7 right-7 text-3xl font-black text-amber-300/40 select-none">03</span>
              <h3 className="text-lg font-bold text-amber-950 text-left tracking-tight font-sans mb-3">
                Absence of Real-Time Metrics
              </h3>
              <p className="text-xs sm:text-[13px] text-amber-900/80 mt-1 text-left leading-relaxed font-normal font-sans">
                Without granular diagnostics and performance metrics, learners remain blind to their weak spots until results are released.
              </p>
            </div>

            {/* 4. Isolated Problem Solving */}
            <div 
              className="clay-card-emerald p-7 flex flex-col justify-start cursor-pointer hover:-translate-y-2 hover:scale-[1.025] transition-all duration-300 relative text-left animate-fade-in"
            >
              <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-emerald-650 mb-6 shrink-0 shadow-sm">
                <Users className="h-5.5 w-5.5 text-emerald-600 stroke-[2.5]" />
              </div>
              <span className="absolute top-7 right-7 text-3xl font-black text-emerald-300/40 select-none">04</span>
              <h3 className="text-lg font-bold text-emerald-950 text-left tracking-tight font-sans mb-3">
                Isolated Problem Solving
              </h3>
              <p className="text-xs sm:text-[13px] text-emerald-900/80 mt-1 text-left leading-relaxed font-normal font-sans">
                When complex formulas or concepts prove difficult, a lack of access to direct mentor guidance leads candidates to abandon critical topics.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 6.3 REFER AND EARN SECTION (Highly polished visual and brand referral incentives block) */}
      <section className="bg-gradient-to-br from-[#FAFAFE] via-[#F4F5FB] to-[#EEF0FA] py-20 px-6 md:px-12 border-b border-t border-slate-100 relative overflow-hidden" id="referral-program">
        {/* Subtle decorative items mimicking the uLesson style sheet graphics */}
        <div className="absolute -top-12 -right-12 w-96 h-96 bg-[#3B82F6]/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-96 h-96 bg-[#6366F1]/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Visual Left Column */}
            <div 
              className="col-span-1 lg:col-span-6 flex justify-center w-full"
            >
              <div 
                className="relative aspect-square w-full max-w-md sm:max-w-lg lg:max-w-xl hover:scale-[1.015] transition-transform duration-500 rounded-[40px] shadow-xl shadow-slate-200/50 flex items-center justify-center overflow-hidden" 
                id="referral-banner-card"
              >
                {/* Visual circle backdrop matching referral asset style */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[125%] h-[125%] bg-[radial-gradient(circle,rgba(249,115,22,0.15)_0%,transparent_70%)] rounded-full pointer-events-none" />
                
                {/* Custom Generated Celebrate Asset */}
                <img 
                  src="/src/assets/images/excited_wallet_credit_1781313907492.jpg" 
                  alt="Stud Pal Refer and Earn Banner"
                  className="w-full h-full object-cover rounded-[40px] shadow-sm relative z-10"
                  loading="eager"
                  referrerPolicy="no-referrer"
                />

                {/* Highly authentic floating badge element at bottom-left */}
                <motion.div 
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 7, ease: "easeInOut", type: "tween" }}
                  className="absolute bottom-10 left-10 z-20 bg-white border border-slate-150/80 rounded-2xl py-3 px-4.5 flex items-center space-x-2.5 shadow-xl shadow-[#1E0E3D]/10 will-change-transform"
                >
                  <div className="w-8 h-8 rounded-full bg-orange-500/10 text-orange-600 flex items-center justify-center font-black animate-pulse">
                    $
                  </div>
                  <span className="text-xs sm:text-sm font-black text-slate-900 tracking-tight font-sans">
                    Refer and Earn $20
                  </span>
                </motion.div>
              </div>
            </div>

            {/* Typography Right Column */}
            <div 
              className="col-span-1 lg:col-span-6 text-left flex flex-col justify-center"
            >
              <span className="font-mono text-xs md:text-sm font-bold text-indigo-600 uppercase tracking-widest block mb-4">
                Stud Pal Referral Programme
              </span>
              
              <h2 className="text-3xl sm:text-4.5xl md:text-5.5xl font-extrabold text-[#1E0E3D] tracking-tight leading-tight font-sans">
                Refer and Earn <br className="hidden sm:inline" />
                <span className="text-[#E05A36] select-all">up to $20</span>
              </h2>

              <p className="text-sm sm:text-base text-slate-500 mt-6 leading-relaxed font-sans max-w-xl">
                Refer students in primary and secondary school to learn on the Stud Pal app. Start earning up to $20 for every successful active subscriber reference!
              </p>

              <div className="mt-8">
                <button 
                  className="clay-btn-dark px-8 py-4 text-sm sm:text-base cursor-pointer"
                  id="referral-learn-more-btn"
                  onClick={() => {
                    setShowReferralPage(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Learn More
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 6.5 DON'T TAKE OUR WORD FOR IT - LEARNER TESTIMONIALS (Carousel/List matching the exact video) */}
      <section className="bg-white py-20 px-6 overflow-hidden border-b border-slate-100" id="learner-testimonials">
        <div className="max-w-7xl mx-auto relative">
          
          {/* Centered Heading */}
          <div className="text-center mb-12 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#1E0E3D] tracking-tight leading-tight">
              Don't take our word for it. Hear from our learners
            </h2>
          </div>

          {/* Carousel Track with absolute flanking arrow buttons */}
          <div className="relative px-2 md:px-12">
            
            {/* Left Button */}
            <button
              onClick={() => scrollTestimonials('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white text-slate-800 p-2.5 rounded-full shadow-lg border border-slate-100 hover:bg-slate-50 transition active:scale-95 flex items-center justify-center cursor-pointer"
              aria-label="Previous Testimonials"
            >
              <ChevronLeft className="h-5 w-5 text-slate-700 stroke-[2.5]" />
            </button>

            {/* Scrollable container */}
            <div 
              ref={testimonialScrollRef}
              className="flex items-stretch gap-6 overflow-x-auto py-4 no-scrollbar [-ms-overflow-style:none] [scrollbar-width:none]"
            >
              {[
                {
                  text: "Math had been hard for me, but when I was introduced to this platform, it was great for me and I got better grades.",
                  name: "Olusola Abayomi"
                },
                {
                  text: "Best app ever! If you ever want to top your class or learn more, I advise you to use this application.",
                  name: "Faleye Bunmi"
                },
                {
                  text: "This software makes learning so easy for me. Every topic is broken down and so understandable.",
                  name: "Mmesoma Onwudinjo"
                },
                {
                  text: "I love the app! This platform is super easy to use, incredibly friendly, and has helped me master my curriculum.",
                  name: "Allabout Nuella"
                },
                {
                  text: "I have never seen any learning app as interactive as this software! Excelling in exams has never been this simple.",
                  name: "Rita Ebugosi"
                },
                {
                  text: "This application is the best tool for any student to pass with flying colours. It is truly the absolute best among the best.",
                  name: "Emmanuel Adediran"
                },
                {
                  text: "This app is a fantastic learning platform! I really enjoyed using the customized syllabus and learned so much.",
                  name: "Inioluwa Oluwafunto"
                }
              ].concat([
                {
                  text: "Math had been hard for me, but when I was introduced to this platform, it was great for me and I got better grades.",
                  name: "Olusola Abayomi"
                },
                {
                  text: "Best app ever! If you ever want to top your class or learn more, I advise you to use this application.",
                  name: "Faleye Bunmi"
                },
                {
                  text: "This software makes learning so easy for me. Every topic is broken down and so understandable.",
                  name: "Mmesoma Onwudinjo"
                },
                {
                  text: "I love the app! This platform is super easy to use, incredibly friendly, and has helped me master my curriculum.",
                  name: "Allabout Nuella"
                },
                {
                  text: "I have never seen any learning app as interactive as this software! Excelling in exams has never been this simple.",
                  name: "Rita Ebugosi"
                },
                {
                  text: "This application is the best tool for any student to pass with flying colours. It is truly the absolute best among the best.",
                  name: "Emmanuel Adediran"
                },
                {
                  text: "This app is a fantastic learning platform! I really enjoyed using the customized syllabus and learned so much.",
                  name: "Inioluwa Oluwafunto"
                }
              ]).map((t, idx) => {
                const colors = [
                  {
                    cardBg: "clay-card-indigo",
                    textClass: "text-indigo-900/85",
                    nameClass: "text-indigo-950"
                  },
                  {
                    cardBg: "clay-card-blue",
                    textClass: "text-blue-900/85",
                    nameClass: "text-blue-950"
                  },
                  {
                    cardBg: "clay-card-amber",
                    textClass: "text-amber-900/85",
                    nameClass: "text-amber-950"
                  },
                  {
                    cardBg: "clay-card-emerald",
                    textClass: "text-emerald-900/85",
                    nameClass: "text-emerald-950"
                  }
                ];
                const theme = colors[idx % colors.length];
                return (
                  <div 
                    key={idx}
                    className={`${theme.cardBg} p-6 min-w-[280px] md:min-w-[325px] flex flex-col justify-between cursor-pointer hover:scale-[1.025] hover:-translate-y-1 transition-all duration-300`}
                  >
                    <p className={`${theme.textClass} text-xs sm:text-sm leading-relaxed font-semibold text-left`}>
                      "{t.text}"
                    </p>
                    
                    <div className="mt-6 pt-4">
                      <h4 className={`font-black ${theme.nameClass} text-sm text-left`}>
                        {t.name}
                      </h4>
                      
                      {/* Golden Stars matching video stars exactly in hue and star shape */}
                      <div className="flex items-center space-x-0.5 text-amber-400 mt-2">
                        <Star className="h-3.5 w-3.5 fill-current text-amber-400" />
                        <Star className="h-3.5 w-3.5 fill-current text-amber-400" />
                        <Star className="h-3.5 w-3.5 fill-current text-amber-400" />
                        <Star className="h-3.5 w-3.5 fill-current text-amber-400" />
                        <Star className="h-3.5 w-3.5 fill-current text-amber-400" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Button */}
            <button
              onClick={() => scrollTestimonials('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white text-slate-800 p-2.5 rounded-full shadow-lg border border-slate-100 hover:bg-slate-50 transition active:scale-95 flex items-center justify-center cursor-pointer"
              aria-label="Next Testimonials"
            >
              <ChevronRight className="h-5 w-5 text-slate-700 stroke-[2.5]" />
            </button>

          </div>

        </div>
      </section>

      {/* 7. CUSTOMIZED LEARNING FOR EVERY BUDGET (Pricing Table Grid matching purple background with 3 cards) */}
      <section className="bg-slate-950 text-white py-20 px-6 border-b border-slate-900 overflow-hidden relative" id="pricing-grid">
        
        {/* Bookshelf abstract blended bg */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.2),transparent_50%)] z-0" />
        <div className="absolute inset-0 opacity-15 overflow-hidden pointer-events-none z-0">
          <img 
            src="https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=1500" 
            alt="Books blur"
            className="w-full h-full object-cover mix-blend-color-burn"
            loading="lazy"
          />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-amber-400 bg-white/10 px-3 py-1 rounded">
            PRICING PLANS
          </span>

          <h2 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mt-4">
            Customized Learning for Every Budget
          </h2>

          <p className="text-sm sm:text-base text-slate-200 font-semibold max-w-2xl mx-auto mt-4 mb-14 leading-relaxed">
            Choose the Plan That Fits Your Educational Ambitions and Syllabus Milestones.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* PLAN 1: BASIC PLAN */}
            <div 
              className="clay-card-dark-emerald p-8 text-left hover:scale-[1.025] hover:-translate-y-1.5 flex flex-col justify-between transition-all duration-300"
            >
              <div>
                <h4 className="text-xs font-mono font-extrabold uppercase tracking-widest text-[#10B981] mb-2 font-black">
                  BASIC PLAN
                </h4>
                
                <div className="flex items-baseline space-x-1 mb-6">
                  <span className="text-3xl font-black text-white font-mono">$149</span>
                  <span className="text-slate-500 text-xs">/ Term Workspace</span>
                </div>

                <div className="border-t border-slate-800 pt-6 mb-8">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-extrabold block mb-4">
                    Included Features
                  </span>
                  
                  <ul className="space-y-3.5 text-xs text-slate-300">
                    <li className="flex items-center space-x-2.5">
                      <Check className="h-4 w-4 text-amber-400 font-bold shrink-0" />
                      <span>Online Syllabus Syllabus Access</span>
                    </li>
                    <li className="flex items-center space-x-2.5">
                      <Check className="h-4 w-4 text-amber-400 font-bold shrink-0" />
                      <span>Socratic Basic Diagnostic Practice</span>
                    </li>
                    <li className="flex items-center space-x-2.5 text-slate-500">
                      <Clock className="h-4 w-4 text-slate-600 shrink-0" />
                      <span className="line-through">Full Mock Test Quizzes</span>
                    </li>
                    <li className="flex items-center space-x-2.5 text-slate-500">
                      <Clock className="h-4 w-4 text-slate-600 shrink-0" />
                      <span className="line-through">Parent Guardian Digest Log</span>
                    </li>
                  </ul>
                </div>
              </div>

              <button 
                onClick={() => onJoinGateway('student')}
                className="w-full py-3.5 text-xs font-black clay-btn-emerald cursor-pointer text-center text-slate-950"
              >
                Enroll Now
              </button>
            </div>

            {/* PLAN 2: ADVANCED PLAN */}
            <div 
              className="clay-card-dark-indigo p-8 text-left relative flex flex-col justify-between transform md:-translate-y-2 hover:scale-[1.025] hover:-translate-y-3.5 transition-all duration-300"
            >
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-650 bg-indigo-600 text-white font-mono text-[9px] uppercase tracking-widest font-extrabold py-1 px-4 rounded-full shadow-md shadow-indigo-600/35">
                MOST POPULAR
              </span>
              
              <div>
                <h4 className="text-xs font-mono font-extrabold uppercase tracking-widest text-indigo-400 mb-2">
                  ADVANCE PLAN
                </h4>
                
                <div className="flex items-baseline space-x-1 mb-6">
                  <span className="text-3xl font-black text-white font-mono">$185</span>
                  <span className="text-slate-500 text-xs">/ Term Workspace</span>
                </div>

                <div className="border-t border-indigo-950 pt-6 mb-8">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 font-extrabold block mb-4">
                    Included Features
                  </span>
                  
                  <ul className="space-y-3.5 text-xs text-slate-200">
                    <li className="flex items-center space-x-2.5">
                      <Check className="h-4 w-4 text-indigo-405 text-indigo-400 font-bold shrink-0" />
                      <span>Online Syllabus Syllabus Access</span>
                    </li>
                    <li className="flex items-center space-x-2.5">
                      <Check className="h-4 w-4 text-indigo-405 text-indigo-400 font-bold shrink-0" />
                      <span>Socratic Basic Diagnostic Practice</span>
                    </li>
                    <li className="flex items-center space-x-2.5">
                      <Check className="h-4 w-4 text-indigo-405 text-indigo-400 font-bold shrink-0" />
                      <span>Full Mock Test Quizzes</span>
                    </li>
                    <li className="flex items-center space-x-2.5 text-slate-500">
                      <Clock className="h-4 w-4 text-slate-650 shrink-0" />
                      <span className="line-through">Parent Guardian Digest Log</span>
                    </li>
                  </ul>
                </div>
              </div>

              <button 
                onClick={() => onJoinGateway('student')}
                className="w-full py-3.5 text-xs font-black clay-btn-indigo cursor-pointer text-center text-white"
              >
                Enroll Now
              </button>
            </div>

            {/* PLAN 3: MASTER PLAN */}
            <div 
              className="clay-card-dark-blue p-8 text-left hover:scale-[1.025] hover:-translate-y-1.5 flex flex-col justify-between transition-all duration-300"
            >
              <div>
                <h4 className="text-xs font-mono font-extrabold uppercase tracking-widest text-[#10B981] mb-2 font-black">
                  MASTER PLAN
                </h4>
                
                <div className="flex items-baseline space-x-1 mb-6">
                  <span className="text-3xl font-black text-white font-mono">$299</span>
                  <span className="text-slate-500 text-xs">/ Term Workspace</span>
                </div>

                <div className="border-t border-slate-800 pt-6 mb-8">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-extrabold block mb-4">
                    Included Features
                  </span>
                  
                  <ul className="space-y-3.5 text-xs text-slate-350">
                    <li className="flex items-center space-x-2.5">
                      <Check className="h-4 w-4 text-sky-450 text-sky-400 font-bold shrink-0" />
                      <span>Online Syllabus Syllabus Access</span>
                    </li>
                    <li className="flex items-center space-x-2.5">
                      <Check className="h-4 w-4 text-sky-450 text-sky-400 font-bold shrink-0" />
                      <span>Socratic Basic Diagnostic Practice</span>
                    </li>
                    <li className="flex items-center space-x-2.5">
                      <Check className="h-4 w-4 text-sky-450 text-sky-400 font-bold shrink-0" />
                      <span>Full Mock Test Quizzes</span>
                    </li>
                    <li className="flex items-center space-x-2.5">
                      <Check className="h-4 w-4 text-sky-450 text-sky-400 font-bold shrink-0" />
                      <span>Parent Guardian Digest Log</span>
                    </li>
                  </ul>
                </div>
              </div>

              <button 
                onClick={() => onJoinGateway('student')}
                className="w-full py-3.5 text-xs font-black clay-btn-indigo cursor-pointer text-center text-white"
              >
                Enroll Now
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* 8. CONTACT & FAQ (Accordion layout paired with actual email/message submission box matching screenshots) */}
      <section className="py-20 px-6 max-w-7xl mx-auto" id="contact-faq">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 text-left">
          
          {/* FAQ Accordion Side */}
          <div 
            className="space-y-6"
          >
            <div>
              <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-indigo-650 bg-indigo-50 px-2.5 py-1 rounded">
                KNOWLEDGE BASE
              </span>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight mt-3">
                Frequently Asked Questions
              </h2>
              <p className="text-xs text-slate-500 mt-2">Find instant answers to common syllabus monitoring topics.</p>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, index) => (
                <div 
                  key={index}
                  className="bg-white border border-slate-200/60 rounded-2xl overflow-hidden transition-all duration-250 shadow-sm"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full p-5 text-left flex justify-between items-center bg-slate-50 hover:bg-slate-100/50 transition cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-bold text-slate-850">{faq.q}</span>
                    <ChevronDown className={`h-4 w-4 text-slate-500 transition-transform ${openFaq === index ? 'rotate-180' : ''}`} />
                  </button>
                  
                  <AnimatePresence initial={false}>
                    {openFaq === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="p-5 text-xs text-slate-550 border-t border-slate-100 leading-relaxed bg-white text-left">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Form Side matching image form aesthetics */}
          <div 
            className="clay-card-white p-8 flex flex-col justify-between"
          >
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">Have Questions or Need Assistance?</h3>
              <p className="text-xs text-slate-500 mt-1 mb-6">Submit a support request to our syllabus verification authority.</p>
              
              {contactSubmitted ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center space-x-3 text-xs mb-4">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  <div>
                    <strong>Message Dispatch Successful:</strong> Thank you for contacting Studpal. Our curators will respond within 12 hours.
                  </div>
                </div>
              ) : null}

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-650 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="block w-full clay-input p-3.5 text-xs text-slate-850 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-650 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. parent.monitor@email.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="block w-full clay-input p-3.5 text-xs text-slate-850 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-650 mb-1">Inquiry Description</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe how we can support your institutional or home study targets..."
                    value={contactMsg}
                    onChange={(e) => setContactMsg(e.target.value)}
                    className="block w-full clay-input p-3.5 text-xs text-slate-850 focus:outline-none"
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={isSendingContact}
                  whileHover={isSendingContact ? {} : { 
                    y: -4, 
                    scale: 1.025,
                    transition: { type: "spring", stiffness: 450, damping: 12 }
                  }}
                  whileTap={isSendingContact ? {} : { scale: 0.98 }}
                  className={`w-full py-4 text-xs font-black text-white clay-btn-indigo block ${isSendingContact ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  {isSendingContact ? 'Sending Inquiry...' : 'Send Inquiry Message'}
                </motion.button>
              </form>
            </div>
          </div>

        </div>
      </section>

      {/* 9. BOTTOM ACTION CALL TO ADVENTURE & APP DOWNLOAD PREVIEW (Test anytime, anywhere, everywhere) */}
      <section className="py-24 bg-white text-slate-900 px-6 md:px-12 border-t border-b border-slate-100 relative overflow-hidden" id="cta-footer-banner">
        {/* Subtle background container elements */}
        <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-b from-slate-50 to-transparent pointer-events-none" />
        
        <div className="max-w-7xl mx-auto">
          
          {/* Centered Headers */}
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4.5xl font-extrabold text-[#111827] tracking-tight leading-tight font-sans">
              Test anytime, anywhere, everywhere
            </h2>
            <p className="text-sm md:text-base text-emerald-600 font-semibold mt-4 tracking-tight font-sans">
              A mobile device or laptop, and an internet connection is all you need
            </p>
          </div>

          {/* Grid Layout: Left Column (Device Mockups), Right Column (Digging Worker Support) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Left Column (Laptop & Smartphone CSS Mockups) - Spans 7 columns on large screens */}
            <div className="lg:col-span-7 flex flex-col md:flex-row items-center justify-center gap-6 relative">
              
              {/* Laptop CSS Mockup */}
              <div 
                className="relative w-full max-w-[420px] transition-all duration-500 cursor-pointer hover:-translate-y-1.5 hover:scale-[1.01]"
              >
                {/* Screen outer bezel */}
                <div className="clay-laptop-bezel p-2.5 shadow-xl">
                  {/* Screen viewport */}
                  <div className="bg-slate-50 rounded-lg overflow-hidden border border-slate-200 aspect-[1.6/1] clay-inner-viewport">
                    {/* Browser Address Bar */}
                    <div className="bg-white border-b border-slate-100 px-3 py-1.5 flex items-center space-x-1.5 shrink-0">
                      <div className="flex space-x-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 block" />
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 block" />
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 block" />
                      </div>
                      <div className="bg-slate-100/80 rounded px-2 py-0.5 text-[8px] font-mono text-slate-400 w-32 truncate text-left">
                        studpal.com/exam/waec
                      </div>
                    </div>

                    {/* Web Content inside Laptop */}
                    <div className="p-3 text-[9px] text-left">
                      {/* Dashboard header */}
                      <div className="flex justify-between items-center mb-2.5">
                        <span className="font-extrabold text-indigo-700 font-sans tracking-tight text-[10px]">Stud Pal</span>
                        <span className="bg-indigo-50 text-indigo-700 font-bold px-1.5 py-0.5 rounded-[4px] text-[7.5px]">WAEC Exam Prep</span>
                      </div>
                      
                      <p className="font-bold text-slate-800 tracking-tight leading-snug mb-3 text-[10.5px]">
                        Practice to ace your WAEC exam in just 10 minutes daily for free.
                      </p>

                      {/* Fake mini subject tiles */}
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { icon: "🌾", name: "Agriculture", clayClass: "clay-tile-indigo", textClass: "text-indigo-950" },
                          { icon: "🧬", name: "Biology", clayClass: "clay-tile-blue", textClass: "text-blue-950" },
                          { icon: "💼", name: "Commerce", clayClass: "clay-tile-amber", textClass: "text-amber-950" },
                          { icon: "💻", name: "Computer", clayClass: "clay-tile-emerald", textClass: "text-emerald-950" },
                          { icon: "✝️", name: "CRK", clayClass: "clay-tile-indigo", textClass: "text-indigo-950" },
                          { icon: "📈", name: "Economics", clayClass: "clay-tile-blue", textClass: "text-blue-950" }
                        ].map((sub, idx) => (
                          <div 
                            key={idx}
                            className={`${sub.clayClass} p-1.5 flex flex-col items-center justify-center text-center cursor-pointer`}
                          >
                            <span className="text-[12px] mb-0.5">{sub.icon}</span>
                            <span className={`font-black ${sub.textClass} text-[6.5px] scale-90`}>{sub.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                {/* Laptop Keyboard Base */}
                <div className="relative">
                  <div className="bg-slate-800 h-2.5 rounded-b-xl border-t border-slate-700 shadow-2xl relative z-10" />
                  <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-14 h-1 bg-slate-700 rounded-b-sm pointer-events-none z-20" />
                </div>
              </div>

              {/* Smartphone CSS Mockup overlapping slightly */}
              <div 
                className="relative w-36 aspect-[1/2] bg-[#0F172A] rounded-[24px] p-1.5 border border-slate-700 shadow-2xl shrink-0 -mt-6 md:-mt-0 md:-ml-8 z-20 cursor-pointer hover:-translate-y-1.5 hover:scale-[1.03] transition-all duration-500"
              >
                {/* Speaker top Notch */}
                <div className="absolute top-1 left-1/2 -translate-x-1/2 h-2.5 w-12 bg-[#0F172A] rounded-full flex items-center justify-center space-x-1 pointer-events-none">
                  <span className="w-1.5 h-[1.5px] bg-slate-500 rounded block" />
                  <span className="w-1 h-1 bg-slate-600 rounded-full block" />
                </div>
                {/* Screen Viewport */}
                <div className="clay-phone-screen h-full w-full overflow-hidden flex flex-col pt-1.5">
                  {/* Phone Header App Bar */}
                  <div className="bg-emerald-600 text-white p-2 text-[8px] font-bold text-left flex items-center space-x-1 shrink-0">
                    <span>📱</span>
                    <span>Select Subject</span>
                  </div>
                  {/* Subject vertical items replicating phone screen */}
                  <div className="flex-1 p-1 bg-slate-50/50 overflow-y-auto space-y-1 text-left">
                    {[
                      { icon: "🌿", name: "Agriculture", clayClass: "clay-list-item-indigo", textClass: "text-indigo-950" },
                      { icon: "🧬", name: "Biology", clayClass: "clay-list-item-blue", textClass: "text-blue-950" },
                      { icon: "💼", name: "Commerce", clayClass: "clay-list-item-amber", textClass: "text-amber-950" },
                      { icon: "💻", name: "Computer", clayClass: "clay-list-item-emerald", textClass: "text-emerald-950" },
                      { icon: "📈", name: "Economics", clayClass: "clay-list-item-indigo", textClass: "text-indigo-950" }
                    ].map((sub, idx) => (
                      <div 
                        key={idx}
                        className={`${sub.clayClass} p-1 flex items-center space-x-1.5 cursor-pointer`}
                      >
                        <span className="text-xs">{sub.icon}</span>
                        <span className={`text-[6.5px] font-black ${sub.textClass} font-sans`}>{sub.name}</span>
                      </div>
                    ))}
                  </div>
                  {/* Home soft indicator */}
                  <div className="pt-0.5 pb-1 flex justify-center bg-white shrink-0">
                    <div className="w-10 h-1 bg-slate-300 rounded" />
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column (Digging Worker & Coming Soon App Store / Play Store Badges) - Spans 5 columns */}
            <div className="lg:col-span-5 text-center lg:text-left flex flex-col items-center lg:items-start justify-center">
              
              {/* Illustration exactly replicating the digging cartoon boy as an elegant high-quality image */}
              <div 
                className="mb-6 flex justify-center w-full lg:justify-start" 
                id="under-construction-illustration"
              >
                <img 
                  src="https://drive.google.com/thumbnail?id=1Y3lYat17OY-fo6AoQGz9IW-EjvQFYXlA&sz=w1000" 
                  alt="Stud Pal construction work in progress"
                  className="w-52 h-44 object-contain rounded-2xl shadow-sm filter saturate-[1.05]"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Status and Launch Text */}
              <h3 className="text-lg md:text-xl font-extrabold text-[#111827] tracking-tight leading-snug font-sans mb-2">
                Looking for the app? We&apos;re still building it!
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal font-sans mb-8 max-w-sm">
                We&apos;ll let you know once it&apos;s ready for the big reveal.
              </p>

              {/* App Store and Google Play Download Badges (Accurate Black Badges) */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4" id="app-store-badges-container">
                
                {/* Replicated Google Play Store Badge */}
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => alert("Stud Pal for Android is undergoing final testing in Google Play Console. Stay tuned!")}
                  className="clay-btn-black-store text-white flex items-center space-x-2.5 px-4 py-2 transition duration-200 cursor-pointer text-left h-[48px] w-[148px] shrink-0 font-sans"
                >
                  {/* SVG Play Store Icon */}
                  <svg viewBox="0 0 512 512" className="w-[18px] h-[18px]" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M32.5 16.9C30 19.4 28.5 23.3 28.5 28.3v455.5c0 5 1.5 8.9 4 11.4l2.4 2.4L290.7 242v-5.4L34.9 14.5l-2.4 2.4z" fill="#00C6FF" />
                    <path d="M375.3 326.6L290.7 242v-5.4l84.6-84.6 2.1 1.2 100.2 57c28.6 16.3 28.6 42.9 0 59.2l-100.2 57-2.1 1.2z" fill="#FFCC00" />
                    <path d="M293.1 239.3L34.9 497.5c9.4 1 20.3-4.2 31.8-10.8l308.6-176.1-82.2-84z" fill="#FF3C00" />
                    <path d="M293.1 236.7l82.2-84L66.7 25.4c-11.5-6.6-22.3-11.8-31.8-10.8l258.2 222.1z" fill="#00F076" />
                  </svg>
                  <div className="flex flex-col select-none leading-none justify-center">
                    <span className="text-sm font-extrabold text-white tracking-tight">Google Play</span>
                  </div>
                </motion.button>

                {/* Replicated App Store Badge */}
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => alert("Stud Pal iOS client is completing review inside Apple TestFlight. Available on the App Store soon!")}
                  className="clay-btn-black-store text-white flex items-center space-x-2.5 px-4 py-2 transition duration-200 cursor-pointer text-left h-[48px] w-[148px] shrink-0 font-sans"
                >
                  {/* SVG Apple Icon */}
                  <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="white" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.21.67-2.93 1.49-.62.69-1.16 1.84-1.01 2.96 1.11.09 2.27-.56 2.95-1.39" />
                  </svg>
                  <div className="flex flex-col select-none leading-none justify-center">
                    <span className="text-sm font-extrabold text-white tracking-tight">App Store</span>
                  </div>
                </motion.button>

              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 10. DETAILED FOOTER PANEL */}
      <footer className="bg-slate-950 text-slate-400 py-16 px-6" id="landing-footer">
        <div className="max-w-7xl mx-auto">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-slate-800 text-left">
            
            {/* Branding Column */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2.5">
                <div className="h-10 w-20 flex items-center justify-center bg-white rounded-lg shadow-sm px-1.5">
                  <StudPalLogo darkMode={darkMode} className="h-9 w-18 filter drop-shadow-[0_2px_8px_rgba(124,58,237,0.3)]" />
                </div>
                <span className="font-extrabold text-white tracking-tight text-base font-sans">
                  STUDPAL
                </span>
              </div>
              <p className="text-[11.5px] text-slate-500 leading-relaxed font-sans">
                An unified software framework providing deep Socratic diagnostics, curriculum partition tools, and parental verification channels.
              </p>
            </div>

            {/* Column 2: Portals */}
            <div>
              <h5 className="text-[11px] font-mono font-extrabold text-slate-300 uppercase tracking-widest mb-4">
                Workspace Gateways
              </h5>
              <ul className="space-y-2 text-xs">
                <li>
                  <button onClick={() => onJoinGateway('student')} className="hover:text-amber-450 hover:text-amber-400 transition cursor-pointer">
                    Student Portal Hub
                  </button>
                </li>
                <li>
                  <button onClick={() => onJoinGateway('parent')} className="hover:text-amber-450 hover:text-amber-400 transition cursor-pointer">
                    Parent Monitor System
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Platform Features */}
            <div>
              <h5 className="text-[11px] font-mono font-extrabold text-slate-300 uppercase tracking-widest mb-4">
                Platform Features
              </h5>
              <ul className="space-y-2 text-xs">
                <li>
                  <a href="#courses" className="hover:text-amber-400 text-slate-400 transition cursor-pointer">
                    Socratic AI Tutor
                  </a>
                </li>
                <li>
                  <a href="#studpal-preview" className="hover:text-amber-400 text-slate-400 transition cursor-pointer">
                    Interactive Workspace
                  </a>
                </li>
                <li>
                  <a href="#diagnostics-fail" className="hover:text-amber-400 text-slate-400 transition cursor-pointer">
                    Diagnostic Assessments
                  </a>
                </li>
                <li>
                  <a href="#referral-program" className="hover:text-amber-400 text-slate-400 transition cursor-pointer">
                    Referral Program
                  </a>
                </li>
                <li>
                  <a href="#pricing-grid" className="hover:text-amber-400 text-slate-400 transition cursor-pointer">
                    Membership Pricing
                  </a>
                </li>
              </ul>
            </div>

          </div>

          <div className="pt-8 flex flex-col md:flex-row justify-between items-center text-[11px] font-mono gap-4">
            <div>
              <span>Guiding Your Learning Journey &copy; 2026 Studpal. All rights reserved.</span>
            </div>
            
            <div className="flex space-x-4">
              <button 
                onClick={() => {
                  setShowPrivacyPage(true);
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
                className="hover:text-white transition cursor-pointer text-[11px] font-mono bg-transparent border-none p-0 inline-block focus:outline-none"
              >
                Privacy Policy
              </button>
              <button 
                onClick={() => {
                  setShowTermsPage(true);
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
                className="hover:text-white transition cursor-pointer text-[11px] font-mono bg-transparent border-none p-0 inline-block focus:outline-none"
              >
                Terms of Service
              </button>
              <a href="#contact-faq" className="hover:text-white transition cursor-pointer">Contact Us</a>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
