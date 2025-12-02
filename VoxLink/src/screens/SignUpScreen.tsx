import React, { useState } from 'react';
import {
    View,
    TextInput,
    Text,
    TouchableOpacity,
    Alert,
    Image,
    ScrollView,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { ALERT_TYPE, AlertNotificationRoot, Toast } from "react-native-alert-notification";
import { validateCountryCode, validateEmail, validateFirstName, validateLastName, validatePhoneNo } from '../util/Validation';
import CountryPicker, { Country, CountryCode } from "react-native-country-picker-modal";
import { AntDesign } from '@expo/vector-icons';
import { useUserRegistration } from '../components/UserContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStack } from '../../App';
import { useNavigation } from '@react-navigation/native';

type SignUpProps = NativeStackNavigationProp<RootStack, "SignUpScreen">

export default function SignUpScreen() {
    const navigation = useNavigation<SignUpProps>();

    const [email, setEmail] = useState('');
    const [countryCode, setCountryCode] = useState<CountryCode>("LK");
    const [country, setCountry] = useState<Country | null>(null);
    const [show, setShow] = useState<boolean>(false);
    const [phone, setPhone] = useState('');
    const [callingCode, setCallingCode] = useState("+94");

    const { userData, setUserData } = useUserRegistration();

    const handleSignUp = () => {
        let validEmail = validateEmail(userData.email);
        const validCountryCode = validateCountryCode(countryCode);
        let validNumber = validatePhoneNo(userData.contactNo);

        if (validEmail) {
            Toast.show({
                type: ALERT_TYPE.WARNING,
                title: "Warning",
                textBody: validEmail,
            });
        } else if (validNumber) {
            Toast.show({
                type: ALERT_TYPE.WARNING,
                title: "Warning",
                textBody: validNumber,
            });
        } else {
            setUserData((previous) => ({
                ...previous,
                countryCode: country ? `+${country.callingCode}` : callingCode,
                contactNo: userData.contactNo,
            }));
            navigation.navigate("AvatarScreen");
        }
    };

    const navigateToSignIn = () => {
        navigation.navigate("SignInScreen");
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
                            <Text className="text-2xl font-bold text-gray-800 mt-2">Create Account</Text>
                            <Text className="text-gray-500 text-center ">
                                Join our community and get started
                            </Text>
                        </View>

                        <View className="space-y-6">
                            <View>
                                <Text className="text-sm font-medium text-gray-700 mb-3">Email Address</Text>
                                <TextInput
                                    className={"border-b-2 bg-gray-50 border-sky-500 rounded-xl px-5 py-4 text-base"}
                                    placeholder="Enter your email"
                                    placeholderTextColor="#9CA3AF"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={userData.email}
                                    onChangeText={(text) => {
                                        setUserData((previous) => ({
                                            ...previous,
                                            email: text,
                                        }));
                                    }}
                                />
                            </View>
                            <View>
                                <Text className="text-sm font-medium text-gray-700 mb-3">Phone Number</Text>

                                <View className=" justify-center bg-gray-50 items-center border-b-2 border-sky-500 flex-row h-14 my-2">
                                    <CountryPicker countryCode={countryCode}
                                        withFilter
                                        withFlag
                                        withCallingCode
                                        withCountryNameButton={false}
                                        visible={show}
                                        onClose={() => {
                                            setShow(false);
                                        }}
                                        onSelect={(c) => {
                                            setCountryCode(c.cca2);
                                            setCountry(c);
                                            setShow(false);
                                        }}
                                    />
                                    <AntDesign
                                        name="caret-down"
                                        size={18}
                                        color="black"
                                        style={{ marginTop: 5 }}
                                    />
                                    <TextInput
                                        className={"rounded-xl px-5 py-4 text-base"}
                                        placeholder="Enter your phone number"
                                        placeholderTextColor="#9CA3AF"
                                        keyboardType="phone-pad"
                                        value={userData.contactNo}
                                        onChangeText={(text) => {
                                            setUserData((previous) => ({
                                                ...previous,
                                                contactNo: text,
                                            }));
                                        }}
                                    />
                                </View>
                            </View>

                            <TouchableOpacity
                                className="bg-blue-500 py-4 rounded-xl shadow-lg shadow-blue-200 mt-2"
                                activeOpacity={0.9}
                                onPress={handleSignUp}
                            >
                                <Text className="text-white text-center text-lg font-semibold">
                                    Create Account
                                </Text>
                            </TouchableOpacity>

                            <View className="flex-row justify-center items-center mt-6">
                                <Text className="text-gray-600 text-base">
                                    Already have an account?
                                </Text>
                                <TouchableOpacity
                                    onPress={navigateToSignIn}
                                    className="ml-2"
                                >
                                    <Text className="text-blue-500 text-base font-semibold">
                                        Sign In
                                    </Text>
                                </TouchableOpacity>
                            </View>

                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </AlertNotificationRoot>
    );
};