import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export const useSignaling = (roomId: string) => {
    const socketRef = useRef<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const socket = io({
            transports: ['websocket'],
        });
        socketRef.current = socket;

        socket.on('connect', () => {
            console.log('Connected to signaling server');
            setIsConnected(true);
            // Removed join-room here, will be done in useWebRTC when stream is ready
        });

        socket.on('disconnect', () => {
            setIsConnected(false);
        });

        return () => {
            socket.disconnect();
        };
    }, [roomId]);

    return { socket: socketRef.current, isConnected };
};
