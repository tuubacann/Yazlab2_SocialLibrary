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
  const userId = Number(getUserId());

  const [tab, setTab] = useState("global");
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  // ⭐ Kullanıcıların takip durumlarını global tutan CACHE
  const [followState, setFollowState] = useState({});

  // ⭐ Feed verilerini yükle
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
      const list = res.data ?? [];

      // Backend’den gelen folllow bilgilerini cache’e al
      const cache = {};
      list.forEach((a) => {
        cache[a.actor_id] = a.is_following;
      });

      setFollowState(cache);
      setActivities(list);

    } catch (err) {
      console.error("📌 FEED HATASI:", err);
    }

    setLoading(false);
  };

  // ⭐ TAB değişince feed'i yenile
  useEffect(() => {
    loadFeed();
  }, [tab]);


  // 🔥 FeedCard'dan takip olayı geldiğinde bütün feed güncellenir
  const handleFollowToggle = (actorId) => {
    setFollowState((prev) => ({
      ...prev,
      [actorId]: !prev[actorId],
    }));
  };


  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Aktivite Akışı
      </Typography>

      {/* TABS */}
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

      {/* LOADING */}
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
              activity={{
                ...act,
                is_following: followState[act.actor_id], // 🔥 global follow state'i aktar
              }}
              onFollowToggle={handleFollowToggle} // 🔥 takip değişikliğini yukarı bildir
            />
          ))}
        </Stack>
      )}
    </Box>
  );
}
