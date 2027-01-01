import { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
    EmployeeProfileDefaultValues,
    EmployeeProfileValidations,
    mapEmployeeResponseToForm,
    type EmployeeProfileFormValues,
} from "../utils/form";
import useEmployeeProfile from "./useEmployeeProfile";

export const useEmployeeProfileForm = () => {
    const {
        employeeProfileData,
        isLoading,
        isSaving,
        isUploadingPhoto,
        fetchEmployeeProfile,
        updateEmployeeProfile,
        uploadImageFile,
    } = useEmployeeProfile();

    const form = useForm<EmployeeProfileFormValues>({
        resolver: EmployeeProfileValidations,
        defaultValues: EmployeeProfileDefaultValues,
        mode: "onBlur",
    });

    useEffect(() => {
        fetchEmployeeProfile();
    }, [fetchEmployeeProfile]);

    useEffect(() => {
        if (employeeProfileData) {
            form.reset(mapEmployeeResponseToForm(employeeProfileData));
        }
    }, [employeeProfileData, form]);

    const onSubmit = form.handleSubmit(async (data: EmployeeProfileFormValues) => {
        await updateEmployeeProfile(data, () => {
            form.setValue("new_password", "");
            form.setValue("confirm_password", "");
        });
    });

    return {
        form,
        employeeProfileData,
        isLoading,
        isSaving,
        isUploadingPhoto,
        onSubmit,
        reloadProfile: fetchEmployeeProfile,
        uploadImageFile,
    };
};

export default useEmployeeProfileForm;

