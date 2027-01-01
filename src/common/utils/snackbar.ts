
import { enqueueSnackbar } from "notistack";
import type { APIResponse } from "@common/types";

export function errMessage(err: APIResponse<object>): string {
    if (err?.message) {
        return err.message;
    }
    return "Internal Server Error";
}

const commonSnackbarStyle = {
    borderRadius: "10px",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.25)",
    color: "#ffffff",
    fontWeight: 600,
};

export const snackbar = {
    error: (message: string) => {
        enqueueSnackbar(message, {
            variant: "error",
            style: {
                backgroundColor: "#b91c1c",
                border: "1px solid #ef4444",
                ...commonSnackbarStyle,
            },
        });
    },
    success: (message: string) => {
        enqueueSnackbar(message, {
            variant: "success",
            style: {
                backgroundColor: "#15803d",
                border: "1px solid #22c55e",
                ...commonSnackbarStyle,
            },
        });
    },
    info: (message: string) => {
        enqueueSnackbar(message, {
            variant: "info",
            style: {
                backgroundColor: "#0369a1",
                border: "1px solid #38bdf8",
                ...commonSnackbarStyle,
            },
        });
    },
    warning: (message: string) => {
        enqueueSnackbar(message, {
            variant: "warning",
            style: {
                backgroundColor: "#b45309",
                border: "1px solid #f59e0b",
                ...commonSnackbarStyle,
            },
        });
    },
};