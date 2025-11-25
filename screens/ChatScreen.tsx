import ChatBubble from "@/components/ChatBubble";
import MessageInput from "@/components/MessageInput";
import RestaurantCard from "@/components/RestrauntCard";
import { askGemini } from "@/services/aiservice";
import { getUserLocation } from "@/services/locationService";
import { Message } from "@/types/Message";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Restaurant {
  id: string;
  name: string;
  address: string;
}

export default function FoodAssistantChat() {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "0",
      text: "👋 Hi! I'm your AI Food Assistant. What are you in the mood for today?",
      sender: "bot",
    },
  ]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [conversationContext, setConversationContext] = useState<string>("");
  const [showRestaurants, setShow] = useState<boolean>(false);

  const isFoodRelated = (query: string): boolean => {
    const foodKeywords = [
      "food",
      "restaurant",
      "eat",
      "hungry",
      "pizza",
      "burger",
      "dinner",
      "lunch",
      "breakfast",
      "craving",
      "want",
      "order",
      "delivery",
      "takeout",
      "cuisine",
      "meal",
      "snack",
      "sushi",
      "chinese",
      "italian",
      "mexican",
      "thai",
      "indian",
      "pasta",
      "chicken",
      "beef",
      "seafood",
      "vegan",
      "vegetarian",
    ];
    return foodKeywords.some((keyword) =>
      query.toLowerCase().includes(keyword)
    );
  };

  const shouldSearchRestaurants = (
    userMessage: string,
    aiResponse: string
  ): boolean => {
    // Check if user has specified a specific food type (not just "hungry" or "want to eat")
    const specificFoodMentioned =
      /\b(pizza|burger|sushi|pasta|chinese|italian|mexican|thai|indian|chicken|beef|seafood|sandwich|taco|noodle|curry|steak|salad|bbq|seafood)\b/i.test(
        userMessage
      );

    // Check if AI is asking for more details
    const aiAskingForDetails =
      /what (kind|type)|any (preference|specific)|tell me more|what would you like/i.test(
        aiResponse
      );

    return specificFoodMentioned && !aiAskingForDetails;
  };

  const addBotMessage = (text: string): void => {
    setMessages((prev) => [
      ...prev,
      {
        id: (Date.now() + Math.random()).toString(),
        text,
        sender: "bot",
      },
    ]);
  };

  const userSendMessage = async (text: string) => {
    if (!text.trim()) return;

    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), text, sender: "user" },
    ]);

    const isFoodQuery = isFoodRelated(text);

    if (!isFoodQuery) {
      addBotMessage(
        "❌ I only help with food-related requests. What would you like to eat? 🍕🍔🍜"
      );
      return;
    }

    setLoading(true);

    try {
      // Build context(not to immediately search for restraunts)
      const recentMessages = messages
        .slice(-4)
        .map((m) => `${m.sender === "user" ? "User" : "Assistant"}: ${m.text}`)
        .join("\n");

      const aiPrompt = `You are a friendly food assistant chatbot. 
      
Previous conversation:
${recentMessages}

User just said: "${text}"

Your task:
1. If the user mentions a SPECIFIC food type (pizza, burger, sushi, etc.), respond enthusiastically and say you'll search for nearby restaurants.
2. If the user is vague (just "hungry", "want food", "something to eat"), ask them what kind of food they're craving. Be friendly and suggest a few options.
3. Keep responses short (1-2 sentences).
4. Don't list restaurants - that's handled separately.

Respond naturally:`;

      const aiResponse = await askGemini(aiPrompt);
      addBotMessage(aiResponse);

      // Determine if we should search for restaurants
      if (shouldSearchRestaurants(text, aiResponse)) {
        // Extract specific food type
        const foodTypePrompt = `Extract the type of food or cuisine from this message: "${text}". 
        Return ONLY the food type or cuisine name (e.g., "pizza", "italian", "burgers", "chinese"). 
        If no specific type is mentioned, return "restaurant". Keep it to 1-2 words maximum.`;

        const foodType = await askGemini(foodTypePrompt);
        const searchQuery = foodType
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, ""); //remove letters except a-z ,digits 0-9 and spaces

        // Search for restaurants starts here
        const coords = await getUserLocation();

        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            searchQuery + " restaurant"
          )}&limit=10&lat=${coords.latitude}&lon=${coords.longitude}`,
          {
            headers: {
              "User-Agent": "FoodBotApp/1.0",
            },
          }
        );

        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error(
            "API returned non-JSON response. Try again in a moment."
          );
        }

        const data = await response.json();

        if (!data || data.length === 0) {
          addBotMessage(
            `Hmm, I couldn't find any "${searchQuery}" restaurants nearby. Would you like to try a different cuisine? 🤔`
          );
          setLoading(false);
          return;
        }

        const formatted: Restaurant[] = data
          .filter((item: any) => item.display_name)
          .slice(0, 8)
          .map((item: any, index: number) => ({
            id: `${item.place_id || index}`,
            name: item.display_name.split(",")[0],
            address: item.display_name,
          }));

        setRestaurants(formatted);

        addBotMessage(
          `🎉 Found ${formatted.length} ${searchQuery} places nearby! Check them out below:`
        );
      }

      setConversationContext(text);
    } catch (err: any) {
      console.error("Error:", err);
      if (err.message.includes("JSON")) {
        addBotMessage(
          `⏱️ The location service is temporarily busy. Please try again in a few seconds.`
        );
      } else if (err.message.includes("Location permission")) {
        addBotMessage(
          `📍 I need location access to find nearby restaurants. Please enable it in your settings.`
        );
      } else {
        addBotMessage(
          `❌ Oops! Something went wrong: ${
            err.message || "Please check your connection and try again."
          }`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const selectRestaurant = (restaurant: Restaurant) => {
    setRestaurants([]);
    addBotMessage(
      `✅ Great choice! You selected ${restaurant.name}. Enjoy your meal! 🍽️`
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🍔 AI Food Assistant</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ChatBubble message={item} />}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
        />

        {loading && (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#4CAF50" />
            <Text style={styles.loaderText}>Thinking...</Text>
          </View>
        )}
        <View>
          {restaurants.length > 0 && (
            <Pressable onPress={() => setShow(!showRestaurants)}>
              <Text style={styles.restaurantButton}>
                {showRestaurants ? "Show Restaurants" : "Hide"}
              </Text>
            </Pressable>
          )}
          {restaurants.length > 0 && !showRestaurants && (
            <View style={styles.restaurantContainer}>
              <Text style={styles.restaurantHeader}>
                📍 Nearby Restaurants:
              </Text>
              <FlatList
                data={restaurants}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <RestaurantCard
                    restaurant={item}
                    onSelect={selectRestaurant}
                  />
                )}
                contentContainerStyle={styles.restaurantList}
                style={styles.restaurantScroll}
                showsVerticalScrollIndicator={false}
              />
            </View>
          )}
        </View>

        <View style={[styles.inputContainer, { paddingBottom: insets.bottom }]}>
          <MessageInput onSend={userSendMessage} />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
  },
  header: {
    backgroundColor: "#1a1a1a",
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "#2563eb",
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 0.5,
  },
  keyboardView: {
    flex: 1,
  },
  messageList: {
    padding: 16,
    paddingBottom: 20,
  },
  loaderContainer: {
    padding: 20,
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2563eb",
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  loaderText: {
    marginTop: 12,
    fontSize: 14,
    color: "#a0a0a0",
    fontWeight: "500",
  },
  restaurantContainer: {
    backgroundColor: "#1a1a1a",
    borderTopWidth: 2,
    borderTopColor: "#2563eb",
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  restaurantHeaderContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#0f0f0f",
    borderBottomWidth: 1,
    borderBottomColor: "#2563eb33",
  },
  restaurantHeader: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  toggleButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#2563eb",
    borderRadius: 8,
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 3,
  },
  toggleButtonText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  restaurantButton: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: "#6594faff",
    borderRadius: 8,
    textAlign: "center",
    overflow: "hidden",
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 3,
  },
  restaurantList: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  restaurantScroll: {
    maxHeight: 220,
  },
  inputContainer: {
    backgroundColor: "#1a1a1a",
    borderTopWidth: 2,
    borderTopColor: "#2563eb",
    paddingTop: 8,
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
});
