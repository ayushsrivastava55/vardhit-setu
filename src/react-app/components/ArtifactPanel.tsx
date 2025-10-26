import { X, ZoomIn, RotateCw, Info } from 'lucide-react';
import { useHeritageStore } from '@/react-app/store/heritage';

export default function ArtifactPanel() {
  const { selectedArtifact, setSelectedArtifact } = useHeritageStore();

  if (!selectedArtifact) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 to-orange-600 p-6 text-white relative">
          <button
            onClick={() => setSelectedArtifact(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h2 className="text-2xl font-bold mb-2 pr-12">
            {selectedArtifact.name}
          </h2>
          
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <Info className="w-4 h-4" />
              <span>Artifact Details</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <ZoomIn className="w-4 h-4" />
              <RotateCw className="w-4 h-4" />
              <span>Interactive 3D Model</span>
            </div>
          </div>
        </div>
        
        {/* Content */}
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 3D Model Viewer Placeholder */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg p-8 flex items-center justify-center min-h-[300px] border-2 border-dashed border-amber-200">
              <div className="text-center">
                <div className="w-16 h-16 bg-amber-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <RotateCw className="w-8 h-8 text-amber-600" />
                </div>
                <h3 className="text-lg font-semibold text-amber-900 mb-2">
                  3D Model Viewer
                </h3>
                <p className="text-amber-700 text-sm">
                  Interactive 3D model would be rendered here
                </p>
                <p className="text-amber-600 text-xs mt-2">
                  Click and drag to rotate • Scroll to zoom
                </p>
              </div>
            </div>
            
            {/* Artifact Information */}
            <div className="space-y-4">
              {selectedArtifact.description && (
                <div>
                  <h3 className="text-lg font-semibold text-amber-900 mb-2">
                    Description
                  </h3>
                  <div className="prose prose-sm prose-amber max-w-none">
                    {selectedArtifact.description.split('\n').map((paragraph, index) => (
                      <p key={index} className="text-amber-800 leading-relaxed mb-3">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-amber-100">
                <div>
                  <h4 className="text-sm font-medium text-amber-700 mb-1">
                    Scale Factor
                  </h4>
                  <p className="text-amber-900">
                    {selectedArtifact.scale_factor}x
                  </p>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-amber-700 mb-1">
                    Interactive
                  </h4>
                  <p className="text-amber-900">
                    {selectedArtifact.is_interactive ? 'Yes' : 'No'}
                  </p>
                </div>
              </div>
              
              {selectedArtifact.is_interactive && (
                <div className="bg-amber-50 rounded-lg p-4 mt-4">
                  <h4 className="text-sm font-semibold text-amber-900 mb-2">
                    Interaction Tips
                  </h4>
                  <ul className="text-sm text-amber-700 space-y-1">
                    <li>• Click and drag to rotate the 3D model</li>
                    <li>• Use scroll wheel to zoom in and out</li>
                    <li>• Look for hotspots that reveal additional information</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
