// src/components/ContentCard.jsx
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  Stack,
  Box,
} from "@mui/material";

function ContentCard({
  id,
  type,            // "movie" | "book"
  title,
  description,
  year,
  coverUrl,
  onSave,          // kütüphaneye ekleme fonksiyonu
}) {
  const navigate = useNavigate();
  const label = type === "movie" ? "Film" : "Kitap";

  return (
    <Card
      onClick={() => navigate(`/content/${id}`)}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "rgba(15,23,42,0.95)",
        borderRadius: 3,
        border: "1px solid rgba(148,163,184,0.3)",
        cursor: "pointer",
        transition: "0.25s",
        "&:hover": {
          borderColor: "rgba(99,102,241,0.7)",
          transform: "translateY(-4px)",
        },
      }}
      elevation={0}
    >
      {coverUrl && (
        <CardMedia
          component="img"
          image={coverUrl}
          alt={title}
          sx={{
            height: 260,
            objectFit: "cover",
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
          }}
        />
      )}

      <CardContent sx={{ flexGrow: 1 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          mb={1}
        >
          <Typography
            gutterBottom
            variant="h6"
            component="div"
            sx={{ fontWeight: 600 }}
          >
            {title}
          </Typography>

          <Chip
            label={label}
            size="small"
            color="primary"
            sx={{ fontWeight: 500 }}
          />
        </Stack>

        {year && (
          <Typography
            variant="caption"
            sx={{ color: "rgba(148,163,184,0.95)", display: "block", mb: 1 }}
          >
            {year}
          </Typography>
        )}

        <Typography
          variant="body2"
          sx={{ color: "rgba(148,163,184,0.9)" }}
        >
          {description
            ? description.slice(0, 180) +
              (description.length > 180 ? "..." : "")
            : "Açıklama bulunamadı."}
        </Typography>
      </CardContent>

      {/* Bu alan kartın dışına tıklanınca çalışmasın diye stopPropagation kullanıyoruz */}
      <CardActions
        onClick={(e) => e.stopPropagation()}
        sx={{ p: 2, pt: 0 }}
      >
        <Button
          size="small"
          variant="contained"
          onClick={onSave}
          sx={{ textTransform: "none", borderRadius: 999 }}
        >
          Kütüphaneye ekle
        </Button>
      </CardActions>
    </Card>
  );
}

export default ContentCard;
