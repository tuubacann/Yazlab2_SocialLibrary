// src/ContentDetailPage.jsx
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import AddReview from "./AddReview.jsx";
import ReviewList from "./ReviewList.jsx";

import { getUserId } from "./utils/users.js";
import {
  Box,
  Typography,
  CircularProgress,
  Chip,
  Divider,
  Stack,
  Button,
} from "@mui/material";

import client from "./api/client.js";

function ContentDetailPage() {
  const { id } = useParams(); 
  const [content, setContent] = useState(null);
  const [stats, setStats] = useState(null);
  const [userLiked, setUserLiked] = useState(false);
  const [loading, setLoading] = useState(false);

  const userId = getUserId();

  const loadContent = async () => {
    setLoading(true);
    try {
      const resContent = await client.get(`/contents/${id}`);
      const resStats = await client.get(`/contents/stats/${id}`);

      setContent(resContent.data);
      setStats(resStats.data);
    } catch (err) {
      alert("İçerik yüklenirken hata oluştu.");
    }
    setLoading(false);
  };

  const checkLiked = async () => {
    try {
      const res = await client.get(`/likes/user/${userId}`);
      const likedItems = res.data.map((i) => i.content_id);
      setUserLiked(likedItems.includes(Number(id)));
    } catch (err) {
      console.error("Beğeni kontrol hatası", err);
    }
  };

  const handleLike = async () => {
    try {
      await client.post("/likes/add", {
        user_id: userId,
        content_id: id,
      });
      setUserLiked(true);
      loadContent();
    } catch (err) {
      alert("Beğenirken hata oluştu.");
    }
  };

  const handleUnlike = async () => {
    try {
      await client.delete("/likes/remove", {
        data: {
          user_id: userId,
          content_id: id,
        },
      });
      setUserLiked(false);
      loadContent();
    } catch (err) {
      alert("Beğeni kaldırılırken hata oluştu.");
    }
  };

  useEffect(() => {
    loadContent();
    checkLiked();
  }, [id]);

  if (loading || !content || !stats) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Stack direction="row" spacing={4}>
        <img
          src={content.cover_url}
          alt={content.title}
          style={{
            width: "320px",
            height: "450px",
            objectFit: "cover",
            borderRadius: "12px",
          }}
        />

        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            {content.title}
          </Typography>

          <Typography sx={{ opacity: 0.7, mt: 1, fontSize: "18px" }}>
            {content.year}
          </Typography>

          <Chip
            label={content.type === "movie" ? "Film" : "Kitap"}
            color="primary"
            sx={{ mt: 2, mb: 3 }}
          />

          <Typography sx={{ mb: 3 }}>
            {content.description || "Açıklama bulunmuyor."}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography sx={{ fontSize: "18px", mb: 1 }}>
            ⭐ Ortalama Rating: <b>{stats.average_rating}</b>
          </Typography>

          <Typography sx={{ fontSize: "18px", mb: 1 }}>
            💬 Yorum Sayısı: <b>{stats.review_count}</b>
          </Typography>

          <Typography sx={{ fontSize: "18px", mb: 1 }}>
            ❤️ Beğeni: <b>{stats.like_count}</b>
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
            {!userLiked ? (
              <Button
                variant="contained"
                color="primary"
                onClick={handleLike}
                sx={{ borderRadius: 999 }}
              >
                ❤️ Beğen
              </Button>
            ) : (
              <Button
                variant="contained"
                color="error"
                onClick={handleUnlike}
                sx={{ borderRadius: 999 }}
              >
                💔 Beğeniyi Kaldır
              </Button>
            )}
          </Stack>

          <Button
            variant="outlined"
            color="secondary"
            sx={{ mt: 2, borderRadius: 999, textTransform: "none" }}
            onClick={async () => {
              try {
                await client.post("/library/add", {
                  user_id: userId,
                  content_id: id,
                  status: content.type === "movie" ? "to_watch" : "to_read",
                });
                alert("Kütüphaneye eklendi!");
              } catch (err) {
                alert("Zaten kütüphanede olabilir.");
                console.log(err);
              }
            }}
          >
            📚 Kütüphaneye Ekle
          </Button>
        </Box>
      </Stack>

      <Divider sx={{ my: 4 }} />

      <Typography variant="h5" sx={{ fontWeight: 600 }}>
        Yorumlar
      </Typography>

      <AddReview contentId={id} onReviewAdded={loadContent} />

      <ReviewList contentId={id} refresh={stats.review_count} />
    </Box>
  );
}

export default ContentDetailPage;
