import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { Send, Sparkles, Bot, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

export const Assistant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'ai',
      text: "Hello! I'm Plati, your personal financial assistant. How can I help you manage your money today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await geminiService.sendMessage(input);
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        text: responseText,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error(error);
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
    <div className="h-[calc(100vh-140px)] md:h-[calc(100vh-80px)] flex flex-col relative">
      <div className="absolute inset-0 bg-gradient-to-b from-plati-lime/5 to-transparent pointer-events-none rounded-[2.5rem]" />
      
      {/* Header */}
      <div className="flex flex-col items-center justify-center py-6 z-10">
        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-plati-lime to-white flex items-center justify-center shadow-[0_0_30px_rgba(212,251,99,0.3)] mb-4 animate-float">
          <Sparkles className="text-black" size={32} />
        </div>
        <h2 className="text-2xl font-bold">Plati Assistant</h2>
        <p className="text-plati-gray text-sm">Powered by Gemini 3.0</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 space-y-6">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex max-w-[85%] md:max-w-[70%] items-end space-x-3 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.role === 'ai' ? 'bg-plati-lime text-black' : 'bg-white/10 text-white'
                }`}>
                  {msg.role === 'ai' ? <Bot size={16} /> : <UserIcon size={16} />}
                </div>

                {/* Bubble */}
                <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-lg ${
                  msg.role === 'ai' 
                    ? 'bg-plati-card border border-white/5 text-white rounded-bl-none' 
                    : 'bg-white text-black font-medium rounded-br-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start w-full">
            <div className="flex items-center space-x-3">
               <div className="w-8 h-8 rounded-full bg-plati-lime text-black flex items-center justify-center">
                  <Bot size={16} />
               </div>
               <div className="bg-plati-card border border-white/5 px-4 py-3 rounded-2xl rounded-bl-none flex space-x-1">
                 <div className="w-2 h-2 bg-plati-lime rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                 <div className="w-2 h-2 bg-plati-lime rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                 <div className="w-2 h-2 bg-plati-lime rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
               </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 z-20 mt-4">
        <div className="relative glass-panel rounded-full p-1.5 flex items-center shadow-2xl">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Ask about your spending..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-plati-gray px-6 py-3 outline-none"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ${
              input.trim() && !isLoading
                ? 'bg-plati-lime text-black shadow-[0_0_15px_rgba(212,251,99,0.5)] hover:scale-105' 
                : 'bg-white/5 text-white/20 cursor-not-allowed'
            }`}
          >
            <Send size={20} className={input.trim() ? "ml-1" : ""} />
          </button>
        </div>
      </div>
    </div>
  );
};