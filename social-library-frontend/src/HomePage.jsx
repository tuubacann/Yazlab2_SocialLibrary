// src/pages/HomePage.jsx
import { Box, Typography, Button, Stack, Paper } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

function HomePage() {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1.2fr 1fr" },
        gap: 4,
        alignItems: "center",
      }}
    >
      <Box>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 800,
            mb: 2,
            background:
              "linear-gradient(120deg, #6366F1, #EC4899, #F97316)",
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
          Filmleri ve kitapları ara, favorilerine ekle, yorum yap, arkadaşlarının
          kütüphanesine göz at. Hepsi tek bir modern arayüzde.
        </Typography>

        <Stack direction="row" spacing={2}>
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
          <Button
            variant="outlined"
            size="large"
            sx={{
              textTransform: "none",
              borderRadius: 999,
              px: 3,
              borderColor: "rgba(148,163,184,0.6)",
              color: "rgba(226,232,240,0.9)",
            }}
            disabled
          >
            Kütüphanem (yakında)
          </Button>
        </Stack>
      </Box>

      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          p: 3,
          background:
            "radial-gradient(circle at top left, rgba(99,102,241,0.25), transparent 55%), rgba(15,23,42,0.9)",
          border: "1px solid rgba(148,163,184,0.25)",
        }}
      >
        <Typography variant="subtitle2" sx={{ opacity: 0.7, mb: 1 }}>
          Örnek akış
        </Typography>
        <Box
          sx={{
            display: "grid",
            gap: 1.5,
            fontSize: 14,
            color: "rgba(226,232,240,0.9)",
          }}
        >
          <Box>• idilnur, <b>Interstellar</b> filmini beğendi ⭐</Box>
          <Box>• mehmet, <b>Dune</b> hakkında bir yorum yazdı 💬</Box>
          <Box>• ayşe, <b>Suç ve Ceza</b> kitabını kütüphanesine ekledi 📚</Box>
          <Box>• ali, <b>Oppenheimer</b> için 9/10 puan verdi 🎬</Box>
        </Box>
      </Paper>
    </Box>
  );
}

export default HomePage;
