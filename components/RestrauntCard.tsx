import { StyleSheet, Text, TouchableOpacity } from "react-native";

export type Restaurant = {
  id: string;
  name: string;
  address: string;
};

type Props = {
  restaurant: Restaurant;
  onSelect: (restaurant: Restaurant) => void;
};

export default function RestaurantCard({ restaurant, onSelect }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={() => onSelect(restaurant)}>
      <Text style={styles.title}>{restaurant.name}</Text>
      <Text style={styles.address}>{restaurant.address}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1a1a1a",
    padding: 18,
    borderRadius: 16,
    marginVertical: 7,
    elevation: 4,
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: "#2563eb",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 8,
    letterSpacing: 0.4,
  },
  address: {
    fontSize: 13,
    color: "#a0a0a0",
    lineHeight: 19,
    fontWeight: "500",
    fontStyle: "italic",
  },
});
