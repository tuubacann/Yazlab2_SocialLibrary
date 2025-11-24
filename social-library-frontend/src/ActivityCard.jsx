// src/components/ActivityCard.jsx
import { Paper, Typography, Stack, Chip } from "@mui/material";

function ActivityCard({ activity }) {
  // activity: { username, action, content_title, created_at, type }

  const typeLabels = {
    like: "Beğeni",
    review: "Yorum",
    library: "Kütüphane",
    follow: "Takip",
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: 3,
        backgroundColor: "rgba(15,23,42,0.8)",
        border: "1px solid rgba(148,163,184,0.3)",
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography sx={{ fontWeight: 600 }}>
          {activity.username}
        </Typography>

        <Chip
          label={typeLabels[activity.type] || "Aktivite"}
          size="small"
          color="primary"
          sx={{ fontWeight: 600 }}
        />
      </Stack>

      <Typography sx={{ mt: 1.2 }}>
        {activity.action}{" "}
        {activity.content_title && (
          <b>“{activity.content_title}”</b>
        )}
      </Typography>

      {activity.created_at && (
        <Typography
          variant="caption"
          sx={{ opacity: 0.6, mt: 1, display: "block" }}
        >
          {new Date(activity.created_at).toLocaleString("tr-TR")}
        </Typography>
      )}
    </Paper>
  );
}

export default ActivityCard;
