import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Alert,
    StatusBar,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStack } from '../../App';
import { useNavigation } from '@react-navigation/native';
import { useWebSocket } from '../socket/WebSocketProvider';

type EmailVerificationScreenProps = NativeStackNavigationProp<RootStack, "VerificationScreen">;

export default function VerificationScreen() {
    const navigation = useNavigation<EmailVerificationScreenProps>();
    const { sendMessage } = useWebSocket();
    
    const [email, setEmail] = useState('');
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const inputRefs = useRef<Array<TextInput | null>>([]);

    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    const handleSendCode = () => {
        if (!email) {
            Alert.alert('Error', 'Please enter your email address');
            return;
        }

        setLoading(true);
        sendMessage({
            type: "send_verification_code",
            email: email
        });

        setCountdown(60); 
        setLoading(false);
    };

    const handleVerifyCode = () => {
        const verificationCode = code.join('');
        if (verificationCode.length !== 6) {
            Alert.alert('Error', 'Please enter the 6-digit code');
            return;
        }

        setLoading(true);
        sendMessage({
            type: "verify_email_code",
            email: email,
            code: verificationCode
        });

    };

    const handleCodeChange = (text: string, index: number) => {
        const newCode = [...code];
        newCode[index] = text;
        setCode(newCode);

        if (text && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }

        if (index === 5 && text) {
            handleVerifyCode();
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
            
            <View className="bg-white px-6 py-4 border-b border-gray-200">
                <TouchableOpacity 
                    onPress={() => navigation.goBack()}
                    className="absolute left-6 top-4 z-10"
                >
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text className="text-2xl font-bold text-center text-sky-800">Verify Email</Text>
            </View>

            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <View className="flex-1 px-6 py-8">
                    <View className="mb-8">
                        <Text className="text-lg font-semibold text-gray-800 mb-2">Email Address</Text>
                        <TextInput
                            className="bg-gray-100 rounded-xl px-4 py-4 text-gray-800 text-lg border-2 border-gray-200"
                            placeholder="Enter your email"
                            placeholderTextColor="#9CA3AF"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    <View className="mb-8">
                        <Text className="text-lg font-semibold text-gray-800 mb-4">Verification Code</Text>
                        <View className="flex-row justify-between">
                            {code.map((digit, index) => (
                                <TextInput
                                    key={index}
                                    className="w-12 h-12 bg-gray-100 rounded-xl text-center text-xl font-bold border-2 border-gray-300"
                                    value={digit}
                                    onChangeText={(text) => handleCodeChange(text, index)}
                                    onKeyPress={(e) => handleKeyPress(e, index)}
                                    keyboardType="number-pad"
                                    maxLength={1}
                                    selectTextOnFocus
                                />
                            ))}
                        </View>
                        <Text className="text-gray-500 text-sm mt-2 text-center">
                            Enter the 6-digit code sent to your email
                        </Text>
                    </View>

                    <View className="space-y-4">
                        <TouchableOpacity
                            className={`bg-blue-500 rounded-xl py-4 ${loading ? 'opacity-50' : ''}`}
                            onPress={handleVerifyCode}
                            disabled={loading || code.join('').length !== 6}
                        >
                            <Text className="text-white text-center text-lg font-semibold">
                                {loading ? 'Verifying...' : 'Verify Email'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            className={`border-2 border-blue-500 rounded-xl py-4 ${countdown > 0 ? 'opacity-50' : ''}`}
                            onPress={handleSendCode}
                            disabled={countdown > 0 || !email}
                        >
                            <Text className={`text-center text-lg font-semibold ${countdown > 0 ? 'text-gray-500' : 'text-blue-500'}`}>
                                {countdown > 0 ? `Resend in ${countdown}s` : 'Send Verification Code'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View className="mt-8 p-4 bg-blue-50 rounded-xl">
                        <Text className="text-blue-800 text-sm text-center">
                            📧 Check your email inbox and spam folder for the verification code
                        </Text>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}