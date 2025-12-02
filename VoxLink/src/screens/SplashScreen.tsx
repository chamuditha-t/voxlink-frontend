import { Image, StatusBar, StyleSheet, Text, View } from "react-native";
import "../../global.css";
import CircleShape from "../components/CircleShape";
import { useEffect, useRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStack } from "../../App";
import { runOnJS } from "react-native-worklets";
import { useTheme } from "../theme/ThemeProvider";

type Props = NativeStackNavigationProp<RootStack, "SplashScreen">;

export default function SplashScreen() {

    const navigation = useNavigation<Props>();
    const opacity = useSharedValue(0);

    useEffect(() => {
        opacity.value = withTiming(1, { duration: 3000 });
        const timer = setTimeout(() => {
        }, 3000);

        return () => {
            clearTimeout(timer);
        };
    }, [navigation, opacity]);

    const animatedStyle = useAnimatedStyle(() => {
        return { opacity: opacity.value };
    });

    const {applied} = useTheme();

    const logo = applied === "dark"
    ? require("../../assets/logo.png")
    : require("../../assets/logo.png");

    return (

        <SafeAreaView className="flex-1 justify-center items-center bg-slate-50 dark:bg-slate-950">
            <StatusBar hidden={true} />
            <CircleShape
                width={200}
                height={200}
                className="bg-slate-900"
                borderRadius={999}
                topValue={-50}
                leftValue={-15}
            />
            <CircleShape
                width={160}
                height={160}
                borderRadius={999}
                className="bg-slate-900"
                topValue={-50}
                leftValue={90}
            />

            <Animated.View style={animatedStyle}>
                <Image
                    source={logo}
                    style={{ height: 150, width: 200 }}
                />
            </Animated.View>

            <Animated.View className="absolute bottom-10" style={animatedStyle}>
                <View style={styles.bottoContainer}>
                    <Text style={styles.companyname}>POWERED BY: {process.env.EXPO_PUBLIC_APP_OWNER}</Text>
                    <Text style={styles.appVersion}>VERSION: {process.env.EXPO_PUBLIC_APP_VERSION}</Text>
                </View>
            </Animated.View>

        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    companyname: {
        color: "#475569",
        fontWeight: "bold",
        fontSize: 12,
    },
    appVersion: {
        color: "#475569",
        fontWeight: "bold",
        fontSize: 10,
    },
    bottoContainer: {
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
    },
});
