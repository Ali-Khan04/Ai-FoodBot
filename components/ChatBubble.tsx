import { StyleSheet, Text, View } from "react-native";
import { Message } from "../types/Message";

type Props = {
  message: Message;
};

export default function ChatBubble({ message }: Props) {
  const isUser = message.sender === "user"; // Determine if the message is from the user then only render chat bubble

  return (
    <View
      style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}
    >
      <Text style={styles.text}>{message.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    padding: 14,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginVertical: 6,
    maxWidth: "78%",
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  userBubble: {
    backgroundColor: "#2563eb",
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
    marginLeft: "22%",
  },
  botBubble: {
    backgroundColor: "#1a1a1a",
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
    marginRight: "22%",
    borderWidth: 1,
    borderColor: "#2563eb",
  },
  text: {
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: 0.2,
    color: "#ffffff",
  },
});
