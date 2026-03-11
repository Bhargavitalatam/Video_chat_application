'use client';

import { Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react';

interface ControlsProps {
    isMuted: boolean;
    isCameraOff: boolean;
    onToggleMute: () => void;
    onToggleCamera: () => void;
    onHangUp: () => void;
}

export default function Controls({
    isMuted,
    isCameraOff,
    onToggleMute,
    onToggleCamera,
    onHangUp,
}: ControlsProps) {
    return (
        <div className="flex items-center gap-4 bg-black/60 backdrop-blur-xl px-8 py-4 rounded-3xl border border-white/10 shadow-2xl">
            <button
                data-test-id="mute-mic-button"
                onClick={onToggleMute}
                className={`p-4 rounded-2xl transition-all duration-200 ${isMuted ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
            >
                {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
            </button>

            <button
                data-test-id="toggle-camera-button"
                onClick={onToggleCamera}
                className={`p-4 rounded-2xl transition-all duration-200 ${isCameraOff ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
            >
                {isCameraOff ? <VideoOff size={24} /> : <Video size={24} />}
            </button>

            <div className="w-px h-8 bg-white/10 mx-2" />

            <button
                data-test-id="hangup-button"
                onClick={onHangUp}
                className="p-4 rounded-2xl bg-red-500 text-white hover:bg-red-600 transition-all duration-200 shadow-lg shadow-red-500/20"
            >
                <PhoneOff size={24} />
            </button>
        </div>
    );
}
