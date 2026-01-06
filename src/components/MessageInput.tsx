import React, {useState, useRef, useEffect} from 'react';
import { sendMessage } from '../api/chat';

interface MessageInputProps {
  to: string;
  from: string;
  onSent: (response: any) => void;
}

export default function MessageInput({ to, onSent }: MessageInputProps) {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input when chat changes
  useEffect(() => {
    inputRef.current?.focus();
  }, [to]);

  const send = async () => {
    if(!text.trim() || isSending) return;
    
    const messageText = text.trim();
    setText('');
    setIsSending(true);
    
    try {
      const r = await sendMessage(to, messageText);
      onSent(r);
    } catch (error) {
      console.error('Failed to send message:', error);
      // Restore text on error
      setText(messageText);
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !isSending) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="message-input">
      <input 
        ref={inputRef}
        value={text} 
        onChange={e=>setText(e.target.value)} 
        onKeyDown={handleKeyDown}
        placeholder="Type a message"
        disabled={isSending}
        aria-label="Message input"
        maxLength={4096}
      />
      <button 
        onClick={send} 
        aria-label="Send message"
        disabled={!text.trim() || isSending}
        className={isSending ? 'sending' : ''}
      >
        {isSending ? (
          <div className="send-spinner"></div>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-send"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
        )}
      </button>
    </div>
  );
}
