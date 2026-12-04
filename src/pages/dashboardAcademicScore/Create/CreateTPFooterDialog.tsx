import { DialogFooter } from "@components/Dialog";
import { Button } from "@mui/material";
import useCreateTP from "./hook/useCreateTP";

const CreateTPFooterDialog = ({ onClose }: { onClose: () => void }) => {
  const { handleCreate, isLoading } = useCreateTP(onClose);

  return (
    <DialogFooter>
      <Button
        variant="outlined"
        onClick={onClose}
        disabled={isLoading}
        sx={{ borderRadius: "10px", textTransform: "none" }}
      >
        Batal
      </Button>
      <Button
        variant="contained"
        onClick={() => handleCreate()}
        disabled={isLoading}
        color="primary"
        sx={{ borderRadius: "10px", textTransform: "none" }}
      >
        {isLoading ? "Menyimpan..." : "Simpan TP"}
      </Button>
    </DialogFooter>
  );
};

export default CreateTPFooterDialog;
