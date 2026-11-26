import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";

const QUOTES = [
  "Elke stap telt, hoe klein ook.",
  "Consistentie verslaat perfectie.",
  "Jij bent sterker dan je excuses.",
  "Vandaag investeren is morgen winnen.",
  "Focus op vooruitgang, niet op snelheid.",
];

export default function AuthStartScreen() {
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((current) => (current + 1) % QUOTES.length);
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  const currentQuote = useMemo(() => QUOTES[quoteIndex], [quoteIndex]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={["#06100B", "#0A2517", "#0E3A23", "#0A2517", "#06100B"]}
        locations={[0, 0.22, 0.5, 0.78, 1]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={styles.background}
      >
        {/* Subtle vignette to hide edge banding */}
        <LinearGradient
          colors={["rgba(0,0,0,0.35)", "rgba(0,0,0,0)", "rgba(0,0,0,0.35)"]}
          locations={[0, 0.5, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={styles.container}>
          <View style={styles.header}>
            <Text testID="auth-brand-title" style={styles.brand}>
              FIT TRACK
            </Text>
          </View>

          <View style={styles.center}>
            <Text style={styles.quote}>{currentQuote}</Text>
          </View>

          <View style={styles.buttonGroup}>
            <Pressable
              testID="auth-start-login-button"
              style={styles.primaryButton}
              onPress={() => router.push("./login")}
            >
              <Text style={styles.primaryButtonText}>Inloggen</Text>
            </Pressable>

            <Pressable
              testID="auth-start-register-button"
              style={styles.secondaryButton}
              onPress={() => router.push("./register")}
            >
              <Text style={styles.secondaryButtonText}>Registeren</Text>
            </Pressable>
          </View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#07110C",
  },
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 18,
  },
  header: {
    paddingTop: 26,
    alignItems: "center",
  },
  brand: {
    fontSize: 48,
    fontWeight: "900",
    letterSpacing: 6,
    color: "#F1FFF7",
    textTransform: "uppercase",
    fontFamily: "System",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  quote: {
    fontSize: 22,
    lineHeight: 30,
    color: "#D7F3E1",
    textAlign: "center",
    fontWeight: "800",
  },
  buttonGroup: {
    gap: 12,
  },
  primaryButton: {
    backgroundColor: "#1FA45A",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#07110C",
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: 0.3,
  },
  secondaryButton: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(196,255,218,0.25)",
  },
  secondaryButtonText: {
    color: "#EAF7EF",
    fontSize: 17,
    fontWeight: "800",
  },
});
