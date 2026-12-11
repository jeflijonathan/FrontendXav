import * as yup from "yup";

export const loginOrangTuaSchema = yup.object({
  username: yup
    .string()
    .required("Username wajib diisi")
    .min(3, "Username minimal 3 karakter"),
  password: yup
    .string()
    .required("Kata sandi wajib diisi")
    .min(4, "Kata sandi minimal 4 karakter"),
});

export const defaultLoginOrangTuaValues = {
  username: "",
  password: "",
};
