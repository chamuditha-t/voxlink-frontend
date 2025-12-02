import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    FlatList,
    StatusBar,
    SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useChatList } from '../socket/UseChatList';
import { useGroupList } from '../socket/useGroupList';
import { formatChatTime } from '../util/DateFormater';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStack } from '../../App';
import { useNavigation } from '@react-navigation/native';

type HomeScreenProps = NativeStackNavigationProp<RootStack, "HomeScreen">


type CombinedChat = {
    id: string;
    name: string;
    lastMessage: string;
    lastTimeStamp: string;
    unreadCount: number;
    profileImage?: string;
    isGroup: boolean;
    friendId?: string | number;
    friendName?: string;
    status?: string;
    memberCount?: number;
    lastSender?: string;
};

export default function ChatHomeScreen() {
    const navigation = useNavigation<HomeScreenProps>();
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [activeTab, setActiveTab] = useState<string>('groups'); 

    const individualChats = useChatList();
    const groups = useGroupList();

    console.log("Individual chats:", individualChats.length);
    console.log("Groups:", groups.length);
    console.log("Groups data:", groups);

    const combinedChats = useMemo((): CombinedChat[] => {
        const individual: CombinedChat[] = individualChats.map(chat => ({
            id: chat.friendId?.toString() || `individual_${chat.friendName}`,
            name: chat.friendName,
            lastMessage: chat.lastMessage,
            lastTimeStamp: chat.lastTimeStamp,
            unreadCount: chat.unreadCount,
            profileImage: chat.profileImage,
            isGroup: false,
            friendId: chat.friendId,
            friendName: chat.friendName,
            status: chat.status
        }));

        const groupChats: CombinedChat[] = groups.map(group => ({
            id: `group_${group.id}`,
            name: group.name,
            lastMessage: group.lastMessage || 'No messages yet',
            lastTimeStamp: group.lastTimeStamp || new Date().toISOString(), 
            unreadCount: group.unreadCount || 0,
            profileImage: group.profileImage,
            isGroup: true,
            memberCount: group.memberCount || 1,
            lastSender: group.lastSender
        }));

        const allChats = [...individual, ...groupChats];
        console.log("Combined chats:", allChats.length, "Groups:", allChats.filter(c => c.isGroup).length);
        return allChats;
    }, [individualChats, groups]);

    const filteredChats = useMemo(() => {
        let filtered = combinedChats.filter(chat => {
           
            if (activeTab === 'unread' && chat.unreadCount === 0) {
                return false;
            }
            if (activeTab === 'groups' && !chat.isGroup) {
                return false;
            }
            if (activeTab === 'individual' && chat.isGroup) {
                return false;
            }

            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                return (
                    chat.name.toLowerCase().includes(query) ||
                    chat.lastMessage.toLowerCase().includes(query)
                );
            }

            return true;
        });

        return filtered.sort((a, b) =>
            new Date(b.lastTimeStamp).getTime() - new Date(a.lastTimeStamp).getTime()
        );
    }, [combinedChats, activeTab, searchQuery]);

    console.log("Filtered chats:", filteredChats.length, "Active tab:", activeTab);

    const getAvatarUrl = (item: CombinedChat) => {
        if (item.profileImage) {
            return { uri: item.profileImage };
        }

        if (item.isGroup) {
            return {
                // uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=random&color=fff&size=150`
            };
        }

        const firstName = item.name?.split(' ')[0] || 'U';
        const lastName = item.name?.split(' ')[1] || 'S';
        return {
            // uri: `https://ui-avatars.com/api/?name=${firstName}+${lastName}&background=random&color=fff&size=150`
        };
    };

    const getInitials = (item: CombinedChat) => {
        if (item.isGroup) {
            return item.name.charAt(0).toUpperCase();
        }
        const firstName = item.name?.split(' ')[0] || 'U';
        const lastName = item.name?.split(' ')[1] || 'S';
        return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    };

    const handleChatPress = (item: CombinedChat) => {
        if (item.isGroup) {
            navigation.navigate("GroupChatScreen", {
                groupId: item.id.replace('group_', ''),
                groupName: item.name,
                profileImage: item.profileImage
            });
        } else {
            const chatId = item.friendId ? Number(item.friendId) : 0;
            navigation.navigate("SingleChatScreen", {
                chatId: chatId,
                firendName: item.name,
                lastSeenTime: formatChatTime(item.lastTimeStamp),
                profileImage: item.profileImage || ''
            });
        }
    };

    const getLastMessageText = (item: CombinedChat) => {
        if (item.isGroup && item.lastSender && item.lastMessage !== 'No messages yet') {
            return `${item.lastSender}: ${item.lastMessage}`;
        }
        return item.lastMessage;
    };

    const renderChatItem = ({ item }: { item: CombinedChat }) => (
        <TouchableOpacity
            className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100 active:bg-gray-50"
            activeOpacity={0.7}
            onPress={() => handleChatPress(item)}
        >
            <View className="relative">
                <View className="w-14 h-14 rounded-2xl bg-gray-200 items-center justify-center overflow-hidden">
                    <Image
                        source={getAvatarUrl(item)}
                        className="w-full h-full rounded-2xl"
                        resizeMode="cover"
                        onError={() => {
                        }}
                    />
                    {!item.profileImage && (
                        <View className="absolute inset-0 items-center justify-center">
                            <Text className="text-gray-600 font-bold text-lg">
                                {getInitials(item)}
                            </Text>
                        </View>
                    )}
                </View>
                {!item.isGroup && item.status === 'ONLINE' && (
                    <View className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                )}

                {item.isGroup && (
                    <View className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full w-5 h-5 items-center justify-center border-2 border-white">
                        <Ionicons name="people" size={10} color="white" />
                    </View>
                )}
            </View>
\
            <View className="flex-1 ml-4">
                <View className="flex-row justify-between items-center mb-1">
                    <View className="flex-row items-center flex-1">
                        <Text className="text-lg font-semibold text-gray-800 mr-2" numberOfLines={1}>
                            {item.name}
                        </Text>
                        {item.isGroup && (
                            <Text className="text-xs text-gray-500">
                                ({item.memberCount} members)
                            </Text>
                        )}
                    </View>
                    <Text className="text-xs text-gray-500 flex-shrink-0 ml-2">
                        {formatChatTime(item.lastTimeStamp)}
                    </Text>
                </View>

                <View className="flex-row items-center">
                    <Text
                        className={`flex-1 text-sm ${item.unreadCount > 0 ? 'font-semibold text-gray-800' : 'text-gray-500'}`}
                        numberOfLines={1}
                    >
                        {getLastMessageText(item)}
                    </Text>
                    {item.unreadCount > 0 && (
                        <View className="ml-2 bg-blue-500 rounded-full min-w-5 h-5 items-center justify-center">
                            <Text className="text-xs text-white font-bold px-1">
                                {item.unreadCount > 99 ? '99+' : item.unreadCount}
                            </Text>
                        </View>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );

    const getUnreadStats = () => {
        const totalUnread = combinedChats.filter(chat => chat.unreadCount > 0).length;
        const groupUnread = groups.filter(group => group.unreadCount > 0).length;
        const individualUnread = individualChats.filter(chat => chat.unreadCount > 0).length;

        return { totalUnread, groupUnread, individualUnread };
    };

    const { totalUnread, groupUnread, individualUnread } = getUnreadStats();

    return (
        <SafeAreaView className="flex-1 bg-gray-50">
            <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />

            <View className="bg-white px-6 pt-4 pb-4 mt-7 shadow-sm border-b border-gray-200">
                <View className="flex-row justify-between items-center mb-4">
                    <View>
                        <Text className="text-2xl font-bold text-sky-800">VoxLink</Text>
                        <Text className="text-gray-500 mt-1">
                            {combinedChats.length} conversations • {totalUnread} unread
                        </Text>
                    </View>
                    <View className="flex-row space-x-4">
                        <TouchableOpacity
                            className="w-10 h-10 bg-gray-100 rounded-xl items-center justify-center"
                            onPress={() => navigation.navigate("SettingScreen")}
                        >
                            <Ionicons name="settings" size={24} color="black" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View className="flex-row items-center bg-gray-100 rounded-2xl px-4 h-14 py-3">
                    <Ionicons name="search-outline" size={20} color="#9CA3AF" />
                    <TextInput
                        placeholder="Search messages..."
                        placeholderTextColor="#9CA3AF"
                        className="flex-1 ml-2 h-14 text-gray-700 text-base"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Ionicons name="close-circle" size={20} color="#9CA3AF" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <View className="flex-row bg-white px-6 border-b border-gray-200">
                <TouchableOpacity
                    className={`flex-1 py-4 border-b-2 ${activeTab === 'all' ? 'border-blue-500' : 'border-transparent'}`}
                    onPress={() => setActiveTab('all')}
                >
                    <View className="flex-row items-center justify-center">
                        <Text className={`text-center font-medium ${activeTab === 'all' ? 'text-blue-500' : 'text-gray-500'}`}>
                            All
                        </Text>
                        {totalUnread > 0 && (
                            <View className="ml-1 bg-red-500 rounded-2xl min-w-5 h-5 items-center justify-center">
                                <Text className="text-xs text-white font-bold px-1">
                                    {totalUnread}
                                </Text>
                            </View>
                        )}
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    className={`flex-1 py-4 border-b-2 ${activeTab === 'unread' ? 'border-blue-500' : 'border-transparent'}`}
                    onPress={() => setActiveTab('unread')}
                >
                    <Text className={`text-center font-medium ${activeTab === 'unread' ? 'text-blue-500' : 'text-gray-500'}`}>
                        Unread
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    className={`flex-1 py-4 border-b-2 ${activeTab === 'groups' ? 'border-blue-500' : 'border-transparent'}`}
                    onPress={() => setActiveTab('groups')}
                >
                    <View className="flex-row items-center justify-center">
                        <Text className={`text-center font-medium ${activeTab === 'groups' ? 'text-blue-500' : 'text-gray-500'}`}>
                            Groups
                        </Text>
                        {groupUnread > 0 && (
                            <View className="ml-1 bg-red-500 rounded-2xl min-w-5 h-5 items-center justify-center">
                                <Text className="text-xs text-white font-bold px-1">
                                    {groupUnread}
                                </Text>
                            </View>
                        )}
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    className={`flex-1 py-4 border-b-2 ${activeTab === 'individual' ? 'border-blue-500' : 'border-transparent'}`}
                    onPress={() => setActiveTab('individual')}
                >
                    <View className="flex-row items-center justify-center">
                        <Text className={`text-center font-medium ${activeTab === 'individual' ? 'text-blue-500' : 'text-gray-500'}`}>
                            Individual
                        </Text>
                        {individualUnread > 0 && (
                            <View className="ml-1 bg-red-500 rounded-2xl min-w-5 h-5 items-center justify-center">
                                <Text className="text-xs text-white font-bold px-1">
                                    {individualUnread}
                                </Text>
                            </View>
                        )}
                    </View>
                </TouchableOpacity>
            </View>

            <FlatList
                data={filteredChats}
                renderItem={renderChatItem}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                className="flex-1 bg-white"
                contentContainerStyle={{ paddingBottom: 20 }}
                ListEmptyComponent={
                    <View className="flex-1 items-center justify-center py-20">
                        <Ionicons name="chatbubble-outline" size={64} color="#9CA3AF" />
                        <Text className="text-gray-500 text-lg font-medium mt-4">No conversations</Text>
                        <Text className="text-gray-400 text-center mt-2 px-12">
                            {searchQuery ? 'No messages found' : 'Start a new conversation'}
                        </Text>
                    </View>
                }
            />

            <TouchableOpacity
                className="absolute bottom-6 right-6 w-16 h-16 bg-blue-500 rounded-2xl shadow-lg shadow-blue-500/30 items-center justify-center"
                activeOpacity={0.8}
                onPress={() => {
                    navigation.navigate("NewChatScreen");
                }}
            >
                <Ionicons name="create" size={24} color="white" />
            </TouchableOpacity>
        </SafeAreaView>
    );
}