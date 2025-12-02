import React, { useState } from 'react';
import {
    View,
    TextInput,
    Text,
    TouchableOpacity,
    Image,
    ScrollView,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { ALERT_TYPE, AlertNotificationRoot, Toast } from "react-native-alert-notification";
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStack } from '../../App';
import CountryPicker, { Country, CountryCode } from "react-native-country-picker-modal";
import { AntDesign } from '@expo/vector-icons';
import { validatePhoneNo } from '../util/Validation';

type SignInProps = NativeStackNavigationProp<RootStack, "SignInScreen">;

export default function SignInScreen() {
    const navigation = useNavigation<SignInProps>();
    const [phoneNumber, setPhoneNumber] = useState('');
    const [password, setPassword] = useState('');

    const [countryCode, setCountryCode] = useState<CountryCode>("LK");
    const [country, setCountry] = useState<Country | null>(null);
    const [showCountryPicker, setShowCountryPicker] = useState<boolean>(false);
    const [callingCode, setCallingCode] = useState("+94");

    const handleSignIn = () => {
        const validNumber = validatePhoneNo(phoneNumber);

        if (validNumber) {
            Toast.show({
                type: ALERT_TYPE.WARNING,
                title: "Error",
                textBody: validNumber,
            });
            return;
        }

        if (!password) {
            Toast.show({
                type: ALERT_TYPE.WARNING,
                title: "Error",
                textBody: "Please enter your password",
            });
            return;
        }
        navigation.navigate("HomeScreen");
    };

    const navigateToSignUp = () => {
        navigation.navigate("SignUpScreen");
    };

    const onCountrySelect = (country: Country) => {
        setCountryCode(country.cca2);
        setCountry(country);
        setCallingCode(`+${country.callingCode}`);
        setShowCountryPicker(false);
    };

    return (
        <AlertNotificationRoot>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1 bg-white"
            >
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1 }}
                    showsVerticalScrollIndicator={false}
                >
                    <View className="flex-1 bg-white px-8 justify-center">
                        <View className="items-center mb-10">
                            <Image source={require("../../assets/logo.png")} style={{ height: 150, width: 200 }} />
                            <Text className="text-2xl font-bold text-gray-800 mt-2">Welcome Back</Text>
                            <Text className="text-gray-500 text-center">
                                Sign in to your account
                            </Text>
                        </View>

                        <View className="space-y-6">
                            <View>
                                <Text className="text-sm font-medium text-gray-700 mb-3">Phone Number</Text>
                                <View className="flex-row items-center bg-gray-50 border-b-2 border-sky-500 rounded-xl">
                                    <TouchableOpacity
                                        className="flex-row items-center px-4 py-4 border-r border-gray-300"
                                        onPress={() => setShowCountryPicker(true)}
                                    >
                                        <CountryPicker
                                            countryCode={countryCode}
                                            withFilter
                                            withFlag
                                            withCallingCode
                                            withCountryNameButton={false}
                                            visible={showCountryPicker}
                                            onClose={() => setShowCountryPicker(false)}
                                            onSelect={onCountrySelect}
                                            theme={{
                                                fontSize: 16,
                                            }}
                                        />
                                        <Text className="text-gray-700 ml-2 text-base">
                                            {callingCode}
                                        </Text>
                                        <AntDesign
                                            name="caret-down"
                                            size={18}
                                            color="black"
                                            style={{ marginTop: 5 }}
                                        />
                                    </TouchableOpacity>

                                    <TextInput
                                        className="flex-1 px-4 py-4 text-base"
                                        placeholder="Enter your phone number"
                                        placeholderTextColor="#9CA3AF"
                                        keyboardType="phone-pad"
                                        value={phoneNumber}
                                        onChangeText={setPhoneNumber}
                                    />
                                </View>
                            </View>

                            <TouchableOpacity
                                className="bg-blue-500 py-4 rounded-xl shadow-lg shadow-blue-200 mt-2"
                                activeOpacity={0.9}
                                onPress={handleSignIn}
                            >
                                <Text className="text-white text-center text-lg font-semibold">
                                    Sign In
                                </Text>
                            </TouchableOpacity>

                            <View className="flex-row justify-center items-center mt-6">
                                <Text className="text-gray-600 text-base">
                                    Don't have an account?
                                </Text>
                                <TouchableOpacity
                                    onPress={navigateToSignUp}
                                    className="ml-2"
                                >
                                    <Text className="text-blue-500 text-base font-semibold">
                                        Sign Up
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </AlertNotificationRoot>
    );
}