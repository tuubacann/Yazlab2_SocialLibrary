// src/pages/SearchPage.jsx
import { useState } from "react";
import {
  Box,
  Tabs,
  Tab,
  TextField,
  Button,
  Stack,
  Typography,
  Grid,
  CircularProgress,
  Alert,
} from "@mui/material";
import client from "./client.js";
import { getUserId } from "./utils/users.js";
import ContentCard from "./ContentCard.jsx";

function SearchPage() {
  const [tab, setTab] = useState("movie");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!query.trim()) {
      setError("Lütfen bir arama terimi gir.");
      return;
    }

    setError("");
    setLoading(true);
    setResults([]);

    try {
      const endpoint =
        tab === "movie" ? "/contents/search_movie" : "/contents/search_book";

      const res = await client.get(endpoint, {
        params: { query },
      });

      setResults(res.data.results || []);
    } catch (err) {
      setError("Arama sırasında bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (item) => {
    try {
      const payload = {
        external_id: String(item.id),
        type: tab === "movie" ? "movie" : "book",
        title: item.title,
        description: item.overview || item.description || null,
        year: item.year ? Number(item.year) || null : null,
        cover_url: item.poster || item.cover || null,
      };

      const res = await client.post("/contents/save", payload);
      window.alert(res.data.message || "İçerik kaydedildi.");
    } catch (err) {
      window.alert("Kaydetme sırasında hata oluştu.");
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
        İçerik Ara
      </Typography>

      <Typography
        variant="body2"
        sx={{ mb: 2, color: "rgba(148,163,184,0.9)" }}
      >
        Film ve kitapları TMDb ve Google Books üzerinden arayıp
        kütüphanene ekleyebilirsin.
      </Typography>

      <Box
        sx={{
          mb: 3,
          p: 2.5,
          borderRadius: 3,
          backgroundColor: "rgba(15,23,42,0.9)",
          border: "1px solid rgba(148,163,184,0.4)",
        }}
      >
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          textColor="primary"
          indicatorColor="primary"
          sx={{ mb: 2 }}
        >
          <Tab value="movie" label="Film Ara" />
          <Tab value="book" label="Kitap Ara" />
        </Tabs>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          alignItems="center"
        >
          <TextField
            fullWidth
            variant="outlined"
            size="small"
            placeholder={
              tab === "movie"
                ? "Örn: Interstellar, Inception..."
                : "Örn: Suç ve Ceza, Dune..."
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 999,
                backgroundColor: "rgba(15,23,42,0.9)",
              },
            }}
          />
          <Button
            variant="contained"
            size="medium"
            onClick={handleSearch}
            sx={{ textTransform: "none", borderRadius: 999, px: 3 }}
          >
            Ara
          </Button>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Box>

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {!loading && results.length > 0 && (
        <Grid container spacing={3}>
          {results.map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item.id}>
              <ContentCard
                type={tab === "movie" ? "movie" : "book"}
                title={item.title}
                description={item.overview || item.description}
                year={item.year}
                coverUrl={item.poster || item.cover}
                onSave={() => handleSave(item)}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {!loading && !error && results.length === 0 && (
        <Typography
          variant="body2"
          sx={{ mt: 3, color: "rgba(148,163,184,0.8)" }}
        >
          Henüz sonuç yok. Bir şeyler aramayı dene. ✨
        </Typography>
      )}
    </Box>
  );
}

export default SearchPage;
