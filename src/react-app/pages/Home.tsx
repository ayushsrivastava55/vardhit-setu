import { useEffect } from 'react';
import Scene3D from '@/react-app/components/Scene3D';
import SiteSelector from '@/react-app/components/SiteSelector';
import StoryPanel from '@/react-app/components/StoryPanel';
import ArtifactPanel from '@/react-app/components/ArtifactPanel';
import { useHeritageStore } from '@/react-app/store/heritage';
import { Eye, Globe, Clock, MapPin } from 'lucide-react';

export default function Home() {
  const { currentExploration, isLoading } = useHeritageStore();

  useEffect(() => {
    // Load Google Fonts
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Inter:wght@400;500;600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-amber-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                <Eye className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-amber-900" style={{ fontFamily: 'Cinzel, serif' }}>
                  Bharat Heritage VR
                </h1>
                <p className="text-sm text-amber-700">
                  Immersive exploration of India's lost heritage
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-6 text-sm text-amber-700">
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
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-88px)]">
        {/* Sidebar */}
        <div className="w-96 bg-white/90 backdrop-blur-sm border-r border-amber-200 overflow-y-auto">
          <SiteSelector />
        </div>

        {/* 3D Scene */}
        <div className="flex-1 relative">
          {isLoading ? (
            <div className="flex items-center justify-center h-full bg-gradient-to-b from-amber-50 to-orange-100">
              <div className="text-center">
                <div className="animate-spin w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                <h3 className="text-xl font-semibold text-amber-900 mb-2">
                  Loading Heritage Site
                </h3>
                <p className="text-amber-700">
                  Reconstructing historical 3D environment...
                </p>
              </div>
            </div>
          ) : (
            <Scene3D className="w-full h-full" />
          )}
          
          {/* Info overlay */}
          {currentExploration && (
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg max-w-sm">
              <h3 className="font-semibold text-amber-900 mb-1">
                {currentExploration.site.name}
              </h3>
              {currentExploration.site.historical_period && (
                <p className="text-sm text-amber-700 mb-2">
                  {currentExploration.site.historical_period}
                </p>
              )}
              <div className="flex items-center space-x-4 text-xs text-amber-600">
                <span>{currentExploration.stories.length} Stories</span>
                <span>{currentExploration.artifacts.length} Artifacts</span>
              </div>
            </div>
          )}
          
          {/* Controls hint */}
          <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
            <h4 className="font-medium text-amber-900 text-sm mb-2">
              Navigation Controls
            </h4>
            <div className="space-y-1 text-xs text-amber-700">
              <div>🖱️ Click & drag to look around</div>
              <div>🎯 Click golden orbs for stories</div>
              <div>📦 Click artifacts to examine</div>
              <div>⚡ Scroll to zoom in/out</div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <StoryPanel />
      <ArtifactPanel />
    </div>
  );
}
