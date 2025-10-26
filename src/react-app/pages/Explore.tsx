import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Eye, Globe, Clock, MapPin, ArrowLeft, Maximize2 } from 'lucide-react';

declare global {
  interface Window {
    createUnityInstance?: (
      canvas: HTMLCanvasElement,
      config: any,
      onProgress?: (p: number) => void
    ) => Promise<any>;
  }
}

export default function Explore() {
  
  // Unity state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [unityLoading, setUnityLoading] = useState(true);
  const unityRef = useRef<any>(null);
  const [banner, setBanner] = useState<{ msg: string; type: 'warning' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    // Load Google Fonts
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Inter:wght@400;500;600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);

  // Unity initialization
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
      setUnityLoading(false);
    };

    load().catch((err) => {
      console.error(err);
      setBanner({ msg: String(err?.message || err || 'Failed to initialize Unity'), type: 'error' });
      setUnityLoading(false);
    });

    return () => {
      cancelled = true;
      try {
        unityRef.current?.Quit?.();
      } catch {}
      if (script && script.parentNode) script.parentNode.removeChild(script);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-amber-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <Link 
                to="/"
                className="flex items-center space-x-2 text-amber-700 hover:text-amber-900 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="font-medium">Back to Home</span>
              </Link>
              
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                  <Eye className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-amber-900" style={{ fontFamily: 'Cinzel, serif' }}>
                    Heritage Explorer
                  </h1>
                  <p className="text-sm text-amber-700">
                    Immersive VR experience
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-6 text-sm text-amber-700">
              <div className="flex items-center gap-3 mr-4">
                <Link
                  to="/temple-tour"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-amber-300 text-amber-700 bg-white hover:bg-amber-50 transition-colors text-sm shadow-sm"
                >
                  <span>Temple Tour</span>
                </Link>
                <Link
                  to="/time-travel"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-amber-300 text-amber-700 bg-white hover:bg-amber-50 transition-colors text-sm shadow-sm"
                >
                  <span>Time Travel</span>
                </Link>
                <div className="w-px h-6 bg-amber-200" />
              </div>
              <div className="flex items-center space-x-1">
                <Globe className="w-4 h-4" />
                <span>Virtual Reality</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>Historical Accuracy</span>
              </div>
              <div className="flex items-center space-x-1">
                <MapPin className="w-4 h-4" />
                <span>Heritage Sites</span>
              </div>
              <button
                onClick={() => unityRef.current?.SetFullscreen?.(1)}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-amber-300 text-amber-700 bg-white hover:bg-amber-50 transition-colors text-sm shadow-sm ml-4"
              >
                <Maximize2 className="w-4 h-4" />
                <span>Fullscreen</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="h-[calc(100vh-88px)]">
        {/* Unity Scene */}
        <div className="w-full h-full relative">
          {unityLoading ? (
            <div className="flex items-center justify-center h-full bg-gradient-to-b from-amber-50 to-orange-100">
              <div className="text-center">
                <div className="w-64 h-2 bg-amber-100 rounded-full overflow-hidden mb-4">
                  <div className="h-full bg-amber-500" style={{ width: `${Math.round(progress * 100)}%` }} />
                </div>
                <h3 className="text-xl font-semibold text-amber-900 mb-2">
                  Loading Temple Tour
                </h3>
                <p className="text-amber-700">
                  Loading Unity WebGL build... {Math.round(progress * 100)}%
                </p>
              </div>
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              id="unity-canvas"
              className="w-full h-full bg-black"
              tabIndex={-1}
            />
          )}
          
          {/* Site Selection Overlay */}
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg max-w-sm">
            <h3 className="font-semibold text-amber-900 mb-3">
              Select Heritage Site
            </h3>
            <div className="space-y-2">
              <Link
                to="/temple-tour"
                className="block w-full text-left p-3 rounded-lg border border-amber-200 hover:bg-amber-50 hover:border-amber-300 transition-colors"
              >
                <div className="font-medium text-amber-900">Nalanda University</div>
                <div className="text-sm text-amber-700">Ancient Buddhist Learning Center</div>
                <div className="text-xs text-amber-600 mt-1">5th-12th Century CE</div>
              </Link>
              <div className="p-3 rounded-lg border border-gray-200 bg-gray-50 opacity-60">
                <div className="font-medium text-gray-600">More sites coming soon...</div>
                <div className="text-sm text-gray-500">Hampi, Ajanta, Ellora</div>
              </div>
            </div>
          </div>
          
          {/* Controls hint */}
          <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
            <h4 className="font-medium text-amber-900 text-sm mb-2">
              Temple Tour Controls
            </h4>
            <div className="space-y-1 text-xs text-amber-700">
              <div>🖱️ Click & drag to look around</div>
              <div>⌨️ WASD keys to move</div>
              <div>🎯 Click objects to interact</div>
              <div>🔍 Use fullscreen for best experience</div>
            </div>
          </div>

          {/* Banner for Unity messages */}
          {banner && (
            <div className={`absolute top-4 right-4 px-4 py-2 rounded-lg shadow text-sm max-w-md ${
              banner.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-yellow-50 text-yellow-800 border border-yellow-200'
            }`}>
              {banner.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
