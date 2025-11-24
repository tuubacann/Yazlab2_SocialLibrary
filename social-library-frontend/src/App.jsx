import { Routes, Route } from "react-router-dom";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import MainLayout from "./MainLayout.jsx";

// DÜZELTİLMİŞ YOLLAR:
import HomePage from "./HomePage.jsx";
import SearchPage from "./SearchPage.jsx";
import LibraryPage from "./LibraryPage.jsx";
import ContentDetailPage from "./ContentDetailPage.jsx";
import FeedPage from "./FeedPage.jsx";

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
      <MainLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/feed" element={<FeedPage />} />
          <Route path="/content/:id" element={<ContentDetailPage />} />
        </Routes>
      </MainLayout>
    </ThemeProvider>
  );
}

export default App;
