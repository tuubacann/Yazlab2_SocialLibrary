// src/ReviewList.jsx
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
    if (!contentId) return;
    try {
      const res = await client.get(`/reviews/content/${contentId}`);
      setReviews(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [contentId, refresh]);

  if (!reviews.length) {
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
          variant="outlined"
          sx={{
            p: 2,
            borderRadius: 2,
            borderColor: "rgba(148,163,184,0.4)",
            backgroundColor: "rgba(15,23,42,0.9)",
          }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography sx={{ fontWeight: 600 }}>{r.username}</Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              {r.rating !== null && r.rating !== undefined && (
                <Chip
                  label={`Puan: ${r.rating}`}
                  size="small"
                  sx={{ bgcolor: "rgba(250,204,21,0.12)" }}
                />
              )}
              {r.created_at && (
                <Typography variant="caption" sx={{ opacity: 0.6 }}>
                  {new Date(r.created_at).toLocaleString("tr-TR")}
                </Typography>
              )}
            </Stack>
          </Stack>

          <Divider sx={{ my: 1 }} />

          <Typography sx={{ whiteSpace: "pre-line" }}>
            {r.comment}
          </Typography>
        </Paper>
      ))}
    </Stack>
  );
}

export default ReviewList;
