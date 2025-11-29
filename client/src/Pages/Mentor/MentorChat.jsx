import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { apiService } from '../../services/api';

const MentorChat = () => {
  const { darkMode } = useTheme();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Load chat history on component mount
    const loadChatHistory = async () => {
      try {
        const response = await apiService.user.getChatHistory();
        setMessages(response.data || []);
      } catch (error) {
        console.error('Error loading chat history:', error);
        // Start with welcome message if no history
        setMessages([{
          message: "Hello! I'm your AI coding mentor. I'm here to help you with your programming journey. What would you like to learn or discuss today?",
          sender: 'mentor',
          timestamp: new Date()
        }]);
      } finally {
        setInitialLoading(false);
      }
    };

    loadChatHistory();
  }, []);

  useEffect(() => {
    // Auto scroll to bottom when new messages are added
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (message.trim() && !loading) {
      const userMessage = {
        message: message.trim(),
        sender: 'user',
        timestamp: new Date()
      };

      // Add user message immediately
      setMessages(prev => [...prev, userMessage]);
      setMessage('');
      setLoading(true);

      try {
        // Send to AI mentor
        const response = await apiService.user.chatWithMentor(
          userMessage.message, 
          messages.slice(-10) // Send last 10 messages for context
        );

        // Add AI response
        const mentorMessage = {
          message: response.data.message,
          sender: 'mentor',
          timestamp: new Date(response.data.timestamp)
        };

        setMessages(prev => [...prev, mentorMessage]);
      } catch (error) {
        console.error('Error sending message:', error);
        // Add error message
        const errorMessage = {
          message: "I'm sorry, I'm having trouble responding right now. Please try again in a moment.",
          sender: 'mentor',
          timestamp: new Date(),
          isError: true
        };
        setMessages(prev => [...prev, errorMessage]);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (initialLoading) {
    return (
      <div className="p-12 max-w-7xl mx-auto h-full flex flex-col">
        <div className="animate-pulse">
          <div className={`h-6 w-24 rounded mb-6 ${darkMode ? 'bg-zinc-800' : 'bg-gray-200'}`}></div>
          <div className={`h-12 w-64 rounded mb-12 ${darkMode ? 'bg-zinc-800' : 'bg-gray-200'}`}></div>
          <div className={`flex-1 rounded-2xl ${darkMode ? 'bg-zinc-900' : 'bg-gray-100'}`}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-12 max-w-7xl mx-auto h-full flex flex-col">
      <div className={`inline-block px-4 py-1 rounded-full text-xs font-medium mb-6 ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
        AI MENTOR
      </div>
      <h1 className="text-5xl font-bold mb-12 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
        Chat with Mentor
      </h1>

      <div className={`flex-1 ${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-8 border ${darkMode ? 'border-zinc-900' : 'border-black/5'} flex flex-col min-h-0`}>
        <div className="flex-1 space-y-6 mb-6 overflow-auto">
          {messages.map((msg, index) => (
            <ChatMessage 
              key={index}
              sender={msg.sender}
              message={msg.message}
              timestamp={formatTime(msg.timestamp)}
              isError={msg.isError}
            />
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className={`max-w-2xl px-6 py-4 rounded-2xl ${darkMode ? 'bg-zinc-900' : 'bg-black/5'}`}>
                <div className="flex space-x-1">
                  <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"></div>
                  <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        
        <div className={`flex gap-3 pt-6 border-t ${darkMode ? 'border-zinc-900' : 'border-black/5'}`}>
          <textarea 
            placeholder="Ask your mentor anything..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            rows={1}
            className={`flex-1 px-6 py-4 rounded-xl resize-none ${darkMode ? 'bg-zinc-900 text-white placeholder-zinc-600' : 'bg-black/5 text-black placeholder-black/40'} border-none outline-none disabled:opacity-50`}
            style={{
              minHeight: '56px',
              maxHeight: '120px'
            }}
          />
          <button 
            onClick={handleSendMessage}
            disabled={loading || !message.trim()}
            className="bg-black text-white dark:bg-white dark:text-black px-8 py-4 rounded-xl font-medium hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
          >
            {loading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
};

const ChatMessage = ({ sender, message, timestamp, isError }) => {
  const { darkMode } = useTheme();

  return (
    <div className={`flex ${sender === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-2xl px-6 py-4 rounded-2xl ${sender === 'user' 
          ? 'bg-black text-white dark:bg-white dark:text-black' 
          : isError 
            ? darkMode ? 'bg-red-900/50 text-red-200 border border-red-800' : 'bg-red-50 text-red-800 border border-red-200'
            : darkMode ? 'bg-zinc-900' : 'bg-black/5'
      }`}>
        <div className="whitespace-pre-wrap">{message}</div>
        {timestamp && (
          <div className={`text-xs mt-2 opacity-60 ${sender === 'user' ? 'text-right' : 'text-left'}`}>
            {timestamp}
          </div>
        )}
      </div>
    </div>
  );
};

export default MentorChat;