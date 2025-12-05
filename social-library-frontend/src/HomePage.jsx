// src/pages/HomePage.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Stack,
  Grid,
  Card,
  CardContent,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import client from "./api/client";

// ⭐ Liste modalı
import AddToListModal from "./components/AddToListModal";

function HomePage() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");

  // ⭐ Modal state
  const [listModalOpen, setListModalOpen] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);

  // TÜM İÇERİKLERİ ÇEK
  useEffect(() => {
    client
      .get("/contents/all")
      .then((res) => setItems(res.data))
      .catch((err) => console.error(err));
  }, []);

  // FİLTREYE GÖRE DÖNEN SON LİSTE
  const filteredItems = items.filter((item) => {
    if (filter === "movies") return item.type === "movie";
    if (filter === "books") return item.type === "book";
    if (filter === "popular") return (item.likes + item.reviews + (item.rating || 0)) > 0;
    return true;
  });

  return (
    <Box sx={{ display: "grid", gap: 6 }}>
      {/* ÜST BAŞLIK BÖLÜMÜ */}
      <Box sx={{ mt: 2 }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 800,
            mb: 2,
            background: "linear-gradient(120deg, #6366F1, #EC4899, #F97316)",
            WebkitBackgroundClip: "text",
            color: "transparent",
          }}
        >
          Film ve kitaplarını,
          <br />
          sosyal bir kütüphanede topla.
        </Typography>

        <Typography
          variant="body1"
          sx={{ color: "rgba(226,232,240,0.8)", mb: 3, maxWidth: 520 }}
        >
          Filmleri ve kitapları keşfet, favorilerine ekle, yorum yap, arkadaşlarının
          kütüphanesine göz at. Her şey tek bir sosyal platformda.
        </Typography>

        <Button
          component={RouterLink}
          to="/search"
          variant="contained"
          size="large"
          sx={{
            textTransform: "none",
            borderRadius: 999,
            px: 3,
          }}
        >
          İçerik Ara
        </Button>
      </Box>

      {/* FİLTRE BUTONLARI */}
      <Stack direction="row" spacing={2}>
        <Button
          variant={filter === "popular" ? "contained" : "outlined"}
          sx={{ borderRadius: 999 }}
          onClick={() => setFilter("popular")}
        >
          🔥 Popülerler
        </Button>

        <Button
          variant={filter === "movies" ? "contained" : "outlined"}
          sx={{ borderRadius: 999 }}
          onClick={() => setFilter("movies")}
        >
          🎬 Filmler
        </Button>

        <Button
          variant={filter === "books" ? "contained" : "outlined"}
          sx={{ borderRadius: 999 }}
          onClick={() => setFilter("books")}
        >
          📚 Kitaplar
        </Button>

        <Button
          variant={filter === "all" ? "contained" : "outlined"}
          sx={{ borderRadius: 999 }}
          onClick={() => setFilter("all")}
        >
          ⭐ Tümü
        </Button>
      </Stack>

      {/* TÜM İÇERİKLER */}
      <Box>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            mb: 2,
            background: "linear-gradient(120deg,#6366F1,#EC4899)",
            WebkitBackgroundClip: "text",
            color: "transparent",
          }}
        >
          {filter === "movies"
            ? "Tüm Filmler"
            : filter === "books"
            ? "Tüm Kitaplar"
            : filter === "popular"
            ? "Popüler İçerikler"
            : "Tüm Film ve Kitaplar"}
        </Typography>

        <Grid container spacing={3}>
          {filteredItems.map((item) => (
            <Grid item xs={6} sm={4} md={3} lg={2.4} key={item.id}>
              <Card
                component={RouterLink}
                to={`/content/${item.id}`}
                sx={{
                  bgcolor: "#0f172a",
                  borderRadius: 3,
                  overflow: "hidden",
                  cursor: "pointer",
                  textDecoration: "none",
                  transition: "0.25s",
                  "&:hover": {
                    transform: "scale(1.05)",
                    boxShadow: "0 0 25px rgba(255,255,255,0.15)",
                  },
                }}
              >
                {/* Kapak */}
                <Box
                  component="img"
                  src={item.cover_url || "/placeholder.png"}
                  sx={{
                    width: "100%",
                    height: 260,
                    objectFit: "cover",
                    backgroundColor: "#111",
                  }}
                />

                <CardContent sx={{ p: 1.5 }}>
                  <Typography
                    sx={{ fontWeight: 700, fontSize: 15, color: "white" }}
                  >
                    {item.title}
                  </Typography>

                  <Typography
                    sx={{ opacity: 0.7, fontSize: 13, mt: 0.3, color: "#ccc" }}
                  >
                    {item.type === "movie" ? "🎬 Film" : "📚 Kitap"} •{" "}
                    {item.year || "?"}
                  </Typography>

                  <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <Typography sx={{ fontSize: 13 }}>⭐ {item.rating || 0}</Typography>
                    <Typography sx={{ fontSize: 13 }}>❤️ {item.likes || 0}</Typography>
                    <Typography sx={{ fontSize: 13 }}>💬 {item.reviews || 0}</Typography>
                  </Stack>

                  {/* ⭐ LİSTEYE EKLE BUTONU ⭐ */}
                  <Button
                    fullWidth
                    sx={{
                      mt: 1,
                      textTransform: "none",
                      color: "#cbd5e1",
                      border: "1px solid rgba(255,255,255,0.2)",
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedContent({
                        id: item.id,
                        title: item.title,
                        poster: item.cover_url,
                      });
                      setListModalOpen(true);
                    }}
                  >
                    + Listeye Ekle
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}

          {filteredItems.length === 0 && (
            <Typography sx={{ mt: 2, opacity: 0.6 }}>
              İçerik bulunamadı.
            </Typography>
          )}
        </Grid>
      </Box>

      {/* ⭐ MODAL ⭐ */}
      <AddToListModal
        open={listModalOpen}
        onClose={() => setListModalOpen(false)}
        content={selectedContent}
      />
    </Box>
  );
}

export default HomePage;
