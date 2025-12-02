import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    ScrollView,
    StatusBar,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { AntDesign, Ionicons } from '@expo/vector-icons';
import CountryPicker, { Country, CountryCode } from "react-native-country-picker-modal";
import { useUserRegistration } from '../components/UserContext';
import * as ImagePicker from 'expo-image-picker';
import { ALERT_TYPE, Toast } from 'react-native-alert-notification';
import { useSendNewContact } from '../socket/UseSendNewContact';
import { validateCountryCode, validateFirstName, validateLastName, validatePhoneNo, validateProfileImage } from '../util/Validation';

interface ContactForm {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    company: string;
    notes: string;
}

interface FocusState {
    firstName: boolean;
    lastName: boolean;
    phone: boolean;
    email: boolean;
    company: boolean;
    notes: boolean;
}

export default function NewContactScreen() {
    const [countryCode, setCountryCode] = useState<CountryCode>("LK"); 
    const [country, setCountry] = useState<Country | null>(null);
    const [show, setShow] = useState<boolean>(false);
    const [callingCode, setCallingCode] = useState("+94");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [phoneNo, setPhoneNo] = useState("");
    const [email, setEmail] = useState("");

    const { userData, setUserData } = useUserRegistration();

    const newContact = useSendNewContact();
    const sendNewContact = newContact.sendNewContact;
    const responseText = newContact.responseText;

    const sendData = () => {
        sendNewContact({
            id: 0,
            firstName: firstName,
            lastName: lastName,
            countryCode: callingCode,
            contactNo: phoneNo,
            createdAt: "",
            updatedAt: "",
            status: "",
            email:"",
        });
        setFirstName("");
        setLastName("");
        setCallingCode("+94");
        setPhoneNo("");
        setEmail("");
    };

    const handleContinue = async () => {
        const firstNameValid = validateFirstName(firstName);
        const lastNameValid = validateLastName(lastName);
        const countryCodeValid = validateCountryCode(callingCode);
        const phoneNoValid = validatePhoneNo(phoneNo);

        console.log(userData)
        if (firstNameValid) {
            Toast.show({
                type: ALERT_TYPE.WARNING,
                title: "Warning",
                textBody: firstNameValid,
            });
        } else if (lastNameValid) {
            Toast.show({
                type: ALERT_TYPE.WARNING,
                title: "Warning",
                textBody: lastNameValid,
            });
        } else if (countryCodeValid) {
            Toast.show({
                type: ALERT_TYPE.WARNING,
                title: "Warning",
                textBody: countryCodeValid,
            });
        } else if (phoneNoValid) {
            Toast.show({
                type: ALERT_TYPE.WARNING,
                title: "Warning",
                textBody: phoneNoValid,
            });
        } else {
            sendData();
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <StatusBar barStyle="dark-content" backgroundColor="white" />

            <View className="bg-white px-6 py-4 border-b mt-4 border-gray-200 shadow-sm">
                <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                        <TouchableOpacity className="mr-4">
                            <Ionicons name="arrow-back" size={24} color="#374151" />
                        </TouchableOpacity>
                        <Text className="text-2xl font-bold text-gray-900">New Contact</Text>
                    </View>
                    <TouchableOpacity>
                        <Text className="text-blue-500 text-base font-medium">Clear</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView
                    className="flex-1 bg-gray-50"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 20 }}
                >

                    <View className="bg-white mt-4">
                        <View className="px-6 py-4 border-b border-gray-200">
                            <Text className="text-lg font-semibold text-gray-800 mb-4">Personal Information</Text>

                            <View className="mb-6">
                                <Text className="text-sm font-medium text-gray-700 mb-2">First Name</Text>
                                <TextInput
                                    className="ustify-center bg-gray-50 items-center border-b-2 border-sky-500 flex-row h-14 my-2"
                                    placeholder="Enter first name"
                                    placeholderTextColor="#9CA3AF"
                                    value={firstName}
                                    onChangeText={(text) => setFirstName(text)}

                                />
                            </View>

                            <View className="mb-6">
                                <Text className="text-sm font-medium text-gray-700 mb-2">Last Name</Text>
                                <TextInput
                                    className="ustify-center bg-gray-50 items-center border-b-2 border-sky-500 flex-row h-14 my-2"
                                    placeholder="Enter last name"
                                    placeholderTextColor="#9CA3AF"
                                    value={lastName}
                                    onChangeText={(text) => setLastName(text)}
                                />
                            </View>

                            <View className=" justify-center bg-gray-50 items-center border-b-2 border-sky-500 flex-row h-14 my-2">
                                <CountryPicker countryCode={countryCode} withFilter withFlag withCountryNameButton withCallingCode visible={show}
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
                                    value={phoneNo}
                                    onChangeText={(text) => setPhoneNo(text)}
                                />
                            </View>

                            <View>
                                <Text className="text-sm font-medium text-gray-700 mb-2">Email</Text>
                                <TextInput
                                    className="ustify-center bg-gray-50 items-center border-b-2 border-sky-500 flex-row h-14 my-2"
                                    placeholder="Enter email address"
                                    placeholderTextColor="#9CA3AF"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={email}
                                    onChangeText={(text) => setEmail(text)}

                                />
                            </View>
                        </View>

                        <View className="px-6 py-6">
                            <TouchableOpacity className="bg-blue-500 py-4 rounded-xl shadow-lg shadow-blue-200"
                                onPress={handleContinue}
                            >
                                <Text className="text-white text-center text-lg font-semibold">
                                    Save Contact
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}