import { useState } from "react";
import ChatPage from "./ChatPage";
import ChatList from "../components/ChatList";

interface CommunicationPageProps {
  businessNumber: string;
}

type CommunicationTab = "email" | "whatsapp";

export default function CommunicationPage({ businessNumber }: CommunicationPageProps) {
  const [activeTab, setActiveTab] = useState<CommunicationTab>("whatsapp");
  const [selectedChat, setSelectedChat] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-slate-800">Communication Hub</h1>
          <p className="text-slate-600 mt-1">Manage all your client communications in one place</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border ${
              activeTab === "email"
                ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
            onClick={() => setActiveTab("email")}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
            <span>Email</span>
          </button>
          <button
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border ${
              activeTab === "whatsapp"
                ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
            onClick={() => setActiveTab("whatsapp")}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            <span>WhatsApp</span>
          </button>
        </div>
      </div>

      {activeTab === "whatsapp" && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] h-[70vh]">
            <div className="border-b lg:border-b-0 lg:border-r border-slate-200 overflow-hidden">
              <ChatList
                onSelectChat={setSelectedChat}
                selectedChat={selectedChat || undefined}
              />
            </div>
            <div className="relative bg-slate-50 overflow-hidden">
              {selectedChat ? (
                <ChatPage userPhone={selectedChat} businessNumber={businessNumber} />
              ) : (
                <div className="h-full flex items-center justify-center px-8 text-center text-slate-600">
                  <div className="space-y-4">
                    <div className="flex justify-center">
                      <svg width="134" height="134" viewBox="0 0 134 134" fill="none">
                        <path d="M67 0C30.03 0 0 30.03 0 67s30.03 67 67 67 67-30.03 67-67S103.97 0 67 0zm0 120c-29.24 0-53-23.76-53-53S37.76 14 67 14s53 23.76 53 53-23.76 53-53 53z" fill="#54656f"/>
                        <path d="M67 30c-20.36 0-37 16.64-37 37s16.64 37 37 37 37-16.64 37-37-16.64-37-37-37zm0 60c-12.68 0-23-10.32-23-23s10.32-23 23-23 23 10.32 23 23-10.32 23-23 23z" fill="#54656f"/>
                      </svg>
                    </div>
                    <div className="space-y-2">
                      <h2 className="text-xl font-semibold text-slate-800">Keep your phone connected</h2>
                      <p className="text-sm text-slate-600">
                        WhatsApp connects to your phone to sync messages. To reduce data usage, connect your phone to Wi-Fi.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "email" && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-10 text-center space-y-3">
          <div className="flex justify-center">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-400">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-slate-800">Email Communications</h2>
          <p className="text-sm text-slate-600">Email management features coming soon</p>
        </div>
      )}
    </div>
  );
}

