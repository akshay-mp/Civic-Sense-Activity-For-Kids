import { useState, useEffect } from 'react';
import { Trash2, CheckCircle2, Star, RefreshCw, Sparkles, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

type TrashItem = {
  id: number;
  type: 'paper' | 'plastic' | 'food';
  x: number;
  y: number;
  rotation: number;
};

const levels = [
  { id: 1, name: 'Clean My Room', bg: 'bg-blue-100', trashCount: 5, emoji: '🛏️' },
  { id: 2, name: 'Clean My Table', bg: 'bg-amber-100', trashCount: 8, emoji: '📚' },
  { id: 3, name: 'Clean the Park', bg: 'bg-emerald-100', trashCount: 12, emoji: '🌳' },
];

export default function CleanUpGame() {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [trash, setTrash] = useState<TrashItem[]>([]);
  const [score, setScore] = useState(0);
  const [isLevelComplete, setIsLevelComplete] = useState(false);

  const level = levels[currentLevel];

  const generateTrash = () => {
    const newTrash: TrashItem[] = [];
    for (let i = 0; i < level.trashCount; i++) {
      newTrash.push({
        id: i,
        type: ['paper', 'plastic', 'food'][Math.floor(Math.random() * 3)] as any,
        x: 10 + Math.random() * 80,
        y: 10 + Math.random() * 70,
        rotation: Math.random() * 360,
      });
    }
    setTrash(newTrash);
    setIsLevelComplete(false);
  };

  useEffect(() => {
    generateTrash();
  }, [currentLevel]);

  const removeTrash = (id: number) => {
    setTrash((prev) => {
      const updated = prev.filter((t) => t.id !== id);
      if (updated.length === 0) {
        setIsLevelComplete(true);
        setScore((s) => s + 100);
        confetti({
          particleCount: 200,
          spread: 100,
          origin: { y: 0.5 },
          colors: ['#a3e635', '#fbbf24', '#38bdf8', '#f87171']
        });
      }
      return updated;
    });
  };

  const nextLevel = () => {
    if (currentLevel < levels.length - 1) {
      setCurrentLevel(currentLevel + 1);
    } else {
      setCurrentLevel(0);
      setScore(0);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="text-center space-y-6">
        <h1 className="text-5xl md:text-6xl font-black text-lime-600 drop-shadow-sm">Clean Up Game 🧹</h1>
        <p className="text-2xl font-bold text-lime-700">Tap the trash to pick it up!</p>
        <div className="flex items-center justify-center gap-2 text-green-600 bg-green-100 px-4 py-2 rounded-full border-4 border-green-300 w-max mx-auto font-bold">
          <ShieldCheck className="w-5 h-5" /> Safe & Fun Learning
        </div>
      </div>

      <div className="flex justify-between items-center bg-white p-6 rounded-[2rem] border-4 border-slate-800 shadow-[8px_8px_0px_0px_rgba(30,41,59,1)]">
        <div className="flex items-center gap-4">
          <div className="bg-lime-400 p-4 rounded-2xl border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] text-4xl">
            {level.emoji}
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-800">{level.name}</h2>
            <p className="text-lg text-slate-500 font-bold uppercase tracking-wider">Level {level.id} of {levels.length}</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-yellow-400 text-slate-800 px-6 py-3 rounded-full font-black text-2xl border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)]">
            <Star className="w-8 h-8 fill-current text-white" /> {score}
          </div>
          <button 
            onClick={generateTrash}
            className="p-4 bg-slate-200 hover:bg-slate-300 rounded-full transition-colors border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] hover:translate-y-1 hover:shadow-none"
            title="Reset Level"
          >
            <RefreshCw className="w-8 h-8 text-slate-800" />
          </button>
        </div>
      </div>

      <div className={`relative h-[600px] w-full rounded-[3rem] overflow-hidden border-8 border-slate-800 shadow-[8px_8px_0px_0px_rgba(30,41,59,1)] ${level.bg} transition-colors duration-500`}>
        {trash.map((item) => (
          <button
            key={item.id}
            onClick={() => removeTrash(item.id)}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: `rotate(${item.rotation}deg)`,
            }}
            className="absolute p-2 hover:scale-125 transition-transform cursor-pointer group z-10"
          >
            <div className="bg-white p-4 rounded-2xl border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] group-hover:border-lime-400 group-hover:bg-lime-50 text-5xl">
              {item.type === 'paper' && '📄'}
              {item.type === 'plastic' && '🥤'}
              {item.type === 'food' && '🍌'}
            </div>
          </button>
        ))}

        {isLevelComplete && (
          <div className="absolute inset-0 bg-slate-800/60 backdrop-blur-sm flex items-center justify-center p-6 text-center animate-in fade-in duration-500 z-50">
            <div className="bg-white rounded-[3rem] p-12 border-8 border-lime-400 shadow-[12px_12px_0px_0px_rgba(163,230,53,1)] max-w-lg w-full space-y-8 transform animate-in zoom-in duration-300 relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-lime-100 rounded-full opacity-50" />
              <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-yellow-100 rounded-full opacity-50" />
              
              <div className="w-32 h-32 bg-lime-400 rounded-full flex items-center justify-center mx-auto border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] relative z-10">
                <CheckCircle2 className="w-20 h-20 text-slate-800" />
              </div>
              <div className="space-y-4 relative z-10">
                <h2 className="text-5xl font-black text-slate-800">Sparkling Clean! ✨</h2>
                <p className="text-2xl font-bold text-slate-600">You did a great job cleaning up the {level.name.toLowerCase()}!</p>
              </div>
              <button
                onClick={nextLevel}
                className="w-full bg-lime-400 text-slate-800 py-6 rounded-3xl font-black text-3xl hover:bg-lime-500 transition-all border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] hover:translate-y-1 hover:shadow-none flex items-center justify-center gap-3 relative z-10"
              >
                {currentLevel < levels.length - 1 ? 'Next Level' : 'Play Again'} <Sparkles className="w-8 h-8" />
              </button>
            </div>
          </div>
        )}

        {trash.length > 0 && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-white px-8 py-4 rounded-full border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] text-2xl font-black text-slate-800 z-20">
            Tap the trash! ({trash.length} left)
          </div>
        )}
      </div>
    </div>
  );
}
