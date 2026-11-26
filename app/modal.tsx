import { LinearGradient } from "expo-linear-gradient";
import { Link } from "expo-router";
import { SafeAreaView, StyleSheet, Text, View } from "react-native";

export default function ModalScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <LinearGradient
          colors={["#07110C", "#0B2B1A", "#07110C"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <Text style={styles.title}>FIT TRACK</Text>
        <Text style={styles.subtitle}>Deze pagina is nog in ontwikkeling.</Text>

        <Link href="/" dismissTo style={styles.link}>
          <Text style={styles.linkText}>Terug</Text>
        </Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#07110C",
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 2.2,
    color: "#EAF7EF",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: "#A9D9BD",
    textAlign: "center",
    marginBottom: 18,
  },
  link: {
    marginTop: 8,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(196,255,218,0.18)",
  },
  linkText: {
    color: "#D7F3E1",
    fontSize: 16,
    fontWeight: "800",
  },
});
