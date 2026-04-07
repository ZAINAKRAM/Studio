# Lumina AI Studio

Lumina AI Studio is a professional, production-grade AI content creation platform built with React, Vite, Tailwind CSS, and Firebase. It leverages the latest Gemini AI models to provide a suite of creative tools for modern entrepreneurs.

## Features

### 🎨 Image Studio
- **4K Generation**: Create high-resolution images using `gemini-3.1-flash-image-preview`.
- **Custom Ratios**: Support for 1:1, 16:9, and 9:16 aspect ratios.
- **Save to Projects**: Persist your favorite generations directly to Firestore.

### 🎬 Video Studio
- **Text-to-Video**: Generate high-quality videos from text prompts using **Veo**.
- **Image-to-Video**: Upload a starting image to guide the video generation process.
- **Real-time Polling**: Efficiently handles long-running video generation tasks.

### 🧠 Video Intelligence
- **Video Analysis**: Extract summaries and timestamped insights from video files.
- **Audio Transcription**: Accurate transcription of audio content using Gemini's multimodal capabilities.

### ✍️ Writing Assistant
- **Search Grounding**: AI responses backed by real-time Google Search data.
- **Deep Thinking Mode**: Uses `gemini-3.1-pro-preview` for complex reasoning and long-form content.
- **Text-to-Speech**: Listen to AI responses with high-quality voice synthesis.

### 📁 Project Management
- **Unified Dashboard**: Manage all your AI-generated assets in one place.
- **Real-time Sync**: Powered by Firestore for instant updates across devices.
- **Secure Auth**: Google Sign-in integration for a seamless user experience.

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS v4, Framer Motion (motion/react).
- **Backend**: Firebase (Authentication, Firestore).
- **AI**: Google Gemini API (@google/genai).
- **Icons**: Lucide React.

## Getting Started

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file and add your `GEMINI_API_KEY`.
   Add your `firebase-applet-config.json` to the root directory.

4. **Run the development server**:
   ```bash
   npm run dev
   ```

## Security

The project includes pre-configured **Firestore Security Rules** to ensure data privacy and prevent unauthorized access.

## License

Apache-2.0
