import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Avatar,
  Button,
  TextField,
  Divider,
  Stack,
  Paper,
} from "@mui/material";
import client from "./api/client.js";
import { getUserId } from "./utils/users.js";

export default function ProfilePage() {
  const userId = getUserId();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);

  // PROFİL + TAKİPÇİLERİ ÇEK
  useEffect(() => {
    loadProfile();
    loadFollowData();
  }, []);

  async function loadProfile() {
    try {
      const res = await client.get(`/users/${userId}`);
      setProfile(res.data);
      setForm({
        username: res.data.username,
        email: res.data.email,
        password: "",
      });
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  async function loadFollowData() {
    try {
      const f1 = await client.get(`/users/${userId}/followers`);
      const f2 = await client.get(`/users/${userId}/following`);

      setFollowers(f1.data);
      setFollowing(f2.data);
    } catch (err) {
      console.error(err);
    }
  }

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const saveProfile = async () => {
    try {
      await client.put(`/users/update_profile/${userId}`, {
        username: form.username,
        email: form.email,
        password: form.password,
      });
      setEditMode(false);
      loadProfile();
    } catch (err) {
      console.error(err);
      alert("Profil güncellenirken hata oluştu.");
    }
  };

  if (loading) return <Typography>Yükleniyor...</Typography>;

  return (
    <Box sx={{ p: 4 }}>
      {/* PROFİL KARTI */}
      <Paper sx={{ p: 4, mb: 4, borderRadius: 4, bgcolor: "#111827" }}>
        <Stack direction="row" spacing={3} alignItems="center">
          <Avatar sx={{ width: 90, height: 90, bgcolor: "#6366F1" }}>
            {profile.username[0].toUpperCase()}
          </Avatar>

          <Box>
            <Typography variant="h5">{profile.username}</Typography>
            <Typography sx={{ color: "gray" }}>{profile.email}</Typography>

            <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
              <Typography>Takipçi: {followers.length}</Typography>
              <Typography>Takip Edilen: {following.length}</Typography>
            </Stack>

            <Button
              variant="outlined"
              sx={{ mt: 2 }}
              onClick={() => setEditMode(!editMode)}
            >
              Profili Düzenle
            </Button>
          </Box>
        </Stack>
      </Paper>

      {/* PROFİL DÜZENLEME ALANI */}
      {editMode && (
        <Paper sx={{ p: 4, mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Profil Bilgilerini Düzenle
          </Typography>

          <Stack spacing={2}>
            <TextField
              label="Kullanıcı Adı"
              name="username"
              value={form.username}
              onChange={handleChange}
            />
            <TextField
              label="Email"
              name="email"
              value={form.email}
              onChange={handleChange}
            />
            <TextField
              label="Yeni Şifre"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
            />

            <Button variant="contained" onClick={saveProfile}>
              Kaydet
            </Button>
          </Stack>
        </Paper>
      )}

      {/* TAKİP LİSTELERİ */}
      <Paper sx={{ p: 4 }}>
        <Typography variant="h6">Takip Ettikleri</Typography>
        <Divider sx={{ my: 2 }} />

        {following.map((u) => (
          <Typography key={u.id}>• {u.username}</Typography>
        ))}

        <Typography variant="h6" sx={{ mt: 4 }}>
          Takipçileri
        </Typography>
        <Divider sx={{ my: 2 }} />

        {followers.map((u) => (
          <Typography key={u.id}>• {u.username}</Typography>
        ))}
      </Paper>
    </Box>
  );
}
