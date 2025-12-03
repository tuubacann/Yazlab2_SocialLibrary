// src/components/ProfileModal.jsx
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  Alert,
} from "@mui/material";
import { useState, useEffect } from "react";
import client from "../api/client";
import { getUserId } from "../utils/users";

function ProfileModal({ open, onClose }) {
  const userId = getUserId();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // MEVCUT PROFİLİ ÇEK (modal açılınca)
  useEffect(() => {
    if (!open) return;

    async function loadProfile() {
      try {
        const res = await client.get(`/users/${userId}`);
        setForm({
          username: res.data.username,
          email: res.data.email,
          password: "",
        });
      } catch (err) {
        console.error(err);
      }
    }

    loadProfile();
  }, [open]);

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const saveProfile = async () => {
    setError("");
    setSuccess("");

    try {
      const res = await client.put(`/users/update_profile/${userId}`, {
        username: form.username,
        email: form.email,
        password: form.password || "",
      });

      setSuccess("Profil başarıyla güncellendi!");
    } catch (err) {
      console.error(err);
      const msg =
        err?.response?.data?.detail || "Profil güncellenirken bir hata oluştu.";
      setError(msg);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Profil Ayarları</DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}

          <TextField
            label="Kullanıcı Adı"
            name="username"
            value={form.username}
            onChange={handleChange}
            fullWidth
          />

          <TextField
            label="Email"
            name="email"
            value={form.email}
            onChange={handleChange}
            fullWidth
          />

          <TextField
            label="Yeni Şifre"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            fullWidth
          />
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Kapat</Button>
        <Button variant="contained" onClick={saveProfile}>
          Kaydet
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ProfileModal;
