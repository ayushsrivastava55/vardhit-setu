import { X, Play, Pause, Volume2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useHeritageStore } from '@/react-app/store/heritage';

export default function StoryPanel() {
  const { selectedStory, setSelectedStory } = useHeritageStore();
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (selectedStory?.audio_url && audioRef.current) {
      audioRef.current.src = selectedStory.audio_url;
    }
  }, [selectedStory]);

  if (!selectedStory) return null;

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-6 text-white relative">
          <button
            onClick={() => setSelectedStory(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h2 className="text-2xl font-bold mb-2 pr-12">
            {selectedStory.title}
          </h2>
          
          {selectedStory.audio_url && (
            <div className="flex items-center space-x-3">
              <button
                onClick={toggleAudio}
                className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span className="text-sm">
                  {isPlaying ? 'Pause' : 'Play'} Audio
                </span>
              </button>
              
              <Volume2 className="w-4 h-4" />
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-6 max-h-96 overflow-y-auto">
          {selectedStory.content ? (
            <div className="prose prose-amber max-w-none">
              {selectedStory.content.split('\n').map((paragraph, index) => (
                <p key={index} className="text-amber-800 leading-relaxed mb-4">
                  {paragraph}
                </p>
              ))}
            </div>
          ) : (
            <p className="text-amber-600 italic">
              Audio narration available - click play to listen to the story of this location.
            </p>
          )}
        </div>
        
        {/* Audio element */}
        {selectedStory.audio_url && (
          <audio
            ref={audioRef}
            onEnded={() => setIsPlaying(false)}
            onPause={() => setIsPlaying(false)}
            onPlay={() => setIsPlaying(true)}
            className="hidden"
          />
        )}
      </div>
    </div>
  );
}
