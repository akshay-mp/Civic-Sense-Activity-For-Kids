import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { Play, Square, Loader2, Star, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const stories = [
  {
    id: 1,
    title: 'The Magic Dustbin',
    text: 'Raju loved eating bananas. One day, he threw the peel on the road. An old uncle slipped on it! Raju felt very bad. He learned that we should always throw garbage in the dustbin. Do use dustbins. Do not litter on the road.',
    color: 'bg-amber-400',
    emoji: '🍌'
  },
  {
    id: 2,
    title: 'The Crying River',
    text: 'Sita went to the river with her family. People were throwing plastic bags in the water. The fish were sad. Sita told everyone to stop. They cleaned the river together. Do keep rivers clean. Do not throw plastic in water.',
    color: 'bg-sky-400',
    emoji: '🐟'
  },
  {
    id: 3,
    title: 'The Happy Garden',
    text: 'In the park, some kids were plucking flowers and breaking branches. The gardener was sad. Rohan stopped them and said flowers look beautiful on plants. Do protect plants. Do not pluck flowers.',
    color: 'bg-lime-400',
    emoji: '🌻'
  }
];

export default function Stories() {
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [stars, setStars] = useState(0);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const playStory = async (story: typeof stories[0]) => {
    stopAudio();

    setLoadingId(story.id);
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-preview-tts',
        contents: [{ parts: [{ text: `Read this story clearly, slowly, and cheerfully for little kids: ${story.text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        if (!audioContextRef.current) {
          audioContextRef.current = new AudioContext({ sampleRate: 24000 });
        }
        
        const binaryString = atob(base64Audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        const pcm16 = new Int16Array(bytes.buffer);
        const float32 = new Float32Array(pcm16.length);
        for (let i = 0; i < pcm16.length; i++) {
          float32[i] = pcm16[i] / 32768;
        }
        
        const audioBuffer = audioContextRef.current.createBuffer(1, float32.length, 24000);
        audioBuffer.getChannelData(0).set(float32);
        
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        
        source.onended = () => {
          setPlayingId(null);
          setStars(s => s + 1);
          confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        };
        
        sourceNodeRef.current = source;
        source.start();
        setPlayingId(story.id);
      }
    } catch (error) {
      console.error('Error generating audio:', error);
      alert('Oops! The storybook is stuck. Let\'s try again!');
    } finally {
      setLoadingId(null);
    }
  };

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current.disconnect();
      sourceNodeRef.current = null;
    }
    setPlayingId(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      <div className="text-center space-y-6 relative">
        <div className="absolute top-0 right-10 bg-yellow-400 px-6 py-3 rounded-full border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] flex items-center gap-2 font-black text-xl transform rotate-3">
          <Star className="w-6 h-6 fill-current text-white" /> {stars} Stars
        </div>
        
        <h1 className="text-5xl md:text-6xl font-black text-amber-600 drop-shadow-sm">Do & Don't Stories 📚</h1>
        <p className="text-2xl font-bold text-amber-700">Listen to stories and learn good habits!</p>
        
        <div className="flex items-center justify-center gap-2 text-green-600 bg-green-100 px-4 py-2 rounded-full border-4 border-green-300 w-max mx-auto font-bold">
          <ShieldCheck className="w-5 h-5" /> Kid-Friendly Content
        </div>
      </div>

      <div className="grid gap-8">
        {stories.map((story) => (
          <div key={story.id} className="bg-white rounded-[2.5rem] p-8 border-4 border-slate-800 shadow-[8px_8px_0px_0px_rgba(30,41,59,1)] flex flex-col md:flex-row gap-8 items-center relative overflow-hidden group hover:-translate-y-1 transition-transform">
            <div className={`absolute -left-10 -top-10 w-32 h-32 rounded-full opacity-20 ${story.color}`} />
            
            <div className={`w-24 h-24 rounded-full border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] flex items-center justify-center text-5xl bg-white z-10 flex-shrink-0 group-hover:scale-110 transition-transform`}>
              {story.emoji}
            </div>
            
            <div className="flex-1 space-y-4 z-10 text-center md:text-left">
              <h2 className="text-3xl font-black text-slate-800">{story.title}</h2>
              <p className="text-xl font-bold text-slate-600 leading-relaxed bg-slate-50 p-6 rounded-3xl border-2 border-slate-200">{story.text}</p>
            </div>
            
            <div className="flex-shrink-0 z-10 w-full md:w-auto">
              {playingId === story.id ? (
                <button
                  onClick={stopAudio}
                  className="flex items-center justify-center gap-3 bg-red-500 text-white px-8 py-6 rounded-3xl font-black text-2xl border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] hover:translate-y-1 hover:shadow-none transition-all w-full"
                >
                  <Square className="w-8 h-8 fill-current" /> Stop
                </button>
              ) : (
                <button
                  onClick={() => playStory(story)}
                  disabled={loadingId !== null}
                  className={`flex items-center justify-center gap-3 ${story.color} text-slate-800 px-8 py-6 rounded-3xl font-black text-2xl border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] hover:translate-y-1 hover:shadow-none transition-all disabled:opacity-50 w-full`}
                >
                  {loadingId === story.id ? (
                    <><Loader2 className="w-8 h-8 animate-spin" /> Loading...</>
                  ) : (
                    <><Play className="w-8 h-8 fill-current" /> Listen</>
                  )}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
