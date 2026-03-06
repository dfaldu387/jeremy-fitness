import { AppAlert, AppIcons, AppLoader, AppText, AppView } from "@components/shared";
import { Colors, Fonts, screenHeight } from "@styles";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from "react-native";
import { moderateScale } from "react-native-size-matters";
import Slider from "@react-native-community/slider";
import SoundPlayer from "react-native-sound-player";
import { useTheme } from "@context/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useRoute } from "@react-navigation/native";
import { formatThreeDividerDate, onShare } from "../../function";
import CommonHeaderNewsContents from "@components/custom/CommonHeaderNewsContents";
import { useAddToFavourites } from "@customHooks";
import { ArrowShare, Favourite } from "@svgs/index";

export default function PodcastMusicScreen() {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const route = useRoute<any>();
    const { episode } = route.params || {};
    const [progress, setProgress] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const progressInterval = useRef<any>(null);
    const [isFavourite, setIsFavourite] = useState<boolean>(episode?.isFavourite || false);
    const { addToFavourites, loading } = useAddToFavourites();

    const handleToggleFavourite = async () => {
        try {
            const response = await addToFavourites(
                episode?.user_id,
                episode?.id,
                "wellness"
            );
            AppAlert.show("Success", response?.message);
            setIsFavourite(!!response?.isFavourite);
        } catch (err: any) {
            AppAlert.show("Error", err?.message || "Something went wrong");
        }
    };



    const [baseWaveform] = useState<number[]>(
        Array.from({ length: 30 }, () => Math.random() * 40 + 10)
    );
    const [waveform, setWaveform] = useState<number[]>([...baseWaveform]);

    useFocusEffect(
        useCallback(() => {
            if (episode?.podcast_link) {
                try {
                    setIsLoading(true);
                    SoundPlayer.loadUrl(episode.podcast_link);
                    setIsPlaying(false);
                } catch (e) {
                    setIsLoading(false);
                }
            }

            return () => {
                SoundPlayer.stop();
                clearInterval(progressInterval.current);
            };
        }, [episode])
    );

    useEffect(() => {
        let interval: any = null;
        if (isPlaying) {
            interval = setInterval(() => {
                setWaveform(baseWaveform.map((h) => h + Math.random() * 6 - 3));
            }, 200);
        } else {
            setWaveform([...baseWaveform]);
        }
        return () => interval && clearInterval(interval);
    }, [isPlaying, baseWaveform]);

    useEffect(() => {
        const onFinishedLoadingSub = SoundPlayer.addEventListener(
            "FinishedLoadingURL",
            () => {
                setIsLoading(false);
            }
        );

        const onFinishedPlayingSub = SoundPlayer.addEventListener(
            "FinishedPlaying",
            () => {
                setIsPlaying(false);
                clearInterval(progressInterval.current);
            }
        );

        return () => {
            onFinishedLoadingSub.remove();
            onFinishedPlayingSub.remove();
        };
    }, []);

    const togglePlay = async () => {
        try {
            if (isPlaying) {
                SoundPlayer.pause();
                setIsPlaying(false);
                clearInterval(progressInterval.current);
            } else {
                SoundPlayer.play();
                setIsPlaying(true);

                progressInterval.current = setInterval(async () => {
                    try {
                        const info = await SoundPlayer.getInfo();
                        setProgress(info.currentTime / info.duration);
                    } catch (e) {
                        console.log(e);
                    }
                }, 500);
            }
        } catch (e) {
            console.log("togglePlay error", e);
        }
    };

    const skipForward = async () => {
        try {
            const info = await SoundPlayer.getInfo();
            const newTime = Math.min(info.currentTime + 15, info.duration);
            SoundPlayer.seek(newTime);
            setProgress(newTime / info.duration);
        } catch (e) {
            console.log(e);
        }
    };

    const skipBackward = async () => {
        try {
            const info = await SoundPlayer.getInfo();
            const newTime = Math.max(info.currentTime - 15, 0);
            SoundPlayer.seek(newTime);
            setProgress(newTime / info.duration);
        } catch (e) {
            console.log(e);
        }
    };

    const onSliderChange = async (value: number) => {
        try {
            const info = await SoundPlayer.getInfo();
            const seekTime = value * info.duration;
            SoundPlayer.seek(seekTime);
            setProgress(value);
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <AppView style={[styles.container, { backgroundColor: theme.appBackground1, paddingTop: insets.top, paddingBottom: screenHeight * 0.12 }]}>
            <CommonHeaderNewsContents type={'wellness'} />
            <ScrollView contentContainerStyle={styles.scroll}>
                <AppText style={styles.title}>WELLNESS3.0 Podcast</AppText>

                <View style={styles.episode}>
                    <View style={styles.actionsInline}>
                        <TouchableOpacity
                            onPress={() => handleToggleFavourite()}
                            style={styles.inlineIcon}
                            accessibilityRole="button"
                            accessibilityLabel={'Add to favorites'}>
                            <Favourite fill={!isFavourite ? theme.level4 : Colors.red1} width={20} height={20} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => onShare(episode)}
                            style={styles.inlineIcon}
                            accessibilityRole="button"
                            accessibilityLabel="Share">
                            <ArrowShare fill={theme.level4} width={20} height={20} />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.highlight}>{episode?.title}</Text>
                    <Text style={[styles.date, { color: theme.text }]}>
                        {formatThreeDividerDate(episode?.created_date)}
                    </Text>
                    <Text style={styles.description}>{episode?.details}</Text>
                </View>

                <View style={styles.waveform}>
                    {waveform.map((height, i) => (
                        <View key={i} style={[styles.bar, { height }]} />
                    ))}
                </View>

                <Slider
                    style={styles.slider}
                    value={progress}
                    minimumValue={0}
                    maximumValue={1}
                    onValueChange={onSliderChange}
                    minimumTrackTintColor={Colors.red1}
                    maximumTrackTintColor={Colors.gray12}
                    thumbTintColor={Colors.red1}
                />

                <View style={styles.controls}>
                    <TouchableOpacity onPress={skipBackward}>
                        <AppIcons type="Ionicons" name="play-skip-back" size={32} color={Colors.red1} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.playButton} onPress={togglePlay}>
                        <AppIcons
                            type="Ionicons"
                            name={isPlaying ? "pause" : "play"}
                            size={25}
                            color={theme.appBackground}
                        />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={skipForward}>
                        <AppIcons type="Ionicons" name="play-skip-forward" size={32} color={Colors.red1} />
                    </TouchableOpacity>
                </View>
                <AppLoader visible={isLoading} />
            </ScrollView>
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scroll: { paddingHorizontal: moderateScale(12) },
    title: {
        fontSize: moderateScale(20),
        textAlign: "center",
        marginTop: moderateScale(20),
        fontFamily: Fonts.SyneBold,
    },
    episode: { marginVertical: moderateScale(70) },
    highlight: {
        color: Colors.red1,
        fontFamily: Fonts.SyneBold,
        textAlign: "left",
        fontSize: moderateScale(16),
        letterSpacing: 0.5,
    },
    date: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
        marginTop: moderateScale(6),
        marginBottom: moderateScale(20),
        textAlign: "left",
    },
    description: {
        color: Colors.black6,
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitRegular,
        textAlign: "left",
        letterSpacing: 0.3,
    },
    waveform: {
        maxHeight: "25%",
        minHeight: "8%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: moderateScale(30),
    },
    bar: {
        width: moderateScale(4),
        backgroundColor: Colors.red1,
        marginHorizontal: moderateScale(2),
        borderRadius: moderateScale(2),
    },
    slider: {
        width: "100%",
        marginTop: moderateScale(50),
        marginBottom: moderateScale(5),
    },
    controls: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        width: "60%",
        alignSelf: "center",
    },
    playButton: {
        backgroundColor: Colors.red1,
        width: moderateScale(50),
        height: moderateScale(50),
        borderRadius: moderateScale(50),
        justifyContent: "center",
        alignItems: "center",
        shadowColor: Colors.red1,
        shadowOpacity: 0.6,
        shadowRadius: moderateScale(6),
    },
    actionsInline: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: moderateScale(12),
    },
    inlineIcon: {
        padding: moderateScale(4),
    },
});
