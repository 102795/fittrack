import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  extractRetryAfterSeconds,
  mapAuthErrorMessage,
} from "@/lib/auth-error";
import { useAuth } from "@/providers/auth-provider";

export default function RegisterScreen() {
  const isDev = __DEV__;
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const effectiveCooldownSeconds = isDev ? 0 : cooldownSeconds;

  useEffect(() => {
    if (isDev || cooldownSeconds <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setCooldownSeconds((current) => Math.max(0, current - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  const handleRegister = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    setSuccessMessage("");

    if (!name.trim() || !normalizedEmail || !password || !confirmPassword) {
      setError("Vul alle velden in.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setError("Voer een geldig e-mailadres in.");
      return;
    }

    if (password.length < 6) {
      setError("Wachtwoord moet minimaal 6 tekens zijn.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Wachtwoorden komen niet overeen.");
      return;
    }

    setError("");

    setIsSubmitting(true);
    const { error: signUpError, needsEmailVerification } = await signUp(
      normalizedEmail,
      password,
      name.trim(),
    );
    setIsSubmitting(false);

    if (signUpError) {
      setError(mapAuthErrorMessage(signUpError));
      const retrySeconds = extractRetryAfterSeconds(signUpError.message);
      if (retrySeconds && !isDev) {
        setCooldownSeconds(retrySeconds);
      }
      return;
    }

    if (needsEmailVerification) {
      setSuccessMessage(
        "Controleer je inbox en bevestig je e-mail om door te gaan.",
      );
      if (!isDev) {
        setCooldownSeconds(45);
      }
      return;
    }

    setSuccessMessage("Account aangemaakt! Je wordt nu ingelogd.");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <LinearGradient
          colors={["#06100B", "#0A2517", "#0E3A23", "#0A2517", "#06100B"]}
          locations={[0, 0.22, 0.5, 0.78, 1]}
          start={{ x: 0.15, y: 0 }}
          end={{ x: 0.85, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Terug"
          onPress={() => router.replace("/")}
          style={({ pressed }) => [
            styles.backIconButton,
            pressed && styles.backIconButtonPressed,
          ]}
          hitSlop={12}
        >
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>

        <Text style={styles.title}>Registeren</Text>

        <View style={styles.formCard}>
          <Text style={styles.label}>Naam</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Jouw naam"
            placeholderTextColor="rgba(234,247,239,0.55)"
            style={styles.input}
          />

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="jij@email.com"
            placeholderTextColor="rgba(234,247,239,0.55)"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />

          <Text style={styles.label}>Wachtwoord</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="******"
            placeholderTextColor="rgba(234,247,239,0.55)"
            secureTextEntry
            style={styles.input}
          />

          <Text style={styles.label}>Herhaal wachtwoord</Text>
          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="******"
            placeholderTextColor="rgba(234,247,239,0.55)"
            secureTextEntry
            style={styles.input}
          />

          {!!error && <Text style={styles.errorText}>{error}</Text>}
          {!!successMessage && (
            <Text style={styles.successText}>{successMessage}</Text>
          )}

          <Pressable
            testID="register-submit-button"
            style={[
              styles.submitButton,
              (isSubmitting || effectiveCooldownSeconds > 0) &&
                styles.submitButtonDisabled,
            ]}
            onPress={handleRegister}
            disabled={isSubmitting || effectiveCooldownSeconds > 0}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting
                ? "Bezig..."
                : effectiveCooldownSeconds > 0
                  ? `Wacht ${effectiveCooldownSeconds}s`
                  : "Account maken"}
            </Text>
          </Pressable>

          <Pressable
            testID="register-switch-to-login-link"
            style={styles.switchAuthButton}
            onPress={() => router.push("./login")}
          >
            <Text style={styles.switchAuthText}>Heb je al een account? </Text>
            <Text style={styles.switchAuthTextStrong}>Inloggen</Text>
          </Pressable>
        </View>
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
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingBottom: 26,
  },
  backIconButton: {
    position: "absolute",
    top: 10,
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(196,255,218,0.22)",
    zIndex: 10,
  },
  backIconButtonPressed: {
    opacity: 0.7,
  },
  backIcon: {
    color: "#F1FFF7",
    fontSize: 34,
    fontWeight: "700",
    marginTop: -6,
  },
  title: {
    fontSize: 34,
    fontWeight: "900",
    color: "#EAF7EF",
    marginBottom: 18,
    textAlign: "center",
    letterSpacing: 0.6,
  },
  formCard: {
    backgroundColor: "rgba(7,17,12,0.55)",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(196,255,218,0.18)",
  },
  label: {
    fontSize: 13,
    fontWeight: "800",
    color: "#A9D9BD",
    marginBottom: 6,
    marginTop: 10,
    letterSpacing: 0.3,
  },
  input: {
    borderWidth: 1,
    borderColor: "rgba(196,255,218,0.18)",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: "#EAF7EF",
  },
  errorText: {
    color: "#FF7A7A",
    fontSize: 14,
    marginTop: 12,
  },
  successText: {
    color: "#B8F7CE",
    fontSize: 14,
    marginTop: 12,
  },
  submitButton: {
    marginTop: 18,
    backgroundColor: "#1FA45A",
    borderRadius: 16,
    alignItems: "center",
    paddingVertical: 14,
  },
  submitButtonText: {
    color: "#07110C",
    fontSize: 17,
    fontWeight: "900",
  },
  submitButtonDisabled: {
    opacity: 0.75,
  },
  backButton: {
    marginTop: 12,
    alignItems: "center",
    paddingVertical: 8,
  },
  backButtonText: {
    color: "rgba(234,247,239,0.72)",
    fontSize: 14,
    fontWeight: "800",
  },
  switchAuthButton: {
    marginTop: 10,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    paddingVertical: 6,
  },
  switchAuthText: {
    color: "rgba(234,247,239,0.78)",
    fontSize: 14,
    fontWeight: "700",
  },
  switchAuthTextStrong: {
    color: "#D7F3E1",
    fontSize: 14,
    fontWeight: "900",
    textDecorationLine: "underline",
    textDecorationColor: "rgba(215,243,225,0.55)",
  },
});
