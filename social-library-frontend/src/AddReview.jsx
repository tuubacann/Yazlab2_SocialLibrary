// src/components/AddReview.jsx
import { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Slider,
  Stack,
  Paper,
} from "@mui/material";
import client from "./api/client.js";
import { getUserId } from "./utils/users.js";

function AddReview({ contentId, onReviewAdded }) {
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!comment.trim()) {
      alert("Yorum boş olamaz.");
      return;
    }

    setLoading(true);

    try {
      await client.post("/reviews/add", {
        user_id: getUserId(),
        content_id: contentId,
        rating: rating === 0 ? null : rating,
        comment,
      });

      setComment("");
      setRating(0);

      if (onReviewAdded) {
        onReviewAdded(); // listeleri güncelle
      }

      alert("Yorum eklendi!");
    } catch (err) {
      console.error(err);
      alert("Yorum eklenirken hata oluştu.");
    }

    setLoading(false);
  };

  return (
    <Paper
      sx={{
        p: 3,
        mt: 3,
        backgroundColor: "rgba(15,23,42,0.8)",
        borderRadius: 3,
        border: "1px solid rgba(148,163,184,0.3)",
      }}
      elevation={0}
    >
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
        Yorum Ekle
      </Typography>

      <Stack spacing={3}>
        <TextField
          label="Yorumunuz"
          multiline
          minRows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          sx={{ backgroundColor: "rgba(255,255,255,0.05)" }}
        />

        <Box>
          <Typography sx={{ fontWeight: 600, mb: 1 }}>
            Puan (opsiyonel)
          </Typography>
          <Slider
            value={rating}
            onChange={(e, val) => setRating(val)}
            valueLabelDisplay="auto"
            min={0}
            max={10}
            sx={{ width: "200px" }}
          />
        </Box>

        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading}
          sx={{ textTransform: "none", borderRadius: 999, width: "160px" }}
        >
          {loading ? "Gönderiliyor..." : "Gönder"}
        </Button>
      </Stack>
    </Paper>
  );
}

export default AddReview;
