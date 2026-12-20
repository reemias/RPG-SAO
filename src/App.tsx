import Routers from "./Router.tsx";
import AudioProvider from "./components/AudioProvider.tsx";
import OrientationNotice from "./components/OrientationNotice.tsx";
import { RegistrationProvider } from "./contexts/RegistrationContext.tsx";

function App() {
  return (
    <AudioProvider>
      <RegistrationProvider>
        <Routers />
        <OrientationNotice />
      </RegistrationProvider>
    </AudioProvider>
  );
}

export default App;
