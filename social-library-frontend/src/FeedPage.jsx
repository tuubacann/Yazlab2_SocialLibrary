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

import ActivityCard from "./ActivityCard.jsx";
import client from "./api/client.js";
import { getUserId } from "./utils/users.js";

function FeedPage() {
  const [tab, setTab] = useState("global");
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  const userId = getUserId(); // giriş yapan kullanıcı ID'si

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
      console.log("FEED GELEN VERİ:", res.data);
      setActivities(res.data);
    } catch (err) {
      console.error("FEED HATASI:", err);
      alert("Aktivite yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeed();
  }, [tab]); // sekme değişince feed değişsin

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
        Aktivite Akışı
      </Typography>

      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        textColor="primary"
        indicatorColor="primary"
        sx={{ mb: 3 }}
      >
        <Tab value="global" label="🌍 Global" />
        <Tab value="following" label="👥 Takip Ettiklerim" />
        <Tab value="me" label="🙋‍♀️ Benim Aktivitelerim" />
      </Tabs>

      {loading ? (
        <CircularProgress />
      ) : activities.length === 0 ? (
        <Typography sx={{ opacity: 0.6, mt: 2 }}>
          Henüz gösterilecek aktivite yok.
        </Typography>
      ) : (
        <Stack spacing={2}>
          {activities.map((a) => (
            <ActivityCard key={a.activity_id} activity={a} />
          ))}
        </Stack>
      )}
    </Box>
  );
}

export default FeedPage;
