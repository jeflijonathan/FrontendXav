import React, { useState, useEffect } from 'react';
import {
    Box,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Grid,
    Typography,
    Button,
    Chip,
    InputAdornment,
} from '@mui/material';
import { BaseDialog, DialogHeader, DialogBody, DialogFooter } from '@components/Dialog';
import { useRosterJamStore, type DayName } from '../store';

const ALL_DAYS: DayName[] = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

/**
 * Menghitung jam selesai berdasarkan jam mulai + durasi menit
 * Contoh: "07:45" + 35 menit -> "08:20"
 */
const addMinutesToTime = (timeStr: string, minutesToAdd: number): string => {
    try {
        const parts = timeStr.trim().replace('.', ':').split(':');
        if (parts.length < 2) return timeStr;
        const hours = parseInt(parts[0], 10);
        const minutes = parseInt(parts[1], 10);
        if (isNaN(hours) || isNaN(minutes)) return timeStr;

        const totalMinutes = hours * 60 + minutes + minutesToAdd;
        const newHours = Math.floor(totalMinutes / 60) % 24;
        const newMinutes = totalMinutes % 60;

        const pad = (n: number) => n.toString().padStart(2, '0');
        return `${pad(newHours)}:${pad(newMinutes)}`;
    } catch {
        return timeStr;
    }
};

const AddSlotDialog: React.FC = () => {
    const { state, closeAddDialog, closeEditDialog, addSlotsBulk, updateSlot } = useRosterJamStore();

    const isEditMode = Boolean(state.editingSlot);
    const isOpen = state.isAddDialogOpen || isEditMode;
    const currentDay = state.editingSlot ? state.editingSlot.day : state.selectedDayForAdd;

    const availableDays: DayName[] = state.showSabtu
        ? ALL_DAYS
        : state.hariKerja.includes('5')
            ? ALL_DAYS.filter((d) => d !== 'Sabtu')
            : ALL_DAYS;

    const [jamMulai, setJamMulai] = useState<string>('07:00');
    const [jamSelesai, setJamSelesai] = useState<string>('07:45');
    const [durasiMenit, setDurasiMenit] = useState<number>(45);
    const [jenisJam, setJenisJam] = useState<string>('KBM');
    const [jumlahSlot, setJumlahSlot] = useState<number>(1);
    const [selectedDays, setSelectedDays] = useState<DayName[]>([]);

    useEffect(() => {
        if (state.editingSlot) {
            const slot = state.editingSlot.slot;
            setJenisJam(slot.jenisJam);
            setDurasiMenit(slot.durasiMenit || 45);
            setJumlahSlot(1);
            setSelectedDays([state.editingSlot.day]);

            const parts = slot.jam.split('-');
            if (parts.length >= 2) {
                setJamMulai(parts[0].trim());
                setJamSelesai(parts[1].trim());
            } else {
                setJamMulai('07:00');
                setJamSelesai('07:45');
            }
        } else if (state.isAddDialogOpen) {
            const defaultDur = state.jpDuration || 45;
            const daySlots = state.selectedDayForAdd
                ? state.schedules[state.selectedDayForAdd] || []
                : [];
            const lastSlot = daySlots[daySlots.length - 1];
            const nextStart = lastSlot?.jam?.split('-')[1]?.trim() || '07:00';

            setJamMulai(nextStart);
            setJamSelesai(addMinutesToTime(nextStart, defaultDur));
            setDurasiMenit(defaultDur);
            setJenisJam('KBM');
            setJumlahSlot(1);
            setSelectedDays(state.selectedDayForAdd ? [state.selectedDayForAdd] : []);
        }
    }, [state.editingSlot, state.isAddDialogOpen, state.selectedDayForAdd, state.jpDuration, state.schedules]);

    const handleDurationChange = (minutes: number) => {
        setDurasiMenit(minutes);
        if (jamMulai) {
            setJamSelesai(addMinutesToTime(jamMulai, minutes));
        }
    };

    const handleJamMulaiChange = (val: string) => {
        setJamMulai(val);
        if (durasiMenit > 0) {
            setJamSelesai(addMinutesToTime(val, durasiMenit));
        }
    };

    const handleJenisChange = (val: string) => {
        setJenisJam(val);
        const lower = val.toLowerCase();
        if (lower.includes('upacara') || lower.includes('literasi')) {
            handleDurationChange(45);
        } else if (lower.includes('senam')) {
            handleDurationChange(65);
        } else if (lower.includes('istirahat')) {
            handleDurationChange(15);
        } else if (lower.includes('ekstra')) {
            handleDurationChange(90);
        } else if (lower.includes('kbm')) {
            handleDurationChange(state.jpDuration || 45);
        }
    };

    const toggleDaySelection = (day: DayName) => {
        setSelectedDays((prev) => {
            if (prev.includes(day)) {
                if (prev.length === 1) return prev; // minimal 1 hari terpilih
                return prev.filter((d) => d !== day);
            }
            return [...prev, day];
        });
    };

    const isAllDaysSelected =
        availableDays.length > 0 && availableDays.every((d) => selectedDays.includes(d));

    const handleToggleAllDays = () => {
        if (isAllDaysSelected) {
            setSelectedDays(currentDay ? [currentDay] : [availableDays[0]]);
        } else {
            setSelectedDays([...availableDays]);
        }
    };

    const handleClose = () => {
        if (isEditMode) {
            closeEditDialog();
        } else {
            closeAddDialog();
        }
    };

    const handleSave = () => {
        if (!currentDay) return;

        const isEffective = jenisJam.toLowerCase().includes('kbm');
        const jamFormatted = `${jamMulai} - ${jamSelesai}`;

        if (isEditMode && state.editingSlot) {
            updateSlot(currentDay, state.editingSlot.slot.id, {
                jam: jamFormatted,
                durasiMenit,
                jenisJam,
                isEffective,
            });
            closeEditDialog();
        } else {
            const targetDays = selectedDays.length > 0 ? selectedDays : [currentDay];
            addSlotsBulk(
                targetDays,
                {
                    jp: '-', // otomatis dihitung oleh resequenceAndCascadeSlots
                    jam: jamFormatted,
                    durasiMenit,
                    jenisJam,
                    isEffective,
                },
                jumlahSlot
            );
            closeAddDialog();
        }
    };

    const safeCount = Math.max(1, Math.min(20, jumlahSlot || 1));
    const totalMinutesBulk = durasiMenit * safeCount;
    const bulkEndTime = addMinutesToTime(jamMulai, totalMinutesBulk);

    const submitLabel = isEditMode
        ? 'Simpan Perubahan'
        : selectedDays.length > 1
            ? `Tambahkan ${safeCount} Slot (${selectedDays.length} Hari)`
            : safeCount > 1
                ? `Tambahkan ${safeCount} Slot`
                : 'Tambahkan Slot';

    return (
        <BaseDialog isOpen={isOpen} onClose={handleClose}>
            <DialogHeader
                title={
                    isEditMode
                        ? `Ubah Slot Jadwal — ${currentDay || ''}`
                        : `Tambah Slot Jadwal — ${currentDay || ''}`
                }
                onClose={handleClose}
            />
            <DialogBody>
                <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2.25 }}>
                    {/* 1. Pilih Kategori / Jenis Jam */}
                    <FormControl fullWidth size="small">
                        <InputLabel id="jenis-jam-dialog-label">Kategori / Jenis Jam</InputLabel>
                        <Select
                            labelId="jenis-jam-dialog-label"
                            value={jenisJam}
                            label="Kategori / Jenis Jam"
                            onChange={(e) => handleJenisChange(e.target.value)}
                            sx={{ borderRadius: 2 }}
                        >
                            <MenuItem value="Upacara">Upacara / Pembinaan Pagi (Jam ke-0)</MenuItem>
                            <MenuItem value="Senam">Senam Bersama (Jam ke-0)</MenuItem>
                            <MenuItem value="Literasi">Literasi / Rohani (Jam ke-0)</MenuItem>
                            <MenuItem value="KBM">KBM (Kegiatan Belajar Mengajar)</MenuItem>
                            <MenuItem value="Istirahat">Istirahat / Ishoma</MenuItem>
                            <MenuItem value="Ekstra">Ekstrakurikuler Wajib / Pilihan / Pramuka</MenuItem>
                        </Select>
                    </FormControl>

                    {/* 2. Durasi Menit & Quick Preset */}
                    <Box>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 0.75 }}>
                            DURASI ALOKASI WAKTU (MENIT)
                        </Typography>
                        <TextField
                            type="number"
                            size="small"
                            value={durasiMenit}
                            onChange={(e) => handleDurationChange(Math.max(1, parseInt(e.target.value) || 0))}
                            fullWidth
                            slotProps={{
                                input: {
                                    endAdornment: <InputAdornment position="end">Menit</InputAdornment>,
                                    sx: { borderRadius: 2 },
                                },
                            }}
                        />
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1, flexWrap: 'wrap' }}>
                            <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>
                                Pilihan:
                            </Typography>
                            {[45, 40, 35, 30, 25, 15, 65, 90].map((mins) => (
                                <Button
                                    key={mins}
                                    size="small"
                                    variant={durasiMenit === mins ? 'contained' : 'outlined'}
                                    onClick={() => handleDurationChange(mins)}
                                    sx={{
                                        py: 0.2,
                                        px: 1,
                                        minWidth: 0,
                                        fontSize: '0.72rem',
                                        borderRadius: 1.5,
                                        textTransform: 'none',
                                    }}
                                >
                                    {mins}m
                                </Button>
                            ))}
                        </Box>
                    </Box>

                    {/* 3. Tambah Sekali Banyak (Jumlah Slot & Multi-Hari) — hanya saat mode Tambah */}
                    {!isEditMode && (
                        <Box
                            sx={{
                                p: 1.5,
                                borderRadius: 2,
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: (theme) =>
                                    theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : '#f8fafc',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 1.5,
                            }}
                        >
                            {/* Jumlah Slot */}
                            <Box>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 0.75 }}>
                                    JUMLAH SLOT SEKALI TAMBAH
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                    <TextField
                                        type="number"
                                        size="small"
                                        value={jumlahSlot}
                                        onChange={(e) => {
                                            const val = parseInt(e.target.value, 10);
                                            setJumlahSlot(isNaN(val) ? 1 : Math.max(1, Math.min(20, val)));
                                        }}
                                        slotProps={{
                                            htmlInput: { min: 1, max: 20 },
                                            input: {
                                                endAdornment: <InputAdornment position="end">Slot</InputAdornment>,
                                                sx: { borderRadius: 2 },
                                            },
                                        }}
                                        sx={{ width: 120 }}
                                    />
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, flexWrap: 'wrap' }}>
                                        {[1, 2, 3, 4, 5, 8, 10].map((cnt) => (
                                            <Button
                                                key={cnt}
                                                size="small"
                                                variant={jumlahSlot === cnt ? 'contained' : 'outlined'}
                                                onClick={() => setJumlahSlot(cnt)}
                                                sx={{
                                                    py: 0.25,
                                                    px: 1,
                                                    minWidth: 0,
                                                    fontSize: '0.72rem',
                                                    borderRadius: 1.5,
                                                    textTransform: 'none',
                                                }}
                                            >
                                                {cnt}x
                                            </Button>
                                        ))}
                                    </Box>
                                </Box>
                                {safeCount > 1 && (
                                    <Typography variant="caption" color="primary.main" sx={{ mt: 0.75, display: 'block', fontWeight: 600 }}>
                                        Total: {safeCount} slot × {durasiMenit}m = {totalMinutesBulk} menit ({jamMulai} - {bulkEndTime})
                                    </Typography>
                                )}
                            </Box>

                            {/* Pilih Hari Sekaligus */}
                            <Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.75 }}>
                                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                                        TERAPKAN KE HARI
                                    </Typography>
                                    <Button
                                        size="small"
                                        variant="text"
                                        onClick={handleToggleAllDays}
                                        sx={{ py: 0, px: 0.75, minWidth: 0, fontSize: '0.72rem', fontWeight: 700, textTransform: 'none' }}
                                    >
                                        {isAllDaysSelected ? 'Hanya ' + (currentDay || 'Hari Ini') : 'Pilih Semua Hari'}
                                    </Button>
                                </Box>
                                <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                                    {availableDays.map((day) => {
                                        const active = selectedDays.includes(day);
                                        return (
                                            <Chip
                                                key={day}
                                                label={day}
                                                size="small"
                                                clickable
                                                color={active ? 'primary' : 'default'}
                                                variant={active ? 'filled' : 'outlined'}
                                                onClick={() => toggleDaySelection(day)}
                                                sx={{ fontWeight: 700, fontSize: '0.72rem', borderRadius: 1.5 }}
                                            />
                                        );
                                    })}
                                </Box>
                            </Box>
                        </Box>
                    )}

                    {/* 4. Jam Mulai dan Jam Selesai */}
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 6 }}>
                            <TextField
                                label="Jam Mulai"
                                placeholder="07:00"
                                value={jamMulai}
                                onChange={(e) => handleJamMulaiChange(e.target.value)}
                                fullWidth
                                size="small"
                                slotProps={{ input: { sx: { borderRadius: 2 } } }}
                            />
                        </Grid>
                        <Grid size={{ xs: 6 }}>
                            <TextField
                                label={safeCount > 1 && !isEditMode ? 'Jam Selesai Slot ke-1' : 'Jam Selesai (Auto)'}
                                placeholder="07:45"
                                value={jamSelesai}
                                onChange={(e) => setJamSelesai(e.target.value)}
                                fullWidth
                                size="small"
                                slotProps={{ input: { sx: { borderRadius: 2 } } }}
                            />
                        </Grid>
                    </Grid>

                    {/* Info Penomoran JP Otomatis */}
                    <Box
                        sx={{
                            p: 1.5,
                            borderRadius: 2,
                            bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'grey.900' : '#f8fafc'),
                            border: 1,
                            borderColor: 'divider',
                        }}
                    >
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.4 }}>
                            <strong>Ketentuan Penomoran JP:</strong>
                            <br />
                            • Upacara, Senam, Literasi di awal hari otomatis menjadi <strong>Jam ke-0</strong>
                            <br />
                            • KBM tatap muka otomatis bernomor urut <strong>1, 2, 3, dst.</strong>
                            <br />
                            • Istirahat & Ekstrakurikuler ditandai dengan strip <strong>(-)</strong>
                        </Typography>
                    </Box>
                </Box>
            </DialogBody>
            <DialogFooter
                onCancel={handleClose}
                onSubmit={handleSave}
                submitText={submitLabel}
            />
        </BaseDialog>
    );
};

export default AddSlotDialog;
