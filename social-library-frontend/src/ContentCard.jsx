// src/ContentCard.jsx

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
import { useState } from "react";

// ⭐ Listeye ekleme modalı
import AddToListModal from "./components/AddToListModal";

function ContentCard({
  contentId,
  type,
  title,
  description,
  year,
  coverUrl,
  onSave,
  onOpen,
}) {
  const navigate = useNavigate();
  const [listModalOpen, setListModalOpen] = useState(false); // ⭐ modal state

  const labelType = type === "movie" ? "Film" : "Kitap";

  const handleCardClick = () => {
    if (onOpen) {
      onOpen();
    } else if (contentId) {
      navigate(`/content/${contentId}`);
    }
  };

  const clickable = Boolean(onOpen || contentId);

  return (
    <>
      <Card
        onClick={clickable ? handleCardClick : undefined}
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "rgba(15,23,42,0.95)",
          borderRadius: 3,
          border: "1px solid rgba(148,163,184,0.3)",
          cursor: clickable ? "pointer" : "default",
          transition: "0.2s",
          "&:hover": clickable
            ? {
                borderColor: "rgba(99,102,241,0.7)",
                transform: "translateY(-4px)",
              }
            : {},
        }}
      >
        {coverUrl && (
          <CardMedia
            component="img"
            image={coverUrl}
            alt={title}
            sx={{ height: 240, objectFit: "cover" }}
          />
        )}

        <CardContent sx={{ flexGrow: 1 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 1 }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {title}
            </Typography>

            <Chip label={labelType} size="small" />
          </Stack>

          {year && (
            <Typography variant="body2" sx={{ opacity: 0.7, mb: 1 }}>
              {year}
            </Typography>
          )}

          {description && (
            <Typography
              variant="body2"
              sx={{
                opacity: 0.8,
                display: "-webkit-box",
                WebkitLineClamp: 3,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {description}
            </Typography>
          )}
        </CardContent>

        <CardActions sx={{ px: 2, pb: 2, gap: 1 }}>
          {contentId && (
            <Button
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/content/${contentId}`);
              }}
            >
              Detay
            </Button>
          )}

          {onSave && (
            <Button
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onSave();
              }}
            >
              Kaydet
            </Button>
          )}

          {/* ⭐ + Listeye Ekle butonu */}
          {contentId && (
            <Button
              size="small"
              sx={{ textTransform: "none" }}
              onClick={(e) => {
                e.stopPropagation();
                setListModalOpen(true);
              }}
            >
              + Listeye Ekle
            </Button>
          )}

          {!contentId && !onSave && (
            <Typography variant="caption" sx={{ opacity: 0.6 }}>
              Bu içerik sadece arama sonucu, henüz kaydedilmemiş.
            </Typography>
          )}
        </CardActions>
      </Card>

      {/* ⭐ Modal */}
      <AddToListModal
        open={listModalOpen}
        onClose={() => setListModalOpen(false)}
        content={{
          id: contentId,
          title,
          poster: coverUrl,
        }}
      />
    </>
  );
}

export default ContentCard;
