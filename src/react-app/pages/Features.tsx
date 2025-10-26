import { useEffect } from 'react';
import { Link } from 'react-router';
import { 
  Eye, ArrowRight, Globe, Clock, MapPin, Users, Zap, Shield, 
  Play, Star, ChevronRight, Monitor, Headphones, Camera, 
  Compass, BookOpen, Layers, MousePointer, Smartphone
} from 'lucide-react';

export default function Features() {
  useEffect(() => {
    // Load Google Fonts
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Inter:wght@400;500;600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-amber-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-3">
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
            </Link>
            
            <div className="flex items-center space-x-6">
              <Link 
                to="/"
                className="text-amber-700 hover:text-amber-900 font-medium transition-colors"
              >
                Home
              </Link>
              <Link 
                to="/trip-planner"
                className="text-amber-700 hover:text-amber-900 font-medium transition-colors"
              >
                Trip Planner
              </Link>
              <Link 
                to="/temple-tour"
                className="text-amber-700 hover:text-amber-900 font-medium transition-colors"
              >
                Temple Tour
              </Link>
              <Link 
                to="/time-travel"
                className="text-amber-700 hover:text-amber-900 font-medium transition-colors"
              >
                Time Travel
              </Link>
              <Link 
                to="/explore"
                className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-6 py-2 rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all duration-200 flex items-center space-x-2"
              >
                <span>Start Exploring</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="space-y-6 mb-16">
            <div className="flex items-center justify-center space-x-2 text-amber-600">
              <Star className="w-5 h-5 fill-current" />
              <span className="text-sm font-medium">Advanced Heritage Technology</span>
            </div>
            
            <h1 className="text-5xl lg:text-6xl font-bold text-amber-900 leading-tight" style={{ fontFamily: 'Cinzel, serif' }}>
              Cutting-Edge Features for
              <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent"> Heritage Exploration</span>
            </h1>
            
            <p className="text-xl text-amber-700 leading-relaxed max-w-4xl mx-auto">
              Discover how our platform combines WebXR technology, historical research, 
              and immersive storytelling to create the most authentic virtual heritage experience.
            </p>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="py-20 bg-white/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-amber-900 mb-4" style={{ fontFamily: 'Cinzel, serif' }}>
              Core Functionalities
            </h2>
            <p className="text-xl text-amber-700 max-w-3xl mx-auto">
              Every feature is designed to provide an educational, immersive, and historically accurate experience.
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                  <Layers className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-amber-900">3D Reconstruction</h3>
              </div>
              <p className="text-lg text-amber-700 leading-relaxed">
                Our platform leverages React Three Fiber and WebXR technology to create historically 
                accurate 3D reconstructions of lost heritage sites. Each structure is meticulously 
                modeled based on archaeological evidence, historical texts, and expert consultation.
              </p>
              <ul className="space-y-3 text-amber-700">
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span>Archaeologically accurate architectural details</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span>Realistic lighting and environmental effects</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span>High-quality textures and materials</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span>Period-appropriate landscaping and surroundings</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl p-8 border border-amber-200">
              <div className="aspect-video bg-gradient-to-br from-amber-200 to-orange-200 rounded-xl flex items-center justify-center border-2 border-dashed border-amber-300">
                <div className="text-center">
                  <Layers className="w-16 h-16 text-amber-700 mx-auto mb-4" />
                  <h4 className="text-lg font-bold text-amber-900 mb-2">3D Model Preview</h4>
                  <p className="text-amber-700 text-sm">Interactive architectural reconstructions</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
            <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl p-8 border border-amber-200 order-2 lg:order-1">
              <div className="aspect-video bg-gradient-to-br from-amber-200 to-orange-200 rounded-xl flex items-center justify-center border-2 border-dashed border-amber-300">
                <div className="text-center">
                  <Compass className="w-16 h-16 text-amber-700 mx-auto mb-4" />
                  <h4 className="text-lg font-bold text-amber-900 mb-2">Navigation System</h4>
                  <p className="text-amber-700 text-sm">Intuitive exploration controls</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-6 order-1 lg:order-2">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                  <Compass className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-amber-900">Immersive Exploration</h3>
              </div>
              <p className="text-lg text-amber-700 leading-relaxed">
                Navigate through heritage sites with intuitive controls designed for both casual 
                users and VR enthusiasts. Our exploration system supports multiple interaction 
                modes and accessibility features.
              </p>
              <ul className="space-y-3 text-amber-700">
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span>Free navigation with mouse and keyboard</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span>Guided tours with predefined paths</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span>VR headset support for full immersion</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span>Mobile-friendly touch controls</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-amber-900">Historical Storytelling</h3>
              </div>
              <p className="text-lg text-amber-700 leading-relaxed">
                Experience history through interactive story points, contextual narratives, 
                and audio-visual content that brings ancient civilizations to life with 
                scholarly accuracy and engaging presentation.
              </p>
              <ul className="space-y-3 text-amber-700">
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span>Interactive story points throughout sites</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span>Professional audio narrations</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span>Historical context and significance</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span>Scholarly research and citations</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl p-8 border border-amber-200">
              <div className="aspect-video bg-gradient-to-br from-amber-200 to-orange-200 rounded-xl flex items-center justify-center border-2 border-dashed border-amber-300">
                <div className="text-center">
                  <BookOpen className="w-16 h-16 text-amber-700 mx-auto mb-4" />
                  <h4 className="text-lg font-bold text-amber-900 mb-2">Story Interface</h4>
                  <p className="text-amber-700 text-sm">Rich narratives and historical context</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-amber-900 mb-4" style={{ fontFamily: 'Cinzel, serif' }}>
              Technical Excellence
            </h2>
            <p className="text-xl text-amber-700 max-w-3xl mx-auto">
              Built with modern web technologies for optimal performance, accessibility, and cross-platform compatibility.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <Monitor className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                Web-Based Platform
              </h3>
              <p className="text-amber-700 leading-relaxed mb-4">
                No downloads required. Access the full VR experience directly through your web browser 
                using WebXR technology.
              </p>
              <ul className="space-y-2 text-sm text-amber-600">
                <li>• Cross-platform compatibility</li>
                <li>• Instant access via web browser</li>
                <li>• Automatic updates</li>
                <li>• No storage requirements</li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <Smartphone className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                Mobile Optimized
              </h3>
              <p className="text-amber-700 leading-relaxed mb-4">
                Responsive design ensures optimal performance on all devices, from smartphones 
                to desktop computers.
              </p>
              <ul className="space-y-2 text-sm text-amber-600">
                <li>• Touch-friendly interface</li>
                <li>• Adaptive performance scaling</li>
                <li>• Portrait and landscape modes</li>
                <li>• Offline capability</li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <Headphones className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                VR Headset Support
              </h3>
              <p className="text-amber-700 leading-relaxed mb-4">
                Compatible with popular VR headsets for the ultimate immersive experience 
                through WebXR standards.
              </p>
              <ul className="space-y-2 text-sm text-amber-600">
                <li>• Meta Quest 2/3 support</li>
                <li>• HTC Vive compatibility</li>
                <li>• Valve Index ready</li>
                <li>• Hand tracking support</li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <MousePointer className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                Intuitive Interactions
              </h3>
              <p className="text-amber-700 leading-relaxed mb-4">
                Multiple interaction methods ensure accessibility for users with different 
                abilities and preferences.
              </p>
              <ul className="space-y-2 text-sm text-amber-600">
                <li>• Click and drag navigation</li>
                <li>• Keyboard shortcuts</li>
                <li>• Voice commands (VR mode)</li>
                <li>• Accessibility features</li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                High Performance
              </h3>
              <p className="text-amber-700 leading-relaxed mb-4">
                Optimized rendering pipeline delivers smooth framerates even on modest hardware 
                configurations.
              </p>
              <ul className="space-y-2 text-sm text-amber-600">
                <li>• 60+ FPS performance</li>
                <li>• Adaptive quality settings</li>
                <li>• Efficient asset streaming</li>
                <li>• Low bandwidth requirements</li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                Educational Standards
              </h3>
              <p className="text-amber-700 leading-relaxed mb-4">
                Content meets academic standards with proper citations, fact-checking, 
                and collaboration with heritage experts.
              </p>
              <ul className="space-y-2 text-sm text-amber-600">
                <li>• Peer-reviewed content</li>
                <li>• Academic partnerships</li>
                <li>• Source citations</li>
                <li>• Regular updates</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* User Benefits */}
      <section className="py-20 bg-white/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-amber-900 mb-4" style={{ fontFamily: 'Cinzel, serif' }}>
              User Experience Benefits
            </h2>
            <p className="text-xl text-amber-700 max-w-3xl mx-auto">
              Designed for students, educators, researchers, and heritage enthusiasts seeking 
              authentic historical experiences.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-amber-900 mb-2">
                    Educational Value
                  </h3>
                  <p className="text-amber-700 leading-relaxed">
                    Perfect for history classes, museums, and self-learners. Provides context 
                    that traditional textbooks cannot match.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Globe className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-amber-900 mb-2">
                    Global Accessibility
                  </h3>
                  <p className="text-amber-700 leading-relaxed">
                    Visit heritage sites from anywhere in the world without travel costs 
                    or physical limitations.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Camera className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-amber-900 mb-2">
                    Preservation Through Technology
                  </h3>
                  <p className="text-amber-700 leading-relaxed">
                    Experience sites as they were in their prime, preserving cultural 
                    knowledge for future generations.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="space-y-8">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-amber-900 mb-2">
                    Time Travel Experience
                  </h3>
                  <p className="text-amber-700 leading-relaxed">
                    Walk through historical periods and witness the grandeur of ancient 
                    civilizations at their peak.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-amber-900 mb-2">
                    Engaging Learning
                  </h3>
                  <p className="text-amber-700 leading-relaxed">
                    Interactive elements and storytelling make learning about history 
                    engaging and memorable.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-amber-900 mb-2">
                    Cultural Connection
                  </h3>
                  <p className="text-amber-700 leading-relaxed">
                    Deepen your connection to Indian heritage and understand the rich 
                    cultural legacy of ancient civilizations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-gradient-to-r from-amber-600 to-orange-600">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-white mb-6" style={{ fontFamily: 'Cinzel, serif' }}>
            Experience These Features Today
          </h2>
          <p className="text-xl text-amber-100 mb-8 leading-relaxed">
            Start your journey through India's lost heritage with our cutting-edge VR platform. 
            No downloads, no setup – just click and explore.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link 
              to="/explore"
              className="bg-white text-amber-700 px-8 py-4 rounded-xl hover:bg-amber-50 transition-all duration-200 flex items-center justify-center space-x-2 text-lg font-semibold"
            >
              <Play className="w-5 h-5" />
              <span>Begin Exploration</span>
            </Link>
            
            <Link 
              to="/"
              className="border-2 border-white text-white px-8 py-4 rounded-xl hover:bg-white/10 transition-all duration-200 flex items-center justify-center space-x-2 text-lg font-semibold"
            >
              <span>Back to Home</span>
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-amber-900 text-amber-100">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 rounded-lg flex items-center justify-center">
                <Eye className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold" style={{ fontFamily: 'Cinzel, serif' }}>
                  Bharat Heritage VR
                </h3>
                <p className="text-sm text-amber-300">
                  Preserving India's heritage through technology
                </p>
              </div>
            </Link>
            
            <div className="text-sm text-amber-300">
              © 2024 Bharat Heritage VR. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
