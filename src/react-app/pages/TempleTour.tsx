import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Maximize2, ArrowLeft, Mic, Square, Image as ImageIcon, Languages, Bot, Loader2, Send, MessageCircle, X } from "lucide-react";

declare global {
  interface Window {
    createUnityInstance?: (
      canvas: HTMLCanvasElement,
      config: any,
      onProgress?: (p: number) => void
    ) => Promise<any>;
  }
}

export default function TempleTour() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const unityRef = useRef<any>(null);
  const [banner, setBanner] = useState<{ msg: string; type: 'warning' | 'error' | 'info' } | null>(null);
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [persona, setPersona] = useState<'casual' | 'kids' | 'expert'>('casual');
  const [describing, setDescribing] = useState(false);
  const [useLocalVLM, setUseLocalVLM] = useState(false);
  const captionerRef = useRef<any>(null);
  const vqaRef = useRef<any>(null);
  const [localModelStatus, setLocalModelStatus] = useState<'idle'|'loading'|'ready'|'error'>('idle');

  // Chat state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{id: string, type: 'user' | 'assistant', content: string, timestamp: Date}>>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [currentSceneContext, setCurrentSceneContext] = useState<string>('');
  const [lastCapturedImage, setLastCapturedImage] = useState<string>('');
  const [unityPosition, setUnityPosition] = useState<{x: number, y: number, z: number} | null>(null);
  const [currentLocation, setCurrentLocation] = useState<string>('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Speech-to-text state
  const [isListening, setIsListening] = useState(false);
  const [speechRecognition, setSpeechRecognition] = useState<any>(null);
  const [voiceTranscript, setVoiceTranscript] = useState<string>('');
  const [captureFlash, setCaptureFlash] = useState(false);

  useEffect(() => {
    let script: HTMLScriptElement | null = null;
    let cancelled = false;

    const load = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      script = document.createElement("script");
      script.src = "/temple-tour/Build/VR.loader.js";
      script.async = true;
      document.body.appendChild(script);

      await new Promise<void>((resolve, reject) => {
        script!.onload = () => resolve();
        script!.onerror = () => reject(new Error("Failed to load Unity loader"));
      });
      if (cancelled) return;

      const config = {
        dataUrl: "/temple-tour/Build/VR.data.gz",
        frameworkUrl: "/temple-tour/Build/VR.framework.js.gz",
        codeUrl: "/temple-tour/Build/VR.wasm.gz",
        streamingAssetsUrl: "/temple-tour/StreamingAssets",
        companyName: "DefaultCompany",
        productName: "Temple Tour",
        productVersion: "0.1",
        decompressionFallback: true,
        webglContextAttributes: { preserveDrawingBuffer: true, powerPreference: 'high-performance' },
        showBanner: (msg: string, type: 'warning' | 'error' | 'info') => {
          setBanner({ msg, type });
          if (type === 'error') console.error('[Unity]', msg);
          else console.warn('[Unity]', msg);
        },
      } as any;

      const instance = await window.createUnityInstance?.(canvas, config, (p) => setProgress(p));
      if (!instance) throw new Error("Unity instance not created");
      if (cancelled) return;

      unityRef.current = instance;

      // Set up Unity communication callbacks
      setupUnityCallbacks();
      setLoading(false);
    };

    load().catch((err) => {
      console.error(err);
      setBanner({ msg: String(err?.message || err || 'Failed to initialize Unity'), type: 'error' });
      setLoading(false);
    });

    return () => {
      cancelled = true;
      try {
        unityRef.current?.Quit?.();
      } catch {}
      if (script && script.parentNode) script.parentNode.removeChild(script);
    };
  }, []);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true; // Enable interim results for better UX
        recognition.maxAlternatives = 1;
        recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
        setSpeechRecognition(recognition);
      }
    }
  }, [language]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Press and hold Space bar for voice input (when chat is open and not typing)
      if (event.code === 'Space' && chatOpen && !event.repeat && document.activeElement?.tagName !== 'INPUT') {
        event.preventDefault();
        if (!isListening && speechRecognition) {
          startVoiceInput();
        }
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      // Release Space bar to stop voice input
      if (event.code === 'Space' && isListening) {
        event.preventDefault();
        stopVoiceInput();
      }
    };

    if (chatOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('keyup', handleKeyUp);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, [chatOpen, isListening, speechRecognition]);

  // Set up Unity communication
  const setupUnityCallbacks = () => {
    // Make React functions available to Unity
    (window as any).ReactBridge = {
      onPlayerMove: (x: number, y: number, z: number) => {
        setUnityPosition({ x, y, z });
      },
      onLocationChange: (locationName: string) => {
        setCurrentLocation(locationName);
        // Auto-describe new location
        setTimeout(() => {
          describeScene(`Player entered ${locationName}. Describe this heritage location.`);
        }, 1000);
      },
      onSceneInteraction: (objectName: string, interactionType: string) => {
        // Add interaction context to chat
        const interactionMessage = {
          id: Date.now().toString(),
          type: 'assistant' as const,
          content: `You ${interactionType} the ${objectName}. ${getInteractionContext(objectName, interactionType)}`,
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, interactionMessage]);
      }
    };
  };

  const getInteractionContext = (objectName: string, interactionType: string): string => {
    // Heritage-specific interaction contexts
    const contexts: Record<string, Record<string, string>> = {
      'temple': {
        'approached': 'This ancient temple showcases classical Indian architecture with intricate carvings.',
        'touched': 'The stone surface has been weathered by centuries of devotees and visitors.',
        'examined': 'Notice the detailed sculptures depicting various deities and mythological scenes.'
      },
      'statue': {
        'approached': 'This statue represents an important figure in Indian heritage and culture.',
        'examined': 'The craftsmanship demonstrates the artistic excellence of ancient Indian sculptors.'
      },
      'pillar': {
        'approached': 'These pillars are architectural marvels supporting the temple structure.',
        'examined': 'The intricate carvings tell stories from ancient texts and traditions.'
      }
    };

    const objectType = Object.keys(contexts).find(key => objectName.toLowerCase().includes(key));
    return contexts[objectType || 'default']?.[interactionType] || 'This is an important heritage artifact with historical significance.';
  };

  const speak = (text: string) => {
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = language === 'hi' ? 'hi-IN' : 'en-US';
      const voices = synth.getVoices();
      const match = voices.find((v) => (language === 'hi' ? v.lang.toLowerCase().includes('hi') : v.lang.toLowerCase().includes('en')));
      if (match) u.voice = match;
      synth.speak(u);
    } catch {}
  };

  const captureCanvas = (): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    try {
      const url = canvas.toDataURL('image/jpeg', 0.8);
      return url && typeof url === 'string' && url.startsWith('data:') ? url : null;
    } catch {
      return null;
    }
  };

  const captureCanvasNextPaint = async (opts?: { maxWidth?: number; quality?: number }): Promise<string | null> => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    try {
      const maxWidth = opts?.maxWidth ?? 1024;
      const quality = opts?.quality ?? 0.8;
      const scale = Math.min(1, maxWidth / canvas.width);
      const w = Math.max(1, Math.round(canvas.width * scale));
      const h = Math.max(1, Math.round(canvas.height * scale));
      const off = document.createElement('canvas');
      off.width = w; off.height = h;
      const ctx = off.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(canvas, 0, 0, w, h);
      const url = off.toDataURL('image/jpeg', quality);
      return url && url.startsWith('data:') ? url : null;
    } catch {
      return null;
    }
  };

  const describeScene = async (hint?: string) => {
    const imageDataUrl = await captureCanvasNextPaint({ maxWidth: 1024, quality: 0.8 });
    if (!imageDataUrl) {
      setBanner({ msg: 'Unable to capture scene. Try fullscreen or use Describe after a frame renders.', type: 'warning' });
      return;
    }
    setLastCapturedImage(imageDataUrl);
    setDescribing(true);
    try {
      if (useLocalVLM) {
        if (!captionerRef.current) {
          setLocalModelStatus('loading');
          try {
            const t = await import('@xenova/transformers');
            const pipeline = t.pipeline as any;
            captionerRef.current = await pipeline('image-to-text', 'Xenova/blip-image-captioning-base');
            setLocalModelStatus('ready');
          } catch (e) {
            console.error('Local VLM load error:', e);
            setLocalModelStatus('error');
            throw new Error('Failed to load local VLM');
          }
        }
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = () => reject(new Error('Failed to decode image'));
          im.src = imageDataUrl;
        });
        const out: any = await captionerRef.current(img);
        const text: string = (Array.isArray(out) ? out[0]?.generated_text : out?.generated_text) || 'No description available';
        setCurrentSceneContext(text);

        // Automatically add the scene description to chat
        const sceneMessage = {
          id: Date.now().toString(),
          type: 'assistant' as const,
          content: `I can see: ${text}`,
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, sceneMessage]);
      } else {
        const res = await fetch('/api/vision/describe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageDataUrl, persona, language, hint: hint || '' }),
        });
        const json = await res.json();
        const text = json?.text || json?.error || 'No description available';
        setCurrentSceneContext(text);

        // Automatically add the scene description to chat
        const sceneMessage = {
          id: Date.now().toString(),
          type: 'assistant' as const,
          content: `I can see: ${text}`,
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, sceneMessage]);
      }
    } catch (e: any) {
      setBanner({ msg: 'Describe failed', type: 'error' });
    } finally {
      setDescribing(false);
    }
  };

  // Speech recognition functions
  const startVoiceInput = () => {
    if (!speechRecognition) {
      setBanner({ msg: 'Speech recognition not supported in this browser', type: 'warning' });
      return;
    }

    setIsListening(true);
    setVoiceTranscript('');

    speechRecognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        setVoiceTranscript(finalTranscript);
        setChatInput(finalTranscript);
        setIsListening(false);
        captureCanvasNextPaint({ maxWidth: 1024, quality: 0.8 }).then((img) => {
          if (img) {
            setLastCapturedImage(img);
            setCaptureFlash(true);
            setTimeout(() => setCaptureFlash(false), 200);
          }
        });
      } else {
        setVoiceTranscript(interimTranscript);
      }
    };

    speechRecognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      setBanner({ msg: `Speech recognition error: ${event.error}`, type: 'error' });
    };

    speechRecognition.onend = () => {
      setIsListening(false);
    };

    try {
      speechRecognition.start();
    } catch (error) {
      setIsListening(false);
      setBanner({ msg: 'Failed to start voice recognition', type: 'error' });
    }
  };

  const stopVoiceInput = () => {
    if (speechRecognition) {
      speechRecognition.stop();
    }
    setIsListening(false);
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    // 🔥 AUTO-CAPTURE: Take fresh screenshot immediately when question is asked
    const freshImage = await captureCanvasNextPaint({ maxWidth: 1024, quality: 0.8 });
    if (freshImage) {
      setLastCapturedImage(freshImage);
      setCaptureFlash(true);
      setTimeout(() => setCaptureFlash(false), 200);
    } else {
      // no-op
    }

    const userMessage = {
      id: Date.now().toString(),
      type: 'user' as const,
      content: chatInput.trim(),
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setChatLoading(true);

    try {
      // Get current scene context
      let sceneContext = currentSceneContext;
      let currentImageDataUrl = lastCapturedImage;
      if (!sceneContext) {
        currentImageDataUrl = captureCanvas();
        if (currentImageDataUrl && useLocalVLM && captionerRef.current) {
          const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const im = new Image();
            im.onload = () => resolve(im);
            im.onerror = () => reject(new Error('Failed to decode image'));
            im.src = currentImageDataUrl;
          });
          const out: any = await captionerRef.current(img);
          sceneContext = (Array.isArray(out) ? out[0]?.generated_text : out?.generated_text) || 'Heritage site view';
          setCurrentSceneContext(sceneContext);
        } else {
          sceneContext = 'Heritage site view';
        }
      }

      // Create contextual prompt
      const contextualPrompt = `You are an AI heritage guide assisting visitors exploring Indian heritage sites in VR.

Current scene context: "${sceneContext}"
User persona: ${persona}
Language preference: ${language}

The user is currently viewing: ${sceneContext}

User question: ${userMessage.content}

Please provide a helpful, informative response about what they're seeing or asking about in the context of Indian heritage, history, and culture. Keep responses conversational and appropriate for the ${persona} persona. ${language === 'hi' ? 'Respond in Hindi.' : 'Respond in English.'}`;

      // Use the fresh auto-captured image
      let responseText = '';
      const imageToUse = freshImage || lastCapturedImage || currentImageDataUrl;

      if (!imageToUse) {
        // If no image available, guide user to capture the scene first
        responseText = language === 'hi'
          ? 'क्षमा करें, मैं वर्तमान दृश्य को कैप्चर नहीं कर सका। कृपया Unity में पूर्ण स्क्रीन का उपयोग करें।'
          : 'Sorry, I cannot capture the current scene. Please try using Unity in fullscreen mode.';

        // Also show this as a banner for better visibility
        setBanner({
          msg: 'Canvas capture failed. Try fullscreen mode or click "Describe Scene" first.',
          type: 'warning'
        });
      } else if (useLocalVLM) {
        // Local VQA path
        try {
          if (!vqaRef.current) {
            setLocalModelStatus('loading');
            const t = await import('@xenova/transformers');
            const pipeline = t.pipeline as any;
            // ViLT VQA model is small and runs in-browser
            vqaRef.current = await pipeline('visual-question-answering', 'Xenova/vilt-b32-finetuned-vqa');
            setLocalModelStatus('ready');
          }
          const imgEl = await new Promise<HTMLImageElement>((resolve, reject) => {
            const im = new Image();
            im.onload = () => resolve(im);
            im.onerror = () => reject(new Error('Failed to decode image'));
            im.src = imageToUse;
          });
          const out: any = await vqaRef.current({ question: userMessage.content, image: imgEl });
          const ans = Array.isArray(out) ? out[0]?.answer : out?.answer;
          responseText = (typeof ans === 'string' && ans.trim()) ? ans.trim() : generateContextualResponse(userMessage.content, sceneContext, persona, language);
        } catch (err) {
          console.error('Local VQA failed:', err);
          responseText = generateContextualResponse(userMessage.content, sceneContext, persona, language);
        }
      } else {
        try {
          const res = await fetch('/api/chat/heritage-vision', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: userMessage.content,
              imageDataUrl: imageToUse,
              sceneContext: sceneContext,
              location: currentLocation,
              position: unityPosition,
              persona,
              language,
              prompt: contextualPrompt
            }),
          });

          if (!res.ok) {
            const errorText = await res.text();
            console.error('API Error:', res.status, errorText);
            throw new Error(`API call failed: ${res.status} - ${errorText}`);
          }

          const json = await res.json();
          responseText = (json?.response || json?.text || '').trim();

          if (!responseText) {
            // Robust fallback: generate a contextual local response
            responseText = generateContextualResponse(userMessage.content, sceneContext, persona, language);
          }
        } catch (apiError) {
          console.error('API call failed:', apiError);
          // Fallback to local contextual response
          responseText = generateContextualResponse(userMessage.content, sceneContext, persona, language);
        }
      }

      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant' as const,
        content: responseText,
        timestamp: new Date()
      };

      setChatMessages(prev => [...prev, assistantMessage]);

      // Speak the response if not too long
      if (responseText.length < 200) {
        speak(responseText);
      }

    } catch (error) {
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant' as const,
        content: 'I apologize, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setChatLoading(false);
    }
  };

  const generateContextualResponse = (question: string, context: string, persona: string, language: string): string => {
    const lowerQuestion = question.toLowerCase();

    // Simple pattern matching for common questions
    if (lowerQuestion.includes('what') && (lowerQuestion.includes('see') || lowerQuestion.includes('this'))) {
      if (persona === 'kids') {
        return language === 'hi'
          ? `यह एक खूबसूरत पुराना स्थान है! ${context} यहाँ बहुत पहले लोग रहते थे और यह बहुत महत्वपूर्ण था।`
          : `This is a beautiful ancient place! You're looking at ${context}. Long ago, people lived here and it was very important!`;
      } else if (persona === 'expert') {
        return language === 'hi'
          ? `यह दृश्य ${context} दिखाता है। यह भारतीय पुरातत्व और स्थापत्य का एक उत्कृष्ट उदाहरण है।`
          : `This scene shows ${context}. This represents an excellent example of Indian archaeology and architecture.`;
      } else {
        return language === 'hi'
          ? `आप ${context} देख रहे हैं। यह भारत की समृद्ध विरासत का हिस्सा है।`
          : `You're viewing ${context}. This is part of India's rich heritage.`;
      }
    }

    if (lowerQuestion.includes('history') || lowerQuestion.includes('when') || lowerQuestion.includes('built')) {
      return language === 'hi'
        ? `यह स्थान भारत के गौरवशाली अतीत का प्रतीक है। यहाँ कई शताब्दियों का इतिहास छुपा है।`
        : `This site represents India's glorious past. It holds centuries of history and cultural significance.`;
    }

    if (lowerQuestion.includes('architecture') || lowerQuestion.includes('design') || lowerQuestion.includes('style')) {
      return language === 'hi'
        ? `इस स्थान की वास्तुकला पारंपरिक भारतीय शैली का अद्भुत नमूना है।`
        : `The architecture here showcases magnificent traditional Indian design elements and craftsmanship.`;
    }

    // Default response
    return language === 'hi'
      ? `${context} के बारे में आपका प्रश्न दिलचस्प है। यह भारतीय विरासत का एक महत्वपूर्ण हिस्सा है।`
      : `That's an interesting question about ${context}. This is an important part of Indian heritage.`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      <nav className="bg-white/80 backdrop-blur-md border-b border-amber-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/explore" className="flex items-center space-x-2 text-amber-700 hover:text-amber-900 transition-colors">
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">Back</span>
              </Link>
              <div className="w-px h-6 bg-amber-200" />
              <h1 className="text-lg font-bold text-amber-900" style={{ fontFamily: 'Cinzel, serif' }}>
                Temple Tour (Unity)
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/time-travel"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-amber-300 text-amber-700 bg-white hover:bg-amber-50 transition-colors text-sm shadow-sm"
              >
                <span>Time Travel</span>
              </Link>
              <button
                onClick={() => unityRef.current?.SetFullscreen?.(1)}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-amber-300 text-amber-700 bg-white hover:bg-amber-50 transition-colors text-sm shadow-sm"
              >
                <Maximize2 className="w-4 h-4" />
                <span>Fullscreen</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-amber-200 p-4 shadow-lg">
          <div className="relative w-full">
            <canvas
              ref={canvasRef}
              id="unity-canvas"
              className="w-full h-[70vh] rounded-lg bg-black"
              tabIndex={-1}
            />

            {/* Auto-capture flash effect */}
            {captureFlash && (
              <div className="absolute inset-0 bg-white/30 rounded-lg pointer-events-none animate-ping">
                <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-bold">
                  📸 Captured!
                </div>
              </div>
            )}
            {/* Chat Interface */}
            <div className="absolute bottom-4 right-4 w-[400px] max-w-[90vw]">
              {!chatOpen ? (
                <button
                  onClick={() => setChatOpen(true)}
                  className="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-4 rounded-full shadow-lg hover:from-amber-700 hover:to-orange-700 transition-all duration-200 flex items-center justify-center"
                >
                  <MessageCircle className="w-6 h-6" />
                </button>
              ) : (
                <div className="bg-white/95 backdrop-blur-md border border-amber-200 rounded-xl shadow-lg overflow-hidden">
                  {/* Chat Header */}
                  <div className="flex items-center justify-between p-4 border-b border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
                    <div className="flex items-center gap-2 text-amber-900 font-semibold">
                      <Bot className="w-5 h-5" />
                      <div>
                        <span>Heritage Guide</span>
                        {currentLocation && (
                          <div className="text-xs font-normal text-amber-600">📍 {currentLocation}</div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {/* Language Toggle */}
                      <div className="flex gap-1">
                        <button onClick={() => setLanguage('en')} className={`px-2 py-1 rounded-md text-xs border ${language==='en'?'bg-amber-600 text-white border-amber-600':'bg-white text-amber-700 border-amber-300'}`}>EN</button>
                        <button onClick={() => setLanguage('hi')} className={`px-2 py-1 rounded-md text-xs border ${language==='hi'?'bg-amber-600 text-white border-amber-600':'bg-white text-amber-700 border-amber-300'}`}>HI</button>
                      </div>
                      <button
                        onClick={() => setChatOpen(false)}
                        className="text-amber-700 hover:text-amber-900 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Persona Selection */}
                  <div className="px-4 py-2 border-b border-amber-100 bg-amber-25">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-amber-700 font-medium">Guide Style:</span>
                      <button onClick={() => setPersona('casual')} className={`px-2 py-1 rounded-md text-xs border ${persona==='casual'?'bg-amber-100 text-amber-900 border-amber-300':'bg-white text-amber-700 border-amber-200'}`}>Casual</button>
                      <button onClick={() => setPersona('kids')} className={`px-2 py-1 rounded-md text-xs border ${persona==='kids'?'bg-amber-100 text-amber-900 border-amber-300':'bg-white text-amber-700 border-amber-200'}`}>Kids</button>
                      <button onClick={() => setPersona('expert')} className={`px-2 py-1 rounded-md text-xs border ${persona==='expert'?'bg-amber-100 text-amber-900 border-amber-300':'bg-white text-amber-700 border-amber-200'}`}>Expert</button>
                    </div>
                  </div>

                  {/* Chat Messages */}
                  <div className="h-80 overflow-y-auto p-4 space-y-3">
                    {chatMessages.length === 0 && (
                      <div className="text-center text-amber-600 text-sm py-8">
                        <Bot className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>Ask me anything about what you're seeing!</p>
                        <p className="text-xs mt-1">I can see what you're looking at and provide context.</p>
                        <div className="mt-3 text-xs bg-amber-100 p-2 rounded border-l-2 border-amber-400 text-left">
                          <strong>Voice Input:</strong><br/>
                          🎤 Click mic button or hold <kbd className="bg-amber-200 px-1 rounded">SPACE</kbd> to speak<br/>
                          📸 I auto-capture your Unity view with every question
                        </div>
                        <div className="mt-2 text-xs bg-blue-100 p-2 rounded border-l-2 border-blue-400 text-left">
                          <strong>Try asking:</strong><br/>
                          "What am I looking at?" • "Tell me about this temple"<br/>
                          "When was this built?" • "What's this carving?"
                        </div>
                      </div>
                    )}

                    {chatMessages.map((message) => (
                      <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-lg text-sm ${
                          message.type === 'user'
                            ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white'
                            : 'bg-amber-50 text-amber-900 border border-amber-200'
                        }`}>
                          <p>{message.content}</p>
                          <p className={`text-xs mt-1 opacity-70 ${message.type === 'user' ? 'text-amber-100' : 'text-amber-600'}`}>
                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    ))}

                    {chatLoading && (
                      <div className="flex justify-start">
                        <div className="bg-amber-50 text-amber-900 border border-amber-200 p-3 rounded-lg text-sm">
                          <div className="flex items-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Thinking...</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {isListening && (
                      <div className="flex justify-start">
                        <div className="bg-blue-50 text-blue-900 border border-blue-200 p-3 rounded-lg text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
                            <span>{language === 'hi' ? 'सुन रहा हूँ...' : 'Listening...'}</span>
                          </div>
                          {voiceTranscript && (
                            <div className="mt-2 text-xs text-blue-700 bg-blue-100 p-2 rounded">
                              {language === 'hi' ? 'आप कह रहे हैं' : 'You said'}: "{voiceTranscript}"
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Chat Input */}
                  <div className="p-3 border-t border-amber-200 bg-amber-25">
                    <form onSubmit={handleChatSubmit} className="flex gap-2">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder={isListening ? (language === 'hi' ? 'सुन रहा हूँ...' : 'Listening...') : (language === 'hi' ? 'यहाँ के बारे में पूछें...' : 'Ask about what you see...')}
                        className="flex-1 px-3 py-2 border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm"
                        disabled={chatLoading || isListening}
                      />

                      {/* Voice Input Button */}
                      {!isListening ? (
                        <button
                          type="button"
                          onClick={startVoiceInput}
                          disabled={chatLoading}
                          className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          title={language === 'hi' ? 'आवाज़ से पूछें' : 'Voice input'}
                        >
                          <Mic className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopVoiceInput}
                          className="bg-red-600 text-white p-2 rounded-lg hover:bg-red-700 transition-all duration-200 animate-pulse"
                          title={language === 'hi' ? 'रोकें' : 'Stop listening'}
                        >
                          <Square className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        type="submit"
                        disabled={!chatInput.trim() || chatLoading || isListening}
                        className="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-2 rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>

                    {/* Quick Actions */}
                    <div className="flex gap-2 mt-2">
                      <button
                        disabled={describing}
                        onClick={() => describeScene('Describe what I am looking at in detail.')}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-amber-300 text-amber-700 bg-white hover:bg-amber-50 text-xs shadow disabled:opacity-50"
                      >
                        {describing ? <Loader2 className="w-3 h-3 animate-spin" /> : <ImageIcon className="w-3 h-3" />}
                        <span>Describe Scene</span>
                      </button>

                      <label className="inline-flex items-center gap-1 text-xs text-amber-700">
                        <input type="checkbox" checked={useLocalVLM} onChange={(e) => setUseLocalVLM(e.target.checked)} className="w-3 h-3" />
                        <span>Local AI</span>
                      </label>

                      {useLocalVLM && localModelStatus !== 'idle' && (
                        <span className="text-xs text-amber-600">
                          {localModelStatus === 'loading' ? 'Loading...' : localModelStatus === 'ready' ? 'Ready' : 'Error'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
            {banner && (
              <div className={`absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg shadow text-sm ${
                banner.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-yellow-50 text-yellow-800 border border-yellow-200'
              }`}>
                {banner.msg}
              </div>
            )}
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-white/70">
                <div className="w-64 h-2 bg-amber-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500" style={{ width: `${Math.round(progress * 100)}%` }} />
                </div>
                <p className="text-amber-800 font-medium">Loading… {Math.round(progress * 100)}%</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
