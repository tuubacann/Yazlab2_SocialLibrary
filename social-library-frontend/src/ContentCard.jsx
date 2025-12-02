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
} from "@mui/material";

function ContentCard({
  contentId,   // DB'deki gerçek içerik ID (library için)
  type,
  title,
  description,
  year,
  coverUrl,
  onSave,
}) {
  const navigate = useNavigate();
  const label = type === "movie" ? "Film" : "Kitap";

  const handleCardClick = () => {
    if (!contentId) return;   // arama sayfasında tıklanma engeli
    navigate(`/content/${contentId}`);
  };

  return (
    <Card
      onClick={handleCardClick}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "rgba(15,23,42,0.95)",
        borderRadius: 3,
        border: "1px solid rgba(148,163,184,0.3)",
        cursor: contentId ? "pointer" : "default",
        transition: "0.25s",
        "&:hover": {
          borderColor: contentId
            ? "rgba(99,102,241,0.7)"
            : "rgba(148,163,184,0.3)",
          transform: contentId ? "translateY(-4px)" : "none",
        },
      }}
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
        <Stack direction="row" justifyContent="space-between" mb={1}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          <Chip label={label} color="primary" size="small" />
        </Stack>

        <Typography sx={{ opacity: 0.7 }}>
          {description
            ? description.slice(0, 180) +
              (description.length > 180 ? "..." : "")
            : "Açıklama bulunamadı."}
        </Typography>
      </CardContent>

      <CardActions
        onClick={(e) => e.stopPropagation()} // kart tıklamasını engelle
        sx={{ p: 2 }}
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
