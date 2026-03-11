import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server } from 'socket.io';

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
const port = process.env.PORT || 3000;

app.prepare().then(() => {
    const httpServer = createServer((req, res) => {
        const parsedUrl = parse(req.url!, true);
        handle(req, res, parsedUrl);
    });

    const io = new Server(httpServer, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    // Map to keep track of users in rooms
    const rooms = new Map<string, string[]>();

    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        socket.on('join-room', (roomId: string) => {
            socket.join(roomId);
            console.log(`User ${socket.id} joined room ${roomId}`);

            // Get existing users in the room
            const existingUsers = rooms.get(roomId) || [];

            // Notify the new user of existing peers
            socket.emit('all-users', existingUsers);

            // Add the new user to the room map
            existingUsers.push(socket.id);
            rooms.set(roomId, existingUsers);

            // Notify others that a new user has joined
            socket.to(roomId).emit('user-joined', socket.id);
        });

        socket.on('signal', (payload: { target: string; caller: string; signal: any }) => {
            io.to(payload.target).emit('signal', {
                signal: payload.signal,
                caller: payload.caller
            });
        });

        socket.on('chat-message', (payload: { roomId: string; message: string; sender: string }) => {
            console.log(`Chat message in ${payload.roomId} from ${payload.sender}: ${payload.message}`);
            // Broadcast the message to everyone in the room including the sender
            io.in(payload.roomId).emit('chat-message', {
                message: payload.message,
                sender: payload.sender,
                timestamp: new Date().toISOString()
            });
        });

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);

            // Find which room the user was in and remove them
            rooms.forEach((users, roomId) => {
                if (users.includes(socket.id)) {
                    const updatedUsers = users.filter(id => id !== socket.id);
                    if (updatedUsers.length === 0) {
                        rooms.delete(roomId);
                    } else {
                        rooms.set(roomId, updatedUsers);
                    }
                    // Notify others in the room
                    socket.to(roomId).emit('user-left', socket.id);
                }
            });
        });
    });

    httpServer.listen(port, () => {
        console.log(`> Ready on http://localhost:${port}`);
    });
});
