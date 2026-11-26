import * as ImagePicker from "expo-image-picker";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { supabase } from "@/lib/supabase";
import { useAuth } from "@/providers/auth-provider";

export default function JouProfielScreen() {
    const { profile, session, refreshProfile } = useAuth();
    const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
    const [displayName, setDisplayName] = useState("");
    const [birthDate, setBirthDate] = useState("");
    const [email, setEmail] = useState("");
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [isEditingProfile, setIsEditingProfile] = useState(true);

    const achievements = [
        {
            id: "eerste-workout",
            image: require("@/assets/images/throphy.png"),
            label: "Eerste workout voltooid",
        },
        {
            id: "drie-dagen",
            image: require("@/assets/images/throphy.png"),
            label: "3 dagen op rij actief",
        },
        {
            id: "team-player",
            image: require("@/assets/images/throphy.png"),
            label: "Profiel compleet gemaakt",
        },
    ];

    useEffect(() => {
        const nextName =
            profile?.display_name ??
            session?.user?.user_metadata?.display_name ??
            session?.user?.email?.split("@")[0] ??
            "";

        const nextBirthDate =
            session?.user?.user_metadata?.birth_date?.toString() ?? "";

        if (!isEditingProfile) {
            setDisplayName(nextName);
            setBirthDate(nextBirthDate);
            setEmail(session?.user?.email ?? "");
        }
    }, [
        profile?.display_name,
        session?.user?.email,
        session?.user?.user_metadata,
        isEditingProfile,
    ]);

    const pickProfileImageFromLibrary = async () => {
        const permission =
            await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
            Alert.alert(
                "Toegang nodig",
                "Geef toegang tot je foto's om een profielfoto toe te voegen.",
            );
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]?.uri) {
            setProfileImageUri(result.assets[0].uri);
        }
    };

    const takeProfilePhoto = async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();

        if (!permission.granted) {
            Alert.alert(
                "Toegang nodig",
                "Geef toegang tot je camera om een profielfoto te maken.",
            );
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]?.uri) {
            setProfileImageUri(result.assets[0].uri);
        }
    };

    const chooseProfileImageSource = () => {
        Alert.alert("Profielfoto", "Kies hoe je een foto wilt toevoegen.", [
            {
                text: "Maak foto",
                onPress: takeProfilePhoto,
            },
            {
                text: "Kies uit galerij",
                onPress: pickProfileImageFromLibrary,
            },
            {
                text: "Annuleren",
                style: "cancel",
            },
        ]);
    };

    // --- Calendar / agenda helpers ---
    const getStartOfWeek = (date: Date) => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = (day + 6) % 7; // make Monday = 0
        d.setDate(d.getDate() - diff);
        d.setHours(0, 0, 0, 0);
        return d;
    };

    const addDays = (date: Date, days: number) => {
        const d = new Date(date);
        d.setDate(d.getDate() + days);
        return d;
    };

    const isSameDate = (a: Date, b: Date) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();

    const [weekStart, setWeekStart] = useState<Date>(
        getStartOfWeek(new Date()),
    );

    const getWeekDays = (start: Date) =>
        Array.from({ length: 7 }).map((_, i) => addDays(start, i));

    const formatWeekRange = (start: Date) => {
        const end = addDays(start, 6);
        const opts: Intl.DateTimeFormatOptions = {
            day: "2-digit",
            month: "short",
        };
        const s = start.toLocaleDateString("nl-NL", opts);
        const e = end.toLocaleDateString("nl-NL", opts);
        return `${s} — ${e}`;
    };

    const savePersonalInfo = async () => {
        const userId = session?.user?.id;

        if (!userId) {
            Alert.alert(
                "Niet ingelogd",
                "Log opnieuw in en probeer het nog eens.",
            );
            return;
        }

        if (isSavingProfile) {
            return;
        }

        setIsSavingProfile(true);

        try {
            const trimmedName = displayName.trim();
            const trimmedEmail = email.trim();
            const trimmedBirthDate = birthDate.trim();

            const { error: profileError } = await supabase
                .from("profiles")
                .update({ display_name: trimmedName || null })
                .eq("id", userId);

            if (profileError) {
                throw profileError;
            }

            const authUpdates: {
                email?: string;
                data?: { display_name?: string; birth_date?: string };
            } = {
                data: {
                    display_name: trimmedName,
                    birth_date: trimmedBirthDate,
                },
            };

            if (
                trimmedEmail &&
                trimmedEmail.toLowerCase() !==
                    (session.user.email ?? "").toLowerCase()
            ) {
                authUpdates.email = trimmedEmail;
            }

            const { error: authError } =
                await supabase.auth.updateUser(authUpdates);

            if (authError) {
                throw authError;
            }

            await refreshProfile();
            setIsEditingProfile(false);

            Alert.alert(
                "Profiel bijgewerkt",
                authUpdates.email
                    ? "Je profiel is opgeslagen. Controleer je mailbox om je nieuwe e-mail te bevestigen."
                    : "Je profiel is opgeslagen.",
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Opslaan is mislukt. Probeer het opnieuw.";
            Alert.alert("Opslaan mislukt", message);
        } finally {
            setIsSavingProfile(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <Stack.Screen options={{ title: "Jou profiel" }} />

            <ScrollView
                style={styles.screen}
                contentContainerStyle={styles.content}
                contentInsetAdjustmentBehavior="never"
            >
                <View style={styles.container}>
                    <View style={styles.profileHero}>
                        <Pressable
                            onPress={chooseProfileImageSource}
                            style={styles.avatarContainer}
                            accessibilityRole="button"
                            accessibilityLabel="Profielfoto toevoegen of wijzigen"
                        >
                            {profileImageUri ? (
                                <Image
                                    source={{ uri: profileImageUri }}
                                    style={styles.avatarImage}
                                />
                            ) : (
                                <Text style={styles.avatarPlaceholder}>+</Text>
                            )}
                        </Pressable>
                    </View>

                    <View style={styles.infoSection}>
                        <Text style={styles.sectionTitle}>
                            PERSOONLIJKE GEGEVENS
                        </Text>

                        <View style={styles.infoCard}>
                            <Text style={styles.inputLabel}>Naam</Text>
                            {isEditingProfile ? (
                                <TextInput
                                    value={displayName}
                                    onChangeText={setDisplayName}
                                    placeholder="Jouw naam"
                                    placeholderTextColor="#7A7A7A"
                                    style={styles.input}
                                />
                            ) : (
                                <Text style={styles.readOnlyText}>
                                    {displayName}
                                </Text>
                            )}

                            <Text style={styles.inputLabel}>Geboortedatum</Text>
                            {isEditingProfile ? (
                                <TextInput
                                    value={birthDate}
                                    onChangeText={setBirthDate}
                                    placeholder="YYYY-MM-DD"
                                    placeholderTextColor="#7A7A7A"
                                    style={styles.input}
                                />
                            ) : (
                                <Text style={styles.readOnlyText}>
                                    {birthDate}
                                </Text>
                            )}

                            <Text style={styles.inputLabel}>E-mail</Text>
                            {isEditingProfile ? (
                                <>
                                    <TextInput
                                        value={email}
                                        onChangeText={setEmail}
                                        placeholder="jij@email.com"
                                        placeholderTextColor="#7A7A7A"
                                        style={styles.input}
                                        autoCapitalize="none"
                                        keyboardType="email-address"
                                    />

                                    <Pressable
                                        onPress={savePersonalInfo}
                                        style={[
                                            styles.saveButton,
                                            isSavingProfile &&
                                                styles.saveButtonDisabled,
                                        ]}
                                        disabled={isSavingProfile}
                                    >
                                        {isSavingProfile ? (
                                            <ActivityIndicator color="#07110C" />
                                        ) : (
                                            <Text style={styles.saveButtonText}>
                                                Opslaan
                                            </Text>
                                        )}
                                    </Pressable>
                                </>
                            ) : (
                                <View style={styles.viewRow}>
                                    <Text style={styles.readOnlyText}>
                                        {email}
                                    </Text>
                                    <Pressable
                                        onPress={() =>
                                            setIsEditingProfile(true)
                                        }
                                        style={styles.editButton}
                                    >
                                        <Text style={styles.editButtonText}>
                                            Wijzigen
                                        </Text>
                                    </Pressable>
                                </View>
                            )}
                        </View>
                    </View>

                    <View style={styles.achievementsSection}>
                        <Text style={styles.sectionTitle}>ACHIEVEMENTS</Text>

                        <View style={styles.achievementsCard}>
                            <View style={styles.achievementsRow}>
                                {achievements.map((achievement) => (
                                    <View
                                        key={achievement.id}
                                        style={styles.achievementItem}
                                    >
                                        <View
                                            style={styles.achievementImageWrap}
                                        >
                                            <Image
                                                source={achievement.image}
                                                style={styles.achievementImage}
                                            />
                                        </View>
                                        <Text style={styles.achievementText}>
                                            {achievement.label}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    </View>

                    {/* Streak (week view) */}
                    <View style={styles.streakSection}>
                        <Text style={styles.sectionTitle}>STREAK</Text>

                        <View style={styles.calendarCard}>
                            <View style={styles.calendarHeader}>
                                <Pressable
                                    onPress={() =>
                                        setWeekStart(addDays(weekStart, -7))
                                    }
                                    style={styles.navButton}
                                >
                                    <Text style={styles.navButtonText}>
                                        Vorige
                                    </Text>
                                </Pressable>

                                <Text style={styles.calendarRangeText}>
                                    {formatWeekRange(weekStart)}
                                </Text>

                                <Pressable
                                    onPress={() =>
                                        setWeekStart(addDays(weekStart, 7))
                                    }
                                    style={styles.navButton}
                                >
                                    <Text style={styles.navButtonText}>
                                        Volgende
                                    </Text>
                                </Pressable>
                            </View>

                            <View style={styles.calendarRow}>
                                {getWeekDays(weekStart).map((d) => {
                                    const today = new Date();
                                    const isToday = isSameDate(d, today);
                                    const dayLetters = [
                                        "M",
                                        "D",
                                        "W",
                                        "D",
                                        "V",
                                        "Z",
                                        "Z",
                                    ];
                                    const dayIdx = (d.getDay() + 6) % 7; // Monday=0

                                    return (
                                        <View
                                            key={d.toISOString()}
                                            style={[
                                                styles.dayItem,
                                                isToday &&
                                                    styles.todayHighlight,
                                            ]}
                                        >
                                            <Text style={styles.dayLabel}>
                                                {dayLetters[dayIdx]}
                                            </Text>
                                            <Text style={styles.dayDate}>
                                                {d.getDate()}
                                            </Text>
                                        </View>
                                    );
                                })}
                            </View>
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
        flexGrow: 1,
        paddingTop: 0,
        paddingBottom: 28,
    },
    container: {
        flex: 1,
        gap: 20,
    },
    profileHero: {
        backgroundColor: "#32CD32",
        borderRadius: 0,
        minHeight: 210,
        alignItems: "center",
        justifyContent: "center",
    },
    avatarContainer: {
        width: 112,
        height: 112,
        borderRadius: 56,
        backgroundColor: "#0E0E0E",
        borderWidth: 2,
        borderColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
    },
    avatarImage: {
        width: "100%",
        height: "100%",
    },
    avatarPlaceholder: {
        color: "#FFFFFF",
        fontSize: 52,
        lineHeight: 58,
        fontWeight: "900",
    },
    profileIntro: {
        paddingHorizontal: 20,
    },
    title: {
        color: "#FFFFFF",
        fontSize: 30,
        fontWeight: "900",
        marginBottom: 10,
    },
    subtitle: {
        color: "#B5B5B5",
        fontSize: 16,
        lineHeight: 24,
    },
    infoSection: {
        gap: 10,
        paddingHorizontal: 20,
    },
    infoCard: {
        backgroundColor: "#111111",
        borderRadius: 18,
        padding: 16,
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },
    inputLabel: {
        color: "#B5B5B5",
        fontSize: 12,
        fontWeight: "800",
        letterSpacing: 0.8,
        marginBottom: 8,
    },
    input: {
        backgroundColor: "#0A0A0A",
        borderWidth: 1,
        borderColor: "#2A2A2A",
        borderRadius: 12,
        color: "#FFFFFF",
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
        marginBottom: 14,
    },
    saveButton: {
        backgroundColor: "#32CD32",
        borderRadius: 12,
        minHeight: 46,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 4,
    },
    viewRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 8,
    },
    readOnlyText: {
        color: "#FFFFFF",
        fontSize: 16,
        paddingVertical: 12,
    },
    editButton: {
        backgroundColor: "#1A1A1A",
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },
    editButtonText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "800",
    },
    saveButtonDisabled: {
        opacity: 0.75,
    },
    saveButtonText: {
        color: "#07110C",
        fontSize: 16,
        fontWeight: "900",
    },
    achievementsSection: {
        gap: 10,
        paddingHorizontal: 20,
    },
    achievementsCard: {
        backgroundColor: "#111111",
        borderRadius: 18,
        padding: 16,
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },
    achievementsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 10,
    },
    achievementItem: {
        flex: 1,
        alignItems: "center",
    },
    achievementImageWrap: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: "#0A0A0A",
        borderWidth: 1,
        borderColor: "#2A2A2A",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 10,
        overflow: "hidden",
    },
    achievementImage: {
        width: 46,
        height: 46,
        resizeMode: "contain",
    },
    achievementText: {
        color: "#D6D6D6",
        fontSize: 12,
        fontWeight: "700",
        textAlign: "center",
        lineHeight: 17,
    },
    streakSection: {
        gap: 10,
        paddingHorizontal: 20,
    },
    calendarCard: {
        backgroundColor: "#111111",
        borderRadius: 18,
        padding: 12,
        borderWidth: 1,
        borderColor: "#2A2A2A",
    },
    calendarHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    calendarRangeText: {
        color: "#D6D6D6",
        fontSize: 13,
        fontWeight: "800",
    },
    navButton: {
        paddingHorizontal: 10,
        paddingVertical: 6,
    },
    navButtonText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "800",
    },
    calendarRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 8,
    },
    dayItem: {
        flex: 1,
        alignItems: "center",
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: "#0A0A0A",
    },
    dayLabel: {
        color: "#B5B5B5",
        fontSize: 12,
        fontWeight: "800",
        marginBottom: 6,
    },
    dayDate: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "900",
    },
    todayHighlight: {
        borderWidth: 1,
        borderColor: "#32CD32",
        backgroundColor: "#072007",
    },
    sectionTitle: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "900",
        letterSpacing: 1.2,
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
