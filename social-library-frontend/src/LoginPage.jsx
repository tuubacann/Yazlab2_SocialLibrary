// src/LoginPage.jsx
import { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  Tabs,
  Tab,
  Link,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import client from "./api/client.js";      // projendeki client yolu
import { setUserId } from "./utils/users.js"; // senin utils dosyana göre yol doğruysa bırak

function LoginPage() {
  const [tab, setTab] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    passwordAgain: "",
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Şifremi unuttum dialog
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotMsg, setForgotMsg] = useState("");
  const [forgotErr, setForgotErr] = useState("");

  const navigate = useNavigate();

  const handleChangeField = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleTabChange = (e, newValue) => {
    setTab(newValue);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (tab === "register") {
      if (!form.username || !form.email || !form.password || !form.passwordAgain) {
        setErrorMsg("Lütfen tüm alanları doldurun.");
        return;
      }
      if (form.password !== form.passwordAgain) {
        setErrorMsg("Şifre ve şifre tekrarı uyuşmuyor.");
        return;
      }
    }

    if (tab === "login") {
      if (!form.email || !form.password) {
        setErrorMsg("Lütfen e-posta ve şifreyi girin.");
        return;
      }
    }

    try {
      setLoading(true);

      if (tab === "register") {
        // Kayıt ol
        const res = await client.post("/users/create", {
          username: form.username,
          email: form.email,
          password: form.password,
        });

        setSuccessMsg("Kayıt başarılı! Şimdi giriş yapabilirsiniz.");
        setTab("login");
      } else {
        // Giriş yap
        const res = await client.post("/users/login", {
          email: form.email,
          password: form.password,
        });

        const userId = res.data.id;
        if (!userId) {
          setErrorMsg("Sunucudan kullanıcı ID gelmedi.");
          return;
        }

        setUserId(userId);
        navigate("/"); // ana sayfaya yönlendir
      }
    } catch (err) {
      console.error(err);
      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        (tab === "login"
          ? "E-posta veya şifre hatalı."
          : "Kayıt olurken bir hata oluştu.");
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setForgotErr("");
    setForgotMsg("");

    if (!forgotEmail) {
      setForgotErr("Lütfen e-posta adresinizi girin.");
      return;
    }

    try {
      await client.post("/users/forgot-password", { email: forgotEmail });
      setForgotMsg(
        "Eğer bu e-posta sistemde kayıtlıysa sıfırlama bağlantısı gönderildi."
      );
    } catch (err) {
      console.error(err);
      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        "Şifre sıfırlama sırasında bir hata oluştu.";
      setForgotErr(message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "radial-gradient(circle at top, #141b3f 0, #050816 55%, #000 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Paper
        elevation={10}
        sx={{
          width: 420,
          maxWidth: "95vw",
          borderRadius: 4,
          p: 4,
          bgcolor: "#141622",
          color: "white",
        }}
      >
        <Typography
          variant="h5"
          sx={{ fontWeight: 700, textAlign: "center", mb: 2 }}
        >
          Sosyal Kütüphane
        </Typography>

        <Tabs
          value={tab}
          onChange={handleTabChange}
          centered
          textColor="secondary"
          indicatorColor="secondary"
          sx={{
            mb: 3,
            "& .MuiTab-root": { color: "#aaa" },
            "& .Mui-selected": { color: "#fff !important", fontWeight: 600 },
          }}
        >
          <Tab value="login" label="Giriş Yap" />
          <Tab value="register" label="Kayıt Ol" />
        </Tabs>

        {errorMsg && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMsg}
          </Alert>
        )}
        {successMsg && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {successMsg}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            {tab === "register" && (
              <TextField
                label="Kullanıcı Adı"
                name="username"
                value={form.username}
                onChange={handleChangeField}
                fullWidth
                variant="outlined"
                InputLabelProps={{ sx: { color: "#9ca3af" } }}
                InputProps={{
                  sx: {
                    bgcolor: "#0b1020",
                    borderRadius: 2,
                    color: "#e5e7eb",
                  },
                }}
              />
            )}

            <TextField
              label="E-posta"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChangeField}
              fullWidth
              variant="outlined"
              InputLabelProps={{ sx: { color: "#9ca3af" } }}
              InputProps={{
                sx: {
                  bgcolor: "#0b1020",
                  borderRadius: 2,
                  color: "#e5e7eb",
                },
              }}
            />

            <TextField
              label="Şifre"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChangeField}
              fullWidth
              variant="outlined"
              InputLabelProps={{ sx: { color: "#9ca3af" } }}
              InputProps={{
                sx: {
                  bgcolor: "#0b1020",
                  borderRadius: 2,
                  color: "#e5e7eb",
                },
              }}
            />

            {tab === "register" && (
              <TextField
                label="Şifre Tekrar"
                name="passwordAgain"
                type="password"
                value={form.passwordAgain}
                onChange={handleChangeField}
                fullWidth
                variant="outlined"
                InputLabelProps={{ sx: { color: "#9ca3af" } }}
                InputProps={{
                  sx: {
                    bgcolor: "#0b1020",
                    borderRadius: 2,
                    color: "#e5e7eb",
                  },
                }}
              />
            )}

            {tab === "login" && (
              <Box sx={{ textAlign: "right", mt: -1 }}>
                <Link
                  component="button"
                  type="button"
                  onClick={() => {
                    setForgotEmail(form.email);
                    setForgotErr("");
                    setForgotMsg("");
                    setForgotOpen(true);
                  }}
                  sx={{
                    fontSize: 14,
                    color: "#a5b4fc",
                    "&:hover": { textDecoration: "underline" },
                  }}
                >
                  Şifremi Unuttum
                </Link>
              </Box>
            )}

            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{
                mt: 1,
                py: 1.2,
                borderRadius: 2,
                fontWeight: 600,
                fontSize: 16,
                background:
                  "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)",
              }}
            >
              {tab === "login" ? "Giriş Yap" : "Kayıt Ol"}
            </Button>
          </Stack>
        </Box>
      </Paper>

      <Dialog open={forgotOpen} onClose={() => setForgotOpen(false)}>
        <DialogTitle>Şifremi Sıfırla</DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          {forgotErr && (
            <Alert severity="error" sx={{ mb: 1 }}>
              {forgotErr}
            </Alert>
          )}
          {forgotMsg && (
            <Alert severity="success" sx={{ mb: 1 }}>
              {forgotMsg}
            </Alert>
          )}
          <TextField
            autoFocus
            margin="dense"
            label="E-posta Adresiniz"
            type="email"
            fullWidth
            variant="outlined"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setForgotOpen(false)}>Kapat</Button>
          <Button onClick={handleForgotPassword} variant="contained">
            Sıfırlama Linki Gönder
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default LoginPage;
