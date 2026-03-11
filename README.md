# Nexus Video - Production-Ready WebRTC Video Chat

Nexus Video is a high-performance, multi-peer video chat application built with Next.js, TypeScript, and Socket.io. It utilizes a mesh topology for peer-to-peer communication, ensuring low latency and direct data transfer between participants.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Bhargavitalatam/Video_chat_application)

## Features

- **P2P Video & Audio**: Real-time communication using WebRTC.
- **Mesh Topology**: Supports multiple participants in a single room.
- **Custom Signaling**: Robust signaling server built with Socket.io.
- **Premium UI**: Modern, responsive interface with Tailwind CSS and Lucide icons.
- **In-Call Controls**: Mute, Camera Toggle, and Hangup functionality.
- **Containerized**: Ready for deployment with Docker and Docker Compose.
- **Health Checks**: Built-in health check endpoint for monitoring.

## Architecture

The application follows a **Mesh Topology**. In this model, every participant establishes a direct RTCPeerConnection with every other participant.
- **Signaling**: A custom Node.js server (built on Next.js) coordinates the "offer/answer" model and ICE candidate exchange.
- **STUN/TURN**: Uses Google's public STUN servers for NAT traversal.
- **State Management**: React hooks (`useWebRTC`, `useSignaling`, `useUserMedia`) manage the complex state of connections and media streams.

## Prerequisites

- Node.js 20+
- Docker & Docker Compose (for containerized execution)

## Setup & Installation

### Local Development

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Docker Execution (Mandatory for Submission)

1. **Build and Run**:
   ```bash
   docker-compose up --build
   ```

2. **Verify Health**:
   ```bash
   docker ps
   ```
   The container should show `(healthy)` status.

### Production Deployment (Render)

This project is configured for one-click deployment on **Render** using the included `render.yaml` Blueprint.

1.  **Direct Deploy**: Click the "Deploy to Render" button at the top of this README.
2.  **Manual Blueprint**:
    - Log in to [Render](https://dashboard.render.com).
    - Click **New +** and select **Blueprint**.
    - Connect this GitHub repository.
    - Render will automatically detect `render.yaml` and provision the service.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend/Signaling**: Node.js, Socket.io
- **Real-time**: WebRTC (RTCPeerConnection)
- **Icons**: Lucide React
- **Containerization**: Docker, Docker Compose
