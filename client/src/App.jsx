
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import { FormProvider } from "./context/FormContext";

import Loading from "./Components/Loading";

// Lazy-loaded components
const Header = lazy(() => import("./Components/Header"));
const Footer = lazy(() => import("./Components/Footer"));

const Home = lazy(() => import("./pages/Home"));
const Search = lazy(() => import("./pages/Search"));
const SchemeDetail = lazy(() => import("./pages/SchemeDetail"));
const ComingSoon = lazy(() => import("./pages/ComingSoon"));
const NotFound = lazy(() => import("./pages/NotFound"));

const FindScheme = lazy(() =>
  import("./pages/FindScheme/FindScheme")
);

const Screen1 = lazy(() =>
  import("./pages/FindScheme/screens/Screen1")
);

const Screen2 = lazy(() =>
  import("./pages/FindScheme/screens/Screen2")
);

const Screen3 = lazy(() =>
  import("./pages/FindScheme/screens/Screen3")
);

const Screen4 = lazy(() =>
  import("./pages/FindScheme/screens/Screen4")
);

const ScreenBackground = lazy(() =>
  import("./pages/FindScheme/screens/ScreenBackground")
);

const ScreenWork = lazy(() =>
  import("./pages/FindScheme/screens/ScreenWork")
);

const ScreenIncome = lazy(() =>
  import("./pages/FindScheme/screens/ScreenIncome")
);

const Results = lazy(() =>
  import("./pages/FindScheme/screens/Results")
);

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Header />

      <Routes>
        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Search */}
        <Route path="/search" element={<Search />} />

        {/* Scheme Details */}
        <Route path="/schemes/:slug" element={<SchemeDetail />} />

        {/* Sign In */}
        <Route path="/signin" element={<ComingSoon />} />

        {/* Find Scheme */}
        <Route
          path="/find-scheme"
          element={
            <FormProvider>
              <FindScheme />
            </FormProvider>
          }
        >
          <Route index element={<Screen1 />} />

          <Route path="screen-2" element={<Screen2 />} />

          <Route path="screen-3" element={<Screen3 />} />

          <Route path="screen-4" element={<Screen4 />} />

          <Route
            path="screen-background"
            element={<ScreenBackground />}
          />

          <Route path="screen-work" element={<ScreenWork />} />

          <Route path="screen-income" element={<ScreenIncome />} />

          <Route path="results" element={<Results />} />

          {/* Invalid Find Scheme routes */}
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* All other unavailable routes */}
        <Route path="*" element={<NotFound />} />

      </Routes>

      <Footer />
    </Suspense>
  );
}

export default App;
