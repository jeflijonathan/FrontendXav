import React, { useState } from "react";
import {
    Autocomplete,
    Button,
    Divider,
    FormControlLabel,
    Grid,
    IconButton,
    InputAdornment,
    Switch,
    TextField,
    Typography,
} from "@mui/material";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { snackbar } from "@utils/snackbar";
import type { EmployeeResponseModel } from "@api/employee/model";
import type { SupervisorFormState } from "../utils/supervisorForm";

interface SupervisorFormFieldsProps {
    form: SupervisorFormState;
    setForm: React.Dispatch<React.SetStateAction<SupervisorFormState>>;
    pembimbingEmployees: EmployeeResponseModel[];
    isEdit?: boolean;
}

const SupervisorFormFields: React.FC<SupervisorFormFieldsProps> = ({
    form,
    setForm,
    pembimbingEmployees,
    isEdit = false,
}) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <Grid container spacing={2} sx={{ pt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
                <TextField
                    fullWidth
                    size="small"
                    label="Nama IDUKA *"
                    value={form.nama_iduka}
                    onChange={(e) => setForm((p) => ({ ...p, nama_iduka: e.target.value }))}
                />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                    fullWidth
                    size="small"
                    label="Bidang Usaha *"
                    value={form.bidang_usaha}
                    onChange={(e) => setForm((p) => ({ ...p, bidang_usaha: e.target.value }))}
                />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                    fullWidth
                    size="small"
                    label="Nomor Telepon / Faximile *"
                    value={form.nomor_telepon}
                    onChange={(e) => setForm((p) => ({ ...p, nomor_telepon: e.target.value }))}
                />
            </Grid>
            <Grid size={{ xs: 12 }}>
                <TextField
                    fullWidth
                    size="small"
                    multiline
                    minRows={2}
                    label="Alamat *"
                    value={form.alamat}
                    onChange={(e) => setForm((p) => ({ ...p, alamat: e.target.value }))}
                />
            </Grid>
            <Grid size={{ xs: 12 }}>
                <TextField
                    fullWidth
                    size="small"
                    label="Nama Pimpinan / Direktur *"
                    value={form.nama_pimpinan}
                    onChange={(e) => setForm((p) => ({ ...p, nama_pimpinan: e.target.value }))}
                />
            </Grid>
            <Grid size={{ xs: 12 }}>
                <Autocomplete
                    options={pembimbingEmployees}
                    getOptionLabel={(opt) =>
                        opt.formatted_name ||
                        `${opt.first_name || ""} ${opt.last_name || ""}`.trim() ||
                        opt.niy ||
                        ""
                    }
                    value={pembimbingEmployees.find((e) => e.id === form.id_guru) || null}
                    onChange={(_, newValue) => setForm((p) => ({ ...p, id_guru: newValue?.id || "" }))}
                    noOptionsText="Belum ada pegawai dengan role Guru Pembimbing (atur di Pengguna > Pegawai)"
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            fullWidth
                            size="small"
                            label="Guru Pembimbing (Role guru_pembimbing)"
                            placeholder="Pilih 1 guru pembimbing dari pegawai..."
                            helperText={
                                pembimbingEmployees.length === 0
                                    ? "Belum ada pegawai dengan role guru_pembimbing. Tambahkan role Guru Pembimbing di menu Pengguna > Pegawai."
                                    : undefined
                            }
                        />
                    )}
                />
            </Grid>

            <Grid size={{ xs: 12 }}>
                <Divider sx={{ my: 0.5 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                        KOORDINAT LOKASI PKL (GPS)
                    </Typography>
                </Divider>
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                    fullWidth
                    size="small"
                    label="Latitude"
                    placeholder="-2.976074"
                    value={form.latitude}
                    onChange={(e) => setForm((p) => ({ ...p, latitude: e.target.value }))}
                />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                    fullWidth
                    size="small"
                    label="Longitude"
                    placeholder="104.775431"
                    value={form.longitude}
                    onChange={(e) => setForm((p) => ({ ...p, longitude: e.target.value }))}
                />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                    fullWidth
                    size="small"
                    type="number"
                    label="Radius (meter)"
                    value={form.radius_meters}
                    onChange={(e) => setForm((p) => ({ ...p, radius_meters: e.target.value }))}
                />
            </Grid>
            <Grid size={{ xs: 12 }}>
                <Button
                    size="small"
                    variant="outlined"
                    startIcon={<MyLocationIcon />}
                    onClick={() => {
                        if (!navigator.geolocation) {
                            snackbar.error("Browser tidak mendukung Geolocation API.");
                            return;
                        }
                        navigator.geolocation.getCurrentPosition(
                            (pos) => {
                                setForm((p) => ({
                                    ...p,
                                    latitude: pos.coords.latitude.toFixed(6),
                                    longitude: pos.coords.longitude.toFixed(6),
                                }));
                                snackbar.info("Koordinat GPS saat ini berhasil diambil.");
                            },
                            () => snackbar.error("Gagal mengambil koordinat GPS. Pastikan izin lokasi aktif."),
                            { enableHighAccuracy: true, timeout: 12000 }
                        );
                    }}
                >
                    Ambil Koordinat GPS Saat Ini
                </Button>
            </Grid>

            <Grid size={{ xs: 12 }}>
                <Divider sx={{ my: 0.5 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                        AKUN LOGIN PKL
                    </Typography>
                </Divider>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                    fullWidth
                    size="small"
                    label="Username *"
                    value={form.username}
                    onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                    fullWidth
                    size="small"
                    label="Email (Opsional)"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
            </Grid>
            <Grid size={{ xs: 12 }}>
                <TextField
                    fullWidth
                    size="small"
                    label={isEdit ? "Password Baru (Kosongkan jika tidak diubah)" : "Password *"}
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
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
                <FormControlLabel
                    control={
                        <Switch
                            checked={form.status}
                            onChange={(e) => setForm((p) => ({ ...p, status: e.target.checked }))}
                            color="success"
                        />
                    }
                    label={form.status ? "Status: Aktif" : "Status: Nonaktif"}
                />
            </Grid>
        </Grid>
    );
};

export default SupervisorFormFields;
