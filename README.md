# 🍔 AI Food Bot

An intelligent food discovery mobile app that uses natural language processing and location services to help users find the perfect restaurant based on their cravings and preferences.

## ✨ Features

- 🤖 **AI-Powered Understanding**: Utilizes Google's Gemini AI to understand user queries in natural language
- 📍 **Location-Based Search**: Automatically detects user's current location to suggest nearby restaurants
- 💬 **Conversational Interface**: Chat-based UI for intuitive and natural interaction
- 🎯 **Smart Matching**: AI interprets food preferences, dietary restrictions, cuisine types, and mood to find the perfect dining spot

## 🛠️ Tech Stack

- **Framework**: React Native (Expo)
- **AI Model**: Google Generative AI (Gemini 2.0 Flash Lite)
- **Location Services**: Expo Location
- **Language**: TypeScrip

## 📱 How It Works

1. **User Input**: Describe what you're craving in natural language
   - _Example: "I want fast food" 
2. **AI Processing**: Gemini AI analyzes the request and understands context, preferences, and requirements
3. **Location Detection**: App fetches your current GPS coordinates automatically
4. **Smart Suggestions**: AI generates personalized restaurant recommendations based on your location and preferences

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Google Gemini API Key

### Installation

1. Clone the repository
```bash
git clone https://github.com/yourusername/ai-food-bot.git
cd ai-food-bot
```

2. Install dependencies
```bash
npm install
```

3. Create a `.env` file in the root directory
```env
EXPO_PUBLIC_API_KEY=your_google_gemini_api_key_here
```

4. Start the development server
```bash
npx expo start
```

5. Scan the QR code with Expo Go app (iOS/Android) or press `i` for iOS simulator, `a` for Android emulator

## 🔑 Getting Your API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Get API Key"
4. Copy your API key and add it to `.env`

## 📦 Project Structure

```
ai-food-bot/
├── app/                    # Main app screens
├── components/             # Reusable UI components
│   ├── ChatBubble.tsx     # Chat message component
│   ├── MessageInput.tsx   # User input component
│   └── RestrauntCard.tsx  # Restaurant display card
├── services/              # Business logic
│   └── aiservice.ts       # Gemini AI integration
├── types/                 # TypeScript type definitions
├── .env                   # Environment variables (not in repo)
├── app.json              # Expo configuration
└── package.json          # Dependencies
```

## 🎯 Use Cases

- 🍕 Finding restaurants when you're unsure what to eat
- 🌮 Discovering new cuisines based on your mood
- ✈️ Quick recommendations while traveling in a new city
- 🥗 Dietary-specific restaurant searches (vegan, gluten-free, etc.)

## 🔮 Future Enhancements

### 🎯 Phase 1: RAG & Supabase Integration

The next major enhancement will implement **Retrieval Augmented Generation (RAG)** using Supabase with pgvector for vector embeddings. This will transform the app from AI-only suggestions to data-grounded, highly accurate recommendations.

#### Technical Implementation
- **Supabase**: PostgreSQL database with built-in authentication and real-time capabilities
- **pgvector**: PostgreSQL extension for efficient vector similarity search
- **Vector Embeddings**: Convert restaurant data and user queries into numerical vectors (768 dimensions)
- **Semantic Search**: Match user intent with restaurants based on meaning, not just keywords
  - Example: "spicy noodles" would match "hot ramen" semantically

#### Benefits
- ✅ **Accurate Recommendations**: Grounded in real restaurant data, not AI hallucinations
- ✅ **Semantic Understanding**: "healthy breakfast" matches restaurants with "nutritious morning meals"
- ✅ **Scalable**: Efficiently search through thousands of restaurants
- ✅ **Up-to-date**: Restaurant data can be updated in real-time
- ✅ **Cost-Effective**: Reduces AI API calls by pre-filtering relevant data


#### RAG Workflow
```
User: "I want spicy Italian food"
    ↓
Get user's current location (GPS)
    ↓
Generate embedding from query
    ↓
Search similar vectors in Supabase (pgvector)
+ Filter by location radius (e.g., 5km)
    ↓
Retrieve top 5 matching nearby restaurants
    ↓
Pass relevant data + distance info to Gemini AI
    ↓
AI generates personalized response with real data
(includes restaurant names, distance)
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

If you have any questions or run into issues, please open an issue on GitHub.

---

Made with ❤️ and 🍕
