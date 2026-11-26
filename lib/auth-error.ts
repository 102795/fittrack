import type { AuthError } from "@supabase/supabase-js";

export function extractRetryAfterSeconds(message: string): number | null {
  const secondMatch = message.match(/after\s+(\d+)\s+second/i);
  if (secondMatch?.[1]) {
    return Number(secondMatch[1]);
  }

  const minuteMatch = message.match(/after\s+(\d+)\s+minute/i);
  if (minuteMatch?.[1]) {
    return Number(minuteMatch[1]) * 60;
  }

  return null;
}

export function mapAuthErrorMessage(error: AuthError): string {
  const raw = error.message.toLowerCase();

  if (raw.includes("email rate limit exceeded")) {
    const retrySeconds = extractRetryAfterSeconds(error.message);
    if (retrySeconds) {
      return `Te veel e-mailverzoeken. Probeer opnieuw over ${retrySeconds} seconden.`;
    }

    return "Te veel e-mailverzoeken. Wacht even en probeer opnieuw.";
  }

  if (raw.includes("user already registered")) {
    return "Dit e-mailadres heeft al een account. Log in of reset je wachtwoord.";
  }

  if (raw.includes("invalid login credentials")) {
    return "Onjuiste inloggegevens. Controleer je e-mail en wachtwoord.";
  }

  return error.message;
}
