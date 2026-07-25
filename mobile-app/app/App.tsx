import { StatusBar } from 'react-native';

import { colors } from '@shared/tokens';

import { PhoneFrame } from './components/ui';
import { RootNavigator } from './navigation/RootNavigator';
import { AppProvider } from './store/AppContext';
import { ChatProvider } from './store/ChatStore';

export default function App() {
  return (
    <AppProvider>
      <ChatProvider>
        <StatusBar barStyle="dark-content" backgroundColor={colors.surface.backgroundApp} />
        <PhoneFrame>
          <RootNavigator />
        </PhoneFrame>
      </ChatProvider>
    </AppProvider>
  );
}
