import React from "react";
import { Icon } from "@iconify/react";

interface SectionCardProps {
    title: string;
    description?: string;
    icon: string;
    iconWidth?: number;
    //SI SE INDICA SE MUESTRA EL BOTON DE DESCARGA (CSV) EN EL ENCABEZADO
    onDownload?: () => void;
    //CONTENIDO EXTRA A LA DERECHA DEL ENCABEZADO
    actions?: React.ReactNode;
    children: React.ReactNode;
}

const SectionCard: React.FC<SectionCardProps> = ({
    title,
    description,
    icon,
    iconWidth = 30,
    onDownload,
    actions,
    children,
}) => {
    return (
        <div className="border rounded-xl border-ld bg-white shadow-sm">
            {/* Encabezado */}
            <div className="pl-5 pr-5 pt-5">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">

                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-amber-100">
                            <Icon
                                icon={icon}
                                className="text-[rgb(244,114,36)]"
                                width={iconWidth}
                            />
                        </div>

                        <div>
                            <h5 className="text-base font-semibold text-gray-800">
                                {title}
                            </h5>

                            {description && (
                                <p className="mt-0.5 text-xs text-gray-500">
                                    {description}
                                </p>
                            )}
                        </div>

                    </div>

                    {(onDownload || actions) && (
                        <div className="flex shrink-0 items-center gap-2">
                            {actions}
                            {onDownload && (
                                <button
                                    type="button"
                                    onClick={onDownload}
                                    title="Descargar"
                                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-[rgb(244,114,36)] text-white shadow-sm transition-colors hover:bg-orange-600"
                                >
                                    <Icon icon="solar:download-minimalistic-bold-duotone" width={20} />
                                </button>
                            )}
                        </div>
                    )}
                </div>
                {/* Separador */}
                <div className="mb-6 mt-3 h-1 w-full rounded-full bg-primary"></div>
            </div>

            {/* Contenido */}
            <div className="">
                {children}
            </div>
        </div>
    );
};

export default SectionCard;
