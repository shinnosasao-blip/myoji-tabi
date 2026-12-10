import { Header } from "./components/Header";
import { Body } from "./components/Body";
import { Footer } from "./components/Footer";

function App() {
  return (
    <div className="min-h-dvh bg-[#f8f7f2] flex justify-center font-mincho">
      <div className="w-full max-w-md min-h-dvh bg-gray-50 flex flex-col shadow-lg">
        <Header />
        <Body />
        <Footer />
      </div>
    </div>
  );
}

export default App;
