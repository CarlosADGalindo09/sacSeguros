import { Icon } from '@iconify/react';
import { Modal } from 'flowbite-react';

interface ModalHeaderProps {
    icon: string;
    title: string;
    description: string;
    iconColor?: string;
}

const ModalHeader = ({
    icon,
    title,
    description,
    iconColor = 'rgb(244,114,36)',
}: ModalHeaderProps) => {
    return (
        <Modal.Header className="rounded-t-xl border-b border-gray-200 bg-white px-6 py-4">
            <div className="flex w-full items-center gap-4">

                {/* Icono */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
                        <Icon
                            icon={icon}
                            className="text-[26px]"
                            style={{ color: iconColor }}
                        />
                    </div>
                </div>

                {/* Información */}
                <div className="min-w-0 flex-1">
                    <h4 className="text-lg font-semibold text-gray-800">
                        {title}
                    </h4>

                    <p className="mt-1 text-sm text-gray-500">
                        {description}
                    </p>
                </div>

            </div>
        </Modal.Header>
    );
};

export default ModalHeader;