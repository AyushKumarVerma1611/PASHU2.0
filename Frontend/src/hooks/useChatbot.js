/**
 * Custom hook for chatbot functionality
 */

import { useState, useCallback } from 'react';
import apiService from '../services/api';

export const useChatbot = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      text: "Hello! I'm PashuPechan AI assistant. I can help answer questions about cattle breeds. How can I help you today?",
      isBot: true,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [error, setError] = useState(null);

  const sendMessage = useCallback(async (message) => {
    if (!message.trim()) {
      return;
    }

    // Add user message immediately
    const userMessage = {
      text: message,
      isBot: false,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const result = await apiService.sendChatMessage(message);
      
      // Add bot response
      const botMessage = {
        text: result.response,
        isBot: true,
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (err) {
      const errorMessage = err.message || 'Failed to get response from chatbot';
      setError(errorMessage);
      
      // Add error message
      const errorBotMessage = {
        text: "Sorry, I'm having trouble responding right now. Please try again later.",
        isBot: true,
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, errorBotMessage]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([
      {
        text: "Hello! I'm PashuPechan AI assistant. I can help answer questions about cattle breeds. How can I help you today?",
        isBot: true,
        timestamp: new Date().toISOString(),
      },
    ]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
  };
};
