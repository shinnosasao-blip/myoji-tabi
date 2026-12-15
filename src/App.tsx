import { Header } from "./components/Header";
import { Main } from "./components/Main";
import { Footer } from "./components/Footer";
function App() {
  return (
    <div className="flex justify-center">
      <div className="max-w-md min-h-dvh flex flex-col gap-2.5 bg-washi">
        <Header />
        <Main />
        <Footer />
      </div>
    </div>
  );
}

export default App;
