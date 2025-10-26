import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Brain, Clock, Image as ImageIcon, Loader2, Send, Sparkles } from 'lucide-react';

interface TTMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  image?: string;
  timestamp: Date;
}

export default function TimeTravel() {
  const [messages, setMessages] = useState<TTMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Inter:wght@400;500;600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    const welcome: TTMessage = {
      id: 'w',
      role: 'assistant',
      text: "Welcome to Time Travel. Describe a place and an era, like 'Hampi temple in 600 BCE' or 'Nalanda in 1200 CE'.",
      timestamp: new Date(),
    };
    setMessages([welcome]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;
    const user: TTMessage = { id: String(Date.now()), role: 'user', text: inputValue, timestamp: new Date() };
    setMessages((prev) => [...prev, user]);
    setInputValue('');
    setIsLoading(true);

    const pendingId = String(Date.now() + 1);
    setMessages((prev) => [
      ...prev,
      { id: pendingId, role: 'assistant', text: 'Generating time-travel image...', timestamp: new Date() },
    ]);

    try {
      const res = await fetch('/api/time-travel/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: user.text }),
      });
      if (!res.ok) throw new Error('Generation failed');
      const json = await res.json();
      const url = json?.imageDataUrl || null;
      setMessages((prev) => prev.map((m) => (m.id === pendingId ? { ...m, text: url ? '' : 'No image returned', image: url || undefined } : m)));
    } catch {
      setMessages((prev) => prev.map((m) => (m.id === pendingId ? { ...m, text: 'Sorry, something went wrong.' } : m)));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      <nav className="bg-white/80 backdrop-blur-md border-b border-amber-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/chat" className="flex items-center space-x-2 text-amber-700 hover:text-amber-900 transition-colors">
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">Back to Chat</span>
              </Link>
              <div className="w-px h-6 bg-amber-200" />
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 rounded-lg flex items-center justify-center">
                  <ImageIcon className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-lg font-bold text-amber-900" style={{ fontFamily: 'Cinzel, serif' }}>Time Travel</h1>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/temple-tour"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-amber-300 text-amber-700 bg-white hover:bg-amber-50 transition-colors text-sm shadow-sm"
              >
                <span>Temple Tour</span>
              </Link>
              <div className="flex items-center space-x-2 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full border border-amber-200">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-medium">Image Generation</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-8 py-8 h-[calc(100vh-88px)] flex flex-col">
        <div className="bg-white/90 backdrop-blur-sm rounded-t-2xl border border-amber-200 p-6 border-b-0 shadow-lg">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-amber-900" style={{ fontFamily: 'Cinzel, serif' }}>
                Generate historical-style renders
              </h2>
              <p className="text-amber-700">Example: Hampi temple in 600 BCE</p>
            </div>
            <div className="flex items-center space-x-2 bg-green-50 text-green-700 px-4 py-2 rounded-full text-sm font-medium border border-green-200">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span>Online</span>
            </div>
          </div>
        </div>

        <div className="flex-1 bg-white/60 backdrop-blur-sm border-l border-r border-amber-200 p-8 overflow-y-auto shadow-lg">
          <div className="space-y-8">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex items-start space-x-4 max-w-5xl ${m.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-md ${m.role === 'user' ? 'bg-gradient-to-br from-amber-100 to-orange-100 border border-amber-200' : 'bg-gradient-to-br from-amber-500 to-orange-500'}`}>
                    {m.role === 'user' ? <Clock className="w-5 h-5 text-amber-700" /> : <ImageIcon className="w-5 h-5 text-white" />}
                  </div>
                  <div className={`rounded-2xl px-6 py-4 shadow-md border ${m.role === 'user' ? 'bg-gradient-to-br from-amber-600 to-orange-600 text-white border-amber-500' : 'bg-white/90 backdrop-blur-sm text-amber-900 border-amber-200'}`}>
                    {m.image ? (
                      <img src={m.image} alt="Generated" className="max-w-full rounded-xl border border-amber-200 shadow" />
                    ) : (
                      <p className="whitespace-pre-line text-lg leading-relaxed">{m.text}</p>
                    )}
                    <p className={`text-sm mt-3 ${m.role === 'user' ? 'text-amber-100' : 'text-amber-600'}`}>
                      {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-4 max-w-4xl">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-md">
                    <ImageIcon className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-6 py-4 shadow-md border border-amber-200">
                    <div className="flex items-center space-x-3">
                      <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
                      <span className="text-amber-700 text-lg">Generating time-travel image...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-b-2xl border border-amber-200 p-8 border-t-0 shadow-lg">
          <div className="flex items-end space-x-4">
            <div className="flex-1">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Describe a place and an era, e.g., 'Hampi temple in 600 BCE'"
                className="w-full resize-none border-2 border-amber-200 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 text-lg bg-white/80 backdrop-blur-sm shadow-sm"
                rows={2}
                disabled={isLoading}
              />
            </div>
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isLoading}
              className="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-4 rounded-2xl hover:from-amber-700 hover:to-orange-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Send className="w-6 h-6" />
            </button>
          </div>
          <div className="flex items-center justify-between mt-6 text-sm text-amber-600">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4" />
                <span className="font-medium">AI-generated imagery</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4" />
                <span className="font-medium">Historical style</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
