import { useEffect } from 'react';
import { Link } from 'react-router';
import { 
  Eye, ArrowRight, Calendar, Clock, Compass, 
  Brain, Zap, Star, MessageCircle, Route,
  Users, Globe, BookOpen, ChevronRight, Sparkles
} from 'lucide-react';

export default function TripPlanner() {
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
                to="/features"
                className="text-amber-700 hover:text-amber-900 font-medium transition-colors"
              >
                Features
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
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-amber-600">
                  <Sparkles className="w-5 h-5 fill-current" />
                  <span className="text-sm font-medium">AI-Powered Heritage Planning</span>
                </div>
                
                <h1 className="text-5xl lg:text-6xl font-bold text-amber-900 leading-tight" style={{ fontFamily: 'Cinzel, serif' }}>
                  Your Personal
                  <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent"> Heritage Guide</span>
                </h1>
                
                <p className="text-xl text-amber-700 leading-relaxed">
                  Meet our AI Trip Planner - your intelligent companion for exploring India's heritage. 
                  Get personalized recommendations, historical insights, and customized itineraries 
                  that match your interests and schedule perfectly.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <Link 
                  to="/chat"
                  className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-8 py-4 rounded-xl hover:from-amber-700 hover:to-orange-700 transition-all duration-200 flex items-center justify-center space-x-2 text-lg font-semibold"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Chat with AI Guide</span>
                </Link>
                
                <button className="border-2 border-amber-600 text-amber-700 px-8 py-4 rounded-xl hover:bg-amber-50 transition-all duration-200 flex items-center justify-center space-x-2 text-lg font-semibold">
                  <span>See Example Plans</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex items-center space-x-8 text-sm text-amber-600">
                <div className="flex items-center space-x-2">
                  <Brain className="w-5 h-5" />
                  <span>AI-Powered</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Zap className="w-5 h-5" />
                  <span>Instant Planning</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Star className="w-5 h-5" />
                  <span>Personalized</span>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl p-8 shadow-2xl border border-amber-200">
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full flex items-center justify-center">
                      <Brain className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-amber-900">Heritage AI</h4>
                      <div className="flex items-center space-x-1 text-xs text-green-600">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>Online</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3 text-sm">
                    <div className="bg-amber-50 rounded-lg p-3">
                      <p className="text-amber-800">
                        👋 Hi! I'm your personal heritage guide. I can help you plan 
                        immersive trips to India's historical sites. What interests you most?
                      </p>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-3 ml-8">
                      <p className="text-gray-700">
                        I'd love to explore ancient universities and learning centers.
                      </p>
                    </div>
                    
                    <div className="bg-amber-50 rounded-lg p-3">
                      <p className="text-amber-800">
                        🏛️ Perfect! I recommend starting with Nalanda University - 
                        the world's first residential university. I can create a 
                        personalized VR tour focusing on its library and lecture halls.
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex space-x-2">
                    <div className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs">
                      Buddhist Heritage
                    </div>
                    <div className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs">
                      Ancient Learning
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating elements */}
              <div className="absolute -top-4 -right-4 bg-white rounded-xl p-4 shadow-lg border border-amber-200">
                <div className="flex items-center space-x-2 text-amber-700">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm font-medium">Smart Scheduling</span>
                </div>
              </div>
              
              <div className="absolute -bottom-4 -left-4 bg-white rounded-xl p-4 shadow-lg border border-amber-200">
                <div className="flex items-center space-x-2 text-amber-700">
                  <Route className="w-4 h-4" />
                  <span className="text-sm font-medium">Custom Itineraries</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Capabilities */}
      <section className="py-20 bg-white/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-amber-900 mb-4" style={{ fontFamily: 'Cinzel, serif' }}>
              What Our AI Guide Can Do
            </h2>
            <p className="text-xl text-amber-700 max-w-3xl mx-auto">
              Powered by advanced AI, our trip planner understands your preferences and creates 
              personalized heritage experiences tailored just for you.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                Intelligent Recommendations
              </h3>
              <p className="text-amber-700 leading-relaxed mb-4">
                Based on your interests, available time, and learning goals, our AI suggests 
                the most relevant heritage sites and experiences.
              </p>
              <ul className="space-y-2 text-sm text-amber-600">
                <li>• Personalized site suggestions</li>
                <li>• Interest-based filtering</li>
                <li>• Difficulty level matching</li>
                <li>• Time-optimized plans</li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <Route className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                Custom Itineraries
              </h3>
              <p className="text-amber-700 leading-relaxed mb-4">
                Get detailed, step-by-step itineraries that optimize your virtual heritage 
                journey for maximum learning and engagement.
              </p>
              <ul className="space-y-2 text-sm text-indigo-600">
                <li>• Multi-site tour planning</li>
                <li>• Logical progression paths</li>
                <li>• Break and rest scheduling</li>
                <li>• Learning objective tracking</li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                Historical Context
              </h3>
              <p className="text-amber-700 leading-relaxed mb-4">
                Receive rich background information, fascinating stories, and connections 
                between different heritage sites and time periods.
              </p>
              <ul className="space-y-2 text-sm text-indigo-600">
                <li>• Historical background</li>
                <li>• Cultural significance</li>
                <li>• Architectural insights</li>
                <li>• Timeline connections</li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                Flexible Scheduling
              </h3>
              <p className="text-amber-700 leading-relaxed mb-4">
                Whether you have 30 minutes or 3 hours, our AI creates perfect-sized 
                experiences that fit your available time.
              </p>
              <ul className="space-y-2 text-sm text-indigo-600">
                <li>• Quick 15-minute tours</li>
                <li>• Deep-dive sessions</li>
                <li>• Multi-day programs</li>
                <li>• Pause and resume</li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                Group Planning
              </h3>
              <p className="text-amber-700 leading-relaxed mb-4">
                Plan virtual field trips for classrooms, family experiences, or group 
                learning sessions with collaborative features.
              </p>
              <ul className="space-y-2 text-sm text-indigo-600">
                <li>• Classroom integration</li>
                <li>• Family-friendly tours</li>
                <li>• Group discussion points</li>
                <li>• Shared experiences</li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <Compass className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                Guided Navigation
              </h3>
              <p className="text-amber-700 leading-relaxed mb-4">
                Never get lost in the virtual world. Our AI provides clear directions 
                and highlights the most important areas to explore.
              </p>
              <ul className="space-y-2 text-sm text-indigo-600">
                <li>• Step-by-step guidance</li>
                <li>• Point of interest highlights</li>
                <li>• Virtual breadcrumbs</li>
                <li>• Interactive maps</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Example Conversations */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-amber-900 mb-4" style={{ fontFamily: 'Cinzel, serif' }}>
              See Our AI in Action
            </h2>
            <p className="text-xl text-amber-700 max-w-3xl mx-auto">
              Here are some example conversations showing how our AI guide can help 
              plan your perfect heritage experience.
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-6 shadow-lg border border-amber-100">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-bold text-amber-900">Student Planning</h3>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-gray-700">
                    "I'm studying ancient trade routes for my history class. Can you help?"
                  </p>
                </div>
                
                <div className="bg-amber-50 rounded-lg p-3">
                  <p className="text-amber-800">
                    "Perfect! I'll create a virtual journey along the Silk Road through India. 
                    We'll visit Taxila, explore ancient marketplaces, and see how goods 
                    flowed between civilizations. This will take about 45 minutes."
                  </p>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-gray-700">
                    "That sounds great! Can you include information about the artifacts?"
                  </p>
                </div>
                
                <div className="bg-amber-50 rounded-lg p-3">
                  <p className="text-amber-800">
                    "Absolutely! I'll highlight ancient coins, pottery, and trade goods at 
                    each site. You'll also get interactive artifact examinations."
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-6 shadow-lg border border-amber-100">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-bold text-amber-900">Family Experience</h3>
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-gray-700">
                    "We want a family-friendly tour that will engage our 10-year-old. 
                    We have 90 minutes this weekend."
                  </p>
                </div>
                
                <div className="bg-amber-50 rounded-lg p-3">
                  <p className="text-amber-800">
                    "I'll design an adventure-style tour of Mohenjo-daro! We'll solve 
                    mysteries about the Indus Valley civilization, with interactive 
                    puzzles and kid-friendly explanations."
                  </p>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-gray-700">
                    "Can we save our progress if we need to take breaks?"
                  </p>
                </div>
                
                <div className="bg-amber-50 rounded-lg p-3">
                  <p className="text-amber-800">
                    "Of course! I'll break it into 20-minute segments with natural 
                    stopping points. You can resume anytime."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Highlight */}
      <section className="py-20 bg-gradient-to-r from-amber-600 to-orange-600">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Cinzel, serif' }}>
              Why Choose Our AI Trip Planner?
            </h2>
            <p className="text-xl text-amber-100 max-w-3xl mx-auto">
              Experience the most advanced heritage planning technology available.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">
                Instant Planning
              </h3>
              <p className="text-amber-100">
                Get personalized itineraries in seconds, not hours. Our AI processes 
                your preferences instantly.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Globe className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">
                Comprehensive Knowledge
              </h3>
              <p className="text-indigo-100">
                Access to vast databases of historical information, archaeological 
                findings, and cultural insights.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Star className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">
                Always Learning
              </h3>
              <p className="text-indigo-100">
                Our AI continuously improves, learning from user feedback to create 
                even better experiences.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-amber-900 mb-6" style={{ fontFamily: 'Cinzel, serif' }}>
            Ready to Meet Your Heritage Guide?
          </h2>
          <p className="text-xl text-amber-700 mb-8 leading-relaxed">
            Start chatting with our AI trip planner and discover how easy it is to 
            create the perfect heritage experience tailored just for you.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link 
              to="/chat"
              className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-8 py-4 rounded-xl hover:from-amber-700 hover:to-orange-700 transition-all duration-200 flex items-center justify-center space-x-2 text-lg font-semibold"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Start Planning Now</span>
            </Link>
            
            <Link 
              to="/explore"
              className="border-2 border-amber-600 text-amber-700 px-8 py-4 rounded-xl hover:bg-amber-50 transition-all duration-200 flex items-center justify-center space-x-2 text-lg font-semibold"
            >
              <span>Explore Heritage Sites</span>
              <ArrowRight className="w-5 h-5" />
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
