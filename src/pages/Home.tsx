import { Link } from 'react-router';
import { BookOpen, Mic, Trash2, Sparkles } from 'lucide-react';

export default function Home() {
  const features = [
    { path: '/stories', title: 'Do & Don\'t Stories', icon: BookOpen, desc: 'Listen to fun stories about good habits!', color: 'bg-amber-400' },
    { path: '/speak', title: 'Speak Out Loud', icon: Mic, desc: 'Practice saying NO to bad habits!', color: 'bg-red-400' },
    { path: '/game', title: 'Clean Up Game', icon: Trash2, desc: 'Help clean the room and the city!', color: 'bg-lime-400' },
  ];

  return (
    <div className="space-y-12">
      <div className="text-center space-y-6 relative">
        <div className="absolute -top-10 left-10 text-6xl animate-bounce hidden md:block">🌟</div>
        <div className="absolute top-10 right-10 text-6xl animate-pulse hidden md:block">🎈</div>
        
        <h1 className="text-5xl md:text-7xl font-black text-slate-800 tracking-tight drop-shadow-md">
          Welcome to <br className="md:hidden" />
          <span className="text-sky-500">Civic Sense Kids!</span> 🇮🇳
        </h1>
        <p className="text-2xl font-bold text-slate-600 max-w-3xl mx-auto leading-relaxed">
          Let's learn how to keep our India clean, green, and beautiful together! Pick a fun activity below to start.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <Link key={f.path} to={f.path} className="block group">
              <div className={`bg-white rounded-[2rem] border-4 border-slate-800 p-8 shadow-[8px_8px_0px_0px_rgba(30,41,59,1)] hover:shadow-none hover:translate-y-2 hover:translate-x-2 transition-all h-full flex flex-col items-center text-center space-y-6 relative overflow-hidden`}>
                <div className={`absolute -right-10 -top-10 w-32 h-32 rounded-full opacity-20 ${f.color}`} />
                <div className={`absolute -left-10 -bottom-10 w-24 h-24 rounded-full opacity-20 ${f.color}`} />
                
                <div className={`p-6 rounded-3xl border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] ${f.color} group-hover:scale-110 transition-transform relative z-10`}>
                  <Icon className="w-12 h-12 text-slate-800" />
                </div>
                
                <div className="space-y-3 relative z-10">
                  <h2 className="text-3xl font-black text-slate-800">{f.title}</h2>
                  <p className="text-xl font-bold text-slate-600">{f.desc}</p>
                </div>
                
                <div className="mt-auto pt-4 relative z-10">
                  <span className={`inline-flex items-center gap-2 px-6 py-3 rounded-full border-4 border-slate-800 font-black text-slate-800 ${f.color}`}>
                    Let's Go! <Sparkles className="w-5 h-5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
