import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    Image,
    ScrollView,
    StatusBar,
    Alert,
    ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useUserList } from '../socket/UseUserList';
import { useWebSocket } from '../socket/WebSocketProvider';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStack } from '../../App';

type NewGroupScreenProp = NativeStackNavigationProp<RootStack, "NewGroupScreen">;

export default function CreateGroupScreen() {
    const navigation = useNavigation<NewGroupScreenProp>();
    const [groupName, setGroupName] = useState('');
    const [selectedFriends, setSelectedFriends] = useState<number[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    
    const isMountedRef = useRef(true);

    const users = useUserList();
    const { socket, sendMessage, isConnected } = useWebSocket();

    useEffect(() => {
        isMountedRef.current = true;
        
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    useEffect(() => {
        if (!socket) {
            console.log(' No socket available');
            return;
        }

        console.log(' Setting up group creation listener...');

        const onMessage = (event: MessageEvent) => {
            if (!isMountedRef.current) {
                console.log(' Component unmounted, ignoring message');
                return;
            }

            try {
                const response = JSON.parse(event.data);
                console.log(' Backend response:', response);

                if (response.type === "group_created") {
                    console.log(' Group created successfully!');
                    setIsCreating(false);

                    Alert.alert(
                        "🎉 Group Created Successfully!",
                        `"${response.payload.name}" has been created with ${response.payload.memberCount} members.`,
                        [
                            {
                                text: "OK",
                                onPress: () => {
                                    console.log(' Navigating to HomeScreen...');
                                    navigation.navigate('HomeScreen');
                                }
                            }
                        ]
                    );
                }

                if (response.type === "group_creation_failed") {
                    console.log(' Group creation failed');
                    setIsCreating(false);
                    Alert.alert(
                        "Group Creation Failed",
                        response.payload?.message || "Failed to create group. Please try again.",
                        [{ text: "OK" }]
                    );
                }
            } catch (error) {
                console.log(' Error parsing message:', error);
            }
        };

        socket.addEventListener('message', onMessage);

        return () => {
            console.log(' Removing message listener');
            socket.removeEventListener('message', onMessage);
        };
    }, [socket, navigation]);

    const handleCreateGroup = () => {
        if (!socket) {
            Alert.alert(
                "Connection Error",
                "WebSocket not available. Please try again.",
                [{ text: "OK" }]
            );
            return;
        }

        if (socket.readyState !== WebSocket.OPEN) {
            Alert.alert(
                "Connection Error",
                "WebSocket not connected. Current state: " + socket.readyState,
                [{ text: "OK" }]
            );
            return;
        }

        if (!groupName.trim()) {
            Alert.alert('Error', 'Please enter a group name');
            return;
        }

        if (selectedFriends.length === 0) {
            Alert.alert('Error', 'Please select at least one member');
            return;
        }

        setIsCreating(true);

        const groupData = {
            type: "create_group",
            payload: {
                name: groupName.trim(),
                members: selectedFriends
            }
        };

        console.log(' Sending group creation request:', groupData);
        
        try {
            sendMessage(groupData);
            console.log(' Message sent successfully');
            
            setTimeout(() => {
                if (isMountedRef.current && isCreating) {
                    console.log('⏰ Timeout - no response received');
                    setIsCreating(false);
                    Alert.alert(
                        "Timeout",
                        "No response from server. Please check your connection and try again.",
                        [{ text: "OK" }]
                    );
                }
            }, 10000); 
            
        } catch (error) {
            console.log('❌ Error sending message:', error);
            setIsCreating(false);
            Alert.alert('Error', 'Failed to send request to server');
        }
    };

    const filteredFriends = users.filter(friend => {
        const firstName = friend.firstName || '';
        const lastName = friend.lastName || '';
        const fullName = `${firstName} ${lastName}`.toLowerCase();
        return fullName.includes(searchQuery.toLowerCase());
    });

    const toggleFriendSelection = (friendId: number) => {
        setSelectedFriends(prev =>
            prev.includes(friendId)
                ? prev.filter(id => id !== friendId)
                : [...prev, friendId]
        );
    };

    const getAvatarUrl = (friend: any) => {
        if (friend.profileImage) {
            return { uri: friend.profileImage };
        }
        const firstName = friend.firstName || '';
        const lastName = friend.lastName || '';
        return {
            uri: `https://ui-avatars.com/api/?name=${firstName}+${lastName}&background=random&color=fff&size=150`
        };
    };

    const getInitials = (friend: any) => {
        const firstName = friend.firstName || '';
        const lastName = friend.lastName || '';
        const firstChar = firstName.charAt ? firstName.charAt(0) : '';
        const lastChar = lastName.charAt ? lastName.charAt(0) : '';
        return `${firstChar}${lastChar}`.toUpperCase();
    };

    const getDisplayName = (friend: any) => {
        const firstName = friend.firstName || '';
        const lastName = friend.lastName || '';
        return `${firstName} ${lastName}`;
    };

    const getFirstName = (friend: any) => {
        return friend.firstName || '';
    };

    const renderFriendItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            className="flex-row items-center p-4 border-b border-gray-200 active:bg-gray-50"
            onPress={() => toggleFriendSelection(item.id)}
        >
            <View className="relative">
                <View className="w-12 h-12 rounded-full bg-gray-200 items-center justify-center overflow-hidden">
                    <Image
                        source={getAvatarUrl(item)}
                        className="w-full h-full rounded-full"
                        resizeMode="cover"
                    />
                    {!item.profileImage && (
                        <View className="absolute inset-0 items-center justify-center">
                            <Text className="text-gray-600 font-bold text-sm">
                                {getInitials(item)}
                            </Text>
                        </View>
                    )}
                </View>
            </View>

            <View className="flex-1 ml-3">
                <Text className="text-lg font-semibold text-gray-800">
                    {getDisplayName(item)}
                </Text>
                <Text className="text-gray-500 text-sm">{item.contactNo || ''}</Text>
            </View>

            <View className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
                selectedFriends.includes(item.id)
                    ? 'bg-blue-500 border-blue-500'
                    : 'border-gray-300'
            }`}>
                {selectedFriends.includes(item.id) && (
                    <Ionicons name="checkmark" size={16} color="white" />
                )}
            </View>
        </TouchableOpacity>
    );

    return (
        <View className="flex-1 bg-white">
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />

            <View className="bg-white px-4 py-4 border-b mt-4 border-gray-200 flex-row items-center justify-between">
                <View className="flex-row items-center">
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        className="p-2 mr-2"
                    >
                        <Ionicons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-gray-800">New Group</Text>
                </View>

                <TouchableOpacity
                    onPress={handleCreateGroup}
                    disabled={isCreating || !groupName.trim() || selectedFriends.length === 0}
                    className={`px-4 py-2 rounded-lg ${
                        isCreating || !groupName.trim() || selectedFriends.length === 0
                            ? 'bg-gray-300'
                            : 'bg-blue-500'
                    }`}
                >
                    {isCreating ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <Text className="text-white font-semibold">Create</Text>
                    )}
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                <View className="p-4 border-b border-gray-200">
                    <View className="items-center mb-4">
                        <View className="w-20 h-20 bg-blue-100 rounded-full items-center justify-center mb-3">
                            <Ionicons name="people" size={32} color="#3B82F6" />
                        </View>
                        <TouchableOpacity className="bg-blue-50 px-4 py-2 rounded-lg">
                            <Text className="text-blue-500 font-semibold">Add Group Photo</Text>
                        </TouchableOpacity>
                    </View>

                    <View className="space-y-4">
                        <View>
                            <Text className="text-sm font-medium text-gray-700 mb-2">Group Name</Text>
                            <TextInput
                                className="border border-gray-300 rounded-xl px-4 py-3 text-base"
                                placeholder="Enter group name"
                                placeholderTextColor="#9CA3AF"
                                value={groupName}
                                onChangeText={setGroupName}
                            />
                        </View>
                    </View>
                </View>

                {selectedFriends.length > 0 && (
                    <View className="p-4 border-b border-gray-200">
                        <View className="flex-row justify-between items-center mb-3">
                            <Text className="text-lg font-semibold text-gray-800">
                                Selected Members ({selectedFriends.length})
                            </Text>
                        </View>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View className="flex-row space-x-3">
                                {users
                                    .filter(friend => selectedFriends.includes(friend.id))
                                    .map(friend => (
                                        <View key={friend.id} className="items-center">
                                            <View className="w-14 h-14 rounded-full bg-gray-200 items-center justify-center overflow-hidden">
                                                <Image
                                                    source={getAvatarUrl(friend)}
                                                    className="w-full h-full rounded-full"
                                                    resizeMode="cover"
                                                />
                                                {!friend.profileImage && (
                                                    <View className="absolute inset-0 items-center justify-center">
                                                        <Text className="text-gray-600 font-bold text-xs">
                                                            {getInitials(friend)}
                                                        </Text>
                                                    </View>
                                                )}
                                            </View>
                                            <Text className="text-xs text-gray-600 mt-1 max-w-14 text-center" numberOfLines={1}>
                                                {getFirstName(friend)}
                                            </Text>
                                        </View>
                                    ))}
                            </View>
                        </ScrollView>
                    </View>
                )}

                <View className="p-4">
                    <View className="flex-row justify-between items-center mb-4">
                        <Text className="text-lg font-semibold text-gray-800">
                            Select Friends
                        </Text>
                        <Text className="text-gray-500">
                            {selectedFriends.length} selected
                        </Text>
                    </View>

                    <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3 mb-4">
                        <Ionicons name="search-outline" size={20} color="#9CA3AF" />
                        <TextInput
                            placeholder="Search friends..."
                            placeholderTextColor="#9CA3AF"
                            className="flex-1 ml-2 text-gray-700 text-base"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <Ionicons name="close-circle" size={20} color="#9CA3AF" />
                            </TouchableOpacity>
                        )}
                    </View>

                    <FlatList
                        data={filteredFriends}
                        renderItem={renderFriendItem}
                        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
                        scrollEnabled={false}
                        className="bg-gray-50 rounded-xl"
                        ListEmptyComponent={
                            <View className="py-8 items-center">
                                <Ionicons name="people-outline" size={48} color="#9CA3AF" />
                                <Text className="text-gray-500 mt-4">No friends found</Text>
                                <Text className="text-gray-400 text-center mt-2 px-4">
                                    {searchQuery ? 'Try a different search term' : 'No contacts available'}
                                </Text>
                            </View>
                        }
                    />
                </View>

                <View className="h-20" />
            </ScrollView>
        </View>
    );
}