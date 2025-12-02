// src/LibraryPage.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Grid,
  Chip,
  CircularProgress,
  Paper,
} from "@mui/material";

import { useNavigate } from "react-router-dom";
import client from "./api/client.js"; 
import { getUserId } from "./utils/users.js";  

function LibraryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const loadLibrary = async () => {
    const userId = getUserId();
    console.log("KULLANICI ID:", userId);

    if (!userId) return;

    setLoading(true);

    try {
      const res = await client.get(`/library/${userId}`);
      console.log("KÜTÜPHANE GELEN DATA:", res.data);
      setItems(res.data || []);
    } catch (err) {
      console.error(err);
      alert("Kütüphane yüklenirken hata oluştu.");
    }

    setLoading(false);
  };

  useEffect(() => {
    loadLibrary();
  }, []);

  const statusColors = {
    watched: "primary",
    to_watch: "info",
    read: "success",
    to_read: "warning",
  };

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
          <Grid item xs={12} sm={6} md={4} key={item.content_id}>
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

              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  mb: 1,
                  color: "white",
                }}
              >
                {item.title}
              </Typography>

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
