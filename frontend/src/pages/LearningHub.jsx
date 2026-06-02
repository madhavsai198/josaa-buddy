import React, { useState } from 'react';
import { 
  BookOpen, HelpCircle, Layers, ShieldAlert, Award, 
  MapPin, CheckCircle, RefreshCw, ChevronRight, Play, AwardIcon 
} from 'lucide-react';

const LearningHub = () => {
  // Vocabulary terms
  const terms = [
    { name: 'JoSAA', definition: 'Joint Seat Allocation Authority. A unified body that manages and regulates the seat allocation for admissions to 110+ central engineering institutes including all IITs, NITs, IIITs and GFTIs.' },
    { name: 'CSAB', definition: 'Central Seat Allocation Board. Conducts special "spot rounds" to fill left-over vacant seats in NITs, IIITs, and GFTIs after all JoSAA rounds have concluded. Ranks requirements sometimes shift significantly here.' },
    { name: 'CRL Rank', definition: 'Common Rank List Rank. Your rank calculated across all candidates. General category seats are filled using CRL. Other categories also refer to CRL limits.' },
    { name: 'Category Rank', definition: 'Social reservation rank (OBC-NCL, SC, ST, EWS). Used specifically for allocating seats in category-reserved quotas.' },
    { name: 'Home State Quota', definition: 'Special 50% seat reservation in NITs and certain IIITs for students who cleared their Class 12 board examination in that state.' },
    { name: 'Other State Quota', definition: 'Seat allocation criteria for candidates applying to NITs outside of their home state (remaining 50% of the NIT seats).' },
    { name: 'IIT vs NIT vs IIIT vs GFTI', definition: 'IITs focus on advanced technology and research (Advanced Rank). NITs are national technology hubs (Mains Rank). IIITs focus exclusively on IT/Electronics. GFTIs are other government-funded universities.' },
    { name: 'Seat Matrix', definition: 'The precise distribution of seats across branches, categories, genders, and states for every institute published by JoSAA.' },
    { name: 'Opening / Closing Rank', definition: 'Opening rank is the highest score (first student admitted) to a branch. Closing rank is the minimum score threshold (last student admitted).' }
  ];

  // Freeze Float Slide Simulation States
  const [simStep, setSimStep] = useState(1);
  const [decision, setDecision] = useState(null); // 'freeze', 'float', 'slide'
  const [choicesList] = useState([
    { number: 1, name: 'IIT Bombay - Computer Science' },
    { number: 2, name: 'IIT Delhi - Computer Science' },
    { number: 3, name: 'IIT Delhi - Electrical Engineering' },
    { number: 4, name: 'IIT Madras - Aerospace Engineering' }, // Allocated in round 1
    { number: 5, name: 'NIT Trichy - Computer Science' },
  ]);

  const handleSimOption = (opt) => {
    setDecision(opt);
    setSimStep(2);
  };

  const resetSim = () => {
    setDecision(null);
    setSimStep(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center">
          <BookOpen className="mr-2 text-brand-500 animate-bounce" />
          <span>Counselling Knowledge & Learning Hub</span>
        </h1>
        <p className="text-sm text-slate-400">
          Master the terminologies, quotas, and rules of JoSAA and CSAB.
        </p>
      </div>

      {/* Freeze, Float, Slide Simulation Module */}
      <div className="p-8 rounded-3xl border border-indigo-100 dark:border-darkBorder bg-gradient-to-br from-white to-slate-50/50 dark:from-darkCard dark:to-slate-900/10 shadow-md space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center">
            <RefreshCw className="mr-2 text-indigo-500 animate-spin-slow" />
            <span>Interactive Freeze, Float, & Slide Simulator</span>
          </h2>
          <button 
            onClick={resetSim}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Reset Simulator
          </button>
        </div>

        <p className="text-xs text-slate-400">
          Understand seat upgrades between counselling rounds. Try choosing an option below to simulate the outcome.
        </p>

        {simStep === 1 && (
          <div className="space-y-6">
            {/* Round 1 Allocation Card */}
            <div className="p-5 rounded-2xl border border-indigo-100 dark:border-indigo-950/40 bg-indigo-50/30 dark:bg-indigo-950/10">
              <span className="text-2xs font-extrabold px-2.5 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-md uppercase tracking-wider">
                Round 1 Result
              </span>
              <p className="mt-3 text-sm text-slate-700 dark:text-slate-200">
                You have been allocated your <strong>Choice #4: {choicesList[3].name}</strong>.
              </p>
            </div>

            {/* List of choices */}
            <div className="space-y-2 max-w-md">
              <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wide">Your Choice List:</span>
              {choicesList.map((ch) => (
                <div 
                  key={ch.number} 
                  className={`p-2.5 rounded-lg border text-xs flex justify-between items-center ${
                    ch.number === 4 
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-extrabold shadow-sm'
                      : 'border-slate-100 dark:border-darkBorder text-slate-500'
                  }`}
                >
                  <span>{ch.number}. {ch.name}</span>
                  {ch.number === 4 && <span className="text-2xs uppercase bg-indigo-500 text-white px-2 py-0.5 rounded">Allocated</span>}
                </div>
              ))}
            </div>

            {/* Decisions grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* FREEZE */}
              <button
                onClick={() => handleSimOption('freeze')}
                className="p-5 text-left border border-slate-200 dark:border-darkBorder hover:border-red-500 hover:bg-red-500/5 dark:hover:bg-red-950/10 rounded-2xl transition-all"
              >
                <span className="font-extrabold text-xs text-red-600 dark:text-red-400 uppercase block mb-1">❄️ Freeze</span>
                <p className="text-2xs text-slate-400 leading-relaxed">
                  Lock in this seat permanently. You accept this college and withdraw from all subsequent rounds.
                </p>
              </button>

              {/* FLOAT */}
              <button
                onClick={() => handleSimOption('float')}
                className="p-5 text-left border border-slate-200 dark:border-darkBorder hover:border-emerald-500 hover:bg-emerald-500/5 dark:hover:bg-emerald-950/10 rounded-2xl transition-all"
              >
                <span className="font-extrabold text-xs text-emerald-600 dark:text-emerald-400 uppercase block mb-1">🌊 Float</span>
                <p className="text-2xs text-slate-400 leading-relaxed">
                  Hold this seat, but accept an upgrade to <strong>any higher preferred college/branch</strong> (Choices #1, #2, #3) if available in Round 2.
                </p>
              </button>

              {/* SLIDE */}
              <button
                onClick={() => handleSimOption('slide')}
                className="p-5 text-left border border-slate-200 dark:border-darkBorder hover:border-brand-500 hover:bg-brand-500/5 dark:hover:bg-brand-950/10 rounded-2xl transition-all"
              >
                <span className="font-extrabold text-xs text-brand-600 dark:text-brand-400 uppercase block mb-1">🚀 Slide</span>
                <p className="text-2xs text-slate-400 leading-relaxed">
                  Hold this seat, but accept upgrades <strong>only within this same college</strong> (IIT Delhi CS #2 or EE #3) in subsequent rounds.
                </p>
              </button>

            </div>
          </div>
        )}

        {simStep === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="p-5 rounded-2xl border border-indigo-100 dark:border-indigo-950/50 bg-indigo-50/20 dark:bg-indigo-950/10">
              <span className="text-2xs font-extrabold px-2.5 py-1 bg-indigo-500 text-white rounded-md uppercase tracking-wider">
                Simulated Round 2 Result
              </span>

              {decision === 'freeze' && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-extrabold text-red-600 dark:text-red-400 flex items-center">
                    <CheckCircle size={16} className="mr-1.5" />
                    Admission Locked: {choicesList[3].name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-300 leading-relaxed">
                    You have chosen <strong>Freeze</strong>. Your seat is confirmed. Your name is removed from the counseling pool, and you do not advance. You must pay seat acceptance fees and report to IIT Madras.
                  </p>
                </div>
              )}

              {decision === 'float' && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center">
                    <CheckCircle size={16} className="mr-1.5" />
                    Upgraded! Allocated Choice #2: {choicesList[1].name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-300 leading-relaxed">
                    Under <strong>Float</strong>, the algorithm checked your higher preferences. Ranks shifted and you qualified for IIT Delhi CSE (Choice #2). Your previous seat at IIT Madras is automatically released.
                  </p>
                </div>
              )}

              {decision === 'slide' && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-extrabold text-brand-600 dark:text-brand-400 flex items-center">
                    <CheckCircle size={16} className="mr-1.5" />
                    Upgraded within College! Allocated Choice #3: {choicesList[2].name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-300 leading-relaxed">
                    Under <strong>Slide</strong>, you requested updates only within the same institute (IIT Delhi). Ranks shifted, so you upgraded from IIT Delhi Electrical (Choice #3). You did not qualify for IIT Bombay CSE because it is a different institute.
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={resetSim}
              className="px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all hover:bg-slate-800"
            >
              Try Another Option
            </button>
          </div>
        )}
      </div>

      {/* Dictionary definition directory */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {terms.map((term, index) => (
          <div 
            key={index}
            className="p-5 rounded-2xl border border-slate-200/80 dark:border-darkBorder/60 bg-white dark:bg-darkCard shadow-sm space-y-2 hover:shadow-md transition-all"
          >
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              {term.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {term.definition}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LearningHub;
