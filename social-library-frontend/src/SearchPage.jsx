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

import client from "./api/client.js";
import ContentCard from "./ContentCard";
import { getUserId } from "./utils/users.js";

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

      setResults(res.data.results);
    } catch (err) {
      console.error(err);
      setError("Arama sırasında bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (item) => {
    try {
      const payload = {
        external_id: String(item.id),
        type: tab,
        title: item.title,
        description: item.overview || item.description || null,
        year: item.year || null,
        cover_url: item.cover || null,
      };

      // 1) İçeriği kaydet
      const res1 = await client.post("/contents/save", payload);
      const contentId = res1.data.content_id;

      // 2) Kütüphaneye ekle
      const userId = getUserId();

      await client.post("/library/add", {
        user_id: Number(userId),
        content_id: contentId,
        status: tab === "movie" ? "to_watch" : "to_read",
      });

      alert("Kütüphaneye eklendi!");
    } catch (err) {
      console.error(err);
      alert("Kaydedilirken bir hata oluştu.");
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
        İçerik Ara
      </Typography>

      <Box sx={{ mb: 3, p: 2.5 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab value="movie" label="Film Ara" />
          <Tab value="book" label="Kitap Ara" />
        </Tabs>

        <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Aramak istediğiniz şeyi yazın..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button variant="contained" onClick={handleSearch}>
            Ara
          </Button>
        </Stack>

        {error && <Alert severity="error">{error}</Alert>}
      </Box>

      {loading && <CircularProgress />}

      {!loading && (
        <Grid container spacing={3}>
          {results.map((item, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <ContentCard
                contentId={null}   // ❗ Arama ekranında tıklama kapalı
                type={tab}
                title={item.title}
                description={item.overview || item.description}
                year={item.year}
                coverUrl={item.cover}
                onSave={() => handleSave(item)}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}

export default SearchPage;
