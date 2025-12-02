import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from './src/screens/SplashScreen';
import { ThemeProvider } from './src/theme/ThemeProvider';
import AvatarScreen from './src/screens/AvatarScreen';
import { UserRegistrationProvider } from './src/components/UserContext';
import HomeScreen from './src/screens/HomeScreen';
import { WebSocketProvider } from './src/socket/WebSocketProvider';
import SingleChatScreen from './src/screens/SingleChatScreen';
import NewChatScreen from './src/screens/NewChatScreen';
import NewContactScreen from './src/screens/NewContact';
import SettingScreen from './src/screens/SettingScreen';
import { useContext } from 'react';
import { AuthContext, AuthProvider } from './src/components/AuthProvider';
import SignUpScreen from './src/screens/SignUpScreen';
import SignInScreen from './src/screens/SignIn';
import NewGroupScreen from './src/screens/NewGroupScreen';
import GroupChatScreen from './src/screens/GroupChatScreen';
import VerificationScreen from './src/screens/VerificationScreen';

export type RootStack = {
  SplashScreen: undefined;
  SignUpScreen: undefined;
  SignInScreen: undefined;
  ContactScreen: undefined;
  AvatarScreen: undefined;
  HomeScreen: undefined;
  ProfileScreen: undefined;
  SettingScreen: undefined;
  SingleChatScreen: {
    chatId: number;
    firendName: string;
    lastSeenTime: string;
    profileImage: string;
  };
  NewChatScreen: undefined;
  NewContactScreen: undefined;
  NewGroupScreen: undefined;
  GroupChatScreen: {
    groupId: string;
    groupName: string;
    profileImage?: string;
  };
  VerificationScreen: undefined;
}

const Stack = createNativeStackNavigator<RootStack>();

// Create a separate component that uses the AuthContext
function AppNavigator() {
  const auth = useContext(AuthContext);

  return (
    <WebSocketProvider userId={auth ? Number(auth.userId) : 0}>
      <UserRegistrationProvider>
        <ThemeProvider>
          <NavigationContainer>
            <Stack.Navigator
              initialRouteName='SplashScreen'
              screenOptions={{
                animation: "fade",
              }}>
              {auth?.isLoading ? (
                <Stack.Screen
                  name="SplashScreen"
                  component={SplashScreen}
                  options={{ headerShown: false }}
                />
              ) : auth?.userId === null ? (
                <Stack.Group>
                  <Stack.Screen
                    name="SignUpScreen"
                    component={SignUpScreen}
                    options={{ headerShown: false }}
                  />
                  <Stack.Screen
                    name="SignInScreen"
                    component={SignInScreen}
                    options={{ headerShown: false }}
                  />
                  <Stack.Screen
                    name="AvatarScreen"
                    component={AvatarScreen}
                    options={{ headerShown: false }}
                  />
                  <Stack.Screen
                    name="VerificationScreen"
                    component={VerificationScreen}
                    options={{ headerShown: false }}
                  />
                </Stack.Group >
              ) : (
                <Stack.Group>
                  <Stack.Screen
                    name='HomeScreen'
                    component={HomeScreen}
                    options={{ headerShown: false }}
                  />
                  <Stack.Screen
                    name='SingleChatScreen'
                    component={SingleChatScreen}
                    options={{ headerShown: false }}
                  />
                  <Stack.Screen
                    name='GroupChatScreen'
                    component={GroupChatScreen}
                    options={{ headerShown: false }}
                  />
                  <Stack.Screen
                    name='NewChatScreen'
                    component={NewChatScreen}
                    options={{ headerShown: false }}
                  />
                  <Stack.Screen
                    name='NewContactScreen'
                    component={NewContactScreen}
                    options={{ headerShown: false }}
                  />
                  <Stack.Screen
                    name='SettingScreen'
                    component={SettingScreen}
                    options={{ headerShown: false }}
                  />
                  <Stack.Screen
                    name='NewGroupScreen'
                    component={NewGroupScreen}
                    options={{ headerShown: false }}
                  />
                </Stack.Group>
              )}
            </Stack.Navigator>
          </NavigationContainer>
        </ThemeProvider>
      </UserRegistrationProvider>
    </WebSocketProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}