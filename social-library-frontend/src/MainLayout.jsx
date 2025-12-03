import { Link as RouterLink, useLocation, Outlet } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Container,
  Button,
  Stack,
  TextField,
} from "@mui/material";
import { useState, useEffect } from "react";

import { getUserId, setUserId } from "./utils/users.js";
import ProfileModal from "./components/ProfileModal";

const navItems = [
  { label: "Ana Sayfa", to: "/" },
  { label: "Ara", to: "/search" },
  { label: "Kütüphanem", to: "/library" },
  { label: "Feed", to: "/feed" },
];

function MainLayout() {
  const location = useLocation();

  // Kullanıcı ID state
  const [userId, setUserIdState] = useState("");

  // Profil modal state
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const savedId = getUserId();
    if (savedId) setUserIdState(savedId);
  }, []);

  const handleSave = () => {
    if (userId.trim() !== "") {
      setUserId(userId);
      alert("Kullanıcı ID kaydedildi!");
    }
  };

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
          <Stack direction="row" spacing={1.5} alignItems="center">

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

            {/* PROFIL BUTONU */}
            <Button
              size="small"
              onClick={() => setProfileOpen(true)}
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

      {/* USER ID BAR */}
      <Box
        sx={{
          px: 3,
          py: 2,
          backgroundColor: "rgba(15,23,42,0.75)",
          borderBottom: "1px solid rgba(148,163,184,0.25)",
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <TextField
          label="Kullanıcı ID"
          variant="outlined"
          size="small"
          value={userId}
          onChange={(e) => setUserIdState(e.target.value)}
          sx={{
            width: "150px",
            backgroundColor: "rgba(255,255,255,0.05)",
            borderRadius: 1,
          }}
        />
        <Button
          variant="contained"
          size="small"
          onClick={handleSave}
          sx={{ textTransform: "none", borderRadius: 999 }}
        >
          Kaydet
        </Button>
      </Box>

      {/* ANA SAYFA BURADA YÜKLENECEK */}
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Outlet />
      </Container>

      {/* PROFIL MODALI */}
      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </Box>
  );
}

export default MainLayout;
