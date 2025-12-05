// src/FeedPage.jsx

import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Stack,
  CircularProgress,
} from "@mui/material";

import FeedCard from "./components/FeedCard.jsx";
import client from "./api/client.js";
import { getUserId } from "./utils/users.js";

export default function FeedPage() {
  const [tab, setTab] = useState("global");
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  const userId = getUserId();

  const loadFeed = async () => {
    setLoading(true);

    try {
      let endpoint = "/feed/global";

      if (tab === "following") {
        endpoint = `/feed/following/${userId}`;
      } else if (tab === "me") {
        endpoint = `/feed/me/${userId}`;
      }

      const res = await client.get(endpoint);
      setActivities(res.data || []);
    } catch (err) {
      console.error("FEED HATASI:", err);
      alert("Aktivite yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeed();
  }, [tab]);

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Aktivite Akışı
      </Typography>

      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        textColor="primary"
        indicatorColor="primary"
        sx={{
          mb: 4,
          "& .MuiTab-root": { fontSize: 16, fontWeight: 600 },
        }}
      >
        <Tab value="global" label="🌍 Global" />
        <Tab value="following" label="👥 Takip Ettiklerim" />
        <Tab value="me" label="🙋‍♀️ Benim Aktivitelerim" />
      </Tabs>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
          <CircularProgress />
        </Box>
      ) : activities.length === 0 ? (
        <Typography sx={{ opacity: 0.6, mt: 2 }}>
          Henüz gösterilecek aktivite yok.
        </Typography>
      ) : (
        <Stack spacing={3}>
          {activities.map((act) => (
            <FeedCard
              key={act.activity_id}
              activity={act}
              onRefresh={loadFeed}
            />
          ))}
        </Stack>
      )}
    </Box>
  );
}
