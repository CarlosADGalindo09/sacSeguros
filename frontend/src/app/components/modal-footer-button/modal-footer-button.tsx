import { Button, Modal } from "flowbite-react";
import { Icon } from "@iconify/react";

interface ModalFooterActionsProps {
    onClose: () => void;
    isEdit?: boolean;
    loading?: boolean;
    cancelText?: string;
    createText?: string;
    editText?: string;
}

const ModalFooterActions = ({
    onClose,
    isEdit = false,
    loading = false,
    cancelText = "Cancelar",
    createText = "Agregar",
    editText = "Actualizar",
}: ModalFooterActionsProps) => {

    return (
        <>
        <div className="mt-4 mb-8 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
            <Icon
                icon="solar:info-circle-outline"
                width={20}
                className="mt-0.5 shrink-0 text-amber-600"
            />
            <p className="text-sm text-amber-800">
                Los campos señalados con el{" "}
                <span className="font-bold text-red-500">*</span>{" "}
                son obligatorios.
            </p>
        </div>

        <Modal.Footer
            className="
                sticky bottom-0 z-10
                -mx-6 -mb-6 mt-2
                flex items-center justify-end gap-3
                border-t border-gray-200
                bg-white/95
                px-6 py-4
                backdrop-blur
            "
        >
            {/* Cancelar */}
            <Button
                outline
                color="error"
                onClick={onClose}
                disabled={loading}
                className="
                    px-5
                    w-full sm:w-auto
                    border-error
                    text-error
                    hover:bg-error
                    hover:text-white
                "
            >
                <Icon
                    icon="ic:baseline-cancel"
                    className="me-1"
                    width={22}
                />

                {cancelText}
            </Button>

            {/* Guardar */}
            <Button
                color="primary"
                className="bg-primary px-7"
                type="submit"
                disabled={loading}
            >
                <Icon
                    icon="ic:baseline-check-circle"
                    className="me-1"
                    width={22}
                />

                {loading
                    ? "Guardando..."
                    : isEdit
                        ? editText
                        : createText}
            </Button>
        </Modal.Footer>
        </>
    );
};

export default ModalFooterActions;