// src/LibraryPage.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Grid,
  Chip,
  CircularProgress,
  Paper,
  IconButton,
  Stack,
} from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import { useNavigate } from "react-router-dom";

import client from "./api/client.js";
import { getUserId } from "./utils/users.js";

function LibraryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const userId = getUserId();

  const loadLibrary = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await client.get(`/library/${userId}`);
      setItems(res.data || []);
    } catch (err) {
      console.error(err);
      alert("Kütüphane yüklenirken hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLibrary();
  }, []);

  const toggleLikeOnCard = async (e, contentId, isLiked) => {
    e.stopPropagation();
    if (!userId) return;

    try {
      if (isLiked) {
        await client.delete("/likes/remove", {
          data: { user_id: userId, content_id: contentId },
        });
      } else {
        await client.post("/likes/add", {
          user_id: userId,
          content_id: contentId,
        });
      }

      setItems((prev) =>
        prev.map((it) =>
          it.content_id === contentId ? { ...it, is_liked: !isLiked } : it
        )
      );
    } catch (err) {
      console.error(err);
      alert("Beğeni işlemi sırasında hata oluştu.");
    }
  };

  const statusColors = {
    watched: "primary",
    to_watch: "info",
    read: "success",
    to_read: "warning",
  };

  if (!userId) {
    return (
      <Typography sx={{ mt: 2 }}>
        Önce üst menüden kullanıcı ID girip kaydetmelisin.
      </Typography>
    );
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Kütüphanem
      </Typography>

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {!loading && items.length === 0 && (
        <Typography sx={{ color: "rgba(200,200,200,0.6)", mt: 2 }}>
          Henüz kütüphanede içerik yok.
        </Typography>
      )}

      <Grid container spacing={3} sx={{ mt: 1 }}>
        {items.map((item) => (
          <Grid item xs={12} sm={6} md={4} key={item.library_id}>
            <Paper
              elevation={0}
              onClick={() => navigate(`/content/${item.content_id}`)}
              sx={{
                p: 2,
                borderRadius: 3,
                backgroundColor: "rgba(15,23,42,0.9)",
                border: "1px solid rgba(148,163,184,0.3)",
                cursor: "pointer",
                transition: "0.2s",
                "&:hover": {
                  borderColor: "rgba(99,102,241,0.7)",
                  transform: "translateY(-4px)",
                },
              }}
            >
              {item.cover_url && (
                <img
                  src={item.cover_url}
                  alt={item.title}
                  style={{
                    width: "100%",
                    height: "260px",
                    borderRadius: "12px",
                    objectFit: "cover",
                    marginBottom: "12px",
                  }}
                />
              )}

              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 1 }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    color: "white",
                    pr: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.title}
                </Typography>

                <IconButton
                  onClick={(e) =>
                    toggleLikeOnCard(e, item.content_id, !!item.is_liked)
                  }
                  sx={{ color: item.is_liked ? "#f97373" : "#94a3b8" }}
                >
                  {item.is_liked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                </IconButton>
              </Stack>

              <Chip
                label={item.status}
                color={statusColors[item.status] || "default"}
                sx={{ fontWeight: 600, mt: 1 }}
              />
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default LibraryPage;
