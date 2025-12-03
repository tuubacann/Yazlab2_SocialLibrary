// src/ContentDetailPage.jsx
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import {
  Box,
  Typography,
  CircularProgress,
  Chip,
  Divider,
  Stack,
  Button,
} from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";

import AddReview from "./AddReview.jsx";
import ReviewList from "./ReviewList.jsx";
import { getUserId } from "./utils/users.js";
import client from "./api/client.js";

function ContentDetailPage() {
  const { id } = useParams();
  const contentId = Number(id);
  const userId = getUserId();

  const [content, setContent] = useState(null);
  const [stats, setStats] = useState(null);
  const [userLiked, setUserLiked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reviewRefresh, setReviewRefresh] = useState(0);

  const loadContent = async () => {
    if (!contentId) return;
    setLoading(true);
    try {
      const resContent = await client.get(`/contents/${contentId}`);
      setContent(resContent.data);

      const resStats = await client.get(`/contents/stats/${contentId}`);
      setStats(resStats.data);

      if (userId) {
        const resLikes = await client.get(`/likes/user/${userId}`);
        const likedList = resLikes.data || [];
        const liked = likedList.some(
          (item) => item.content_id === contentId
        );
        setUserLiked(liked);
      } else {
        setUserLiked(false);
      }
    } catch (err) {
      console.error(err);
      alert("İçerik yüklenirken hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, [id]);

  const handleToggleLike = async () => {
    if (!userId) {
      alert("Beğenmek için önce kullanıcı ID kaydetmelisin.");
      return;
    }

    try {
      if (userLiked) {
        await client.request({
  url: "/likes/remove",
  method: "DELETE",
  data: {
    user_id: userId,
    content_id: contentId,
  }
});

        setUserLiked(false);
        setStats((prev) =>
          prev
            ? { ...prev, like_count: Math.max(0, prev.like_count - 1) }
            : prev
        );
      } else {
        await client.post("/likes/add", {
          user_id: userId,
          content_id: contentId,
        });
        setUserLiked(true);
        setStats((prev) =>
          prev ? { ...prev, like_count: prev.like_count + 1 } : prev
        );
      }
    } catch (err) {
      console.error(err);
      alert("Beğeni işlemi sırasında hata oluştu.");
    }
  };

  if (loading || !content) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  const isMovie = content.type === "movie";

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={3}
        sx={{ mb: 4 }}
      >
        {content.cover_url && (
          <Box
            component="img"
            src={content.cover_url}
            alt={content.title}
            sx={{
              width: { xs: "100%", md: 260 },
              borderRadius: 3,
              objectFit: "cover",
            }}
          />
        )}

        <Box sx={{ flex: 1 }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
          >
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                {content.title}
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip
                  label={isMovie ? "Film" : "Kitap"}
                  color="primary"
                  size="small"
                />
                {content.year && (
                  <Chip
                    label={content.year}
                    size="small"
                    sx={{ bgcolor: "rgba(148,163,184,0.2)" }}
                  />
                )}
              </Stack>
            </Box>

            <Button
              variant="outlined"
              startIcon={userLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
              onClick={handleToggleLike}
              sx={{
                borderColor: userLiked ? "#f97373" : "rgba(148,163,184,0.6)",
                color: userLiked ? "#f97373" : "rgba(248,250,252,0.9)",
              }}
            >
              {userLiked ? "Beğenildi" : "Beğen"}
            </Button>
          </Stack>

          {content.description && (
            <Typography
              sx={{
                mt: 2,
                color: "rgba(226,232,240,0.9)",
                whiteSpace: "pre-line",
              }}
            >
              {content.description}
            </Typography>
          )}

          {stats && (
            <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
              <Chip
                label={`Beğeni: ${stats.like_count ?? 0}`}
                sx={{ bgcolor: "rgba(56,189,248,0.15)" }}
              />
              <Chip
                label={
                  stats.review_count
                    ? `Puan: ${stats.average_rating} (${stats.review_count} yorum)`
                    : "Henüz puanlanmamış"
                }
                sx={{ bgcolor: "rgba(129,140,248,0.15)" }}
              />
            </Stack>
          )}
        </Box>
      </Stack>

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" sx={{ mb: 2 }}>
        Yorumlar
      </Typography>

      <AddReview
        contentId={contentId}
        onSuccess={() => setReviewRefresh((r) => r + 1)}
      />

      <ReviewList contentId={contentId} refresh={reviewRefresh} />
    </Box>
  );
}

export default ContentDetailPage;
