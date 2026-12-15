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
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import SaveIcon from "@mui/icons-material/Save";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import InternshipSupervisorService from "@api/internshipSupervisor/service";
import type { InternshipSupervisorModel } from "@api/internshipSupervisor/model";
import useAuthStore from "@common/store/useAuthStore";
import { snackbar } from "@utils/snackbar";

const PklProfile: React.FC = () => {
    const service = useMemo(() => new InternshipSupervisorService(), []);
    const { user, updateUser } = useAuthStore();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [profile, setProfile] = useState<InternshipSupervisorModel | null>(null);
    const [showPassword, setShowPassword] = useState(false);

    const [namaIduka, setNamaIduka] = useState("");
    const [pembimbingIduka, setPembimbingIduka] = useState("");
    const [bidangUsaha, setBidangUsaha] = useState("");
    const [nomorTelepon, setNomorTelepon] = useState("");
    const [alamat, setAlamat] = useState("");
    const [namaPimpinan, setNamaPimpinan] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        service
            .getMyProfile()
            .then((data) => {
                if (!mounted) return;
                setProfile(data);
                setNamaIduka(data.nama_iduka || "");
                setPembimbingIduka(data.pembimbing_iduka || data.nama_pembimbing_1 || "");
                setBidangUsaha(data.bidang_usaha || "");
                setNomorTelepon(data.nomor_telepon || "");
                setAlamat(data.alamat || "");
                setNamaPimpinan(data.nama_pimpinan || "");
                setEmail(data.email || "");
            })
            .catch((err: any) => {
                snackbar.error(err?.message || "Gagal memuat profil pembimbing PKL");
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
        if (!namaIduka.trim() || !pembimbingIduka.trim() || !bidangUsaha.trim() || !nomorTelepon.trim() || !alamat.trim() || !namaPimpinan.trim()) {
            snackbar.error("Mohon lengkapi seluruh field wajib yang bertanda *.");
            return;
        }
        if (password.trim() && password.trim().length < 6) {
            snackbar.error("Password baru minimal 6 karakter.");
            return;
        }

        setSaving(true);
        try {
            const updated = await service.updateMyProfile({
                nama_iduka: namaIduka.trim(),
                pembimbing_iduka: pembimbingIduka.trim(),
                bidang_usaha: bidangUsaha.trim(),
                nomor_telepon: nomorTelepon.trim(),
                alamat: alamat.trim(),
                nama_pimpinan: namaPimpinan.trim(),
                email: email.trim(),
                password: password.trim() || undefined,
            });
            setProfile(updated);
            setPassword("");
            if (user) {
                updateUser({
                    full_name: updated.pembimbing_iduka || updated.nama_iduka,
                    identifier: updated.nama_iduka,
                });
            }
            snackbar.success("Profil Pembimbing PKL / IDUKA berhasil diperbarui.");
        } catch (err: any) {
            const msg =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.message ||
                "Gagal menyimpan perubahan profil";
            snackbar.error(msg);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", py: 10, gap: 2 }}>
                <CircularProgress />
                <Typography variant="body2" color="text.secondary">
                    Memuat profil Pembimbing PKL / IDUKA...
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ maxWidth: 960, mx: "auto", pb: 6 }}>
            <Card
                variant="outlined"
                sx={{
                    p: 3,
                    mb: 3,
                    borderRadius: 3,
                    background: "linear-gradient(135deg, #0d2b4e 0%, #1e40af 100%)",
                    color: "#ffffff",
                }}
            >
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2.5} alignItems={{ xs: "flex-start", sm: "center" }}>
                    <Avatar
                        sx={{
                            width: 68,
                            height: 68,
                            bgcolor: "rgba(255,255,255,0.18)",
                            color: "#fdba45",
                            fontSize: 28,
                            fontWeight: 800,
                        }}
                    >
                        <BusinessCenterIcon fontSize="large" />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                            <Typography variant="h5" sx={{ fontWeight: 800 }}>
                                {profile?.pembimbing_iduka || profile?.nama_iduka || "Pembimbing IDUKA"}
                            </Typography>
                            <Chip
                                label="PEMBIMBING IDUKA"
                                size="small"
                                sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "#fff", fontWeight: 700 }}
                            />
                            <Chip
                                label={profile?.status ? "Aktif" : "Nonaktif"}
                                size="small"
                                sx={{
                                    bgcolor: profile?.status ? "#16a34a" : "rgba(255,255,255,0.22)",
                                    color: "#ffffff",
                                    fontWeight: 700,
                                }}
                            />
                        </Stack>
                        <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.85)", mt: 0.5 }}>
                            {profile?.nama_iduka} • {profile?.bidang_usaha}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.75)", display: "block", mt: 0.5 }}>
                            Guru Pembimbing Sekolah: <strong>{profile?.guru_pembimbing_name || "-"}</strong>
                        </Typography>
                    </Box>
                </Stack>
            </Card>

            <Card variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                    Informasi Identitas IDUKA & Akun
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                    Perbarui profil IDUKA, kontak pembimbing, atau kata sandi akun login Portal PKL Anda.
                </Typography>
                <Divider sx={{ mb: 3 }} />

                <form onSubmit={handleSave}>
                    <Grid container spacing={2.25}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                size="small"
                                label="Nama IDUKA *"
                                value={namaIduka}
                                onChange={(e) => setNamaIduka(e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                size="small"
                                label="Nama Pembimbing IDUKA *"
                                value={pembimbingIduka}
                                onChange={(e) => setPembimbingIduka(e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                size="small"
                                label="Bidang Usaha *"
                                value={bidangUsaha}
                                onChange={(e) => setBidangUsaha(e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                size="small"
                                label="Nomor Telepon / Faximile *"
                                value={nomorTelepon}
                                onChange={(e) => setNomorTelepon(e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <TextField
                                fullWidth
                                size="small"
                                label="Nama Pimpinan / Direktur *"
                                value={namaPimpinan}
                                onChange={(e) => setNamaPimpinan(e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <TextField
                                fullWidth
                                size="small"
                                multiline
                                minRows={2}
                                label="Alamat IDUKA *"
                                value={alamat}
                                onChange={(e) => setAlamat(e.target.value)}
                            />
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                            <Divider sx={{ my: 0.5 }} />
                        </Grid>

                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                size="small"
                                label="Username Login"
                                value={profile?.username || ""}
                                disabled
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                size="small"
                                type="email"
                                label="Email (Opsional)"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <TextField
                                fullWidth
                                size="small"
                                label="Kata Sandi Baru (Kosongkan jika tidak ingin mengubah)"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                slotProps={{
                                    input: {
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton size="small" onClick={() => setShowPassword((s) => !s)}>
                                                    {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                        </Grid>

                        <Grid size={{ xs: 12 }}>
                            <Stack direction="row" justifyContent="flex-end" sx={{ pt: 1 }}>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    startIcon={<SaveIcon />}
                                    disabled={saving}
                                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2, px: 3 }}
                                >
                                    {saving ? "Menyimpan..." : "Simpan Perubahan"}
                                </Button>
                            </Stack>
                        </Grid>
                    </Grid>
                </form>
            </Card>
        </Box>
    );
};

export default PklProfile;
