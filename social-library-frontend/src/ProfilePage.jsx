// src/ProfilePage.jsx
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

import { useParams, useNavigate } from "react-router-dom";
import client from "./api/client.js";
import { getUserId } from "./utils/users.js";

export default function ProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const myId = Number(getUserId());
  const userId = id ? Number(id) : myId;

  const [profile, setProfile] = useState(null);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [file, setFile] = useState(null);

  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    bio: "",
  });

  useEffect(() => {
    if (!userId) return;
    loadProfile();
    loadFollowData();
  }, [userId]);

  // PROFİL VERİSİ YÜKLE
  async function loadProfile() {
    try {
      const res = await client.get(`/users/${userId}`);
      setProfile(res.data);

      setForm({
        username: res.data.username,
        email: res.data.email,
        password: "",
        bio: res.data.bio || "",
      });

      checkIfFollowing();
    } catch (err) {
      console.error(err);
    }
  }

  // PROFİL FOTOĞRAFI YÜKLEME
  const uploadImage = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    await client.post(`/users/upload-profile-image/${userId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    await loadProfile(); // fotoğrafı ekrana anında yansıt
    alert("Profil resmi güncellendi!");
  };

  // TAKİP VERİLERİ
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

  // BU PROFİLİ TAKİP EDİYOR MUYUM?
  async function checkIfFollowing() {
    if (!myId || myId === userId) {
      setIsFollowing(false);
      return;
    }

    try {
      const res = await client.get(`/users/${userId}/followers`);
      const ids = res.data.map((u) => u.id);
      setIsFollowing(ids.includes(myId));
    } catch (err) {
      console.error(err);
    }
  }

  // TAKİP ET / TAKİPTEN ÇIK
  const toggleFollow = async () => {
    if (!myId || myId === userId) return;

    try {
      await client.post("/follows/toggle", {
        follower_id: myId,
        following_id: userId,
      });

      await loadFollowData();
      await checkIfFollowing();
    } catch (err) {
      console.error(err);
      alert("Takip işlemi sırasında hata oluştu.");
    }
  };

  // PROFİL FORMU
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const saveProfile = async () => {
    try {
      await client.put(`/users/update_profile/${myId}`, {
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

  if (!profile) return <Typography>Yükleniyor...</Typography>;

  const firstLetter = profile.username?.charAt(0).toUpperCase();

  return (
    <Box sx={{ p: 4 }}>
      {/* PROFİL KARTI */}
      <Paper sx={{ p: 4, mb: 4, borderRadius: 4, bgcolor: "#111827" }}>
        <Stack direction="row" spacing={3} alignItems="center">
          <Avatar
  sx={{ width: 90, height: 90, bgcolor: "#6366F1", fontSize: 36 }}
  src={
    profile.profile_image
      ? `http://localhost:8000/${profile.profile_image}`
      : undefined
  }
>
  {!profile.profile_image && firstLetter}
</Avatar>


          <Box>
            <Typography variant="h5">{profile.username}</Typography>
            <Typography sx={{ color: "gray" }}>{profile.email}</Typography>

            {profile.bio && <Typography sx={{ mt: 1 }}>{profile.bio}</Typography>}

            <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
              <Typography>Takipçi: {followers.length}</Typography>
              <Typography>Takip Edilen: {following.length}</Typography>
            </Stack>

            {userId === myId ? (
              <Button
                variant="outlined"
                sx={{ mt: 2 }}
                onClick={() => setEditMode((p) => !p)}
              >
                Profili Düzenle
              </Button>
            ) : (
              <Button variant="contained" sx={{ mt: 2 }} onClick={toggleFollow}>
                {isFollowing ? "Takipten Çık" : "Takip Et"}
              </Button>
            )}
          </Box>
        </Stack>
      </Paper>

      {/* PROFİL DÜZENLEME ALANI */}
      {editMode && userId === myId && (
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

            {/* Fotoğraf Yükleme */}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files[0])}
            />
            <Button onClick={uploadImage}>Profil Fotoğrafını Yükle</Button>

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

        {following.length === 0 && (
          <Typography sx={{ color: "gray" }}>Kimseyi takip etmiyor.</Typography>
        )}

        {following.map((u) => (
          <Typography
            key={u.id}
            sx={{ cursor: "pointer" }}
            onClick={() => navigate(`/profile/${u.id}`)}
          >
            • {u.username}
          </Typography>
        ))}

        <Typography variant="h6" sx={{ mt: 4 }}>
          Takipçileri
        </Typography>
        <Divider sx={{ my: 2 }} />

        {followers.length === 0 && (
          <Typography sx={{ color: "gray" }}>Takipçisi yok.</Typography>
        )}

        {followers.map((u) => (
          <Typography
            key={u.id}
            sx={{ cursor: "pointer" }}
            onClick={() => navigate(`/profile/${u.id}`)}
          >
            • {u.username}
          </Typography>
        ))}
      </Paper>
    </Box>
  );
}
