// src/pages/FeedPage.jsx
import { useState } from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Stack,
} from "@mui/material";
import ActivityCard from "./ActivityCard.jsx";

// Şimdilik backend yok, o yüzden sahte data (mock) kullanıyoruz.
// Sonra bunları backend'den gelen verilerle değiştireceğiz.
const MOCK_ACTIVITIES = [
  {
    id: 1,
    scope: "global",
    type: "like",
    username: "idilnur",
    action: "Interstellar filmini beğendi.",
    content_title: "Interstellar",
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    scope: "global",
    type: "review",
    username: "mehmet",
    action: "Dune için bir yorum yazdı.",
    content_title: "Dune",
    created_at: new Date().toISOString(),
  },
  {
    id: 3,
    scope: "following",
    type: "library",
    username: "ayşe",
    action: "Oppenheimer'ı kütüphanesine ekledi.",
    content_title: "Oppenheimer",
    created_at: new Date().toISOString(),
  },
  {
    id: 4,
    scope: "me",
    type: "review",
    username: "ben",
    action: "Suç ve Ceza kitabına puan verdi.",
    content_title: "Suç ve Ceza",
    created_at: new Date().toISOString(),
  },
];

function FeedPage() {
  const [tab, setTab] = useState("global");

  const filtered = MOCK_ACTIVITIES.filter((a) => a.scope === tab);

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
        Aktivite Akışı
      </Typography>

      <Typography
        variant="body2"
        sx={{ mb: 2, color: "rgba(148,163,184,0.9)" }}
      >
        Burada global aktiviteleri, takip ettiklerinin hareketlerini ve kendi
        aktivitelerini görebileceksin.
      </Typography>

      {/* Sekmeler */}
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

      {/* Liste */}
      {filtered.length === 0 ? (
        <Typography sx={{ opacity: 0.6, mt: 2 }}>
          Henüz gösterilecek aktivite yok.
        </Typography>
      ) : (
        <Stack spacing={2}>
          {filtered.map((a) => (
            <ActivityCard key={a.id} activity={a} />
          ))}
        </Stack>
      )}
    </Box>
  );
}

export default FeedPage;
