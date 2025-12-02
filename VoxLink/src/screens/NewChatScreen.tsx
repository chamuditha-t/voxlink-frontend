import React, { useState } from 'react';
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
    ScrollView
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useUserList } from '../socket/UseUserList';
import { RootStack } from '../../App';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

interface ContactUser {
    id: number;
    firstName: String | string;
    lastName: String | string;
    contactNo: String | string;
    profileImage?: string;
    isOnline?: boolean;
    lastSeen?: string;
}

type NewChatScreenProp = NativeStackNavigationProp<RootStack, "NewChatScreen">;

export default function ContactsScreen() {
    const navigation = useNavigation<NewChatScreenProp>();

    const [searchQuery, setSearchQuery] = useState<string>('');
    const users = useUserList() || [];

    const searchLower = searchQuery.toLowerCase();

    const filteredUsers = users
        .map((user: any) => ({
            ...user,
            firstName: user.firstName?.toString() || '',
            lastName: user.lastName?.toString() || '',
            contactNo: user.contactNo?.toString() || ''
        }))
        .filter((user: ContactUser) => {
            const firstName = user.firstName.toString().toLowerCase();
            const lastName = user.lastName.toString().toLowerCase();
            const contactNo = user.contactNo.toString().toLowerCase();

            return (
                firstName.includes(searchLower) ||
                lastName.includes(searchLower) ||
                contactNo.includes(searchLower)
            );
        })
        .sort((a: ContactUser, b: ContactUser) =>
            a.firstName.toString().localeCompare(b.firstName.toString())
        );

    const renderContactItem: ListRenderItem<ContactUser> = ({ item }) => (
        <TouchableOpacity
            className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100 active:bg-gray-50"
            activeOpacity={0.7}
            onPress={() => {
                navigation.navigate("SingleChatScreen", {
                    chatId: item.id,
                    firendName: `${item.firstName} ${item.lastName.toString()}`,
                    lastSeenTime: item.lastSeen || 'recently',
                    profileImage: item.profileImage
                        ? item.profileImage
                        : `https://ui-avatars.com/api/?name=${item.firstName.toString()}+${item.lastName.toString()}&background=random`,
                });
            }}
        >
            <View className="relative">
                <View className="w-12 h-12 rounded-full bg-gray-200 items-center justify-center overflow-hidden">
                    {item.profileImage ? (
                        <Image
                            source={{ uri: item.profileImage }}
                            className="w-full h-full rounded-full"
                            resizeMode="cover"
                        />
                    ) : (
                        <Text className="text-gray-600 font-semibold text-lg">
                            {item.firstName.toString().charAt(0)}{item.lastName.toString().charAt(0)}
                        </Text>
                    )}
                </View>
                {item.isOnline && (
                    <View className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                )}
            </View>
            <View className="flex-1 ml-4">
                <Text className="text-lg font-semibold text-gray-800">
                    {item.firstName.toString()} {item.lastName.toString()}
                </Text>
                <View className="flex-row items-center mt-1">
                    {item.isOnline ? (
                        <Text className="text-sm text-green-500">Online</Text>
                    ) : (
                        <Text className="text-sm text-gray-500">
                            Last seen {item.lastSeen || 'recently'}
                        </Text>
                    )}
                </View>
            </View>

            <View className="flex-row items-center space-x-2">
                <TouchableOpacity className="w-10 h-10 bg-green-500 rounded-full items-center justify-center">
                    <Ionicons name="chatbubble" size={18} color="white" />
                </TouchableOpacity>
                <TouchableOpacity className="w-10 h-10 bg-blue-500 rounded-full items-center justify-center">
                    <Ionicons name="call" size={18} color="white" />
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView className="flex-1 bg-white">
            <StatusBar barStyle="dark-content" backgroundColor="white" />

           
            <View className="bg-white px-6 mt-4 py-4 border-b border-gray-200">
                <View className="flex-row items-center justify-between mb-4">
                    <View>
                        <Text className="text-2xl font-bold text-gray-900">Contacts</Text>
                        <Text className="text-gray-500 mt-1">{filteredUsers.length} contacts</Text>
                    </View>
                    <View className="flex-row space-x-3">
                        <TouchableOpacity className="w-10 h-10 bg-gray-100 rounded-xl items-center justify-center">
                            <Ionicons name="search" size={20} color="#374151" />
                        </TouchableOpacity>
                        <TouchableOpacity className="w-10 h-10 bg-gray-100 rounded-xl items-center justify-center">
                            <Ionicons name="ellipsis-vertical" size={20} color="#374151" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View className="flex-row items-center bg-gray-100 rounded-2xl px-4 py-3">
                    <Ionicons name="search-outline" size={20} color="#9CA3AF" />
                    <TextInput
                        placeholder="Search contacts..."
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
            </View>

            <View className="bg-white border-b border-gray-200">
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    className="px-6 py-4"
                >
                    <View className="flex-row space-x-6">
                        <TouchableOpacity className="items-center">
                            <View className="w-16 h-16 bg-green-50 rounded-2xl items-center justify-center mb-2">
                                <View className="w-12 h-12 bg-green-500 rounded-xl items-center justify-center">
                                    <Ionicons name="person-add" size={24} color="white" />
                                </View>
                            </View>
                            <Text className="text-xs text-gray-600 font-medium">New Contact</Text>
                        </TouchableOpacity>

                        <TouchableOpacity className="items-center">
                            <View className="w-16 h-16 bg-blue-50 rounded-2xl items-center justify-center mb-2">
                                <View className="w-12 h-12 bg-blue-500 rounded-xl items-center justify-center">
                                    <Ionicons name="qr-code" size={24} color="white" />
                                </View>
                            </View>
                            <Text className="text-xs text-gray-600 font-medium">Scan QR</Text>
                        </TouchableOpacity>

                        <TouchableOpacity className="items-center"
                            onPress={() => navigation.replace("NewGroupScreen")}>
                            <View className="w-16 h-16 bg-purple-50 rounded-2xl items-center justify-center mb-2">
                                <View className="w-12 h-12 bg-purple-500 rounded-xl items-center justify-center">
                                    <Ionicons name="people" size={24} color="white" />
                                </View>
                            </View>
                            <Text className="text-xs text-gray-600 font-medium">New Group</Text>
                        </TouchableOpacity>

                        <TouchableOpacity className="items-center">
                            <View className="w-16 h-16 bg-orange-50 rounded-2xl items-center justify-center mb-2">
                                <View className="w-12 h-12 bg-orange-500 rounded-xl items-center justify-center">
                                    <MaterialIcons name="contact-page" size={24} color="white" />
                                </View>
                            </View>
                            <Text className="text-xs text-gray-600 font-medium">Invite</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>

            <FlatList
                data={filteredUsers}
                renderItem={renderContactItem}
                keyExtractor={(item: ContactUser, index) => item.id?.toString() || index.toString()}
                showsVerticalScrollIndicator={false}
                className="flex-1 bg-white"
                ListEmptyComponent={
                    <View className="flex-1 items-center justify-center py-20">
                        <Ionicons name="people-outline" size={64} color="#9CA3AF" />
                        <Text className="text-gray-500 text-lg font-medium mt-4">No contacts found</Text>
                        <Text className="text-gray-400 text-center mt-2 px-12">
                            {searchQuery ? 'Try searching with different keywords' : 'Your contacts will appear here'}
                        </Text>
                    </View>
                }
            />

            <TouchableOpacity
                className="absolute bottom-6 right-6 w-16 h-16 bg-green-500 rounded-2xl shadow-lg shadow-green-500/30 items-center justify-center"
                activeOpacity={0.8}
                onPress={() => navigation.navigate("NewContactScreen")}
            >
                <Ionicons name="person-add" size={24} color="white" />
            </TouchableOpacity>
        </SafeAreaView>
    );
}