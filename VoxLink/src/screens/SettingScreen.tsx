import React, { useContext } from "react";
import { Text, TouchableOpacity, View, ScrollView, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemeOption, useTheme } from "../theme/ThemeProvider";
import { StatusBar } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useLayoutEffect, useState } from "react";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStack } from "../../App";
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from "../components/AuthProvider";

const themeOptions: ThemeOption[] = ["light", "dark", "system"];
type SettingScreenProp = NativeStackNavigationProp<RootStack, "SettingScreen">;

interface SettingItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  showSwitch?: boolean;
  value?: boolean;
  onValueChange?: (value: boolean) => void;
}

export default function SettingScreen() {
  const { preference, applied, setPreference } = useTheme();
  const navigation = useNavigation<SettingScreenProp>();

  const [notifications, setNotifications] = useState<boolean>(true);
  const [biometric, setBiometric] = useState<boolean>(false);
  const [autoDownload, setAutoDownload] = useState<boolean>(true);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: "Settings",
      headerStyle: {
        backgroundColor: applied === "dark" ? "#0f172a" : "white",
      },
      headerTintColor: applied === "dark" ? "white" : "black",
    });
  }, [navigation, applied]);

  const SettingItem = ({
    icon,
    title,
    subtitle,
    onPress,
    showSwitch = false,
    value = false,
    onValueChange
  }: SettingItemProps) => (
    <TouchableOpacity
      className="flex-row items-center justify-between py-4 px-2 border-b border-gray-200 dark:border-gray-700"
      onPress={onPress}
      disabled={showSwitch}
    >
      <View className="flex-row items-center flex-1">
        <View className={`w-10 h-10 rounded-lg items-center justify-center mr-4 ${applied === "dark" ? "bg-slate-700" : "bg-gray-100"
          }`}>
          <Ionicons
            name={icon as any}
            size={22}
            color={applied === "dark" ? "#60a5fa" : "#3b82f6"}
          />
        </View>
        <View className="flex-1">
          <Text className="text-lg font-semibold text-gray-900 dark:text-white">
            {title}
          </Text>
          {subtitle && (
            <Text className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {showSwitch ? (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: "#d1d5db", true: "#60a5fa" }}
          thumbColor={value ? "#3b82f6" : "#f3f4f6"}
        />
      ) : (
        <Ionicons
          name="chevron-forward"
          size={20}
          color={applied === "dark" ? "#9ca3af" : "#6b7280"}
        />
      )}
    </TouchableOpacity>
  );
  const auth = useContext(AuthContext);

  return (
    <SafeAreaView className="flex-1" edges={["right", "bottom", "left"]}>
      <StatusBar
        barStyle={applied === "dark" ? "light-content" : "dark-content"}
        backgroundColor={applied === "dark" ? "#0f172a" : "white"}
      />

      <ScrollView
        className="flex-1 bg-gray-50 dark:bg-slate-900"
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-white dark:bg-slate-800 rounded-2xl mx-4 mt-4 p-4 shadow-sm">
          <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Appearance
          </Text>

          <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Theme Preference
          </Text>

          <View className="flex-row gap-2 mb-2">
            {themeOptions.map((option) => (
              <TouchableOpacity
                key={option}
                className={`flex-1 py-3 px-4 rounded-xl items-center justify-center ${preference === option
                  ? "bg-blue-500"
                  : applied === "dark"
                    ? "bg-slate-700"
                    : "bg-gray-100"
                  }`}
                onPress={() => setPreference(option)}
              >
                <Text
                  className={`text-center font-semibold ${preference === option
                    ? "text-white"
                    : applied === "dark"
                      ? "text-gray-300"
                      : "text-gray-700"
                    }`}
                >
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            Current theme: {applied}
          </Text>
        </View>

        <View className="bg-white dark:bg-slate-800 rounded-2xl mx-4 mt-4 shadow-sm">
          <Text className="text-lg font-bold text-gray-900 dark:text-white p-4 border-b border-gray-200 dark:border-gray-700">
            Account
          </Text>

          <SettingItem
            icon="person-outline"
            title="Edit Profile"
            subtitle="Update your personal information"
            onPress={() => { }}
          />

          <SettingItem
            icon="lock-closed-outline"
            title="Log Out"
            subtitle="Log out from your device"
            onPress={() => {
              if (auth) auth.signOut();
            }}
          />

          <SettingItem
            icon="notifications-outline"
            title="Push Notifications"
            subtitle="Control your notification preferences"
            showSwitch
            value={notifications}
            onValueChange={setNotifications}
          />
        </View>

        <View className="bg-white dark:bg-slate-800 rounded-2xl mx-4 mt-4 shadow-sm">
          <Text className="text-lg font-bold text-gray-900 dark:text-white p-4 border-b border-gray-200 dark:border-gray-700">
            Chat Settings
          </Text>

          <SettingItem
            icon="chatbubble-outline"
            title="Chat Background"
            subtitle="Customize your chat wallpaper"
            onPress={() => { }}
          />

          <SettingItem
            icon="download-outline"
            title="Auto-download Media"
            subtitle="Automatically save photos and videos"
            showSwitch
            value={autoDownload}
            onValueChange={setAutoDownload}
          />

          <SettingItem
            icon="eye-outline"
            title="Read Receipts"
            subtitle="Show when messages are read"
            showSwitch
            value={true}
            onValueChange={() => { }}
          />
        </View>

        <View className="bg-white dark:bg-slate-800 rounded-2xl mx-4 mt-4 shadow-sm">
          <Text className="text-lg font-bold text-gray-900 dark:text-white p-4 border-b border-gray-200 dark:border-gray-700">
            Security
          </Text>

          <SettingItem
            icon="finger-print-outline"
            title="Biometric Lock"
            subtitle="Use fingerprint or face ID"
            showSwitch
            value={biometric}
            onValueChange={setBiometric}
          />

          <SettingItem
            icon="key-outline"
            title="Two-Factor Authentication"
            subtitle="Add an extra layer of security"
            onPress={() => { }}
          />

          <SettingItem
            icon="shield-checkmark-outline"
            title="App Lock"
            subtitle="Require PIN to open app"
            onPress={() => { }}
          />
        </View>

        <View className="bg-white dark:bg-slate-800 rounded-2xl mx-4 mt-4 mb-6 shadow-sm">
          <Text className="text-lg font-bold text-gray-900 dark:text-white p-4 border-b border-gray-200 dark:border-gray-700">
            Support
          </Text>

          <SettingItem
            icon="help-circle-outline"
            title="Help & Support"
            subtitle="Get help with the app"
            onPress={() => { }}
          />

          <SettingItem
            icon="information-circle-outline"
            title="About"
            subtitle="App version and information"
            onPress={() => { }}
          />

          <SettingItem
            icon="log-out-outline"
            title="Log Out"
            subtitle="Sign out of your account"
            onPress={() => { }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}