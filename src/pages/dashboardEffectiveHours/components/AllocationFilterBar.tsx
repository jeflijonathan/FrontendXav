import React from "react";
import {
  Box,
  TextField,
  InputAdornment,
  Button,
  ButtonGroup,
  FormControl,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
  Chip,
  Typography,
  Divider,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import CategoryIcon from "@mui/icons-material/Category";
import SchoolIcon from "@mui/icons-material/School";
import ClassOutlinedIcon from "@mui/icons-material/ClassOutlined";
import useDashboardEffectiveHoursStore from "../store";
import { useAllocationFilters } from "../List/hook/useAllocationFilters";
import { useAllocationList } from "../List/hook/useAllocationList";

interface Props {
  onRefresh: () => void;
  schoolInfoList: any[];
  selectedSchoolInfoId: string;
  onSelectSchoolInfo: (id: string) => void;
  onOpenCreate: () => void;
}

const categoryColors: Record<string, { active: string; border: string; text: string }> = {
  default:    { active: "#6366f1", border: "#c7d2fe", text: "#4338ca" },
  kejuruan:  { active: "#d97706", border: "#fde68a", text: "#92400e" },
  umum:      { active: "#2563eb", border: "#bfdbfe", text: "#1d4ed8" },
  "muatan nasional":    { active: "#16a34a", border: "#bbf7d0", text: "#166534" },
  "muatan kewilayahan": { active: "#9333ea", border: "#e9d5ff", text: "#7e22ce" },
};

const getCatColor = (cat: string) => {
  const key = Object.keys(categoryColors).find(
    (k) => k !== "default" && cat.toLowerCase().includes(k)
  );
  return categoryColors[key || "default"];
};

export const AllocationFilterBar: React.FC<Props> = ({
  onRefresh,
  schoolInfoList,
  selectedSchoolInfoId,
  onSelectSchoolInfo,
  onOpenCreate,
}) => {
  const { state } = useDashboardEffectiveHoursStore();
  const {
    handleSearch,
    handleFaseChange,
    handleKelasChange,
    handleMajorChange,
    handleCategoryChange,
  } = useAllocationFilters();
  const { categoryOptions, activeCategory, majorOptions } = useAllocationList();

  const currentFase = state.filters.fase;
  const currentKelas = state.filters.kelas || "all";
  const currentMajor = state.filters.major || "all";

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        p: { xs: 1.5, sm: 2 },
        borderRadius: 2.5,
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
        boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
      }}
    >
      {/* ROW 1: Pencarian + Filter Tahun Ajaran + Tombol Tambah Mata Pelajaran + Refresh */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "stretch", md: "center" },
          gap: 1.25,
        }}
      >
        {/* Search Bar */}
        <Box sx={{ flex: 1, minWidth: { xs: "100%", md: 240 } }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Cari mata pelajaran, kode, jurusan, kategori..."
            value={state.search.value}
            onChange={(e) => handleSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
                sx: {
                  borderRadius: 2,
                  height: 40,
                  bgcolor: (theme) => (theme.palette.mode === "dark" ? "grey.900" : "#f8fafc"),
                },
              },
            }}
          />
        </Box>

        {/* Tahun Ajaran + Tombol Create + Refresh */}
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 1.25,
          }}
        >
          {schoolInfoList.length > 0 && (
            <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 205 }, flex: { xs: 1, sm: "0 0 auto" } }}>
              <Select
                value={selectedSchoolInfoId}
                onChange={(e) => onSelectSchoolInfo(e.target.value)}
                displayEmpty
                startAdornment={
                  <InputAdornment position="start">
                    <CalendarMonthIcon fontSize="small" sx={{ color: "primary.main" }} />
                  </InputAdornment>
                }
                sx={{
                  borderRadius: 2,
                  height: 40,
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  bgcolor: (theme) => (theme.palette.mode === "dark" ? "grey.900" : "#f8fafc"),
                }}
              >
                {schoolInfoList.map((info: any) => (
                  <MenuItem
                    key={info.id_school_information}
                    value={info.id_school_information}
                    sx={{ fontSize: "0.82rem", fontWeight: info.status ? 700 : 500 }}
                  >
                    T.A. {info.periode} {info.status ? "(Aktif)" : ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          <Button
            variant="contained"
            color="primary"
            onClick={onOpenCreate}
            startIcon={<AddIcon />}
            sx={{
              borderRadius: 2,
              height: 40,
              fontWeight: 700,
              textTransform: "none",
              whiteSpace: "nowrap",
              px: 2,
              flex: { xs: 1, sm: "0 0 auto" },
              boxShadow: "0 2px 6px rgba(37,99,235,0.22)",
            }}
          >
            Tambah Mata Pelajaran
          </Button>

          <Tooltip title="Muat ulang data">
            <IconButton
              size="small"
              onClick={onRefresh}
              sx={{
                border: 1,
                borderColor: "divider",
                borderRadius: 2,
                width: 40,
                height: 40,
                flexShrink: 0,
                bgcolor: (theme) => (theme.palette.mode === "dark" ? "grey.900" : "#f8fafc"),
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <RefreshIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Divider sx={{ opacity: 0.6 }} />

      {/* ROW 2: Filter Kelas + Filter Fase + Filter Jurusan + Filter Kategori */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.25,
        }}
      >
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.25 }}>
          {/* Filter Kelas (Baru) */}
          <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 145 } }}>
            <Select
              value={currentKelas}
              onChange={(e) => handleKelasChange(e.target.value)}
              displayEmpty
              startAdornment={
                <ClassOutlinedIcon sx={{ color: "primary.main", mr: 0.85, fontSize: 17 }} />
              }
              sx={{
                borderRadius: 2,
                height: 36,
                fontSize: "0.8rem",
                fontWeight: 600,
                bgcolor: (theme) => (theme.palette.mode === "dark" ? "grey.900" : "#f8fafc"),
              }}
            >
              <MenuItem value="all" sx={{ fontSize: "0.8rem" }}>Semua Kelas</MenuItem>
              <MenuItem value="X" sx={{ fontSize: "0.8rem" }}>Kelas X</MenuItem>
              <MenuItem value="XI" sx={{ fontSize: "0.8rem" }}>Kelas XI</MenuItem>
              <MenuItem value="XII" sx={{ fontSize: "0.8rem" }}>Kelas XII</MenuItem>
            </Select>
          </FormControl>

          {/* Filter Fase */}
          <ButtonGroup size="small" variant="outlined" sx={{ height: 36 }}>
            {(["all", "E", "F"] as const).map((fase) => (
              <Button
                key={fase}
                variant={currentFase === fase ? "contained" : "outlined"}
                onClick={() => handleFaseChange(fase)}
                sx={{ fontWeight: 600, textTransform: "none", px: 1.4, fontSize: "0.78rem", whiteSpace: "nowrap" }}
              >
                {fase === "all" ? "Semua Fase" : fase === "E" ? "Fase E (X)" : "Fase F (XI/XII)"}
              </Button>
            ))}
          </ButtonGroup>

          {/* Dropdown Jurusan */}
          <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 195 } }}>
            <Select
              value={currentMajor}
              onChange={(e) => handleMajorChange(e.target.value)}
              displayEmpty
              startAdornment={
                <SchoolIcon sx={{ color: "primary.main", mr: 0.85, fontSize: 17 }} />
              }
              sx={{
                borderRadius: 2,
                height: 36,
                fontSize: "0.8rem",
                fontWeight: 600,
                bgcolor: (theme) => (theme.palette.mode === "dark" ? "grey.900" : "#f8fafc"),
              }}
            >
              <MenuItem value="all" sx={{ fontSize: "0.8rem" }}>Semua Jurusan</MenuItem>
              <MenuItem value="general" sx={{ fontSize: "0.8rem" }}>General (All Majors)</MenuItem>
              {majorOptions.map((m) => (
                <MenuItem key={m.id} value={m.id} sx={{ fontSize: "0.8rem" }}>
                  {m.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* Filter Kategori */}
        {categoryOptions.length > 0 && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.4, mr: 0.25 }}>
              <CategoryIcon sx={{ fontSize: 15, color: "text.secondary" }} />
              <Typography
                variant="caption"
                sx={{ fontWeight: 700, color: "text.secondary", fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: 0.4 }}
              >
                Kategori:
              </Typography>
            </Box>

            <Chip
              label="Semua"
              size="small"
              onClick={() => handleCategoryChange("all")}
              variant={activeCategory === "all" ? "filled" : "outlined"}
              sx={{
                fontWeight: 700,
                fontSize: "0.72rem",
                height: 26,
                borderRadius: 2,
                cursor: "pointer",
                bgcolor: activeCategory === "all" ? "text.secondary" : "transparent",
                color: activeCategory === "all" ? "background.paper" : "text.secondary",
                borderColor: "divider",
                "&:hover": { opacity: 0.85 },
              }}
            />

            {categoryOptions.map((cat) => {
              const col = getCatColor(cat);
              const isActive = activeCategory === cat;
              return (
                <Chip
                  key={cat}
                  label={cat}
                  size="small"
                  onClick={() => handleCategoryChange(isActive ? "all" : cat)}
                  variant={isActive ? "filled" : "outlined"}
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    height: 26,
                    borderRadius: 2,
                    cursor: "pointer",
                    bgcolor: isActive ? col.active : "transparent",
                    color: isActive ? "#fff" : col.text,
                    borderColor: col.border,
                    "&:hover": { opacity: 0.85 },
                  }}
                />
              );
            })}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default AllocationFilterBar;
