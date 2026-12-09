import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  IconLayoutDashboard,
  IconMessageCircle,
  IconSpeakerphone,
  IconUsers,
  IconApps,
} from '../shared/ui/Icons';
import { ROUTES } from './routes';
import { colors, sizing } from '../theme/tokens';
import M03Dashboard from '../features/dashboard/screens/M03Dashboard';
import M04ChatList from '../features/chat/screens/M04ChatList';
import M07CampaignList from '../features/campaigns/screens/M07CampaignList';
import M10ContactList from '../features/contacts/screens/M10ContactList';
import MoreMenuScreen from './MoreMenuScreen';

const Tab = createBottomTabNavigator();

const renderDashboardIcon = ({ color, size }) => <IconLayoutDashboard size={size} color={color} />;
const renderChatIcon = ({ color, size }) => <IconMessageCircle size={size} color={color} />;
const renderCampaignsIcon = ({ color, size }) => <IconSpeakerphone size={size} color={color} />;
const renderContactsIcon = ({ color, size }) => <IconUsers size={size} color={color} />;
const renderMoreIcon = ({ color, size }) => <IconApps size={size} color={color} />;

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'shift',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.bgSurface,
          borderTopColor: colors.borderDefault,
          minHeight: sizing.tabBarHeight,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name={ROUTES.TAB_DASHBOARD}
        component={M03Dashboard}
        options={{ tabBarLabel: 'Dashboard', tabBarIcon: renderDashboardIcon }}
      />
      <Tab.Screen
        name={ROUTES.TAB_CHAT}
        component={M04ChatList}
        options={{ tabBarLabel: 'Chat', tabBarIcon: renderChatIcon }}
      />
      <Tab.Screen
        name={ROUTES.TAB_CAMPAIGNS}
        component={M07CampaignList}
        options={{ tabBarLabel: 'Campaigns', tabBarIcon: renderCampaignsIcon }}
      />
      <Tab.Screen
        name={ROUTES.TAB_CONTACTS}
        component={M10ContactList}
        options={{ tabBarLabel: 'Contacts', tabBarIcon: renderContactsIcon }}
      />
      <Tab.Screen
        name={ROUTES.TAB_MORE}
        component={MoreMenuScreen}
        options={{ tabBarLabel: 'More', tabBarIcon: renderMoreIcon }}
      />
    </Tab.Navigator>
  );
}
