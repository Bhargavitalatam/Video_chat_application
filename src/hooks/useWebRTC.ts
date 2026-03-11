import { useEffect, useRef, useState } from 'react';
import { Socket } from 'socket.io-client';

interface PeerConnection {
    connection: RTCPeerConnection;
    stream: MediaStream | null;
    status: 'connecting' | 'connected' | 'failed' | 'disconnected';
}

export const useWebRTC = (
    socket: Socket | null,
    localStream: MediaStream | null,
    roomId: string
) => {
    const [peers, setPeers] = useState<Map<string, PeerConnection>>(new Map());
    const peersRef = useRef<Map<string, PeerConnection>>(new Map());
    const joinedRef = useRef(false);

    const iceServers = {
        iceServers: [
            { urls: process.env.NEXT_PUBLIC_STUN_SERVER || 'stun:stun.l.google.com:19302' },
        ],
    };

    const createPeerConnection = (peerId: string, isCaller: boolean) => {
        const pc = new RTCPeerConnection(iceServers);

        pc.oniceconnectionstatechange = () => {
            console.log(`Peer ${peerId} connection state: ${pc.iceConnectionState}`);
            setPeers((prev) => {
                const newPeers = new Map(prev);
                const peer = newPeers.get(peerId);
                if (peer) {
                    let status: PeerConnection['status'] = 'connecting';
                    if (pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed') status = 'connected';
                    if (pc.iceConnectionState === 'failed') status = 'failed';
                    if (pc.iceConnectionState === 'disconnected' || pc.iceConnectionState === 'closed') status = 'disconnected';
                    
                    newPeers.set(peerId, { ...peer, status });
                }
                return newPeers;
            });
        };

        pc.onicecandidate = (event) => {
            if (event.candidate && socket) {
                socket.emit('signal', {
                    target: peerId,
                    caller: socket.id,
                    signal: { type: 'ice-candidate', candidate: event.candidate },
                });
            }
        };

        pc.ontrack = (event) => {
            setPeers((prev) => {
                const newPeers = new Map(prev);
                const peer = newPeers.get(peerId);
                if (peer) {
                    peer.stream = event.streams[0];
                } else {
                    newPeers.set(peerId, { connection: pc, stream: event.streams[0], status: 'connecting' });
                }
                return newPeers;
            });
        };

        if (localStream) {
            localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));
        }

        return pc;
    };

    useEffect(() => {
        if (!socket || !localStream) return;

        if (!joinedRef.current) {
            socket.emit('join-room', roomId);
            joinedRef.current = true;
        }

        socket.on('all-users', async (users: string[]) => {
            console.log('Received all-users:', users);
            for (const userId of users) {
                if (userId === socket.id) continue;
                const pc = createPeerConnection(userId, true);
                const peer = { connection: pc, stream: null, status: 'connecting' as const };
                peersRef.current.set(userId, peer);
                setPeers(new Map(peersRef.current));

                const offer = await pc.createOffer();
                await pc.setLocalDescription(offer);

                socket.emit('signal', {
                    target: userId,
                    caller: socket.id,
                    signal: offer,
                });
            }
        });

        socket.on('user-joined', (userId: string) => {
            console.log('User joined:', userId);
            if (userId === socket.id) return;
            const pc = createPeerConnection(userId, false);
            const peer = { connection: pc, stream: null, status: 'connecting' as const };
            peersRef.current.set(userId, peer);
            setPeers(new Map(peersRef.current));
        });

        socket.on('signal', async (data: { caller: string; signal: any }) => {
            const { caller, signal } = data;
            let peer = peersRef.current.get(caller);

            if (!peer) {
                const pc = createPeerConnection(caller, false);
                peer = { connection: pc, stream: null, status: 'connecting' as const };
                peersRef.current.set(caller, peer);
            }

            const pc = peer.connection;

            if (signal.type === 'offer') {
                console.log('Received offer from:', caller);
                await pc.setRemoteDescription(new RTCSessionDescription(signal));
                const answer = await pc.createAnswer();
                await pc.setLocalDescription(answer);
                socket.emit('signal', {
                    target: caller,
                    caller: socket.id,
                    signal: answer,
                });
            } else if (signal.type === 'answer') {
                console.log('Received answer from:', caller);
                await pc.setRemoteDescription(new RTCSessionDescription(signal));
            } else if (signal.type === 'ice-candidate') {
                console.log('Received ICE candidate from:', caller);
                await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
            }
        });

        socket.on('user-left', (userId: string) => {
            const peer = peersRef.current.get(userId);
            if (peer) {
                peer.connection.close();
                peersRef.current.delete(userId);
                setPeers(new Map(peersRef.current));
            }
        });

        return () => {
            socket.off('all-users');
            socket.off('user-joined');
            socket.off('signal');
            socket.off('user-left');
            peersRef.current.forEach((peer) => peer.connection.close());
        };
    }, [socket, localStream]);

    return { peers };
};
