import { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Video, Loader2, Play, AlertCircle, Download, ShieldCheck, Sparkles } from 'lucide-react';

export default function CivicVision() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('');

  const checkKey = async () => {
    const selected = await (window as any).aistudio.hasSelectedApiKey();
    if (!selected) {
      await (window as any).aistudio.openSelectKey();
    }
  };

  const generateVideo = async () => {
    if (!prompt) return;
    
    await checkKey();
    setIsGenerating(true);
    setStatus('Starting video generation...');
    setVideoUrl(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: `A cinematic video of a clean and green Indian city with ${prompt}. High quality, vibrant colors, children playing safely, solar panels, clean roads, no garbage, lots of trees, futuristic but traditional Indian architecture, child-friendly illustration style.`,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });

      setStatus('Building your vision... this may take a few minutes.');
      
      // Poll for completion
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
        setStatus('Still working on it... almost there!');
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const response = await fetch(downloadLink, {
          method: 'GET',
          headers: {
            'x-goog-api-key': process.env.GEMINI_API_KEY!,
          },
        });
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
      }
    } catch (error: any) {
      console.error('Error generating video:', error);
      if (error.message?.includes('Requested entity was not found')) {
        alert('Please ask an adult to select a valid paid API key to use video generation.');
        await (window as any).aistudio.openSelectKey();
      } else {
        alert('Oops! The video maker is taking a break. Let\'s try again!');
      }
    } finally {
      setIsGenerating(false);
      setStatus('');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      <div className="text-center space-y-6">
        <h1 className="text-5xl md:text-6xl font-black text-pink-600 drop-shadow-sm">Civic Vision 🎥</h1>
        <p className="text-2xl font-bold text-pink-700">Bring your clean city to life with AI video!</p>
        <div className="flex items-center justify-center gap-2 text-green-600 bg-green-100 px-4 py-2 rounded-full border-4 border-green-300 w-max mx-auto font-bold">
          <ShieldCheck className="w-5 h-5" /> Safe Content Generation
        </div>
      </div>

      <div className="bg-white rounded-[3rem] p-10 border-8 border-pink-400 shadow-[8px_8px_0px_0px_rgba(244,114,182,1)] space-y-10 relative overflow-hidden">
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-pink-100 rounded-full opacity-50" />
        
        <div className="space-y-6 relative z-10">
          <label className="text-2xl font-black text-slate-800 uppercase tracking-wider">Describe your vision</label>
          <div className="flex flex-col md:flex-row gap-6">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. kids planting trees in a clean park..."
              className="flex-1 p-6 rounded-3xl border-4 border-slate-800 focus:ring-4 focus:ring-pink-400 focus:border-slate-800 outline-none text-slate-800 text-xl font-bold shadow-[4px_4px_0px_0px_rgba(30,41,59,1)]"
            />
            <button
              onClick={generateVideo}
              disabled={isGenerating || !prompt}
              className="bg-pink-400 text-slate-800 px-10 py-6 rounded-3xl font-black text-2xl hover:bg-pink-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] hover:translate-y-1 hover:shadow-none"
            >
              {isGenerating ? (
                <Loader2 className="w-8 h-8 animate-spin" />
              ) : (
                <Sparkles className="w-8 h-8" />
              )}
              {isGenerating ? 'Generating...' : 'Make Video!'}
            </button>
          </div>
          <p className="text-sm text-slate-500 font-bold">
            Ask an adult to help with the API key! 
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline ml-1 text-sky-500">Learn more</a>
          </p>
        </div>

        <div className="bg-slate-100 rounded-[3rem] aspect-video flex items-center justify-center border-8 border-slate-800 shadow-[8px_8px_0px_0px_rgba(30,41,59,1)] overflow-hidden relative group z-10">
          {videoUrl ? (
            <video 
              src={videoUrl} 
              controls 
              className="w-full h-full object-cover"
              autoPlay
              loop
            />
          ) : (
            <div className="text-center space-y-6 p-12">
              <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mx-auto border-4 border-slate-200">
                <Video className="w-16 h-16 text-slate-300" />
              </div>
              <p className="text-slate-400 font-black text-2xl">Your civic vision will appear here!</p>
            </div>
          )}
          
          {isGenerating && (
            <div className="absolute inset-0 bg-white/90 backdrop-blur-md flex flex-col items-center justify-center space-y-8 p-12 text-center">
              <div className="relative">
                <Loader2 className="w-24 h-24 text-pink-500 animate-spin" />
                <Video className="w-10 h-10 text-pink-400 absolute inset-0 m-auto" />
              </div>
              <div className="space-y-4">
                <p className="text-pink-600 font-black text-4xl animate-pulse">{status}</p>
                <p className="text-slate-500 text-xl font-bold max-w-md mx-auto">
                  Video generation is a complex process. Please stay on this page while we build your vision.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-pink-100 rounded-[2rem] p-8 border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] flex gap-6 items-start relative z-10">
          <div className="bg-white p-3 rounded-full border-4 border-slate-800 shadow-[2px_2px_0px_0px_rgba(30,41,59,1)]">
            <AlertCircle className="w-8 h-8 text-pink-500" />
          </div>
          <div className="space-y-2">
            <h3 className="font-black text-2xl text-slate-800">Why use Civic Vision?</h3>
            <p className="text-lg font-bold text-slate-600 leading-relaxed">
              Seeing a clean and beautiful city in motion helps us understand the impact of our small actions. 
              Use this tool to visualize the future we are building together!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
