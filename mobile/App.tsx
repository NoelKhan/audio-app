import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider, MD3DarkTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import PlayerScreen from './screens/PlayerScreen';
import DJScreen from './screens/DJScreen';
import CreatorScreen from './screens/CreatorScreen';

const Tab = createBottomTabNavigator();

const theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#a855f7',
    secondary: '#ec4899',
    background: '#0a0a0a',
    surface: '#1a1a1a',
  },
};

export default function App() {
  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>
        <StatusBar style="light" />
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
              let iconName: string;

              if (route.name === 'Player') {
                iconName = focused ? 'music-circle' : 'music-circle-outline';
              } else if (route.name === 'DJ') {
                iconName = focused ? 'disc' : 'disc';
              } else {
                iconName = focused ? 'piano' : 'piano';
              }

              return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: '#a855f7',
            tabBarInactiveTintColor: '#6b7280',
            tabBarStyle: {
              backgroundColor: '#0a0a0a',
              borderTopColor: '#1f2937',
            },
            headerStyle: {
              backgroundColor: '#0a0a0a',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          })}
        >
          <Tab.Screen name="Player" component={PlayerScreen} />
          <Tab.Screen name="DJ" component={DJScreen} />
          <Tab.Screen name="Creator" component={CreatorScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
