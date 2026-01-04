// components/ui/button.tsx
import React from "react";
import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";

type Props = {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
};

export default function SimpleButton({ title, onPress, style }: Props) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.btn, style, pressed && styles.pressed]}>
      <Text style={styles.txt}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { backgroundColor: "#2f80ed", paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8, alignItems: "center" },
  pressed: { opacity: 0.8 },
  txt: { color: "white", fontWeight: "600" },
});
