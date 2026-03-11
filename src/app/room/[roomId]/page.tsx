'use client';

import { useEffect, useState } from 'react';
import { useSignaling } from '@/hooks/useSignaling';
import { useUserMedia } from '@/hooks/useUserMedia';
import { useWebRTC } from '@/hooks/useWebRTC';
import VideoTile from '@/components/VideoTile';
import Controls from '@/components/Controls';
import Chat from '@/components/Chat';
import { useRouter } from 'next/navigation';

import { use } from 'react';

interface Message {
    sender: string;
    message: string;
    timestamp: string;
}

export default function RoomPage({ params }: { params: Promise<{ roomId: string }> }) {
    const { roomId } = use(params);
    const router = useRouter();
    const { socket, isConnected } = useSignaling(roomId);
    const { stream, error } = useUserMedia();
    const { peers } = useWebRTC(socket, stream, roomId);

    const [messages, setMessages] = useState<Message[]>([]);

    useEffect(() => {
        if (!socket) return;

        socket.on('chat-message', (payload: Message) => {
            setMessages((prev) => [...prev, payload]);
        });

        return () => {
            socket.off('chat-message');
        };
    }, [socket]);

    const sendMessage = (message: string) => {
        if (socket && socket.id) {
            socket.emit('chat-message', {
                roomId,
                message,
                sender: socket.id
            });
        }
    };

    const isPeerConnected = Array.from(peers.values()).some(p => p.status === 'connected');

    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);

    const toggleMute = () => {
        if (stream) {
            const audioTrack = stream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setIsMuted(!audioTrack.enabled);
            }
        }
    };

    const toggleCamera = () => {
        if (stream) {
            const videoTrack = stream.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                setIsCameraOff(!videoTrack.enabled);
            }
        }
    };

    const handleHangUp = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
        router.push('/');
    };

    if (error) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center p-4">
                <div className="bg-red-500/10 border border-red-500/20 p-8 rounded-3xl max-w-md text-center">
                    <h1 className="text-2xl font-bold text-red-500 mb-4">Permission Denied</h1>
                    <p className="text-gray-400 mb-6">Camera and microphone access is required to join the video chat.</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-6 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#050505] text-white p-4 md:p-8 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-indigo-400">Room: {roomId.slice(0, 8)}...</h1>
                    <div className="flex items-center gap-2 mt-1">
                        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`} />
                        <span className="text-sm text-gray-500">{isConnected ? 'Signaling Online' : 'Connecting to signaling...'}</span>
                    </div>
                </div>
                
                <div className="flex items-center gap-4">
                    {/* Status Indicators */}
                    {peers.size === 0 && (
                        <div data-test-id="status-waiting" className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-2xl">
                            <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
                            <span className="text-sm text-gray-400">Waiting for others</span>
                        </div>
                    )}
                    {peers.size > 0 && !isPeerConnected && (
                        <div data-test-id="status-connecting" className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-2xl">
                            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                            <span className="text-sm text-gray-400">Connecting...</span>
                        </div>
                    )}
                    {isPeerConnected && (
                        <div data-test-id="status-connected" className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-2xl">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-sm text-gray-400">Active Call</span>
                        </div>
                    )}

                    <div className="hidden md:block bg-white/5 border border-white/10 px-4 py-2 rounded-2xl">
                        <span className="text-gray-400">{peers.size + 1} Participants</span>
                    </div>
                </div>
            </div>

            {/* Main Content Layout */}
            <div className="flex-1 flex flex-col lg:flex-row gap-8 min-h-0">
                {/* Video Grid Section */}
                <div className="flex-1 flex flex-col min-h-0">
                    <div
                        data-test-id="remote-video-container"
                        className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 auto-rows-min overflow-y-auto pr-2"
                    >
                        {/* Remote Peers */}
                        {Array.from(peers.entries()).map(([peerId, peer]) => (
                            <VideoTile key={peerId} stream={peer.stream} username={`Peer ${peerId.slice(0, 4)}`} />
                        ))}

                        {/* Local Feed Placeholder if no peers */}
                        {peers.size === 0 && !isConnected && (
                            <div className="aspect-video bg-gray-900/50 rounded-2xl border border-dashed border-gray-800 flex items-center justify-center">
                                <p className="text-gray-600">Waiting for participants...</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Chat Panel Sidebar */}
                <div className="w-full lg:w-96 flex flex-col min-h-[400px] lg:min-h-0">
                    <Chat 
                        messages={messages} 
                        onSendMessage={sendMessage} 
                        currentUser={socket?.id || ''} 
                    />
                </div>
            </div>

            {/* Floating Local PiP & Controls */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-6 w-full max-w-fit px-4 z-10">
                <div className="w-48 aspect-video rounded-2xl overflow-hidden shadow-2xl border-2 border-indigo-500/50 bg-black">
                    <VideoTile stream={stream} isLocal />
                </div>

                <Controls
                    isMuted={isMuted}
                    isCameraOff={isCameraOff}
                    onToggleMute={toggleMute}
                    onToggleCamera={toggleCamera}
                    onHangUp={handleHangUp}
                />
            </div>
        </main>
    );
}
