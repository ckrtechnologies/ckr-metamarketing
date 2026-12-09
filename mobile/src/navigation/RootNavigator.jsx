import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from './routes';
import MainTabs from './MainTabs';
import { api, useRegisterFcmTokenMutation } from '../store/api';
import { setupNotificationHandlers, syncFcmToken } from '../services/notifications';
import M02Splash from '../features/auth/screens/M02Splash';
import M01Login from '../features/auth/screens/M01Login';
import M23Account from '../features/auth/screens/M23Account';
import M05ChatThread from '../features/chat/screens/M05ChatThread';
import M06StartChat from '../features/chat/screens/M06StartChat';
import M11ContactDetail from '../features/contacts/screens/M11ContactDetail';
import M12ContactForm from '../features/contacts/screens/M12ContactForm';
import M13GroupManager from '../features/contacts/screens/M13GroupManager';
import M14CsvImport from '../features/contacts/screens/M14CsvImport';
import M15TemplateList from '../features/templates/screens/M15TemplateList';
import M16TemplatePreview from '../features/templates/screens/M16TemplatePreview';
import M17TemplateBuilder from '../features/templates/screens/M17TemplateBuilder';
import M18DocumentList from '../features/media/screens/M18DocumentList';
import M19DocumentUpload from '../features/media/screens/M19DocumentUpload';
import M08CampaignBuilder from '../features/campaigns/screens/M08CampaignBuilder';
import M09CampaignReport from '../features/campaigns/screens/M09CampaignReport';
import M20Reports from '../features/reports/screens/M20Reports';
import M21WabaList from '../features/waba/screens/M21WabaList';
import M22WabaConnect from '../features/waba/screens/M22WabaConnect';

const Stack = createNativeStackNavigator();

export default function RootNavigator({ navigationRef }) {
  const dispatch = useDispatch();
  const { hydrating, isAuthenticated } = useSelector(state => state.auth);
  const [registerFcmToken] = useRegisterFcmTokenMutation();

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let unsubRefresh = () => {};
    let active = true;

    syncFcmToken(registerFcmToken).then(unsub => {
      if (active && typeof unsub === 'function') {
        unsubRefresh = unsub;
      } else if (typeof unsub === 'function') {
        unsub();
      }
    });

    const unsubHandlers = setupNotificationHandlers(navigationRef, () => {
      dispatch(api.util.invalidateTags(['Chat']));
    });

    return () => {
      active = false;
      unsubRefresh();
      unsubHandlers();
    };
  }, [dispatch, isAuthenticated, navigationRef, registerFcmToken]);

  if (hydrating) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name={ROUTES.M02_SPLASH} component={M02Splash} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      {!isAuthenticated ? (
        <Stack.Screen name={ROUTES.M01_LOGIN} component={M01Login} />
      ) : (
        <>
          <Stack.Screen name={ROUTES.MAIN_TABS} component={MainTabs} />
          <Stack.Screen name={ROUTES.M05_CHAT_THREAD} component={M05ChatThread} />
          <Stack.Screen
            name={ROUTES.M06_START_CHAT}
            component={M06StartChat}
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen name={ROUTES.M11_CONTACT_DETAIL} component={M11ContactDetail} />
          <Stack.Screen
            name={ROUTES.M12_CONTACT_FORM}
            component={M12ContactForm}
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen name={ROUTES.M13_GROUP_MANAGER} component={M13GroupManager} />
          <Stack.Screen
            name={ROUTES.M14_CSV_IMPORT}
            component={M14CsvImport}
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen name={ROUTES.M15_TEMPLATE_LIST} component={M15TemplateList} />
          <Stack.Screen
            name={ROUTES.M16_TEMPLATE_PREVIEW}
            component={M16TemplatePreview}
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen name={ROUTES.M17_TEMPLATE_BUILDER} component={M17TemplateBuilder} />
          <Stack.Screen name={ROUTES.M18_DOCUMENT_LIST} component={M18DocumentList} />
          <Stack.Screen
            name={ROUTES.M19_DOCUMENT_UPLOAD}
            component={M19DocumentUpload}
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen name={ROUTES.M08_CAMPAIGN_BUILDER} component={M08CampaignBuilder} />
          <Stack.Screen name={ROUTES.M09_CAMPAIGN_REPORT} component={M09CampaignReport} />
          <Stack.Screen name={ROUTES.M20_REPORTS} component={M20Reports} />
          <Stack.Screen name={ROUTES.M21_WABA_LIST} component={M21WabaList} />
          <Stack.Screen
            name={ROUTES.M22_WABA_CONNECT}
            component={M22WabaConnect}
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen name={ROUTES.M23_ACCOUNT} component={M23Account} />
        </>
      )}
    </Stack.Navigator>
  );
}
