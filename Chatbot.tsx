"use client";

import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Bot, Send, Mic, X } from 'lucide-react';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { text: "Hello! I'm your PHQ Assistant. How can I help you today?", sender: 'bot' }
  ]);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;
    
    const userMsg = { text, sender: 'user' as const };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      
      const botMsg = { text: data.response || "I'm sorry, I couldn't process that.", sender: 'bot' as const };
      setMessages(prev => [...prev, botMsg]);
      speak(botMsg.text);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { text: "Connection error. Please try again.", sender: 'bot' as const }]);
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      handleSend(transcript);
    };
    recognition.start();
  };

  return (
    <div className="chat-widget" style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 1000 }}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="chat-toggle-btn"
        style={{ 
          width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary-dark)', 
          color: 'white', border: 'none', cursor: 'pointer', display: 'grid', placeItems: 'center',
          boxShadow: 'var(--shadow-lg)', transition: 'var(--transition)'
        }}
      >
        <MessageSquare />
        <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'var(--status-pending)', fontSize: '0.6rem', padding: '2px 6px', borderRadius: '10px' }}>AI</span>
      </button>

      {isOpen && (
        <div className="chat-window" style={{ position: 'absolute', bottom: '80px', right: 0, width: '350px', height: '500px', background: 'white', borderRadius: '12px', boxShadow: 'var(--shadow-lg)', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid #eee' }}>
          <div className="chat-header" style={{ background: 'var(--primary-dark)', color: 'white', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '32px', height: '32px', background: 'var(--accent-blue)', borderRadius: '50%', display: 'grid', placeItems: 'center' }}><Bot size={18} /></div>
              <div>
                <h4 style={{ fontSize: '0.875rem' }}>PHQ Assistant</h4>
                <span style={{ fontSize: '0.7rem', color: '#4ade80' }}>Online</span>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><X size={18} /></button>
          </div>

          <div className="chat-messages" style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', background: '#f8fafc' }}>
            {messages.map((m, i) => (
              <div key={i} style={{ 
                maxWidth: '80%', padding: '0.75rem 1rem', borderRadius: '15px', fontSize: '0.875rem',
                alignSelf: m.sender === 'bot' ? 'flex-start' : 'flex-end',
                background: m.sender === 'bot' ? 'white' : 'var(--accent-blue)',
                color: m.sender === 'bot' ? 'black' : 'white',
                boxShadow: 'var(--shadow-sm)'
              }}>
                {m.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-area" style={{ padding: '1rem', background: 'white', borderAt: '1px solid #eee', display: 'flex', gap: '0.75rem' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <input 
                type="text" 
                placeholder="Ask a question..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                style={{ width: '100%', padding: '0.75rem 2.5rem 0.75rem 1rem', border: '1px solid #e2e8f0', borderRadius: '20px', outline: 'none' }}
              />
              <button 
                onClick={startListening}
                style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: isListening ? 'var(--status-pending)' : 'var(--text-muted)', cursor: 'pointer' }}
              >
                <Mic size={18} />
              </button>
            </div>
            <button onClick={() => handleSend()} style={{ background: 'var(--primary-dark)', color: 'white', width: '40px', height: '40px', borderRadius: '50%', display: 'grid', placeItems: 'center', cursor: 'pointer' }}>
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
