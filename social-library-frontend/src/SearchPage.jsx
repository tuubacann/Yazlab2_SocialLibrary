// src/SearchPage.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

import client from "./api/client.js";
import ContentCard from "./ContentCard.jsx";
import { getUserId } from "./utils/users.js";

function SearchPage() {
  const [tab, setTab] = useState("movie");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // -----------------------------
  // 🔍 Arama
  // -----------------------------
  const handleSearch = async () => {
    if (!query.trim()) {
      setError("Lütfen bir arama terimi gir.");
      return;
    }

    setLoading(true);
    setError("");
    setResults([]);

    try {
      const endpoint = tab === "movie" ? "/search/movies" : "/search/books";

      const res = await client.get(endpoint, {
        params: { query },
      });

      setResults(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Arama sırasında bir hata oluştu.");
    }

    setLoading(false);
  };

  // -----------------------------
  // 💾 İçeriği kaydet + kütüphaneye ekle
  // -----------------------------
  const handleSave = async (item) => {
    try {
      const payload = {
        external_id: String(item.id),
        type: tab,
        title: item.title,
        description: item.overview || item.description || "",
        year: item.release_date ? item.release_date.split("-")[0] : null,
        cover_url: item.poster || null,
      };

      // 1) İçerik veritabanına kaydedilir
      const res1 = await client.post("/contents/add", payload);
      const contentId = res1.data.id;

      // 2) Kütüphaneye eklenir
      const userId = getUserId();

      await client.post("/library/add", {
        user_id: Number(userId),
        content_id: contentId,
        status: tab === "movie" ? "to_watch" : "to_read",
      });

      alert("Kütüphaneye eklendi!");
    } catch (err) {
      console.error(err);
      alert("İçerik kaydedilirken hata oluştu.");
    }
  };

  // -----------------------------
  // 📄 Arama kartına tıklayınca → kaydet + detay aç
  // -----------------------------
  const handleOpenDetail = async (item) => {
    try {
      const payload = {
        external_id: String(item.id),
        type: tab,
        title: item.title,
        description: item.overview || item.description || "",
        year: item.release_date ? item.release_date.split("-")[0] : null,
        cover_url: item.poster || null,
      };

      // İçerik DB'ye kaydedilir (varsa aynı external_id için eski kayıt döner)
      const res1 = await client.post("/contents/add", payload);
      const contentId = res1.data.id;

      // Detay sayfasına git
      navigate(`/content/${contentId}`);
    } catch (err) {
      console.error(err);
      alert("Detay sayfası açılırken hata oluştu.");
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
        İçerik Ara
      </Typography>

      <Tabs value={tab} onChange={(_, v) => setTab(v)}>
        <Tab value="movie" label="Film Ara" />
        <Tab value="book" label="Kitap Ara" />
      </Tabs>

      <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
        <TextField
          fullWidth
          placeholder="Aramak istediğiniz şeyi yazın..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <Button variant="contained" onClick={handleSearch}>
          Ara
        </Button>
      </Stack>

      {error && (
        <Alert sx={{ mt: 2 }} severity="error">
          {error}
        </Alert>
      )}
      {loading && <CircularProgress sx={{ mt: 2 }} />}

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {results.map((item) => (
          <Grid item xs={12} sm={6} md={4} key={item.id}>
            <ContentCard
              contentId={null} // henüz veritabanı ID'si yok
              type={tab}
              title={item.title}
              description={item.overview || item.description}
              year={
                item.release_date ? item.release_date.split("-")[0] : null
              }
              coverUrl={item.poster}
              onSave={() => handleSave(item)}
              onOpen={() => handleOpenDetail(item)}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default SearchPage;
