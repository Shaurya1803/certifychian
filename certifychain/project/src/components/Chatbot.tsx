import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, HelpCircle, Award, Shield, Search } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
}

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hi! I\'m your CertifyChain assistant. I can help you with:\n\n• How to issue certificates\n• Viewing your certificates\n• Verifying certificates\n• Account setup\n• Technical support\n\nWhat would you like to know?',
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const quickActions = [
    { text: 'How to issue certificates?', icon: Award },
    { text: 'How to verify certificates?', icon: Shield },
    { text: 'View my certificates', icon: Search },
    { text: 'Account setup help', icon: User }
  ];

  const getBotResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase();
    
    if (message.includes('issue') || message.includes('create') || message.includes('mint')) {
      return `To issue certificates:\n\n1. **Login as Organization** - Use org@demo.com / demo123\n2. **Go to Dashboard** - Click "Issue Certificate" tab\n3. **Fill Details**:\n   • Student wallet address\n   • Student name\n   • Course name\n   • Institution name\n   • Issue date\n4. **Click "Issue Certificate"**\n\nNote: You need a Thirdweb account and deployed contract for real certificates!`;
    }
    
    if (message.includes('verify') || message.includes('check') || message.includes('authentic')) {
      return `To verify certificates:\n\n1. **Go to Verifier page** (no login needed)\n2. **Enter one of**:\n   • Token ID (e.g., 123)\n   • NFT marketplace link\n   • Wallet address\n3. **Click "Verify Certificate"**\n4. **View Results** - See certificate details and authenticity\n\nAll certificates are verified against the blockchain!`;
    }
    
    if (message.includes('view') || message.includes('my certificate') || message.includes('student')) {
      return `To view your certificates:\n\n1. **Login as Student** - Use student@demo.com / demo123\n2. **Go to Dashboard** - See "My Certificates" section\n3. **View Details** - Click any certificate to see full info\n4. **Generate QR** - Share verification links\n5. **Download** - Save certificate images\n\nConnect your wallet to see real blockchain certificates!`;
    }
    
    if (message.includes('account') || message.includes('setup') || message.includes('register')) {
      return `Account Setup:\n\n**For Demo:**\n• Student: student@demo.com / demo123\n• Organization: org@demo.com / demo123\n\n**For Real Account:**\n1. Click "Sign Up" on login page\n2. Choose role (Student/Organization)\n3. Fill your details\n4. Verify email\n5. Connect wallet for blockchain features\n\n**Need Supabase?** Contact admin for database setup.`;
    }
    
    if (message.includes('wallet') || message.includes('metamask') || message.includes('connect')) {
      return `Wallet Connection:\n\n1. **Install MetaMask** - Browser extension\n2. **Create/Import Wallet** - Set up your account\n3. **Add Polygon Network**:\n   • Network: Polygon Mainnet\n   • RPC: https://polygon-rpc.com\n   • Chain ID: 137\n4. **Connect on Website** - Click "Connect Wallet"\n5. **Approve Connection** - Allow website access\n\nFor testing, use Polygon Mumbai testnet (free)!`;
    }
    
    if (message.includes('cost') || message.includes('price') || message.includes('fee')) {
      return `Platform Costs:\n\n**Free Features:**\n• Account creation\n• Certificate verification\n• Viewing certificates\n• Demo accounts\n\n**Blockchain Costs:**\n• Deploy contract: ~$1-3 (one-time)\n• Issue certificate: ~$0.01-0.05 each\n• Mumbai testnet: FREE for testing\n\n**No monthly fees** - pay only when you use blockchain features!`;
    }
    
    if (message.includes('help') || message.includes('support') || message.includes('problem')) {
      return `I'm here to help! Common solutions:\n\n**Login Issues:**\n• Use demo accounts for testing\n• Check email/password spelling\n• Clear browser cache\n\n**Wallet Issues:**\n• Install MetaMask extension\n• Switch to correct network\n• Refresh page after connecting\n\n**Certificate Issues:**\n• Ensure wallet is connected\n• Check network (Polygon/Mumbai)\n• Verify contract address\n\nStill need help? Describe your specific issue!`;
    }
    
    if (message.includes('demo') || message.includes('test') || message.includes('try')) {
      return `Try Our Demo:\n\n**Student Demo:**\n• Login: student@demo.com / demo123\n• View sample certificates\n• Test verification features\n\n**Organization Demo:**\n• Login: org@demo.com / demo123\n• Issue new certificates\n• Manage student records\n\n**Public Features:**\n• Certificate verification (no login)\n• Browse homepage\n• View platform features\n\nPerfect for presentations and testing!`;
    }
    
    return `I understand you're asking about "${userMessage}". Here are some things I can help with:\n\n• **Certificate Management** - Issue, view, verify\n• **Account Setup** - Registration, login, profiles\n• **Wallet Connection** - MetaMask, networks\n• **Technical Support** - Troubleshooting\n• **Demo Accounts** - Testing features\n\nCould you be more specific about what you need help with?`;
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Simulate typing delay
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: getBotResponse(inputText),
        isBot: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000);
  };

  const handleQuickAction = (text: string) => {
    setInputText(text);
    handleSendMessage();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 ${
          isOpen 
            ? 'bg-red-500 hover:bg-red-600' 
            : 'bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600'
        }`}
      >
        {isOpen ? (
          <X className="h-6 w-6 text-white" />
        ) : (
          <MessageCircle className="h-6 w-6 text-white" />
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-96 h-[500px] bg-slate-800/95 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-500 to-blue-500 p-4 rounded-t-2xl">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-full">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">CertifyChain Assistant</h3>
                <p className="text-xs text-white/80">Always here to help!</p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
              >
                <div className={`flex items-start space-x-2 max-w-[80%] ${
                  message.isBot ? 'flex-row' : 'flex-row-reverse space-x-reverse'
                }`}>
                  <div className={`p-2 rounded-full ${
                    message.isBot ? 'bg-emerald-500/20' : 'bg-blue-500/20'
                  }`}>
                    {message.isBot ? (
                      <Bot className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <User className="h-4 w-4 text-blue-400" />
                    )}
                  </div>
                  <div className={`p-3 rounded-2xl ${
                    message.isBot 
                      ? 'bg-slate-700/50 text-slate-200' 
                      : 'bg-gradient-to-r from-emerald-500 to-blue-500 text-white'
                  }`}>
                    <p className="text-sm whitespace-pre-line">{message.text}</p>
                    <p className="text-xs opacity-60 mt-1">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-2">
                  <div className="p-2 bg-emerald-500/20 rounded-full">
                    <Bot className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div className="bg-slate-700/50 p-3 rounded-2xl">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          {messages.length === 1 && (
            <div className="p-4 border-t border-slate-700/50">
              <p className="text-xs text-slate-400 mb-2">Quick actions:</p>
              <div className="grid grid-cols-2 gap-2">
                {quickActions.map(({ text, icon: Icon }) => (
                  <button
                    key={text}
                    onClick={() => handleQuickAction(text)}
                    className="flex items-center space-x-2 p-2 bg-slate-700/30 hover:bg-slate-700/50 rounded-lg text-xs text-slate-300 transition-colors"
                  >
                    <Icon className="h-3 w-3" />
                    <span className="truncate">{text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-slate-700/50">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything..."
                className="flex-1 px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputText.trim()}
                className="p-2 bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all duration-200 transform hover:scale-105"
              >
                <Send className="h-4 w-4 text-white" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;