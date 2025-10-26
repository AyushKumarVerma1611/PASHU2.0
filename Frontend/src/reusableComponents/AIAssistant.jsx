import React, { useState, useRef, useEffect } from "react";
import { FaRobot, FaUser, FaPaperPlane } from "react-icons/fa";
import Card from "./Card";
import { useChatbot } from "../hooks/useChatbot";

const AIAssistant = () => {
  const [inputMessage, setInputMessage] = useState("");
  const messagesEndRef = useRef(null);
  const [initialLoad, setInitialLoad] = useState(true);
  const prevMessagesLength = useRef(1); // Track previous messages length
  
  // Use the custom hook for chatbot functionality
  const { messages, isLoading, error, sendMessage, clearMessages } = useChatbot();

  // Auto-scroll to bottom only when new messages are added (not on initial load)
  useEffect(() => {
    // Skip scrolling on initial load
    if (initialLoad) {
      setInitialLoad(false);
      return;
    }

    // Only scroll if new messages were added
    if (messages.length > prevMessagesLength.current) {
      scrollToBottom();
    }

    // Update the previous messages length
    prevMessagesLength.current = messages.length;
  }, [messages, initialLoad]);

  // Function to scroll to the bottom of the chat
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Handle sending messages to chatbot
  const handleSendMessage = () => {
    if (inputMessage.trim() === "") return;

    const message = inputMessage.trim();
    setInputMessage("");

    // Send message using the hook
    sendMessage(message);
  };

  return (
    <Card title="PashuPechan AI Assistant">
      {/* Chat messages */}
      <div
        className="bg-gray-50 rounded-lg p-1.5 sm:p-4 h-60 sm:h-80 overflow-y-auto mb-2 sm:mb-4 border border-gray-100 shadow-inner"
        id="chat-messages-container"
      >
        {messages.map((message, index) => (
          <div
            key={index}
            className={`mb-2 sm:mb-3 flex ${
              message.isBot ? "justify-start" : "justify-end"
            } items-start`}
          >
            {message.isBot && (
              <div className="h-8 w-8 bg-[#9C7F60] rounded-full flex items-center justify-center text-white mr-2 flex-shrink-0 mt-1">
                <FaRobot size={16} />
              </div>
            )}
            <div className={`max-w-[80%] ${message.isBot ? "" : "order-1"}`}>
              <div
                className={`rounded-2xl py-2 sm:py-2.5 px-3 sm:px-4 ${
                  message.isBot
                    ? "bg-white text-gray-800 border border-gray-200 shadow-sm"
                    : "bg-[#4A7C4B] text-white shadow-sm ml-1.5"
                }`}
              >
                <p className="text-sm leading-relaxed m-0">{message.text}</p>
              </div>
              <div
                className={`text-xs text-gray-500 mt-1 ${
                  message.isBot ? "ml-2" : "mr-2 text-right"
                }`}
              >
                {message.isBot ? "PashuPechan AI" : "You"} •{" "}
                {new Date(message.timestamp || Date.now()).toLocaleTimeString(
                  [],
                  {
                    hour: "2-digit",
                    minute: "2-digit",
                  }
                )}
              </div>
            </div>
            {!message.isBot && (
              <div className="h-8 w-8 bg-gray-500 rounded-full flex items-center justify-center text-white ml-2 flex-shrink-0 mt-1">
                <FaUser size={14} />
              </div>
            )}
          </div>
        ))}
        {/* Typing indicator - only shows when loading */}
        {isLoading && (
          <div
            className="flex justify-start mb-3 items-start"
            id="typingIndicator"
          >
            <div className="h-8 w-8 bg-[#9C7F60] rounded-full flex items-center justify-center text-white mr-2 flex-shrink-0 mt-1">
              <FaRobot size={16} />
            </div>
            <div className="max-w-[80%]">
              <div className="bg-white text-gray-800 border border-gray-200 rounded-2xl py-2.5 px-4 shadow-sm">
                <div className="flex space-x-1">
                  <div
                    className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  ></div>
                  <div
                    className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "200ms" }}
                  ></div>
                  <div
                    className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "400ms" }}
                  ></div>
                </div>
              </div>
              <div className="text-xs text-gray-500 mt-1 ml-2">
                PashuPechan AI is typing...
              </div>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <div ref={messagesEndRef} className="h-0 w-full" />
      </div>

      {/* Chat input with improved styling */}
      <div className="relative">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              handleSendMessage();
            }
          }}
          placeholder="Ask about cattle breeds..."
          className="w-full border-2 border-gray-200 rounded-full pl-4 pr-12 py-2 sm:py-3 focus:outline-none focus:border-[#9C7F60] transition-colors"
        />
        <button
          onClick={handleSendMessage}
          className="absolute right-1.5 top-1.5 bg-[#4A7C4B] text-white p-1.5 sm:p-2 rounded-full hover:bg-[#3A6A3B] transition-colors flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9"
          disabled={!inputMessage.trim()}
        >
          <FaPaperPlane size={14} />
        </button>
      </div>

      {/* Helper text */}
      <div className="mt-3 text-center">
        <p className="text-xs text-gray-500">
          Try asking about cattle breeds, characteristics, or milk yield
        </p>
      </div>
    </Card>
  );
};

export default AIAssistant;
