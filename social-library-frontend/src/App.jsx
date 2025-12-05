import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";

import MainLayout from "./MainLayout.jsx";
import HomePage from "./HomePage.jsx";
import SearchPage from "./SearchPage.jsx";
import LibraryPage from "./LibraryPage.jsx";
import FeedPage from "./FeedPage.jsx";
import ContentDetailPage from "./ContentDetailPage.jsx";
import LoginPage from "./LoginPage.jsx";
import AddReview from "./AddReview.jsx";
import ProfilePage from "./ProfilePage.jsx";
import ListsPage from "./ListsPage";
import ListDetailPage from "./ListDetailPage";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#6366F1" },
    background: {
      default: "#050816",
      paper: "#0b1020",
    },
  },
  typography: {
    fontFamily: ["Inter", "sans-serif"].join(","),
  },
  shape: { borderRadius: 16 },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <BrowserRouter>
        <Routes>
          {/* LOGIN */}
          <Route path="/login" element={<LoginPage />} />

          {/* TÜM SAYFALAR MAINLAYOUT İÇİNE GİRER */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/content/:id" element={<ContentDetailPage />} />
            <Route path="/add-review/:id" element={<AddReview />} />
            <Route path="/lists" element={<ListsPage />} />
            <Route path="/lists/:id" element={<ListDetailPage />} />
            {/* PROFİL ROUTELARI */}
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/:id" element={<ProfilePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
