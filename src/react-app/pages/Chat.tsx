import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router';
import { 
  Eye, ArrowLeft, Send, Brain, User, 
  Clock, Sparkles, Loader2, ArrowRight, Star, Maximize2, Minimize2
} from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [statusTrail, setStatusTrail] = useState<string[]>([]);

  useEffect(() => {
    // Load Google Fonts
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Inter:wght@400;500;600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    // Add welcome message
    const welcomeMessage: Message = {
      id: '1',
      role: 'assistant',
      content: "🙏 Namaste! I'm your personal Heritage AI guide. I can help you plan the perfect virtual journey through India's lost heritage sites. Whether you're interested in ancient universities, royal palaces, or spiritual centers, I'll create a personalized experience just for you.\n\nWhat kind of heritage experience are you looking for today?",
      timestamp: new Date()
    };

    setMessages([welcomeMessage]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    const assistantId = (Date.now() + 1).toString();
    const assistantMessage: Message = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, assistantMessage]);

    try {
      setStatusText('Thinking...');
      setStatusTrail([]);
      const historyForServer = [...messages, userMessage].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ messages: historyForServer })
      });

      if (!res.ok || !res.body) {
        throw new Error('Agent request failed');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let buffer = '';

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            try {
              const obj = JSON.parse(trimmed);
              if (obj?.type === 'status' && typeof obj.text === 'string') {
                setStatusText(obj.text);
                setStatusTrail((prev) => (prev.length && prev[prev.length - 1] === obj.text ? prev : [...prev.slice(-2), obj.text]));
              } else if (obj?.type === 'final' && typeof obj.text === 'string') {
                setMessages(prev => prev.map(msg => msg.id === assistantId ? { ...msg, content: obj.text } : msg));
              }
            } catch {
              // ignore parse errors
            }
          }
        }
      }
    } catch (err) {
      setMessages(prev => prev.map(msg => msg.id === assistantId ? { ...msg, content: 'Sorry, something went wrong. Please try again.' } : msg));
    } finally {
      setIsLoading(false);
      setStatusText(null);
      setStatusTrail([]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickPrompts = [
    "Plan a 1-hour tour of ancient universities",
    "Show me the Indus Valley civilization",
    "Create a family-friendly heritage experience",
    "I want to explore ancient trade routes",
    "Plan a spiritual heritage journey"
  ];

  const renderAssistantContent = (content: string) => {
    // Minimal renderer to support Markdown images: ![alt](url)
    const parts: Array<{ type: 'text' | 'image'; value: string; alt?: string }> = [];
    const imgRegex = /!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = imgRegex.exec(content)) !== null) {
      const [full, alt, url] = match;
      if (match.index > lastIndex) {
        parts.push({ type: 'text', value: content.slice(lastIndex, match.index) });
      }
      parts.push({ type: 'image', value: url, alt });
      lastIndex = match.index + full.length;
    }
    if (lastIndex < content.length) {
      parts.push({ type: 'text', value: content.slice(lastIndex) });
    }
    return (
      <div className="space-y-3">
        {parts.map((part, i) =>
          part.type === 'image' ? (
            <img
              key={i}
              src={part.value}
              alt={part.alt || ''}
              className="max-w-full rounded-xl shadow-md border border-amber-200"
              loading="lazy"
            />
          ) : (
            <p key={i} className="whitespace-pre-line text-lg leading-relaxed">
              {part.value}
            </p>
          )
        )}
      </div>
    );
  };

  const contentWidthClass = expanded ? 'w-full max-w-none' : 'max-w-5xl';
  const containerWidthClass = expanded ? 'w-screen max-w-none px-0' : 'max-w-7xl px-8';
  const containerPaddingY = expanded ? 'py-0' : 'py-8';
  const containerHeightClass = expanded ? 'h-screen' : 'h-[calc(100vh-88px)]';
  const headerPad = expanded ? 'p-2' : 'p-8';
  const headerRadius = expanded ? 'rounded-none' : 'rounded-t-2xl';
  const avatarSize = expanded ? 'w-8 h-8' : 'w-14 h-14';
  const titleSize = expanded ? 'text-base sm:text-lg' : 'text-2xl';
  const inputRadius = expanded ? 'rounded-none' : 'rounded-b-2xl';
  const messagesPad = expanded ? 'p-6 sm:p-8' : 'p-10';
  const messagesBorders = expanded ? '' : 'border-l border-r';
  const inputPad = expanded ? 'p-6' : 'p-8';
  const brainIconSize = expanded ? 'w-5 h-5' : 'w-7 h-7';
  const containerMarginX = expanded ? '' : 'mx-auto';

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      {/* Navigation */}
      {!expanded && (
        <nav className="bg-white/80 backdrop-blur-md border-b border-amber-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link to="/trip-planner" className="flex items-center space-x-2 text-amber-700 hover:text-amber-900 transition-colors">
                  <ArrowLeft className="w-5 h-5" />
                  <span className="font-medium">Back to Trip Planner</span>
                </Link>
                
                <div className="w-px h-6 bg-amber-200"></div>
                
                <Link to="/" className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 rounded-lg flex items-center justify-center">
                    <Eye className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h1 className="text-lg font-bold text-amber-900" style={{ fontFamily: 'Cinzel, serif' }}>
                      Bharat Heritage VR
                    </h1>
                  </div>
                </Link>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center space-x-2 bg-green-50 text-green-700 px-3 py-1.5 rounded-full border border-green-200">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">AI Guide Online</span>
                </div>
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
              </div>
            </div>
          </div>
        </nav>
      )}

      {/* Chat Container */}
      <div className={`${containerWidthClass} ${containerMarginX} ${containerPaddingY} ${containerHeightClass} flex flex-col`}>
        {/* Chat Header */}
        <div className={`bg-white/90 backdrop-blur-sm ${headerRadius} border border-amber-200 ${headerPad} border-b-0 shadow-lg`}>
          <div className="flex items-center space-x-4">
            <div className={`${avatarSize} bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg`}>
              <Brain className={`${brainIconSize} text-white`} />
            </div>
            <div className="flex-1">
              <h2 className={`${titleSize} font-bold text-amber-900`} style={{ fontFamily: 'Cinzel, serif' }}>
                Heritage AI Guide
              </h2>
              {!expanded && (
                <p className="text-amber-700 text-lg">Your personal assistant for exploring India's heritage</p>
              )}
            </div>
            <div className="flex items-center space-x-3">
              {!expanded && (
                <div className="flex items-center space-x-2 bg-green-50 text-green-700 px-4 py-2 rounded-full text-sm font-medium border border-green-200">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span>Online</span>
                </div>
              )}
              <button
                onClick={() => setExpanded((v) => !v)}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-amber-300 text-amber-700 bg-white hover:bg-amber-50 transition-colors text-sm shadow-sm"
                aria-label={expanded ? 'Collapse chat width' : 'Expand chat to full width'}
              >
                {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                <span className="hidden sm:inline">{expanded ? 'Collapse' : 'Expand'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className={`flex-1 bg-white/60 backdrop-blur-sm ${messagesBorders} border-amber-200 ${messagesPad} overflow-y-auto shadow-lg`}>
          <div className="space-y-8">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex items-start space-x-4 ${contentWidthClass} ${message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-md ${
                    message.role === 'user' 
                      ? 'bg-gradient-to-br from-amber-100 to-orange-100 border border-amber-200' 
                      : 'bg-gradient-to-br from-amber-500 to-orange-500'
                  }`}>
                    {message.role === 'user' ? (
                      <User className="w-5 h-5 text-amber-700" />
                    ) : (
                      <Brain className="w-5 h-5 text-white" />
                    )}
                  </div>
                  
                  <div className={`w-full rounded-2xl px-6 py-5 shadow-md border ${
                    message.role === 'user'
                      ? 'bg-gradient-to-br from-amber-600 to-orange-600 text-white border-amber-500'
                      : 'bg-white/90 backdrop-blur-sm text-amber-900 border-amber-200'
                  }`}>
                    {message.role === 'assistant' ? (
                      renderAssistantContent(message.content)
                    ) : (
                      <p className="whitespace-pre-line text-lg leading-relaxed">{message.content}</p>
                    )}
                    <p className={`text-sm mt-3 ${
                      message.role === 'user' ? 'text-amber-100' : 'text-amber-600'
                    }`}>
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className={`flex items-start space-x-4 ${contentWidthClass}`}>
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-md">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-6 py-4 shadow-md border border-amber-200">
                    <div className="flex items-center space-x-3">
                      <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
                      <span className="text-amber-700 text-lg">{statusText || 'AI is thinking...'}</span>
                    </div>
                    {statusTrail.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {statusTrail.map((s, i) => (
                          <span key={i} className="px-2 py-1 rounded-full text-xs bg-amber-50 text-amber-700 border border-amber-200">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Quick Prompts */}
        {!expanded && messages.length <= 1 && !isLoading && (
          <div className="bg-white/60 backdrop-blur-sm border-l border-r border-amber-200 px-8 py-6 border-t border-amber-100 shadow-lg">
            <p className="text-lg text-amber-700 mb-4 font-medium">✨ Try these suggestions:</p>
            <div className="flex flex-wrap gap-3">
              {quickPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => setInputValue(prompt)}
                  className="bg-gradient-to-r from-amber-50 to-orange-50 text-amber-700 hover:from-amber-100 hover:to-orange-100 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 border border-amber-200 hover:border-amber-300 shadow-sm hover:shadow-md"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className={`bg-white/90 backdrop-blur-sm ${inputRadius} border border-amber-200 ${inputPad} border-t-0 shadow-lg`}>
          <div className="flex items-end space-x-4">
            <div className="flex-1">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me about heritage sites, plan a virtual tour, or get recommendations..."
                className="w-full resize-none border-2 border-amber-200 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 text-lg bg-white/80 backdrop-blur-sm shadow-sm"
                rows={3}
                disabled={isLoading}
              />
            </div>
            <button
              onClick={handleSendMessage}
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
                <span className="font-medium">AI-powered responses</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4" />
                <span className="font-medium">Instant planning</span>
              </div>
            </div>
            <p className="font-medium">Press Enter to send</p>
          </div>
        </div>

        {/* Action Buttons */}
        {!expanded && (
          <div className="mt-8 flex justify-center space-x-6">
            <Link 
              to="/explore"
              className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-8 py-4 rounded-2xl hover:from-amber-700 hover:to-orange-700 transition-all duration-200 flex items-center space-x-3 text-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <span>Start Exploring</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            
            <Link 
              to="/trip-planner"
              className="border-2 border-amber-600 text-amber-700 px-8 py-4 rounded-2xl hover:bg-amber-50 transition-all duration-200 flex items-center space-x-3 text-lg font-semibold shadow-lg hover:shadow-xl bg-white/80 backdrop-blur-sm"
            >
              <span>About AI Guide</span>
              <Star className="w-5 h-5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
