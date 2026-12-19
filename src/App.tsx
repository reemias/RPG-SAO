import Routers from "./Router.tsx";
import AudioProvider from "./components/AudioProvider.tsx";
import OrientationNotice from "./components/OrientationNotice.tsx";

function App() {
  return (
    <AudioProvider>
      <Routers />
      <OrientationNotice />
    </AudioProvider>
  );
}

export default App;
