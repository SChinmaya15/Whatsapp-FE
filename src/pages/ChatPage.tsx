import {useEffect, useState, useRef, useCallback} from 'react';
import { getHistory } from '../api/chat';
import MessageInput from '../components/MessageInput';
import { useSignalR, ChatMessage } from '../hooks/useSignalR';
import Skeleton from '../components/Skeleton';

interface ChatPageProps {
  userPhone: string;
  businessNumber: string;
}

interface Message {
  id: string;
  body: string;
  incoming: boolean;
  timestamp?: string;
}

export default function ChatPage({ userPhone, businessNumber }: ChatPageProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const chatWindowRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Handle real-time messages from SignalR
  const handleNewMessage = useCallback((msg: ChatMessage) => {
    // Only add if message is from/to the current chat
    if (msg.from === userPhone || msg.to === userPhone) {
      setMessages(prev => {
        // Avoid duplicates
        if (prev.some(m => m.id === msg.id)) return prev;
        return [...prev, {
          id: msg.id,
          body: msg.body,
          incoming: msg.incoming,
          timestamp: msg.receivedAt
        }];
      });
    }
  }, [userPhone]);

  // Connect to SignalR hub for real-time updates
  useSignalR({ businessNumber, onNewMessage: handleNewMessage });

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    getHistory(userPhone)
      .then((data) => {
        setMessages(Array.isArray(data) ? data : []);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load messages:', err);
        setError('Failed to load messages');
        setIsLoading(false);
      });
  }, [userPhone]);

  useEffect(() => {
    // Smooth scroll to bottom when messages change
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages]);

  const formatTime = (date?: Date) => {
    if (!date) {
      date = new Date();
    }
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  return (
    <div className="chat-page">
      <div className="chat-header">
        <div className="header-back" style={{ display: 'none' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </div>
        <div className="header-avatar">
          <div className="avatar-circle">
            {userPhone.charAt(0)}
          </div>
        </div>
        <div className="header-info">
          <div className="header-name">{userPhone}</div>
          <div className="header-status">online</div>
        </div>
        <div className="header-actions">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="1"/>
            <circle cx="19" cy="12" r="1"/>
            <circle cx="5" cy="12" r="1"/>
          </svg>
        </div>
      </div>
      <div className="chat-window" ref={chatWindowRef}>
        <div className="chat-messages" role="log" aria-live="polite" aria-label="Chat messages">
          {isLoading ? (
            <div className="messages-loading w-full">
              <div className="w-full max-w-2xl space-y-3">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className={`flex ${index % 2 === 0 ? "justify-start" : "justify-end"}`}
                  >
                    <Skeleton
                      className={`h-12 ${index % 3 === 0 ? "w-48" : "w-64"} rounded-xl`}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : error ? (
            <div className="messages-error">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <p>{error}</p>
              <button 
                className="retry-button"
                onClick={() => window.location.reload()}
                tabIndex={0}
              >
                Retry
              </button>
            </div>
          ) : messages.length === 0 ? (
            <div className="messages-empty">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.3">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <p>No messages yet</p>
              <p className="empty-hint">Start the conversation</p>
            </div>
          ) : (
            <>
              {messages.map((m, index) => {
                const showTime = index === messages.length - 1 || 
                  (index < messages.length - 1 && messages[index + 1].incoming !== m.incoming);
                return (
                  <div key={m.id} className={`message-wrapper ${m.incoming ? 'incoming' : 'outgoing'}`}>
                    <div className={`message ${m.incoming ? 'incoming' : 'outgoing'}`}>
                      <div className="message-text">{m.body}</div>
                      {showTime && (
                        <div className="message-time">{formatTime()}</div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} aria-hidden="true"></div>
            </>
          )}
        </div>
      </div>
      <MessageInput to={userPhone} from={businessNumber} onSent={(r: { meta: string })=>setMessages(prev=>[...prev, {id: Math.random().toString(), body: r.meta || 'sent', incoming:false}])}/>
    </div>
  );
}
