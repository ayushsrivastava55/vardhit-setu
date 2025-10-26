import { useEffect } from 'react';
import { MapPin, Calendar, Info } from 'lucide-react';
import { useHeritageStore } from '@/react-app/store/heritage';

export default function SiteSelector() {
  const { 
    allSites, 
    currentSite, 
    isLoading, 
    loadSites, 
    loadSiteExploration 
  } = useHeritageStore();

  useEffect(() => {
    loadSites();
  }, [loadSites]);

  if (isLoading && allSites.length === 0) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-amber-100 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-amber-900 mb-2">
          Heritage Sites
        </h2>
        <p className="text-amber-700 text-sm">
          Explore India's lost heritage through immersive 3D reconstructions
        </p>
      </div>
      
      {allSites.map((site) => (
        <div
          key={site.id}
          className={`
            border rounded-lg p-4 cursor-pointer transition-all duration-200
            ${currentSite?.id === site.id 
              ? 'border-amber-500 bg-amber-50 shadow-md' 
              : 'border-amber-200 bg-white hover:border-amber-300 hover:shadow-sm'
            }
          `}
          onClick={() => loadSiteExploration(site.id)}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900 text-lg mb-1">
                {site.name}
              </h3>
              
              {site.historical_period && (
                <div className="flex items-center text-amber-600 text-sm mb-2">
                  <Calendar className="w-4 h-4 mr-1" />
                  {site.historical_period}
                </div>
              )}
              
              {site.location && (
                <div className="flex items-center text-amber-600 text-sm mb-2">
                  <MapPin className="w-4 h-4 mr-1" />
                  {site.location}
                </div>
              )}
              
              {site.description && (
                <p className="text-amber-700 text-sm leading-relaxed">
                  {site.description.substring(0, 150)}
                  {site.description.length > 150 && '...'}
                </p>
              )}
            </div>
            
            {site.is_featured && (
              <div className="bg-amber-500 text-white text-xs px-2 py-1 rounded-full ml-4">
                Featured
              </div>
            )}
          </div>
          
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center text-amber-600 text-sm">
              <Info className="w-4 h-4 mr-1" />
              Click to explore
            </div>
            
            {currentSite?.id === site.id && (
              <div className="text-amber-600 text-sm font-medium">
                Currently exploring
              </div>
            )}
          </div>
        </div>
      ))}
      
      {allSites.length === 0 && !isLoading && (
        <div className="text-center py-8">
          <p className="text-amber-600">No heritage sites available yet.</p>
        </div>
      )}
    </div>
  );
}
