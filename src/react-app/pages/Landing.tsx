import { useEffect } from 'react';
import { Link } from 'react-router';
import { Eye, ArrowRight, Globe, Clock, MapPin, Users, Zap, Shield, Play, Star, ChevronRight } from 'lucide-react';

export default function Landing() {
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
            
            <div className="flex items-center space-x-6">
              <Link 
                to="/features"
                className="text-amber-700 hover:text-amber-900 font-medium transition-colors"
              >
                Features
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
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-amber-600">
                  <Star className="w-5 h-5 fill-current" />
                  <span className="text-sm font-medium">Experience History Like Never Before</span>
                </div>
                
                <h1 className="text-5xl lg:text-6xl font-bold text-amber-900 leading-tight" style={{ fontFamily: 'Cinzel, serif' }}>
                  Journey Through
                  <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent"> Lost Heritage</span>
                </h1>
                
                <p className="text-xl text-amber-700 leading-relaxed">
                  Explore India's magnificent heritage sites through immersive 3D reconstructions. 
                  Walk through Nalanda University, discover Mohenjo-daro's secrets, and experience 
                  history with unprecedented detail and authenticity.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <Link 
                  to="/explore"
                  className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-8 py-4 rounded-xl hover:from-amber-700 hover:to-orange-700 transition-all duration-200 flex items-center justify-center space-x-2 text-lg font-semibold"
                >
                  <Play className="w-5 h-5" />
                  <span>Begin Virtual Tour</span>
                </Link>
                
                <Link 
                  to="/features"
                  className="border-2 border-amber-600 text-amber-700 px-8 py-4 rounded-xl hover:bg-amber-50 transition-all duration-200 flex items-center justify-center space-x-2 text-lg font-semibold"
                >
                  <span>Discover Features</span>
                  <ChevronRight className="w-5 h-5" />
                </Link>
              </div>
              
              <div className="flex items-center space-x-8 text-sm text-amber-600">
                <div className="flex items-center space-x-2">
                  <Globe className="w-5 h-5" />
                  <span>Web-based VR</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="w-5 h-5" />
                  <span>Historically Accurate</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>Educational</span>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl p-8 shadow-2xl border border-amber-200">
                <div className="aspect-video bg-gradient-to-br from-amber-200 to-orange-200 rounded-xl flex items-center justify-center border-2 border-dashed border-amber-300">
                  <div className="text-center">
                    <div className="w-20 h-20 bg-amber-300 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Eye className="w-10 h-10 text-amber-700" />
                    </div>
                    <h3 className="text-xl font-bold text-amber-900 mb-2">
                      3D Heritage Preview
                    </h3>
                    <p className="text-amber-700 text-sm">
                      Interactive 3D models and immersive environments
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Floating elements */}
              <div className="absolute -top-4 -right-4 bg-white rounded-xl p-4 shadow-lg border border-amber-200">
                <div className="flex items-center space-x-2 text-amber-700">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm font-medium">5+ Heritage Sites</span>
                </div>
              </div>
              
              <div className="absolute -bottom-4 -left-4 bg-white rounded-xl p-4 shadow-lg border border-amber-200">
                <div className="flex items-center space-x-2 text-amber-700">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-medium">2000+ Years of History</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Features */}
      <section className="py-20 bg-white/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-amber-900 mb-4" style={{ fontFamily: 'Cinzel, serif' }}>
              Why Choose Bharat Heritage VR?
            </h2>
            <p className="text-xl text-amber-700 max-w-3xl mx-auto">
              Our platform combines cutting-edge technology with meticulous historical research 
              to bring India's lost heritage back to life.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <Globe className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                Immersive 3D Environments
              </h3>
              <p className="text-amber-700 leading-relaxed">
                Walk through meticulously reconstructed heritage sites with realistic lighting, 
                textures, and architectural details based on archaeological evidence.
              </p>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                Historical Storytelling
              </h3>
              <p className="text-amber-700 leading-relaxed">
                Discover rich narratives through interactive story points, audio guides, 
                and contextual information that brings history to life.
              </p>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg border border-amber-100 hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-6">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-4">
                Interactive Artifacts
              </h3>
              <p className="text-amber-700 leading-relaxed">
                Examine ancient artifacts up close, rotate 3D models, and learn about 
                their significance in Indian history and culture.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Heritage Sites Preview */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-amber-900 mb-4" style={{ fontFamily: 'Cinzel, serif' }}>
              Explore Legendary Heritage Sites
            </h2>
            <p className="text-xl text-amber-700 max-w-3xl mx-auto">
              Journey through time and discover the architectural marvels and cultural treasures 
              of ancient India, now lost to time but preserved in virtual reality.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl overflow-hidden shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="aspect-video relative overflow-hidden">
                <img
                  src="/images/nalanda-university.jpg"
                  alt="Nalanda University ruins"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <div className="text-center text-white">
                    <h4 className="text-lg font-bold mb-2">Nalanda University</h4>
                    <p className="text-amber-100 text-sm">5th Century CE - Ancient Learning Center</p>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-amber-900 mb-3">
                  The World's First Residential University
                </h3>
                <p className="text-amber-700 mb-4">
                  Walk through the ruins of this ancient seat of learning where thousands of students 
                  from across Asia came to study Buddhism, mathematics, astronomy, and medicine.
                </p>
                <div className="flex items-center text-amber-600 text-sm">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span>Bihar, India</span>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl overflow-hidden shadow-lg border border-amber-100 hover:shadow-xl transition-all">
              <div className="aspect-video relative overflow-hidden">
                <img
                  src="/images/hampi.jpg"
                  alt="Hampi ruins of Vijayanagara Empire"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <div className="text-center text-white">
                    <h4 className="text-lg font-bold mb-2">Hampi</h4>
                    <p className="text-amber-100 text-sm">14th-16th Century CE - Vijayanagara Empire</p>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-amber-900 mb-3">
                  Ruins of the Vijayanagara Empire
                </h3>
                <p className="text-amber-700 mb-4">
                  Discover the magnificent ruins of one of India's greatest empires, featuring
                  stunning temples, royal complexes, and ancient marketplaces carved from granite.
                </p>
                <div className="flex items-center text-amber-600 text-sm">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span>Karnataka, India</span>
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
            Ready to Explore India's Lost Heritage?
          </h2>
          <p className="text-xl text-amber-100 mb-8 leading-relaxed">
            Step into history and experience the grandeur of ancient India through 
            state-of-the-art virtual reality technology.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link 
              to="/explore"
              className="bg-white text-amber-700 px-8 py-4 rounded-xl hover:bg-amber-50 transition-all duration-200 flex items-center justify-center space-x-2 text-lg font-semibold"
            >
              <Play className="w-5 h-5" />
              <span>Start Your Journey</span>
            </Link>
            
            <Link 
              to="/features"
              className="border-2 border-white text-white px-8 py-4 rounded-xl hover:bg-white/10 transition-all duration-200 flex items-center justify-center space-x-2 text-lg font-semibold"
            >
              <span>Learn More</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-amber-900 text-amber-100">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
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
            </div>
            
            <div className="text-sm text-amber-300">
              © 2024 Bharat Heritage VR. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
