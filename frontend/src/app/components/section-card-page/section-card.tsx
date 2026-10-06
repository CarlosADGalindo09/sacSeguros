import React from "react";
import { Icon } from "@iconify/react";

interface SectionCardProps {
    title: string;
    description?: string;
    icon: string;
    iconWidth?: number;
    children: React.ReactNode;
}

const SectionCard: React.FC<SectionCardProps> = ({
    title,
    description,
    icon,
    iconWidth = 30,
    children,
}) => {
    return (
        <div className="border rounded-xl border-ld bg-white shadow-sm">
            {/* Encabezado */}
            <div className="pl-5 pr-5 pt-5">                
                <div className="flex items-center gap-3">

                    <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-amber-100">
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
