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

export default function ForgotPasswordScreen() {
  const isDev = __DEV__;
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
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

  const handleSubmit = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    setError("");
    setSuccess("");

    if (!normalizedEmail) {
      setError("Vul je e-mailadres in.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setError("Voer een geldig e-mailadres in.");
      return;
    }

    setIsSubmitting(true);
    const { error: resetError } = await forgotPassword(normalizedEmail);
    setIsSubmitting(false);

    if (resetError) {
      setError(mapAuthErrorMessage(resetError));
      const retrySeconds = extractRetryAfterSeconds(resetError.message);
      if (retrySeconds && !isDev) {
        setCooldownSeconds(retrySeconds);
      }
      return;
    }

    if (!isDev) {
      setCooldownSeconds(45);
    }
    setSuccess("Reset-link verstuurd. Check je e-mail inbox.");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <LinearGradient
          colors={["#07110C", "#0B2B1A", "#07110C"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <Text testID="forgot-password-title" style={styles.title}>
          Wachtwoord vergeten
        </Text>

        <View style={styles.formCard}>
          <Text style={styles.label}>E-mail</Text>
          <TextInput
            testID="forgot-password-email-input"
            value={email}
            onChangeText={setEmail}
            placeholder="jij@email.com"
            placeholderTextColor="#7A8F84"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />

          {!!error && <Text style={styles.errorText}>{error}</Text>}
          {!!success && <Text style={styles.successText}>{success}</Text>}

          <Pressable
            testID="forgot-password-submit-button"
            style={[
              styles.submitButton,
              (isSubmitting || effectiveCooldownSeconds > 0) &&
                styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={isSubmitting || effectiveCooldownSeconds > 0}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting
                ? "Bezig..."
                : effectiveCooldownSeconds > 0
                  ? `Wacht ${effectiveCooldownSeconds}s`
                  : "Verstuur reset-link"}
            </Text>
          </Pressable>

          <Pressable
            testID="forgot-password-back-to-login-link"
            style={styles.backButton}
            onPress={() => router.replace("/login")}
          >
            <Text style={styles.backButtonText}>Terug naar inloggen</Text>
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
  title: {
    fontSize: 30,
    fontWeight: "900",
    color: "#EAF7EF",
    marginBottom: 18,
    textAlign: "center",
    letterSpacing: 0.4,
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
    fontSize: 16,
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
});
