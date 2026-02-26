import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { Mic, Square, Loader2, CheckCircle2, XCircle, ShieldCheck, Sparkles, Video, Play, Volume2 } from 'lucide-react';
import confetti from 'canvas-confetti';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// In a production app, these URLs would come from your database
// and point to pre-generated Veo videos stored in a CDN or cloud storage.
const scenarios = [
  {
    id: 1,
    badVideoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', // Placeholder for "throwing garbage" video
    goodVideoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', // Placeholder for "picking up garbage" video
    agentPrompt: 'Oh no! They threw garbage on the street! Tell them: Stop, put the garbage in the dustbin!',
    expected: ['stop', 'garbage', 'dustbin', 'bin', 'trash', 'pick'],
    successMessage: 'Great job! They picked it up and put it in the bin! 🌟',
    color: 'bg-red-400'
  },
  {
    id: 2,
    badVideoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', // Placeholder for "spitting" video
    goodVideoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', // Placeholder for "cleaning wall" video
    agentPrompt: 'Yuck! They are making the wall dirty! Tell them: Stop, do not spit on the wall!',
    expected: ['stop', 'spit', 'spitting', 'wall', 'dirty', 'clean'],
    successMessage: 'Awesome! They cleaned it up and said sorry! 🚫',
    color: 'bg-amber-400'
  },
  {
    id: 3,
    badVideoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', // Placeholder for "red light" video
    goodVideoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4', // Placeholder for "waiting at light" video
    agentPrompt: 'Danger! They are crossing on a red light! Tell them: Stop, wait for the green signal!',
    expected: ['stop', 'wait', 'green', 'signal', 'red', 'light', 'back'],
    successMessage: 'Phew! They went back to wait for the green light! 🚥',
    color: 'bg-sky-400'
  }
];

type Step = 
  | 'idle' 
  | 'playing_bad' 
  | 'prompting' 
  | 'waiting_for_input' 
  | 'recording' 
  | 'processing' 
  | 'playing_good' 
  | 'success_feedback' 
  | 'fail_feedback';

export default function SpeakOut() {
  const [currentScenario, setCurrentScenario] = useState(0);
  const [step, setStep] = useState<Step>('idle');
  const [transcript, setTranscript] = useState('');
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const playTTS = async (text: string) => {
    try {
      if (sourceNodeRef.current) {
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
      }

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-preview-tts',
        contents: [{ parts: [{ text }] }],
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
        
        sourceNodeRef.current = source;
        source.start();
        
        return new Promise((resolve) => {
          source.onended = resolve;
        });
      }
    } catch (error) {
      console.error('TTS Error:', error);
    }
  };

  const startScenario = async () => {
    setTranscript('');
    setStep('playing_bad');
  };

  const handleVideoEnded = async () => {
    if (step === 'playing_bad') {
      setStep('prompting');
      await playTTS(scenarios[currentScenario].agentPrompt);
      setStep('waiting_for_input');
    } else if (step === 'playing_good') {
      setStep('success_feedback');
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#f87171', '#38bdf8', '#fbbf24', '#a3e635']
      });
      await playTTS(scenarios[currentScenario].successMessage);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processAudio(audioBlob);
      };

      mediaRecorder.start();
      setStep('recording');
      setTranscript('');
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Please ask an adult to allow microphone access!');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && step === 'recording') {
      mediaRecorderRef.current.stop();
      setStep('processing');
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const processAudio = async (audioBlob: Blob) => {
    try {
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = async () => {
        const base64data = (reader.result as string).split(',')[1];
        
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: [
            {
              parts: [
                {
                  inlineData: {
                    mimeType: 'audio/webm',
                    data: base64data
                  }
                },
                { text: 'Transcribe this audio exactly. Just return the text. Keep it safe for kids.' }
              ]
            }
          ]
        });

        const text = response.text?.toLowerCase() || '';
        setTranscript(text);
        
        const scenario = scenarios[currentScenario];
        const isSuccess = scenario.expected.some(word => text.includes(word));
        
        if (isSuccess) {
          setStep('playing_good');
        } else {
          setStep('fail_feedback');
          await playTTS("Try saying: Stop, put the garbage in the dustbin!");
          setStep('waiting_for_input');
        }
      };
    } catch (error) {
      console.error('Error processing audio:', error);
      alert('Oops! Something went wrong. Let\'s try again!');
      setStep('waiting_for_input');
    }
  };

  const nextScenario = () => {
    setCurrentScenario((prev) => (prev + 1) % scenarios.length);
    setStep('idle');
    setTranscript('');
  };

  const scenario = scenarios[currentScenario];

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="text-center space-y-6">
        <h1 className="text-5xl md:text-6xl font-black text-red-600 drop-shadow-sm">Speak Out Loud! 🗣️</h1>
        <p className="text-2xl font-bold text-red-500">See something wrong? Say NO loudly!</p>
        <div className="flex items-center justify-center gap-2 text-green-600 bg-green-100 px-4 py-2 rounded-full border-4 border-green-300 w-max mx-auto font-bold">
          <ShieldCheck className="w-5 h-5" /> Voice Data is NOT Saved
        </div>
      </div>

      <div className="bg-white rounded-[3rem] overflow-hidden border-8 border-slate-800 shadow-[8px_8px_0px_0px_rgba(30,41,59,1)] relative">
        <div className="absolute top-4 right-4 bg-white px-4 py-2 rounded-full border-4 border-slate-800 font-black text-xl z-30 shadow-[2px_2px_0px_0px_rgba(30,41,59,1)]">
          {currentScenario + 1} / {scenarios.length}
        </div>
        
        <div className="relative w-full aspect-video bg-slate-900 border-b-8 border-slate-800 flex items-center justify-center overflow-hidden">
          {step === 'idle' && (
            <div className="text-center space-y-6 p-8">
              <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto border-4 border-slate-700">
                <Video className="w-12 h-12 text-slate-400" />
              </div>
              <button
                onClick={startScenario}
                className={`bg-red-500 text-white px-8 py-4 rounded-full font-black text-2xl hover:bg-red-600 transition-all border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] hover:translate-y-1 hover:shadow-none flex items-center gap-3 mx-auto`}
              >
                <Play className="w-8 h-8 fill-current" /> Start Scenario
              </button>
            </div>
          )}

          {(step === 'playing_bad' || step === 'prompting' || step === 'waiting_for_input' || step === 'recording' || step === 'processing' || step === 'fail_feedback') && (
            <video 
              src={scenario.badVideoUrl} 
              autoPlay 
              loop={false}
              onEnded={handleVideoEnded}
              className="w-full h-full object-cover" 
            />
          )}

          {(step === 'playing_good' || step === 'success_feedback') && (
            <video 
              src={scenario.goodVideoUrl} 
              autoPlay 
              loop={false}
              onEnded={handleVideoEnded}
              className="w-full h-full object-cover" 
            />
          )}
        </div>
        
        <div className="p-10 space-y-10 text-center bg-slate-50 relative overflow-hidden min-h-[300px] flex flex-col justify-center">
          <div className={`absolute -right-20 -bottom-20 w-64 h-64 rounded-full opacity-10 ${scenario.color}`} />
          
          {step === 'prompting' && (
            <div className="flex flex-col items-center gap-4 relative z-10 animate-in fade-in zoom-in duration-500">
              <Volume2 className="w-16 h-16 text-blue-500 animate-pulse" />
              <p className="text-3xl font-black text-slate-800 bg-white p-6 rounded-3xl border-4 border-slate-200 shadow-sm">
                {scenario.agentPrompt}
              </p>
            </div>
          )}

          {step === 'waiting_for_input' && (
            <div className="flex justify-center relative z-10 animate-in fade-in slide-in-from-bottom-4">
              <button
                onClick={startRecording}
                className={`flex items-center gap-4 ${scenario.color} text-slate-800 px-10 py-6 rounded-full font-black text-3xl hover:scale-105 transition-all border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)]`}
              >
                <Mic className="w-8 h-8" /> Speak Now!
              </button>
            </div>
          )}

          {step === 'recording' && (
            <div className="flex justify-center relative z-10">
              <button
                onClick={stopRecording}
                className="flex items-center gap-4 bg-red-500 text-white px-10 py-6 rounded-full font-black text-3xl hover:bg-red-600 transition-all animate-pulse border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)]"
              >
                <Square className="w-8 h-8 fill-current" /> Stop!
              </button>
            </div>
          )}

          {step === 'processing' && (
            <div className="flex justify-center relative z-10">
              <button disabled className="flex items-center gap-4 bg-slate-200 text-slate-600 px-10 py-6 rounded-full font-black text-3xl border-4 border-slate-400">
                <Loader2 className="w-8 h-8 animate-spin" /> Listening...
              </button>
            </div>
          )}

          {transcript && (step === 'fail_feedback' || step === 'success_feedback' || step === 'playing_good') && (
            <div className="bg-white rounded-[2rem] p-6 border-4 border-slate-200 shadow-sm relative z-10">
              <p className="text-sm text-slate-500 uppercase tracking-wider font-bold mb-2">You said:</p>
              <p className="text-2xl font-black text-slate-800">"{transcript}"</p>
            </div>
          )}

          {step === 'success_feedback' && (
            <div className="bg-green-400 text-slate-800 p-8 rounded-[2rem] border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] space-y-6 animate-in fade-in slide-in-from-bottom-4 relative z-10">
              <div className="flex items-center justify-center gap-3 text-3xl font-black">
                <CheckCircle2 className="w-10 h-10" />
                {scenario.successMessage}
              </div>
              <button 
                onClick={nextScenario}
                className="bg-white text-slate-800 px-8 py-4 rounded-full font-black text-2xl hover:bg-slate-100 transition-colors border-4 border-slate-800 shadow-[2px_2px_0px_0px_rgba(30,41,59,1)] flex items-center justify-center gap-2 mx-auto"
              >
                Next One! <Sparkles className="w-6 h-6" />
              </button>
            </div>
          )}

          {step === 'fail_feedback' && (
            <div className="bg-orange-400 text-slate-800 p-8 rounded-[2rem] border-4 border-slate-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] space-y-6 animate-in fade-in slide-in-from-bottom-4 relative z-10">
              <div className="flex items-center justify-center gap-3 text-2xl font-black">
                <XCircle className="w-8 h-8" />
                Try saying "Stop, put the garbage in the dustbin!"
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
