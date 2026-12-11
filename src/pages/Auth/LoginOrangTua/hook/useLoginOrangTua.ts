import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useNavigate, useLocation } from "react-router-dom";
import { useSnackbar } from "notistack";
import AuthService from "@api/auth/service";
import useAuthStore from "@common/store/useAuthStore";
import {
  loginOrangTuaSchema,
  defaultLoginOrangTuaValues,
} from "../utils/loginOrangTuaSchema";
import type { ParentLoginRequestModel } from "@api/auth/model";

export const useLoginOrangTua = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser, setActiveRole, setIsRoleModalOpen } = useAuthStore();
  const authService = new AuthService();

  const form = useForm<ParentLoginRequestModel>({
    resolver: yupResolver(loginOrangTuaSchema) as Resolver<ParentLoginRequestModel>,
    defaultValues: defaultLoginOrangTuaValues,
  });

  const onSubmit = form.handleSubmit(async (payload: ParentLoginRequestModel) => {
    setIsLoading(true);
    setServerError(null);

    await authService.loginParent(payload, {
      onSuccess: (res) => {
        setIsLoading(false);
        setUser(res.user);
        setActiveRole("orang_tua");
        setIsRoleModalOpen(false);
        enqueueSnackbar("Login orang tua berhasil!", { variant: "success" });

        const from = (location.state as any)?.from?.pathname || "/dashboard";
        navigate(from, { replace: true });
      },
      onError: (err) => {
        setIsLoading(false);
        const msg = err.message || "Gagal masuk. Periksa kembali username dan kata sandi.";
        setServerError(msg);
        enqueueSnackbar(msg, { variant: "error" });
      },
    });
  });

  return {
    form,
    isLoading,
    serverError,
    showPassword,
    toggleShowPassword: () => setShowPassword((prev) => !prev),
    onSubmit,
  };
};

export default useLoginOrangTua;
