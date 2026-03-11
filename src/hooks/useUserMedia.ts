import { useEffect, useState } from 'react';

export const useUserMedia = () => {
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        const getMedia = async () => {
            try {
                const userMedia = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true,
                });
                setStream(userMedia);
            } catch (err) {
                setError(err as Error);
            }
        };

        getMedia();

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    return { stream, error };
};
