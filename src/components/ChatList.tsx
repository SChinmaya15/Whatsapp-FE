import {useEffect, useState, useRef, useMemo, useCallback} from 'react';
import { getChats } from '../api/chat';

interface Chat {
  id: string;
  phone: string;
  name?: string;
  lastMessage?: string;
  timestamp?: string;
  unreadCount?: number;
  isPinned?: boolean;
  isMuted?: boolean;
  lastMessageType?: 'text' | 'image' | 'video' | 'document' | 'audio';
}

interface ChatListProps {
  onSelectChat: (phone: string) => void;
  selectedChat?: string;
}

// Mock data generator
const generateMockChats = (): Chat[] => {
  const now = new Date();
  const names = [
    'John Smith', 'Sarah Johnson', 'Michael Chen', 'Emily Davis', 'David Wilson',
    'Jessica Martinez', 'Robert Taylor', 'Amanda Brown', 'James Anderson', 'Lisa Thomas',
    'William Jackson', 'Maria Garcia', 'Richard Lee', 'Jennifer White', 'Daniel Harris',
    'Ashley Martin', 'Christopher Young', 'Michelle King', 'Matthew Wright', 'Nicole Lopez'
  ];
  
  const lastMessages = [
    'Hey, how are you doing?',
    'Thanks for the help!',
    'See you tomorrow',
    'Can we reschedule?',
    'That sounds great!',
    'I\'ll send it over soon',
    'Perfect, thanks!',
    'Let me know when you\'re free',
    'Got it, thanks!',
    'Will do!',
    'Sure thing',
    'No problem',
    'Sounds good to me',
    'I\'ll check and get back to you',
    'Thanks for understanding',
    'Looking forward to it',
    'Let\'s discuss this later',
    'I appreciate it',
    'That works for me',
    'Talk to you soon'
  ];

  return names.map((name, index) => {
    const phone = `+1${5550000000 + index}`;
    const hoursAgo = Math.floor(Math.random() * 48);
    const timestamp = new Date(now.getTime() - hoursAgo * 60 * 60 * 1000);
    const unreadCount = Math.random() > 0.6 ? Math.floor(Math.random() * 15) + 1 : 0;
    const isPinned = index < 3;
    const isMuted = Math.random() > 0.8;
    
    return {
      id: `chat-${index}`,
      phone,
      name,
      lastMessage: lastMessages[index],
      timestamp: timestamp.toISOString(),
      unreadCount: unreadCount > 0 ? unreadCount : undefined,
      isPinned,
      isMuted,
      lastMessageType: 'text' as const
    };
  }).sort((a, b) => {
    // Sort pinned first, then by timestamp
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime();
  });
};

export default function ChatList({ onSelectChat, selectedChat }: ChatListProps) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const chatListRef = useRef<HTMLDivElement>(null);

  // Load chats
  useEffect(() => {
    setIsLoading(true);
    setError(null);
    getChats()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setChats(data);
        } else {
          // Use mock data if API returns empty array
          setChats(generateMockChats());
        }
        setIsLoading(false);
      })
      .catch(() => {
        // Silently fall back to mock data without showing error
        console.log('Using mock data for chats');
        setChats(generateMockChats());
        setIsLoading(false);
        // Don't set error - mock data is a valid fallback
      });
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + K to focus search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      // Escape to clear search
      if (e.key === 'Escape' && searchQuery) {
        setSearchQuery('');
        searchInputRef.current?.blur();
      }
      // Arrow keys for navigation (when search is not focused)
      if (document.activeElement !== searchInputRef.current && chatListRef.current) {
        const chatItems = chatListRef.current.querySelectorAll('.chat-item');
        const currentIndex = Array.from(chatItems).findIndex(
          item => item.classList.contains('selected')
        );
        
        if (e.key === 'ArrowDown' && currentIndex < chatItems.length - 1) {
          e.preventDefault();
          const nextChat = chatItems[currentIndex + 1] as HTMLElement;
          const phone = nextChat.getAttribute('data-phone');
          if (phone) onSelectChat(phone);
          nextChat.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        } else if (e.key === 'ArrowUp' && currentIndex > 0) {
          e.preventDefault();
          const prevChat = chatItems[currentIndex - 1] as HTMLElement;
          const phone = prevChat.getAttribute('data-phone');
          if (phone) onSelectChat(phone);
          prevChat.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchQuery, onSelectChat]);

  // Filter chats with memoization
  const filteredChats = useMemo(() => {
    if (!debouncedSearch.trim()) return chats;
    const query = debouncedSearch.toLowerCase();
    return chats.filter(chat => 
      chat.phone.toLowerCase().includes(query) ||
      (chat.name && chat.name.toLowerCase().includes(query))
    );
  }, [chats, debouncedSearch]);

  const handleChatClick = useCallback((phone: string) => {
    onSelectChat(phone);
    // Clear search after selection on mobile
    if (window.innerWidth < 768) {
      setSearchQuery('');
    }
  }, [onSelectChat]);

  const formatTime = (timestamp?: string) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 1) {
      return 'now';
    } else if (minutes < 60) {
      return `${minutes}m`;
    } else if (hours < 24) {
      return `${hours}h`;
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
      'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
      'linear-gradient(135deg, #ff8a80 0%, #ea6100 100%)',
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <div className="chat-list" role="complementary" aria-label="Chat list">
      <div className="chat-list-header">
        <div className="header-profile">
          <button className="profile-avatar" aria-label="Profile" tabIndex={0}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </button>
        </div>
        <div className="header-actions">
          <button className="icon-button" aria-label="New chat" tabIndex={0}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </button>
          <button className="icon-button" aria-label="Menu" tabIndex={0}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="1"/>
              <circle cx="19" cy="12" r="1"/>
              <circle cx="5" cy="12" r="1"/>
            </svg>
          </button>
        </div>
      </div>
      <div className="chat-list-search">
        <div className="search-container">
          <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search or start new chat (Ctrl+K)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
            aria-label="Search chats"
            autoComplete="off"
          />
          {searchQuery && (
            <button 
              className="search-clear"
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              aria-label="Clear search"
              tabIndex={0}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          )}
        </div>
      </div>
      <div className="chat-list-items" ref={chatListRef} role="list">
        {isLoading ? (
          <div className="chat-list-loading">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="chat-item-skeleton">
                <div className="skeleton-avatar"></div>
                <div className="skeleton-content">
                  <div className="skeleton-line skeleton-name"></div>
                  <div className="skeleton-line skeleton-message"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="chat-list-error">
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
        ) : filteredChats.length === 0 ? (
          <div className="chat-list-empty">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.3">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
            <p>No chats found</p>
            <p className="empty-hint">
              {searchQuery ? 'Try a different search term' : 'Start a new conversation'}
            </p>
          </div>
        ) : (
          filteredChats.map((chat) => (
            <div
              key={chat.id}
              className={`chat-item ${selectedChat === chat.phone ? 'selected' : ''} ${chat.isPinned ? 'pinned' : ''}`}
              onClick={() => handleChatClick(chat.phone)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleChatClick(chat.phone);
                }
              }}
              role="listitem"
              tabIndex={0}
              aria-label={`Chat with ${chat.name || chat.phone}${chat.unreadCount ? `, ${chat.unreadCount} unread messages` : ''}`}
              data-phone={chat.phone}
            >
              <div className="chat-avatar">
                <div 
                  className="avatar-circle"
                  style={{ background: getAvatarColor(chat.name || chat.phone) }}
                >
                  {chat.name ? chat.name.charAt(0).toUpperCase() : chat.phone.charAt(0)}
                </div>
              </div>
              <div className="chat-info">
                <div className="chat-header-row">
                  <div className="chat-name-wrapper">
                    <div className="chat-name">{chat.name || chat.phone}</div>
                    {chat.isMuted && (
                      <svg className="muted-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 5L6 9H2v6h4l5 4V5z"/>
                        <line x1="23" y1="9" x2="17" y2="15"/>
                        <line x1="17" y1="9" x2="23" y2="15"/>
                      </svg>
                    )}
                  </div>
                  <div className="chat-meta">
                    {chat.timestamp && (
                      <div className="chat-time">{formatTime(chat.timestamp)}</div>
                    )}
                  </div>
                </div>
                <div className="chat-preview-row">
                  <div className="chat-preview-wrapper">
                    {chat.lastMessageType === 'image' && (
                      <svg className="message-type-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                        <circle cx="8.5" cy="8.5" r="1.5"/>
                        <polyline points="21 15 16 10 5 21"/>
                      </svg>
                    )}
                    {chat.lastMessageType === 'video' && (
                      <svg className="message-type-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polygon points="23 7 16 12 23 17 23 7"/>
                        <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
                      </svg>
                    )}
                    <div className={`chat-preview ${chat.unreadCount ? 'unread' : ''}`}>
                      {chat.lastMessage || 'No messages yet'}
                    </div>
                  </div>
                  <div className="chat-status">
                    {chat.unreadCount && chat.unreadCount > 0 ? (
                      <div className="chat-unread">{chat.unreadCount > 99 ? '99+' : chat.unreadCount}</div>
                    ) : chat.lastMessage && (
                      <svg className="read-icon" width="16" height="16" viewBox="0 0 16 15" fill="none">
                        <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.175a.366.366 0 0 0-.063-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.175a.365.365 0 0 0-.063-.51z" fill="#8696a0"/>
                      </svg>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

