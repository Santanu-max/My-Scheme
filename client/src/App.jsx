import { Routes, Route } from "react-router-dom";
import Header from "./Components/Header";
import Footer from "./Components/Footer";
import Home from "./pages/Home";
import Search from "./pages/Search";
import SchemeDetail from "./pages/SchemeDetail";
import { FormProvider } from "./context/FormContext";
import FindScheme from "./pages/FindScheme/FindScheme";
import Screen1 from "./pages/FindScheme/screens/Screen1";
import Screen2 from "./pages/FindScheme/screens/Screen2";
import Screen3 from "./pages/FindScheme/screens/Screen3";
import Screen4 from "./pages/FindScheme/screens/Screen4";
import ScreenBackground from "./pages/FindScheme/screens/ScreenBackground";
import ScreenWork from "./pages/FindScheme/screens/ScreenWork";
import ScreenIncome from "./pages/FindScheme/screens/ScreenIncome";
import Results from "./pages/FindScheme/screens/Results";
import ComingSoon from "./pages/ComingSoon";
import "./responsive.css";

function App() {
  return <>
    <Header />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/search" element={<Search />} />
      <Route path="/schemes/:slug" element={<SchemeDetail />} />
      <Route path="/signin" element={<ComingSoon />} />
      <Route path="/find-scheme" element={<FormProvider><FindScheme /></FormProvider>}>
        <Route index element={<Screen1 />} />
        <Route path="screen-2" element={<Screen2 />} />
        <Route path="screen-3" element={<Screen3 />} />
        <Route path="screen-4" element={<Screen4 />} />
        <Route path="screen-background" element={<ScreenBackground />} />
        <Route path="screen-work" element={<ScreenWork />} />
        <Route path="screen-income" element={<ScreenIncome />} />
        <Route path="results" element={<Results />} />
      </Route>
    </Routes>
    <Footer />
  </>;
}

export default App;
