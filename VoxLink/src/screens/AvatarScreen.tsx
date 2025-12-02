import React, { useContext, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    ScrollView,
    ActivityIndicator
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useUserRegistration } from '../components/UserContext';
import { ALERT_TYPE, AlertNotificationRoot, Toast } from 'react-native-alert-notification';
import { createNewAccount } from '../api/UserService';
import { validateFirstName, validateLastName, validateProfileImage } from '../util/Validation';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStack } from '../../App';
import { AuthContext } from '../components/AuthProvider';

type AvatarScreenProps = NativeStackNavigationProp<RootStack, "AvatarScreen">

export default function ProfileSetupScreen() {
    const navigation = useNavigation<AvatarScreenProps>();
    const [loading, setLoading] = useState(false);
    const { userData, setUserData } = useUserRegistration();

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1
        });

        if (!result.canceled) {
            setUserData((previous) => ({
                ...previous,
                profileImage: result.assets[0].uri,
            }));
        }
    }

    const handleContinue = async () => {
        const firstNameError = validateFirstName(userData.firstName);
        const lastNameError = validateLastName(userData.lastName);
        const hasProfileImage = validateProfileImage(userData.profileImage ? { uri: userData.profileImage } : null);

        console.log(userData)
        if (hasProfileImage) {
            Toast.show({
                type: ALERT_TYPE.WARNING,
                title: "Warning",
                textBody: "Please select a profile image"
            });
            return;
        }
        if (firstNameError) {
            Toast.show({
                type: ALERT_TYPE.WARNING,
                title: "Warning",
                textBody: firstNameError
            });
            return;
        }

        if (lastNameError) {
            Toast.show({
                type: ALERT_TYPE.WARNING,
                title: "Warning",
                textBody: lastNameError
            });
            return;
        }
        try {
            setLoading(true);
            const response = await createNewAccount(userData);
            if (response.status) {
                const id = response.userId;
                if (auth) {
                    await auth.signUp(String(id));
                }

                navigation.navigate("VerificationScreen");

            } else {
                Toast.show({
                    type: ALERT_TYPE.WARNING,
                    title: "Warning",
                    textBody: "Failed to create account. Please try again.",
                });
            }
        } catch (error) {
            console.log('API Error:', error);
            Toast.show({
                type: ALERT_TYPE.DANGER,
                title: "Error",
                textBody: "An error occurred. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    const auth = useContext(AuthContext);

    return (
        <AlertNotificationRoot>
            <ScrollView
                contentContainerStyle={{ flexGrow: 1 }}
                showsVerticalScrollIndicator={false}
                className="flex-1 bg-white"
            >
                <View className="flex-1 bg-white px-8 justify-center">

                    
                    <View className="items-center mb-12">
                        <Image source={require("../../assets/logo.png")} style={{ height: 100, width: 150 }} />
                        <Text className="text-3xl font-bold text-gray-800 mt-2">Complete Your Profile</Text>
                        <Text className="text-gray-500 text-center mt-3 text-base">
                            Add your name and photo so friends can recognize you
                        </Text>
                    </View>

                    <View className="items-center mb-10">
                        <TouchableOpacity className="relative" onPress={pickImage}>
                            <View className="w-32 h-32 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 items-center justify-center overflow-hidden">
                                {userData.profileImage ? (
                                    <Image
                                        source={{ uri: userData.profileImage }}
                                        className="w-full h-full rounded-full"
                                        resizeMode="cover"
                                    />
                                ) : (
                                    <Text className="text-4xl text-gray-400">👤</Text>
                                )}
                            </View>
                            <View className="absolute bottom-2 right-2 w-10 h-10 bg-blue-500 rounded-full border-4 border-white items-center justify-center">
                                <Text className="text-white text-lg font-bold">+</Text>
                            </View>
                        </TouchableOpacity>
                        <Text className="text-gray-600 mt-4 text-center">
                            {userData.profileImage ? 'Tap to change photo' : 'Add profile photo'}
                        </Text>
                    </View>

                    <View className="space-y-6">
                        <View>
                            <Text className="text-sm font-medium text-gray-700 mb-3">First Name</Text>
                            <TextInput
                                className="border-b-2 bg-gray-50 border-sky-500 rounded-xl px-5 py-4 text-base"
                                placeholder="Enter your first name"
                                placeholderTextColor="#9CA3AF"
                                value={userData.firstName}
                                onChangeText={(text) => {
                                    setUserData((previous) => ({
                                        ...previous,
                                        firstName: text,
                                    }));
                                }}
                            />
                        </View>

                        <View>
                            <Text className="text-sm font-medium text-gray-700 mb-3">Last Name</Text>
                            <TextInput
                                className="border-b-2 bg-gray-50 border-sky-500 rounded-xl px-5 py-4 text-base"
                                placeholder="Enter your last name"
                                placeholderTextColor="#9CA3AF"
                                value={userData.lastName}
                                onChangeText={(text) => {
                                    setUserData((previous) => ({
                                        ...previous,
                                        lastName: text,
                                    }));
                                }}
                            />
                        </View>

                        <TouchableOpacity
                            className="bg-blue-500 py-4 rounded-xl shadow-lg shadow-blue-200 mt-2"
                            activeOpacity={0.9}
                            disabled={loading}
                            onPress={handleContinue}
                        >
                            {loading ? (
                                <ActivityIndicator size={'large'} color={"white"} />
                            ) : (
                                <Text className="text-white text-center text-lg font-semibold">
                                    Complete Profile
                                </Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity className="py-4 rounded-xl mt-2">
                            <Text className="text-gray-500 text-center text-base font-medium">
                                Skip for now
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </AlertNotificationRoot>
    );
}