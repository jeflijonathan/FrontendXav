import { useState } from "react";
import { IconButton, InputAdornment, TextField } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";

interface KtpInputProps {
    value: string;
    onChange: (value: string) => void;
    error?: boolean;
    helperText?: string;
}

const KtpInput = ({ value, onChange, error, helperText }: KtpInputProps) => {
    const [showKtp, setShowKtp] = useState(false);

    return (
        <TextField
            label="Nomor KTP (NIK)"
            type={showKtp ? "text" : "password"}
            value={value}
            onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 16))}
            fullWidth
            size="small"
            placeholder="16 digit angka (disimpan terenkripsi)"
            autoComplete="off"
            error={error}
            helperText={helperText}
            slotProps={{
                htmlInput: {
                    maxLength: 16,
                    inputMode: "numeric",
                },
                input: {
                    endAdornment: (
                        <InputAdornment position="end">
                            <IconButton
                                size="small"
                                onClick={() => setShowKtp((prev) => !prev)}
                                edge="end"
                                aria-label={showKtp ? "Sembunyikan Nomor KTP" : "Tampilkan Nomor KTP"}
                            >
                                {showKtp ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                            </IconButton>
                        </InputAdornment>
                    ),
                },
            }}
        />
    );
};

export default KtpInput;
