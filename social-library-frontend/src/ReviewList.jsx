// src/components/ReviewList.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Stack,
  Chip,
  Divider,
} from "@mui/material";
import client from "./api/client.js";

function ReviewList({ contentId, refresh }) {
  const [reviews, setReviews] = useState([]);

  const loadReviews = async () => {
    try {
      const res = await client.get(`/reviews/content/${contentId}`);
      setReviews(res.data);
    } catch (err) {
      console.error("Yorum yükleme hatası", err);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [contentId, refresh]); // refresh = yeni yorum geldiğinde tetiklenir

  if (reviews.length === 0) {
    return (
      <Typography sx={{ opacity: 0.6, mt: 2 }}>
        Bu içerik için henüz yorum yok.
      </Typography>
    );
  }

  return (
    <Stack spacing={2} sx={{ mt: 3 }}>
      {reviews.map((r) => (
        <Paper
          key={r.review_id}
          sx={{
            p: 2,
            backgroundColor: "rgba(15,23,42,0.8)",
            borderRadius: 3,
            border: "1px solid rgba(148,163,184,0.25)",
          }}
          elevation={0}
        >
          <Stack direction="row" justifyContent="space-between">
            <Typography sx={{ fontWeight: 600 }}>{r.username}</Typography>

            {r.rating !== null && (
              <Chip
                label={`⭐ ${r.rating}`}
                color="primary"
                size="small"
                sx={{ fontWeight: 600 }}
              />
            )}
          </Stack>

          <Typography sx={{ mt: 1 }}>{r.comment}</Typography>

          <Divider sx={{ my: 1.5, opacity: 0.2 }} />

          <Typography
            variant="caption"
            sx={{ opacity: 0.6 }}
          >
            {new Date(r.created_at).toLocaleString("tr-TR")}
          </Typography>
        </Paper>
      ))}
    </Stack>
  );
}

export default ReviewList;
