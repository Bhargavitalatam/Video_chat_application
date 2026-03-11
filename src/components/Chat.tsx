'use client';

import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

interface Message {
    sender: string;
    message: string;
    timestamp: string;
}

interface ChatProps {
    messages: Message[];
    onSendMessage: (message: string) => void;
    currentUser: string;
}

export default function Chat({ messages, onSendMessage, currentUser }: ChatProps) {
    const [inputValue, setInputValue] = useState('');
    const chatLogRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom of chat log
    useEffect(() => {
        if (chatLogRef.current) {
            chatLogRef.current.scrollTop = chatLogRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (inputValue.trim()) {
            onSendMessage(inputValue.trim());
            setInputValue('');
        }
    };

    return (
        <div className="flex flex-col h-full bg-white/5 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-sm">
            {/* Chat Log */}
            <div 
                data-test-id="chat-log"
                ref={chatLogRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth"
            >
                {messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-500 text-sm italic">
                        No messages yet. Start the conversation!
                    </div>
                ) : (
                    messages.map((msg, idx) => (
                        <div 
                            key={idx}
                            data-test-id="chat-message"
                            className={`flex flex-col ${msg.sender === currentUser ? 'items-end' : 'items-start'}`}
                        >
                            <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                                msg.sender === currentUser 
                                    ? 'bg-indigo-600 text-white rounded-br-none' 
                                    : 'bg-white/10 text-gray-200 rounded-bl-none'
                            }`}>
                                <p className="leading-relaxed">{msg.message}</p>
                            </div>
                            <span className="text-[10px] text-gray-500 mt-1 px-1">
                                {msg.sender === currentUser ? 'You' : `Peer ${msg.sender.slice(0, 4)}`} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    ))
                )}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-4 bg-white/5 border-t border-white/10">
                <div className="relative flex items-center gap-2">
                    <input
                        data-test-id="chat-input"
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-gray-600"
                    />
                    <button
                        data-test-id="chat-submit"
                        type="submit"
                        disabled={!inputValue.trim()}
                        className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-600/20"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </form>
        </div>
    );
}
