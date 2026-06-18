import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GraduationCap, 
  Home, 
  Phone, 
  Target, 
  ArrowRight, 
  Check, 
  BookOpen,
  ChevronLeft
} from 'lucide-react';
import { EducationLevel } from '../types';

interface OnboardingFlowProps {
  studentName: string;
  onComplete: (data: {
    educationLevel: 'JSS 1' | 'JSS 2' | 'JSS 3' | 'SSS 1' | 'SSS 2' | 'SSS 3' | 'University' | 'Professional Certification';
    schoolName: string;
    whatsAppNumber: string;
    examGoal: string;
  }) => void;
  onCancel?: () => void;
  darkMode?: boolean;
}

export default function OnboardingFlow({ studentName, onComplete, onCancel, darkMode = false }: OnboardingFlowProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1); // 5 represents loading animation state
  
  // Form states
  const [selectedClass, setSelectedClass] = useState<'JSS 1' | 'JSS 2' | 'JSS 3' | 'SSS 1' | 'SSS 2' | 'SSS 3' | 'University' | 'Professional Certification' | null>(null);
  const [schoolName, setSchoolName] = useState('');
  const [whatsAppNumber, setWhatsAppNumber] = useState('');
  const [examGoal, setExamGoal] = useState('');

  const classOptions: { id: typeof selectedClass; label: string; sub: string; icon: React.ComponentType<any> }[] = [
    { id: 'JSS 1', label: 'JSS 1', sub: 'Secondary School', icon: BookOpen },
    { id: 'JSS 2', label: 'JSS 2', sub: 'Secondary School', icon: BookOpen },
    { id: 'JSS 3', label: 'JSS 3', sub: 'Secondary School', icon: BookOpen },
    { id: 'SSS 1', label: 'SSS 1', sub: 'Secondary School', icon: BookOpen },
    { id: 'SSS 2', label: 'SSS 2', sub: 'Secondary School', icon: BookOpen },
    { id: 'SSS 3', label: 'SSS 3', sub: 'Secondary School', icon: BookOpen },
    { id: 'University', label: 'College / University', sub: 'Higher Education', icon: GraduationCap },
    { id: 'Professional Certification', label: 'Professional Exam', sub: 'Certification & Career', icon: Target },
  ];

  const handleClassSelect = (classId: 'JSS 1' | 'JSS 2' | 'JSS 3' | 'SSS 1' | 'SSS 2' | 'SSS 3' | 'University' | 'Professional Certification') => {
    setSelectedClass(classId);
    // Slight modern delay for the auto-advance visual satisfaction
    setTimeout(() => {
      setStep(2);
    }, 280);
  };

  const handleCompleteSetup = () => {
    if (!selectedClass) return;
    setStep(5); // Show assembling spinner screen
    setTimeout(() => {
      let defaultSchool = 'Secondary Academic School';
      let defaultGoal = 'Crack school milestone goals and score straight A\'s!';
      
      if (selectedClass === 'University') {
        defaultSchool = 'University Campus';
        defaultGoal = 'Master semester course modules and achieve high grade point average!';
      } else if (selectedClass === 'Professional Certification') {
        defaultSchool = 'Professional Institute';
        defaultGoal = 'Ace the upcoming certification assessment and level up career skills!';
      }

      onComplete({
        educationLevel: selectedClass,
        schoolName: schoolName.trim() || defaultSchool,
        whatsAppNumber: whatsAppNumber.trim() || 'N/A',
        examGoal: examGoal.trim() || defaultGoal,
      });
    }, 1800); // 1.8 seconds simulating AI study plan generation precisely
  };

  // Modern progress bar segment math (4 steps total)
  const renderProgressBar = () => {
    const activePct = step === 5 ? 100 : (step / 4) * 100;
    return (
      <div className="w-full flex justify-between h-1 bg-slate-100 rounded-full overflow-hidden mb-10" id="onboarding-progress-bar">
        <div 
          className="h-full bg-[#2563EB] transition-all duration-300 ease-out" 
          style={{ width: `${activePct}%` }}
        />
      </div>
    );
  };

  const logoSrc = darkMode 
    ? "https://lh3.googleusercontent.com/d/1bQkA45w5T9j5aD6jTNLflw4JN33mhyWW" 
    : "https://lh3.googleusercontent.com/d/1HRM2D0U-DNnCPgEdtklDNnp6fVXDb86C";
  const logoMixBlend = darkMode ? "" : "mix-blend-multiply";

  return (
    <div className="min-h-screen bg-[#FCFDFF] dark:bg-black flex flex-col justify-between p-6 md:p-8 font-sans text-slate-800 dark:text-slate-200 antialiased" id="onboarding-flow-screen">
      
      {/* 1. TOP HEADER BRAND */}
      <header className="flex justify-between items-center w-full max-w-7xl mx-auto">
        <div className="flex items-center space-x-1.5">
          <div className={`h-8 w-16 flex items-center justify-center relative overflow-hidden bg-transparent rounded-lg shrink-0 ${logoMixBlend}`}>
            <img 
              loading="lazy" 
              src={logoSrc} 
              alt="Studpal AI Logo"
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white font-sans">
            Studpal AI
          </span>
        </div>
        {onCancel && (
          <button 
            onClick={onCancel}
            className="text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition cursor-pointer"
          >
            Back to Landing Page
          </button>
        )}
      </header>

      {/* 2. CENTERED ONBOARDING CARD BOX */}
      <main className="flex-1 flex items-center justify-center w-full py-8">
        <div className="w-full max-w-[580px] bg-white dark:bg-[#02040a] rounded-3xl border border-slate-100/80 dark:border-slate-800/80 shadow-[0_12px_40px_rgba(0,0,0,0.03)] p-8 md:p-11 text-center flex flex-col justify-between min-h-[460px]">
          
          <AnimatePresence mode="wait">
            
            {/* STEP 1: CLASS SELECTION */}
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 text-left"
              >
                <div className="text-center space-y-1.5 mb-2">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                    Which class are you in?
                  </h1>
                  <p className="text-slate-400 text-[13px] font-sans">
                    Help us personalize your experience to better serve you
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  {classOptions.map((opt) => {
                    const isSelected = selectedClass === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleClassSelect(opt.id!)}
                        className={`p-5 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between h-[106px] ${
                          isSelected 
                            ? 'border-[#2563EB] dark:border-blue-500 bg-[#F5F8FF] dark:bg-blue-950/25 shadow-xs' 
                            : 'border-slate-100 dark:border-slate-850 bg-white dark:bg-[#070f21] hover:border-slate-200 dark:hover:border-slate-700 hover:shadow-xs'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg w-fit ${isSelected ? 'bg-indigo-100 dark:bg-blue-950/40 text-[#2563EB] dark:text-blue-400' : 'bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-550'}`}>
                          <opt.icon className="h-4.5 w-4.5 stroke-[2.5]" />
                        </div>
                        <div>
                          <span className="block font-bold text-[14px] text-slate-800 dark:text-slate-200 leading-tight">
                            {opt.label}
                          </span>
                          <span className="block text-[11px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5">
                            {opt.sub}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 2: SCHOOL NAME */}
            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 text-left"
              >
                <div className="text-center space-y-1.5 mb-8">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                    Where do you study?
                  </h1>
                  <p className="text-slate-400 text-[13px] font-sans">
                    Help us personalize your experience to better serve you
                  </p>
                </div>

                {renderProgressBar()}

                <div className="space-y-4">
                  <div className="relative rounded-2xl">
                    <div className="absolute inset-y-0 left-0 pl-4.5 flex items-center pointer-events-none">
                      <Home className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      className="block w-full pl-12.5 pr-4.5 py-4 border-2 border-slate-100 bg-white rounded-2xl focus:outline-none focus:border-[#2563EB] text-[14px] font-sans transition-all placeholder-slate-400"
                      placeholder={
                        selectedClass === 'University'
                          ? 'Enter your college or university name'
                          : selectedClass === 'Professional Certification'
                          ? 'Enter your professional exam'
                          : 'Enter your school name'
                      }
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && schoolName.trim() && setStep(3)}
                    />
                  </div>

                  <button
                    onClick={() => schoolName.trim() && setStep(3)}
                    disabled={!schoolName.trim()}
                    className="w-full py-4 px-6 rounded-2xl font-bold text-white bg-[#2563EB] hover:bg-blue-700 transition cursor-pointer flex items-center justify-center space-x-1 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>Continue</span>
                    <ArrowRight className="h-4.5 w-4.5 stroke-[2.5]" />
                  </button>

                  <button
                    onClick={() => setStep(1)}
                    className="w-full text-center text-xs font-bold text-slate-400 hover:text-slate-600 transition pt-2 cursor-pointer flex items-center justify-center space-x-1"
                  >
                    <ChevronLeft className="h-4 w-4 stroke-[2.5]" />
                    <span>Go back to previous step</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: PHONE NUMBER */}
            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 text-left"
              >
                <div className="text-center space-y-1.5 mb-8">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                    What is your phone number?
                  </h1>
                  <p className="text-slate-400 text-[13px] font-sans">
                    Help us personalize your experience to better serve you
                  </p>
                </div>

                {renderProgressBar()}

                <div className="space-y-4">
                  <div className="relative rounded-2xl">
                    <div className="absolute inset-y-0 left-0 pl-4.5 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-indigo-500" />
                    </div>
                     <input
                      type="tel"
                      className="block w-full pl-12.5 pr-4.5 py-4 border-2 border-slate-100 bg-white rounded-2xl focus:outline-none focus:border-[#2563EB] text-[14px] font-sans transition-all placeholder-slate-400"
                      placeholder="Enter your phone number"
                      value={whatsAppNumber}
                      onChange={(e) => setWhatsAppNumber(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && whatsAppNumber.trim() && (selectedClass === 'Professional Certification' ? handleCompleteSetup() : setStep(4))}
                    />
                  </div>
 
                  <button
                    onClick={() => whatsAppNumber.trim() && (selectedClass === 'Professional Certification' ? handleCompleteSetup() : setStep(4))}
                    disabled={!whatsAppNumber.trim()}
                    className="w-full py-4 px-6 rounded-2xl font-bold text-white bg-[#2563EB] hover:bg-blue-700 transition cursor-pointer flex items-center justify-center space-x-1 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>Continue</span>
                    <ArrowRight className="h-4.5 w-4.5 stroke-[2.5]" />
                  </button>

                  <button
                    onClick={() => setStep(2)}
                    className="w-full text-center text-xs font-bold text-slate-400 hover:text-slate-600 transition pt-2 cursor-pointer flex items-center justify-center space-x-1"
                  >
                    <ChevronLeft className="h-4 w-4 stroke-[2.5]" />
                    <span>Go back to previous step</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 4: STUDY GOAL */}
            {step === 4 && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 text-left"
              >
                <div className="text-center space-y-1.5 mb-8">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                    What is your study goal?
                  </h1>
                  <p className="text-slate-400 text-[13px] font-sans">
                    Help us personalize your experience to better serve you
                  </p>
                </div>

                {renderProgressBar()}

                <div className="space-y-4">
                  <div className="relative rounded-2xl">
                    <textarea
                      rows={4}
                      className="block w-full p-4.5 border-2 border-slate-100 bg-white rounded-2xl focus:outline-none focus:border-[#2563EB] text-[13.5px] font-sans transition-all placeholder-slate-400 resize-none leading-relaxed"
                      placeholder="e.g. I want to clear my WAEC exams with straight A's and gain admission to study medicine."
                      value={examGoal}
                      onChange={(e) => setExamGoal(e.target.value)}
                    />
                  </div>

                  <button
                    onClick={handleCompleteSetup}
                    disabled={!selectedClass || !examGoal.trim()}
                    className="w-full py-4 px-6 rounded-2xl font-black text-white bg-[#2563EB] hover:bg-blue-700 transition cursor-pointer flex items-center justify-center space-x-1.5 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>Complete Setup</span>
                    <Check className="h-4.5 w-4.5 stroke-[2.5]" />
                  </button>

                  <button
                    onClick={() => setStep(3)}
                    className="w-full text-center text-xs font-bold text-slate-400 hover:text-slate-600 transition pt-2 cursor-pointer flex items-center justify-center space-x-1"
                  >
                    <ChevronLeft className="h-4 w-4 stroke-[2.5]" />
                    <span>Go back to previous step</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 5: ASSEMBLING DYNAMIC SPINNER */}
            {step === 5 && (
              <motion.div
                key="step-5"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6 py-10 flex flex-col items-center justify-center text-center"
              >
                <div className="relative flex items-center justify-center">
                  <div className="h-16 w-16 rounded-full border-4 border-slate-100 border-t-[#2563EB] animate-spin" />
                  <GraduationCap className="h-6 w-6 text-[#2563EB] absolute" />
                </div>
                
                <div className="space-y-2 max-w-sm mt-4">
                  <h2 className="text-xl font-extrabold text-slate-900 tracking-tight font-sans">
                    Assembling your customized study plan...
                  </h2>
                  <p className="text-slate-400 text-xs leading-relaxed font-semibold">
                    We are configuring diagnostic checkpoints, active recall questions, and study structures suited for {selectedClass || 'your level'}.
                  </p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
          
        </div>
      </main>

      {/* 3. BOTTOM FOOTER BAR */}
      <footer className="w-full max-w-7xl mx-auto text-center py-4 border-t border-slate-50 text-[11px] text-slate-400 font-semibold font-mono">
        &copy; 2026 Studpal AI Platform &bull; Empowering Secondary Academic Achievement
      </footer>

    </div>
  );
}
