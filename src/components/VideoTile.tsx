'use client';

import { useEffect, useRef } from 'react';

interface VideoTileProps {
    stream: MediaStream | null;
    isLocal?: boolean;
    muted?: boolean;
    username?: string;
}

export default function VideoTile({ stream, isLocal, muted, username }: VideoTileProps) {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    return (
        <div className={`relative bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border border-gray-800 transition-all duration-300 hover:scale-[1.02] ${isLocal ? 'w-full h-full' : 'aspect-video'}`}>
            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted={isLocal || muted}
                data-test-id={isLocal ? 'local-video' : undefined}
                className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                <span className="text-white text-sm font-medium">
                    {username || (isLocal ? 'You' : 'Remote Peer')}
                </span>
            </div>
            {!stream && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                        <p className="text-gray-400 text-sm animate-pulse">Waiting for video...</p>
                    </div>
                </div>
            )}
        </div>
    );
}
