'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { Video, Plus, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  const [roomId, setRoomId] = useState('');
  const router = useRouter();

  const createRoom = () => {
    const id = uuidv4();
    router.push(`/room/${id}`);
  };

  const joinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomId.trim()) {
      router.push(`/room/${roomId.trim()}`);
    }
  };

  return (
    <main className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_50%_50%,rgba(63,94,251,0.1),rgba(252,70,107,0.05))] overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-500/10 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-2xl text-center space-y-12">
        {/* Logo & Hero */}
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center p-4 bg-indigo-500/10 rounded-3xl border border-indigo-500/20 mb-4 animate-bounce-slow">
            <Video size={48} className="text-indigo-400" />
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40">
            Nexus Video
          </h1>
          <p className="text-lg md:text-xl text-gray-400 max-w-lg mx-auto font-light">
            Crystal clear, decentralized video communication for the modern era.
          </p>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create New Room */}
          <button
            onClick={createRoom}
            className="group relative p-8 bg-white/5 border border-white/10 rounded-[32px] text-left transition-all duration-300 hover:bg-white/10 hover:border-indigo-500/50 hover:shadow-2xl hover:shadow-indigo-500/10"
          >
            <div className="flex flex-col h-full justify-between">
              <div className="p-3 bg-indigo-500/20 w-fit rounded-2xl mb-6">
                <Plus size={24} className="text-indigo-400" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Create Room</h3>
                <p className="text-gray-500 text-sm">Start a new private instant call</p>
              </div>
              <div className="absolute top-8 right-8 text-gray-700 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all">
                <ArrowRight size={24} />
              </div>
            </div>
          </button>

          {/* Join Existing */}
          <div className="p-8 bg-white/5 border border-white/10 rounded-[32px] text-left transition-all duration-300 hover:border-white/20">
            <h3 className="text-xl font-semibold mb-6">Join with ID</h3>
            <form onSubmit={joinRoom} className="space-y-4">
              <input
                type="text"
                placeholder="Enter room ID..."
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-indigo-500/50 transition-all"
              />
              <button
                type="submit"
                className="w-full py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl font-medium transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
              >
                Join Nexus
              </button>
            </form>
          </div>
        </div>

        {/* Footer info */}
        <div className="pt-12 text-gray-500 text-sm flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          Signaling Server Online
        </div>
      </div>

      <style jsx global>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 4s ease-in-out infinite;
        }
      `}</style>
    </main>
  );
}
