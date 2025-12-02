import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    FlatList,
    StatusBar,
    SafeAreaView,
    ListRenderItem,
    KeyboardAvoidingView,
    Platform,
    Alert
} from 'react-native';
import { Ionicons, MaterialIcons, Feather, FontAwesome5 } from '@expo/vector-icons';
import { useSendChat } from '../socket/UseSendChat';
import { useSingleChat } from '../socket/UseSingleChat';
import { Chat } from '../socket/Chat';
import { formatChatTime } from '../util/DateFormater';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStack } from '../../App';

type singleChatScreenProps = NativeStackScreenProps<RootStack, "SingleChatScreen">;

export default function ChatScreen({
    route,
    navigation,
}: singleChatScreenProps) {

    const { chatId, firendName, lastSeenTime, profileImage } = route.params;

    const [newMessage, setNewMessage] = useState<string>('');
    const [isTyping, setIsTyping] = useState<boolean>(false);
    const flatListRef = useRef<FlatList>(null);

    const singleChat = useSingleChat(chatId);
    const messages = singleChat.messages;
    const friend = singleChat.friend;

    const sendMessage = useSendChat();
    const [input, setInput] = useState("");

    useEffect(() => {
        if (flatListRef.current) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [messages]);

    const renderMessage = ({ item }: { item: Chat }) => {
        const isSent = item.from.id !== chatId; 

        return (
            <View className={`flex-row mb-4 px-4 ${isSent ? 'justify-end' : 'justify-start'}`}>
                <View className={`max-w-[80%] ${isSent ? 'items-end' : 'items-start'}`}>
                    <View
                        className={`rounded-2xl px-4 py-3 ${isSent
                            ? 'bg-blue-500 rounded-br-md'
                            : 'bg-gray-200 rounded-bl-md'
                            }`}
                    >
                        <Text
                            className={`text-base ${isSent ? 'text-white' : 'text-gray-800'
                                }`}
                        >
                            {item.message}
                        </Text>
                    </View>

                    <View className={`flex-row items-center mt-1 ${isSent ? 'justify-end' : 'justify-start'}`}>
                        <Text className="text-xs text-gray-500 mr-2">
                            {new Date(item.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                        {isSent && (
                            <Ionicons
                                name={
                                    item.status === "READ"
                                        ? "checkmark-done"
                                        : item.status === "DELIVERED"
                                            ? "checkmark-done"
                                            : "checkmark"
                                }
                                size={16}
                                color={
                                    item.status === "READ" ? "#0284c7" : "#6b7280"
                                }
                            />
                        )}
                    </View>
                </View>
            </View>
        );
    };

    const displayName = () => {
        if (!friend) return 'Unknown';

        const firstName = friend.firstName || '';
        const lastName = friend.lastName || '';

        return `${firstName} ${lastName}`.trim();
    };

    const handleSendChat = () => {
        if (!input.trim()) { return }
        sendMessage(chatId, input);
        setInput("");
    }

    return (
        <SafeAreaView className="flex-1 bg-white">
            <StatusBar barStyle="dark-content" backgroundColor="white" />

            <View className="bg-white px-4 py-3 border-b mt-5 border-gray-200 shadow-sm">
                <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center flex-1">
                        <TouchableOpacity className="mr-3"
                            onPress={() => {
                                if (navigation.canGoBack()) {
                                    navigation.goBack();
                                } else {
                                    navigation.navigate('HomeScreen');
                                }
                            }}
                        >
                            <Ionicons name="arrow-back" size={24} color="#374151" />
                        </TouchableOpacity>

                        <TouchableOpacity className="flex-row items-center flex-1">
                            <View className="relative">
                                <Image
                                    source={{ uri: profileImage }}
                                    className="w-10 h-10 rounded-full"
                                />
                            </View>

                            <View className="ml-3 flex-1">
                                <Text className="text-lg font-semibold text-gray-900">
                                    {displayName()}
                                </Text>
                                
                                <Text className="italic text-xs font-bold text-gray-500">
                                    {friend?.status === "ONLINE" ? "Online" : `Last seen at ${formatChatTime(friend?.updatedAt?.toString() ?? "")}`}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View className="flex-row items-center space-x-4 gap-2">
                        <TouchableOpacity>
                            <Ionicons name="videocam" size={24} color="#374151" />
                        </TouchableOpacity>
                        <TouchableOpacity>
                            <Ionicons name="call" size={20} color="#374151" />
                        </TouchableOpacity>
                        <TouchableOpacity>
                            <Ionicons name="ellipsis-vertical" size={20} color="#374151" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <View className="flex-1 bg-gray-50">
                    <View className="flex-row justify-center items-center my-4">
                        <View className="bg-gray-200 rounded-full px-3 py-1">
                            <Text className="text-xs text-gray-600 font-medium">
                                Today
                            </Text>
                        </View>
                    </View>

                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        renderItem={renderMessage}
                        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
                        showsVerticalScrollIndicator={false}
                        className="flex-1"
                        contentContainerStyle={{ paddingVertical: 10 }}
                        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
                    />

                    <View className="bg-white border-t border-gray-200 px-4 py-3">
                        <View className="flex-row items-center">
                            
                            <TouchableOpacity className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center mr-2">
                                <Ionicons name="add" size={20} color="#374151" />
                            </TouchableOpacity>

                            <TouchableOpacity className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center mr-2">
                                <Ionicons name="camera" size={20} color="#374151" />
                            </TouchableOpacity>

                            <View className="flex-1 bg-gray-100 rounded-2xl px-4 py-2 mx-2">
                                <TextInput
                                    placeholder="Type a message..."
                                    placeholderTextColor="#9CA3AF"
                                    className="text-gray-800 text-base"
                                    value={input}
                                    onChangeText={(text) => setInput(text)}
                                    multiline
                                    maxLength={500}
                                />
                            </View>

                            <TouchableOpacity
                                disabled={input.trim() === ''}
                                className={`w-10 h-10 rounded-full items-center justify-center ${input.trim() === '' ? 'bg-gray-300' : 'bg-blue-500'
                                    }`}

                                onPress={handleSendChat}
                            >
                                <Ionicons
                                    name="send"
                                    size={18}
                                    color={input.trim() === '' ? "#9CA3AF" : "white"}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}