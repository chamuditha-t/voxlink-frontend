import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    FlatList,
    StatusBar,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStack } from '../../App';
import { useGroupChat } from '../socket/useGroupChat';


type GroupChatScreenProps = NativeStackNavigationProp<RootStack, "GroupChatScreen">;
type GroupChatRouteProp = RouteProp<RootStack, "GroupChatScreen">;

interface GroupMessage {
    id: string;
    message: string;
    timestamp: string;
    senderId: number;
    senderName: string;
    senderProfileImage?: string;
    type: 'text' | 'image' | 'file';
}

export default function GroupChatScreen() {
    const navigation = useNavigation<GroupChatScreenProps>();
    const route = useRoute<GroupChatRouteProp>();

    const { groupId, groupName, profileImage } = route.params || {
        groupId: '',
        groupName: 'Unknown Group',
        profileImage: undefined
    };

    const [newMessage, setNewMessage] = useState('');
    const flatListRef = useRef<FlatList>(null);

    const { messages, loading, sendGroupMessage } = useGroupChat(groupId);

    const sendMessage = () => {
        if (!newMessage.trim()) return;

        sendGroupMessage(newMessage.trim());
        setNewMessage('');

        setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
    };

    const formatMessageTime = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const isSameSender = (currentMessage: GroupMessage, previousMessage: GroupMessage | undefined) => {
        if (!previousMessage) return false;
        return currentMessage.senderId === previousMessage.senderId;
    };

    const getAvatarUrl = (message: GroupMessage) => {
        if (message.senderProfileImage) {
            return { uri: message.senderProfileImage };
        }
        const firstName = message.senderName.split(' ')[0] || 'U';
        const lastName = message.senderName.split(' ')[1] || 'S';
        return {
            uri: `https://ui-avatars.com/api/?name=${firstName}+${lastName}&background=random&color=fff&size=150`
        };
    };

    const renderMessage = ({ item, index }: { item: GroupMessage; index: number }) => {
        const previousMessage = messages[index - 1];
        const showAvatar = !isSameSender(item, previousMessage);
        const isCurrentUser = item.senderId === 16; 

        return (
            <View className={`flex-row mx-4 my-1 ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
               
                {!isCurrentUser && showAvatar && (
                    <Image
                        source={getAvatarUrl(item)}
                        className="w-8 h-8 rounded-full mr-2"
                    />
                )}
                
                {!isCurrentUser && !showAvatar && (
                    <View className="w-8 mr-2" />
                )}
                <View className={`max-w-[80%] ${isCurrentUser ? 'bg-blue-500' : 'bg-gray-200'} rounded-2xl px-4 py-2`}>
        
                    {!isCurrentUser && showAvatar && (
                        <Text className="text-xs font-semibold text-gray-700 mb-1">
                            {item.senderName}
                        </Text>
                    )}
                    
                    <Text className={`text-base ${isCurrentUser ? 'text-white' : 'text-gray-800'}`}>
                        {item.message}
                    </Text>
                    
                    <Text className={`text-xs mt-1 ${isCurrentUser ? 'text-blue-200' : 'text-gray-500'}`}>
                        {formatMessageTime(item.timestamp)}
                    </Text>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />

            <View className="bg-white px-4 py-3 mt-4 border-b border-gray-200 flex-row items-center">
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    className="mr-3"
                >
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>

                <Image
                    source={profileImage ? { uri: profileImage } : { uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(groupName)}&background=random&color=fff&size=150` }}
                    className="w-10 h-10 rounded-full"
                />

                <View className="ml-3 flex-1">
                    <Text className="text-lg font-semibold text-gray-800">{groupName}</Text>
                    <Text className="text-sm text-gray-500">Online • 5 members</Text>
                </View>

                <TouchableOpacity className="ml-2">
                    <Ionicons name="call-outline" size={24} color="#000" />
                </TouchableOpacity>

                <TouchableOpacity className="ml-4">
                    <Ionicons name="ellipsis-vertical" size={24} color="#000" />
                </TouchableOpacity>
            </View>

            {loading ? (
                <View className="flex-1 justify-center items-center">
                    <Text className="text-gray-500">Loading messages...</Text>
                </View>
            ) : (
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={(item) => item.id}
                    className="flex-1"
                    contentContainerStyle={{ paddingVertical: 10 }}
                    showsVerticalScrollIndicator={false}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                />
            )}

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="bg-white border-t border-gray-200 px-4 py-3"
            >
                <View className="flex-row items-center">
                    <TouchableOpacity className="mr-3">
                        <Ionicons name="add-circle-outline" size={28} color="#6b7280" />
                    </TouchableOpacity>

                    <TextInput
                        className="flex-1 bg-gray-100 rounded-full px-4 py-3 text-gray-800"
                        placeholder="Type a message..."
                        placeholderTextColor="#9CA3AF"
                        value={newMessage}
                        onChangeText={setNewMessage}
                        multiline
                        maxLength={500}
                    />

                    <TouchableOpacity className="ml-3">
                        <Ionicons name="camera-outline" size={28} color="#6b7280" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        className="ml-3 bg-blue-500 rounded-full w-12 h-12 items-center justify-center"
                        onPress={sendMessage}
                        disabled={!newMessage.trim()}
                    >
                        <Ionicons
                            name="send"
                            size={20}
                            color={newMessage.trim() ? "white" : "#9CA3AF"}
                        />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}