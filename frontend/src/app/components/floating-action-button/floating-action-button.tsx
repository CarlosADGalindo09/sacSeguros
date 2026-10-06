import React from "react";
import { Button } from "flowbite-react";

interface FloatingActionButtonProps {
    icon: React.ReactNode;
    onClick: () => void;
}

const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
    icon,
    onClick,
}) => {
    return (
        <Button
            color="primary"
            onClick={onClick}
            className="
                fixed
                bottom-6
                end-6
                h-14
                w-14
                items-center
                justify-center
                rounded-full
                hover:bg-primaryemphasis
            "
        >
            {icon}
        </Button>
    );
};

export default FloatingActionButton;
