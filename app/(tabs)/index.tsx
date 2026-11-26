import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { LinearGradient } from "expo-linear-gradient";

import { useAuth } from "@/providers/auth-provider";

export default function HomeScreen() {
    const { profile, session, signOut } = useAuth();
    const [isSigningOut, setIsSigningOut] = useState(false);

    const displayName =
        profile?.display_name ??
        session?.user?.user_metadata?.display_name ??
        session?.user?.email?.split("@")[0] ??
        "Atleet";

    // TODO: vervang met echte data zodra je workouts tracking af is.
    const workoutsCompleted = 4;
    const caloriesBurned = 1520;
    const durationMinutes = 215;

    const workouts = [
        { id: "push", title: "Push day" },
        { id: "pull", title: "Pull day" },
        { id: "legs", title: "Leg day" },
        { id: "full", title: "Full body" },
    ];

    const handleSignOut = async () => {
        if (isSigningOut) return;
        setIsSigningOut(true);
        try {
            await signOut();
            router.replace("/login");
        } catch (e) {
            const message =
                e instanceof Error ? e.message : "Uitloggen is mislukt.";
            Alert.alert("Uitloggen", message);
        } finally {
            setIsSigningOut(false);
        }
    };

    const handleStartWorkout = (workoutId?: string) => {
        // TODO: route naar workout flow / screen
        const label = workoutId ? `Workout: ${workoutId}` : "Workout";
        Alert.alert("Start workout", `${label} starten (nog niet gekoppeld).`);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView
                style={styles.screen}
                contentContainerStyle={styles.content}
                contentInsetAdjustmentBehavior="never"
                scrollIndicatorInsets={{ top: 0, left: 0, right: 0, bottom: 0 }}
            >
                <View style={styles.topBar}>
                    <Text style={styles.brand}>FIT TRACK</Text>

                    <View style={styles.topActions}>
                        <Pressable
                            style={[
                                styles.logoutButton,
                                isSigningOut && styles.actionDisabled,
                            ]}
                            onPress={handleSignOut}
                            disabled={isSigningOut}
                        >
                            {isSigningOut ? (
                                <ActivityIndicator />
                            ) : (
                                <Text style={styles.logoutText}>Uitloggen</Text>
                            )}
                        </Pressable>

                        <Pressable
                            style={styles.profileIconButton}
                            onPress={() => router.push("/jou-profiel" as never)}
                        >
                            <MaterialIcons
                                name="person"
                                size={22}
                                color="#FFFFFF"
                            />
                        </Pressable>
                    </View>
                </View>

                <Text style={styles.greeting}>Welkom terug, {displayName}</Text>

                <View style={styles.bigCard}>
                    <Text style={styles.cardLabel}>Work-outs gedaan</Text>
                    <Text style={styles.bigValue}>{workoutsCompleted}</Text>
                    <Text style={styles.cardHint}>Deze week</Text>
                </View>

                <View style={styles.row}>
                    <View style={[styles.smallCard, styles.cardLeft]}>
                        <Text style={styles.cardLabel}>Calorieën</Text>
                        <Text style={styles.smallValue}>{caloriesBurned}</Text>
                        <Text style={styles.cardHint}>kcal</Text>
                    </View>

                    <View style={[styles.smallCard, styles.cardRight]}>
                        <Text style={styles.cardLabel}>Duur</Text>
                        <Text style={styles.smallValue}>{durationMinutes}</Text>
                        <Text style={styles.cardHint}>min</Text>
                    </View>
                </View>

                <View style={styles.workoutSection}>
                    <Text style={styles.sectionTitle}>WORKOUT</Text>

                    <View style={styles.workoutList}>
                        {workouts.map((w) => (
                            <Pressable
                                key={w.id}
                                onPress={() => handleStartWorkout(w.id)}
                                style={styles.workoutRowWrap}
                            >
                                <LinearGradient
                                    colors={["#000000", "#32CD32", "#000000"]}
                                    locations={[0, 0.5, 1]}
                                    start={{ x: 0, y: 0.5 }}
                                    end={{ x: 1, y: 0.5 }}
                                    style={styles.workoutRow}
                                >
                                    <View style={styles.workoutRowInner}>
                                        <Text style={styles.workoutRowText}>
                                            {w.title}
                                        </Text>
                                        <Text style={styles.workoutRowChevron}>
                                            ›
                                        </Text>
                                    </View>
                                </LinearGradient>
                            </Pressable>
                        ))}
                    </View>

                    <Pressable
                        style={styles.startWorkoutButton}
                        onPress={() => handleStartWorkout()}
                    >
                        <LinearGradient
                            colors={["#196719", "#32CD32"]}
                            locations={[0, 1]}
                            start={{ x: 0.5, y: 0 }}
                            end={{ x: 0.5, y: 1 }}
                            style={styles.startWorkoutButtonGradient}
                        >
                            <Text style={styles.startWorkoutButtonText}>
                                START WORKOUT
                            </Text>
                        </LinearGradient>
                    </Pressable>
                </View>

                <View style={styles.streakSection}>
                    <Text style={styles.sectionTitle}>STREAK</Text>

                    <View style={styles.streakCard}>
                        <Text style={styles.streakMonth}>MAART 2026</Text>

                        <View style={styles.streakGrid}>
                            <View style={styles.streakRow}>
                                {["M", "D", "W", "D", "V", "Z", "Z"].map(
                                    (d, idx) => (
                                        <Text
                                            key={`${d}-${idx}`}
                                            style={styles.streakDayLabel}
                                        >
                                            {d}
                                        </Text>
                                    ),
                                )}
                            </View>

                            <View style={styles.streakRow}>
                                {[16, 17, 18, 19, 20, 21, 22].map((n) => (
                                    <Text
                                        key={n}
                                        style={styles.streakDateLabel}
                                    >
                                        {n}
                                    </Text>
                                ))}
                            </View>
                        </View>

                        <View style={styles.streakDivider} />

                        <View style={styles.streakFooter}>
                            <Text style={styles.streakFooterLabel}>
                                Je streak
                            </Text>
                            <Text style={styles.streakFooterValue}>
                                7 dagen
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#000000",
    },
    screen: {
        flex: 1,
        backgroundColor: "#000000",
    },
    content: {
        paddingHorizontal: 20,
        paddingTop: 0,
        paddingBottom: 28,
        gap: 10,
        marginTop: -6,
    },

    topBar: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 2,
    },
    topActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    brand: {
        fontSize: 20,
        fontWeight: "900",
        letterSpacing: 1.2,
        color: "#FFFFFF",
    },
    logoutButton: {
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 999,
        backgroundColor: "#111111",
        borderColor: "#2A2A2A",
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        minWidth: 110,
    },
    logoutText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "800",
    },
    actionDisabled: {
        opacity: 0.7,
    },

    greeting: {
        fontSize: 14,
        color: "#B5B5B5",
        marginBottom: 0,
    },

    profileIconButton: {
        width: 42,
        height: 42,
        borderRadius: 999,
        backgroundColor: "#111111",
        borderColor: "#2A2A2A",
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },

    bigCard: {
        backgroundColor: "#111111",
        borderRadius: 18,
        padding: 18,
        borderWidth: 1,
        borderColor: "#2A2A2A",
        minHeight: 170,
        justifyContent: "center",
    },
    row: {
        flexDirection: "row",
        gap: 10,
    },
    smallCard: {
        flex: 1,
        backgroundColor: "#111111",
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: "#2A2A2A",
        minHeight: 130,
        justifyContent: "center",
    },
    cardLabel: {
        fontSize: 13,
        fontWeight: "700",
        color: "#FFFFFF",
        marginBottom: 8,
        textTransform: "uppercase",
        letterSpacing: 0.8,
    },
    bigValue: {
        fontSize: 64,
        fontWeight: "900",
        color: "#32CD32",
        lineHeight: 70,
    },
    smallValue: {
        fontSize: 40,
        fontWeight: "900",
        color: "#32CD32",
        lineHeight: 48,
    },
    cardHint: {
        marginTop: 6,
        fontSize: 13,
        color: "#B5B5B5",
    },

    cardLeft: {},
    cardRight: {},

    workoutSection: {
        marginTop: 6,
        gap: 10,
    },
    sectionTitle: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "900",
        letterSpacing: 1.2,
    },
    workoutList: {
        gap: 10,
    },
    workoutRowWrap: {
        borderRadius: 14,
        overflow: "hidden",
    },
    workoutRow: {
        borderRadius: 14,
        padding: 1,
    },
    workoutRowInner: {
        backgroundColor: "#000000",
        borderRadius: 13,
        paddingVertical: 14,
        paddingHorizontal: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    workoutRowText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "800",
    },
    workoutRowChevron: {
        color: "#32CD32",
        fontSize: 24,
        fontWeight: "900",
        marginTop: -2,
    },

    startWorkoutButton: {
        marginTop: 4,
        borderRadius: 14,
        overflow: "hidden",
    },
    startWorkoutButtonGradient: {
        borderRadius: 14,
        alignItems: "center",
        paddingVertical: 14,
    },
    startWorkoutButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "900",
        letterSpacing: 1.0,
    },

    streakSection: {
        marginTop: 6,
        gap: 10,
    },
    streakCard: {
        backgroundColor: "#111111",
        borderRadius: 18,
        padding: 16,
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },
    streakMonth: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "900",
        letterSpacing: 1.1,
        marginBottom: 12,
    },
    streakGrid: {
        gap: 10,
    },
    streakRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    streakDayLabel: {
        width: 30,
        textAlign: "center",
        color: "#B5B5B5",
        fontSize: 12,
        fontWeight: "800",
    },
    streakDateLabel: {
        width: 30,
        textAlign: "center",
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "900",
    },
    streakDivider: {
        height: 1,
        backgroundColor: "#2A2A2A",
        marginTop: 14,
        marginBottom: 12,
    },
    streakFooter: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
    },
    streakFooterLabel: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "800",
    },
    streakFooterValue: {
        color: "#32CD32",
        fontSize: 22,
        fontWeight: "900",
    },
});
