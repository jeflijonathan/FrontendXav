import React, { useEffect, useMemo, useState } from "react";
import {
    Avatar,
    Box,
    Button,
    Card,
    Chip,
    CircularProgress,
    Divider,
    Grid,
    IconButton,
    InputAdornment,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import FamilyRestroomIcon from "@mui/icons-material/FamilyRestroom";
import SaveIcon from "@mui/icons-material/Save";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import SchoolIcon from "@mui/icons-material/School";
import ParentService from "@api/parent/service";
import type { ParentMeProfileModel } from "@api/parent/model";
import useAuthStore from "@common/store/useAuthStore";
import { snackbar } from "@utils/snackbar";

const ParentProfile: React.FC = () => {
    const service = useMemo(() => new ParentService(), []);
    const { updateUser } = useAuthStore();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [profile, setProfile] = useState<ParentMeProfileModel | null>(null);
    const [showPassword, setShowPassword] = useState(false);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [occupation, setOccupation] = useState("");
    const [income, setIncome] = useState("");
    const [password, setPassword] = useState("");

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        service
            .getMyProfile()
            .then((data) => {
                if (!mounted) return;
                setProfile(data);
                setName(data.name || "");
                setEmail(data.email || "");
                setPhoneNumber(data.phone_number || "");
                setOccupation(data.occupation || "");
                setIncome(data.income || "");
            })
            .catch((err: any) => {
                snackbar.error(err?.message || "Gagal memuat profil orang tua");
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });
        return () => {
            mounted = false;
        };
    }, [service]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            snackbar.error("Nama lengkap wajib diisi.");
            return;
        }
        if (password.trim() && password.trim().length < 6) {
            snackbar.error("Password baru minimal 6 karakter.");
            return;
        }
        setSaving(true);
        try {
            const updated = await service.updateMyProfile({
                name: name.trim(),
                email: email.trim(),
                phone_number: phoneNumber.trim(),
                occupation: occupation.trim(),
                income: income.trim(),
                ...(password.trim() ? { password: password.trim() } : {}),
            });
            setProfile(updated);
            setPassword("");
            updateUser({ full_name: updated.name });
            snackbar.success("Profil orang tua berhasil diperbarui.");
        } catch (err: any) {
            snackbar.error(err?.message || "Gagal memperbarui profil orang tua.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
                <CircularProgress size={32} />
            </Box>
        );
    }

    return (
        <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 960, mx: "auto" }}>
            <Stack spacing={3}>
                <Card variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2.5} sx={{ alignItems: { sm: "center" } }}>
                        <Avatar sx={{ width: 64, height: 64, bgcolor: "primary.main", fontSize: 26, fontWeight: 800 }}>
                            {(profile?.name || "O").charAt(0).toUpperCase()}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                            <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                                    {profile?.name || "-"}
                                </Typography>
                                <Chip
                                    size="small"
                                    icon={<FamilyRestroomIcon />}
                                    color="primary"
                                    label="Orang Tua / Wali Siswa"
                                    sx={{ fontWeight: 700 }}
                                />
                            </Stack>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                Username: <strong>{profile?.username || "-"}</strong>
                                {profile?.nik ? ` • NIK: ${profile.nik}` : ""}
                            </Typography>
                        </Box>
                    </Stack>
                </Card>

                <Card variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2 }}>
                        Putra / Putri Tertaut ({profile?.children?.length || 0})
                    </Typography>
                    {!profile?.children?.length ? (
                        <Typography variant="body2" color="text.secondary">
                            Belum ada data siswa yang tertaut dengan akun orang tua ini.
                        </Typography>
                    ) : (
                        <Grid container spacing={2}>
                            {profile.children.map((child) => (
                                <Grid key={child.id} size={{ xs: 12, sm: 6 }}>
                                    <Card variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                                        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                                            <Avatar sx={{ bgcolor: "info.main", width: 40, height: 40 }}>
                                                <SchoolIcon fontSize="small" />
                                            </Avatar>
                                            <Box>
                                                <Typography variant="body1" sx={{ fontWeight: 700 }}>
                                                    {child.name}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    NIS: {child.nis}
                                                    {child.nisn ? ` • NISN: ${child.nisn}` : ""} • Kelas: {child.class_name}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    )}
                </Card>

                <Card variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.5 }}>
                        Edit Data Profil Orang Tua
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2.5 }}>
                        Perbarui informasi kontak atau kata sandi akun portal orang tua Anda.
                    </Typography>
                    <Divider sx={{ mb: 2.5 }} />

                    <Box component="form" onSubmit={handleSave}>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    size="small"
                                    fullWidth
                                    required
                                    label="Nama Lengkap *"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    size="small"
                                    fullWidth
                                    label="Email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    size="small"
                                    fullWidth
                                    label="Nomor Telepon"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    size="small"
                                    fullWidth
                                    label="Pekerjaan"
                                    value={occupation}
                                    onChange={(e) => setOccupation(e.target.value)}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    size="small"
                                    fullWidth
                                    label="Penghasilan"
                                    value={income}
                                    onChange={(e) => setIncome(e.target.value)}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    size="small"
                                    fullWidth
                                    label="Password Baru (kosongkan jika tidak diubah)"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    slotProps={{
                                        input: {
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => setShowPassword((p) => !p)}
                                                    >
                                                        {showPassword ? (
                                                            <VisibilityOffIcon fontSize="small" />
                                                        ) : (
                                                            <VisibilityIcon fontSize="small" />
                                                        )}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <Stack direction="row" sx={{ justifyContent: "flex-end", mt: 1 }}>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        startIcon={
                                            saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />
                                        }
                                        disabled={saving}
                                        sx={{ fontWeight: 800 }}
                                    >
                                        {saving ? "Menyimpan..." : "Simpan Profil"}
                                    </Button>
                                </Stack>
                            </Grid>
                        </Grid>
                    </Box>
                </Card>
            </Stack>
        </Box>
    );
};

export default ParentProfile;
