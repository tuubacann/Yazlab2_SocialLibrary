import { Link as RouterLink, useLocation, Outlet } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Container,
  Button,
  Stack,
} from "@mui/material";
import { useState, useEffect } from "react";

import { getUserId } from "./utils/users.js";
import client from "./api/client.js";
import ProfileModal from "./components/ProfileModal";

const navItems = [
  { label: "Ana Sayfa", to: "/" },
  { label: "Ara", to: "/search" },
  { label: "Kütüphanem", to: "/library" },
  { label: "Feed", to: "/feed" },
];

function MainLayout() {
  const location = useLocation();

  // Kullanıcı adı state
  const [username, setUsername] = useState("");

  // (Şu an modal kullanmıyoruz ama kalsın, istersen sonra silebiliriz)
  const [profileOpen, setProfileOpen] = useState(false);

  // Kullanıcı adı yükle
  useEffect(() => {
    const savedId = getUserId();
    if (!savedId) return;

    client
      .get(`/users/${savedId}`)
      .then((res) => {
        setUsername(res.data.username);
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top, #1f2937 0, #020617 45%, #000 100%)",
        color: "text.primary",
      }}
    >
      {/* NAVBAR */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          backgroundColor: "rgba(15,23,42,0.9)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(148,163,184,0.2)",
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          {/* LOGO */}
          <Typography
            variant="h6"
            component={RouterLink}
            to="/"
            sx={{
              textDecoration: "none",
              color: "primary.main",
              fontWeight: 700,
            }}
          >
            Social Library
          </Typography>

          {/* NAV BUTTONS */}
          <Stack direction="row" spacing={2} alignItems="center">
            {navItems.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Button
                  key={item.to}
                  component={RouterLink}
                  to={item.to}
                  size="small"
                  sx={{
                    textTransform: "none",
                    borderRadius: 999,
                    px: 2.5,
                    fontWeight: active ? 700 : 400,
                    backgroundColor: active ? "primary.main" : "transparent",
                    color: active ? "#fff" : "rgba(226,232,240,0.8)",
                  }}
                >
                  {item.label}
                </Button>
              );
            })}

            {/* PROFİL BUTONU → /profile SAYFASINA GÖTÜRÜR */}
            <Button
              size="small"
              component={RouterLink}
              to="/profile"
              sx={{
                textTransform: "none",
                borderRadius: 999,
                px: 2.5,
                color: "rgba(226,232,240,0.8)",
              }}
            >
              Profil
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Kullanıcı Adı Kutusu – LOGO ALTINDA */}
      {username && (
        <Box
          sx={{
            mt: 2,
            ml: 3,
            width: "fit-content",
            px: 3,
            py: 1,
            borderRadius: 2,
            backgroundColor: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.15)",
            color: "white",
            fontWeight: 600,
            fontSize: 15,
            backdropFilter: "blur(8px)",
            display: "inline-block",
          }}
        >
          {username}
        </Box>
      )}

      {/* SAYFA İÇERİKLERİ */}
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Outlet />
      </Container>

      {/* Eski modal (şu an kullanılmıyor, istersen kaldırabiliriz) */}
      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </Box>
  );
}

export default MainLayout;
