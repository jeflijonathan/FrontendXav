import type { EmployeeResponseModel } from "@api/employee/model";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver } from "react-hook-form";
import * as z from "zod";

export interface EmployeeProfileFormValues {
    first_name: string;
    last_name: string;
    email: string;
    username: string;
    new_password?: string;
    confirm_password?: string;
    profile_url?: string | null;
    gender?: "L" | "P";
    phone_number?: string;
    birth_place?: string;
    birth_date?: string;
    ktp?: string;
    ktp_photo_id?: string | null;
    titles_depan?: string[];
    titles_belakang?: string[];
    address?: string;
    RT?: string;
    RW?: string;
    zip_code?: string;
    description?: string;
}

export const EmployeeProfileDefaultValues: EmployeeProfileFormValues = {
    first_name: "",
    last_name: "",
    email: "",
    username: "",
    new_password: "",
    confirm_password: "",
    profile_url: null,
    gender: "L",
    phone_number: "",
    birth_place: "",
    birth_date: "",
    ktp: "",
    ktp_photo_id: null,
    titles_depan: [],
    titles_belakang: [],
    address: "",
    RT: "",
    RW: "",
    zip_code: "",
    description: "",
};

const indonesianPhoneRegex = /^$|^(?:\+62|62|0)8[0-9]{7,12}$/;

export const EmployeeProfileSchema = z
    .object({
        first_name: z.string().min(1, "Nama depan wajib diisi"),
        last_name: z.string().optional().default(""),
        email: z.string().email("Format email tidak valid").min(1, "Email wajib diisi"),
        username: z.string().min(3, "Username minimal 3 karakter"),
        new_password: z
            .string()
            .refine((val) => !val || val.length >= 6, {
                message: "Kata sandi baru minimal 6 karakter",
            })
            .optional()
            .or(z.literal("")),
        confirm_password: z.string().optional().or(z.literal("")),
        profile_url: z.string().optional().nullable(),
        gender: z.enum(["L", "P"]).optional(),
        phone_number: z
            .string()
            .regex(indonesianPhoneRegex, "Format nomor telepon tidak valid")
            .optional()
            .nullable()
            .or(z.literal("")),
        birth_place: z.string().optional().nullable().or(z.literal("")),
        birth_date: z.string().optional().nullable().or(z.literal("")),
        ktp: z
            .string()
            .refine((val) => !val || /^\d{16}$/.test(val.trim()), {
                message: "Nomor KTP (NIK) harus 16 digit angka",
            })
            .optional()
            .nullable()
            .or(z.literal("")),
        ktp_photo_id: z.string().optional().nullable(),
        titles_depan: z.array(z.string()).optional().default([]),
        titles_belakang: z.array(z.string()).optional().default([]),
        address: z.string().optional().nullable().or(z.literal("")),
        RT: z.string().optional().nullable().or(z.literal("")),
        RW: z.string().optional().nullable().or(z.literal("")),
        zip_code: z.string().optional().nullable().or(z.literal("")),
        description: z.string().optional().nullable().or(z.literal("")),
    })
    .refine(
        (data) => !data.new_password || data.new_password === data.confirm_password,
        {
            message: "Konfirmasi kata sandi tidak cocok",
            path: ["confirm_password"],
        }
    );

export const EmployeeProfileValidations: Resolver<EmployeeProfileFormValues> = zodResolver(EmployeeProfileSchema) as unknown as Resolver<EmployeeProfileFormValues>;

export const mapEmployeeResponseToForm = (
    emp?: EmployeeResponseModel | null
): EmployeeProfileFormValues => {
    if (!emp) return { ...EmployeeProfileDefaultValues };

    const titles = emp.titles || [];
    const titlesDepan = titles
        .filter((t) => t.title_type === "depan")
        .map((t) => t.title_name);
    const titlesBelakang = titles
        .filter((t) => t.title_type === "belakang")
        .map((t) => t.title_name);

    return {
        first_name: emp.first_name || "",
        last_name: emp.last_name || "",
        email: emp.email || "",
        username: emp.user?.username || "",
        new_password: "",
        confirm_password: "",
        profile_url: emp.profile_url || null,
        gender: emp.detail?.gender === "P" ? "P" : "L",
        phone_number: emp.detail?.phone_number || "",
        birth_place: emp.detail?.birth_place || "",
        birth_date: emp.detail?.birth_date ? String(emp.detail.birth_date).split("T")[0] : "",
        ktp: emp.detail?.ktp || "",
        ktp_photo_id: emp.detail?.ktp_photo_id || null,
        titles_depan: titlesDepan,
        titles_belakang: titlesBelakang,
        address: emp.detail?.address || "",
        RT: emp.detail?.RT || "",
        RW: emp.detail?.RW || "",
        zip_code: emp.detail?.zip_code || "",
        description: emp.detail?.description || "",
    };
};
