import { useEffect, useRef, useState } from "react";

interface TimePicker24hProps {
    value: string;
    onChange: (value: string) => void;
    error?: string;
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    id?: string;
    name?: string;
    required?: boolean;
}

const TimePicker24h = ({
    value,
    onChange,
    error,
    label = "Hora:",
    placeholder = "Seleccionar hora",
    disabled = false,
    id = "timePicker24h",
    name = "timePicker24h",
    required = false,
}: TimePicker24hProps) => {
    const containerRef = useRef<HTMLDivElement>(null);

    const [open, setOpen] = useState(false);

    /*
     * Valores temporales del selector.
     * El value real solamente se modifica al presionar Aceptar.
     */
    const [hora, setHora] = useState("");
    const [minuto, setMinuto] = useState("");

    /*
     * Abrir selector.
     */
    const abrirSelector = () => {
        if (disabled) return;

        if (value && value.includes(":")) {
            const [horaActual, minutoActual] =
                value.split(":");

            setHora(horaActual || "00");
            setMinuto(minutoActual || "00");
        } else {
            setHora("00");
            setMinuto("00");
        }

        setOpen(true);
    };

    /*
     * Cerrar selector sin guardar.
     */
    const cancelar = () => {
        setOpen(false);
    };

    /*
     * Aceptar la hora.
     */
    const aceptar = () => {
        if (hora === "" || minuto === "") {
            return;
        }

        const nuevaHora =
            `${hora.padStart(2, "0")}:${minuto.padStart(2, "0")}:00`;

        onChange(nuevaHora);

        setOpen(false);
    };

    /*
     * Limpiar la hora.
     */
    const limpiar = () => {
        setHora("");
        setMinuto("");

        onChange("");

        setOpen(false);
    };

    /*
     * Incrementar hora.
     */
    const incrementarHora = () => {
        setHora((valorActual) => {
            const valor = valorActual === ""
                ? 0
                : parseInt(valorActual, 10);

            if (valor >= 23) {
                return "23";
            }

            return String(valor + 1).padStart(2, "0");
        });
    };

    /*
     * Decrementar hora.
     */
    const decrementarHora = () => {
        setHora((valorActual) => {
            const valor = valorActual === ""
                ? 0
                : parseInt(valorActual, 10);

            if (valor <= 0) {
                return "00";
            }

            return String(valor - 1).padStart(2, "0");
        });
    };

    /*
     * Incrementar minutos.
     */
    const incrementarMinuto = () => {
        setMinuto((valorActual) => {
            const valor = valorActual === ""
                ? 0
                : parseInt(valorActual, 10);

            if (valor >= 59) {
                return "59";
            }

            return String(valor + 1).padStart(2, "0");
        });
    };

    /*
     * Decrementar minutos.
     */
    const decrementarMinuto = () => {
        setMinuto((valorActual) => {
            const valor = valorActual === ""
                ? 0
                : parseInt(valorActual, 10);

            if (valor <= 0) {
                return "00";
            }

            return String(valor - 1).padStart(2, "0");
        });
    };

    /*
     * Cambio manual de la hora.
     */
    const cambiarHora = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        let valor = event.target.value;

        /*
         * Solo números.
         */
        valor = valor.replace(/\D/g, "");

        /*
         * Máximo dos dígitos.
         */
        valor = valor.slice(0, 2);

        if (valor === "") {
            setHora("");
            return;
        }

        const numero = parseInt(valor, 10);

        /*
         * Limitar entre 00 y 23.
         */
        if (numero > 23) {
            setHora("23");
            return;
        }

        setHora(valor);
    };

    /*
     * Cambio manual de los minutos.
     */
    const cambiarMinuto = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        let valor = event.target.value;

        /*
         * Solo números.
         */
        valor = valor.replace(/\D/g, "");

        /*
         * Máximo dos dígitos.
         */
        valor = valor.slice(0, 2);

        if (valor === "") {
            setMinuto("");
            return;
        }

        const numero = parseInt(valor, 10);

        /*
         * Limitar entre 00 y 59.
         */
        if (numero > 59) {
            setMinuto("59");
            return;
        }

        setMinuto(valor);
    };

    /*
     * Cuando el usuario sale del input de hora,
     * completar con cero.
     */
    const completarHora = () => {
        if (hora === "") {
            setHora("00");
            return;
        }

        const numero = parseInt(hora, 10);

        setHora(
            Math.min(numero, 23)
                .toString()
                .padStart(2, "0")
        );
    };

    /*
     * Cuando el usuario sale del input de minutos,
     * completar con cero.
     */
    const completarMinuto = () => {
        if (minuto === "") {
            setMinuto("00");
            return;
        }

        const numero = parseInt(minuto, 10);

        setMinuto(
            Math.min(numero, 59)
                .toString()
                .padStart(2, "0")
        );
    };

    /*
     * Cerrar al hacer clic fuera.
     */
    useEffect(() => {
        const handleClickOutside = (
            event: MouseEvent
        ) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(
                    event.target as Node
                )
            ) {
                setOpen(false);
            }
        };

        if (open) {
            document.addEventListener(
                "mousedown",
                handleClickOutside
            );
        }

        return () => {
            document.removeEventListener(
                "mousedown",
                handleClickOutside
            );
        };
    }, [open]);

    /*
     * Cerrar con Escape.
     */
    useEffect(() => {
        const handleEscape = (
            event: KeyboardEvent
        ) => {
            if (event.key === "Escape") {
                setOpen(false);
            }
        };

        if (open) {
            document.addEventListener(
                "keydown",
                handleEscape
            );
        }

        return () => {
            document.removeEventListener(
                "keydown",
                handleEscape
            );
        };
    }, [open]);

    return (
        <div
            ref={containerRef}
            className="relative w-full"
        >
            {/* LABEL */}
            {label && (
                <label
                    htmlFor={id}
                    className="mb-2 block capitalize text-black"
                >
                    {label}

                    {required && (
                        <span className="ml-1 text-red-500">
                            *
                        </span>
                    )}
                </label>
            )}

            {/* CAMPO PRINCIPAL */}
            <button
                type="button"
                id={id}
                name={name}
                disabled={disabled}
                onClick={abrirSelector}
                className={`
                    form-control
                    flex
                    w-full
                    items-center
                    justify-between
                    rounded-lg
                    border
                    bg-white
                    px-3
                    py-2.5
                    text-left
                    text-sm
                    transition
                    duration-150

                    ${
                        error
                            ? "border-red-500"
                            : open
                            ? "border-[rgb(244,114,36)] ring-2 ring-[rgb(244,114,36)]/20"
                            : "border-gray-300 hover:border-[rgb(244,114,36)]"
                    }

                    ${
                        disabled
                            ? "cursor-not-allowed bg-gray-100 text-gray-400"
                            : "cursor-pointer"
                    }
                `}
            >
                <span
                    className={
                        value
                            ? "font-medium text-gray-800"
                            : "text-gray-400"
                    }
                >
                    {value || placeholder}
                </span>

                <i
                    className={`ti ti-clock text-xl ${
                        error
                            ? "text-red-500"
                            : "text-gray-500"
                    }`}
                />
            </button>

            {/* ERROR */}
            {error && (
                <span className="mt-1 block text-sm text-red-500">
                    {error}
                </span>
            )}

            {/* SELECTOR */}
            {open && !disabled && (
                <div
                    className="
                        absolute
                        left-0
                        top-full
                        z-[100]
                        mt-2
                        w-full
                        min-w-[300px]
                        overflow-hidden
                        rounded-xl
                        border
                        border-gray-200
                        bg-white
                        shadow-xl
                    "
                >
                    {/* HEADER */}
                    {/* <div
                        className="
                            flex
                            items-center
                            justify-between
                            border-b
                            border-gray-100
                            px-4
                            py-3
                        "
                    >
                        <div>
                            <p className="text-sm font-semibold text-gray-800">
                                Seleccionar hora
                            </p>

                            <p className="text-xs text-gray-500">
                                Formato de 24 horas
                            </p>
                        </div>

                        <div
                            className="
                                flex
                                items-center
                                justify-center
                                rounded-lg
                                bg-gray-100
                                px-3
                                py-2
                            "
                        >
                            <span
                                className="
                                    text-xl
                                    font-bold
                                    tracking-wider
                                    text-gray-800
                                "
                            >
                                {hora && minuto
                                    ? `${hora.padStart(
                                          2,
                                          "0"
                                      )}:${minuto.padStart(
                                          2,
                                          "0"
                                      )}`
                                    : "--:--"}
                            </span>
                        </div>
                    </div> */}

                    {/* CONTENIDO */}
                    <div className="px-4 py-5">
                        <div className="flex items-center justify-center gap-3">

                            {/* HORA */}
                            <div className="flex flex-col items-center">
                                <span
                                    className="
                                        mb-2
                                        text-xs
                                        font-semibold
                                        uppercase
                                        tracking-wide
                                        text-gray-500
                                    "
                                >
                                    Hora
                                </span>

                                <div
                                    className="
                                        flex
                                        flex-col
                                        items-center
                                        rounded-xl
                                        border
                                        border-gray-200
                                        bg-gray-50
                                        p-2
                                    "
                                >
                                    {/* + */}
                                    <button
                                        type="button"
                                        onClick={
                                            incrementarHora
                                        }
                                        disabled={
                                            hora === "23"
                                        }
                                        className="
                                            flex
                                            h-9
                                            w-12
                                            items-center
                                            justify-center
                                            rounded-lg
                                            bg-white
                                            text-lg
                                            font-semibold
                                            text-gray-700
                                            shadow-sm
                                            transition
                                            hover:bg-gray-100
                                            disabled:cursor-not-allowed
                                            disabled:opacity-40
                                        "
                                    >
                                        +
                                    </button>

                                    {/* INPUT */}
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={2}
                                        value={hora}
                                        onChange={cambiarHora}
                                        onBlur={
                                            completarHora
                                        }
                                        className="
                                            my-2
                                            h-14
                                            w-16
                                            rounded-lg
                                            border
                                            border-gray-300
                                            bg-white
                                            text-center
                                            text-2xl
                                            font-bold
                                            text-gray-800
                                            outline-none
                                            focus:border-[rgb(244,114,36)]
                                            focus:ring-2
                                            focus:ring-[rgb(244,114,36)]/20
                                        "
                                        aria-label="Hora"
                                    />

                                    {/* - */}
                                    <button
                                        type="button"
                                        onClick={
                                            decrementarHora
                                        }
                                        disabled={
                                            hora === "00" ||
                                            hora === ""
                                        }
                                        className="
                                            flex
                                            h-9
                                            w-12
                                            items-center
                                            justify-center
                                            rounded-lg
                                            bg-white
                                            text-lg
                                            font-semibold
                                            text-gray-700
                                            shadow-sm
                                            transition
                                            hover:bg-gray-100
                                            disabled:cursor-not-allowed
                                            disabled:opacity-40
                                        "
                                    >
                                        −
                                    </button>
                                </div>

                                <span className="mt-2 text-xs text-gray-400">
                                    00 - 23
                                </span>
                            </div>

                            {/* DOS PUNTOS */}
                            <div className="mt-7 text-2xl font-bold text-gray-400">
                                :
                            </div>

                            {/* MINUTOS */}
                            <div className="flex flex-col items-center">
                                <span
                                    className="
                                        mb-2
                                        text-xs
                                        font-semibold
                                        uppercase
                                        tracking-wide
                                        text-gray-500
                                    "
                                >
                                    Minutos
                                </span>

                                <div
                                    className="
                                        flex
                                        flex-col
                                        items-center
                                        rounded-xl
                                        border
                                        border-gray-200
                                        bg-gray-50
                                        p-2
                                    "
                                >
                                    {/* + */}
                                    <button
                                        type="button"
                                        onClick={
                                            incrementarMinuto
                                        }
                                        disabled={
                                            minuto === "59"
                                        }
                                        className="
                                            flex
                                            h-9
                                            w-12
                                            items-center
                                            justify-center
                                            rounded-lg
                                            bg-white
                                            text-lg
                                            font-semibold
                                            text-gray-700
                                            shadow-sm
                                            transition
                                            hover:bg-gray-100
                                            disabled:cursor-not-allowed
                                            disabled:opacity-40
                                        "
                                    >
                                        +
                                    </button>

                                    {/* INPUT */}
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={2}
                                        value={minuto}
                                        onChange={
                                            cambiarMinuto
                                        }
                                        onBlur={
                                            completarMinuto
                                        }
                                        className="
                                            my-2
                                            h-14
                                            w-16
                                            rounded-lg
                                            border
                                            border-gray-300
                                            bg-white
                                            text-center
                                            text-2xl
                                            font-bold
                                            text-gray-800
                                            outline-none
                                            focus:border-[rgb(244,114,36)]
                                            focus:ring-2
                                            focus:ring-[rgb(244,114,36)]/20
                                        "
                                        aria-label="Minutos"
                                    />

                                    {/* - */}
                                    <button
                                        type="button"
                                        onClick={
                                            decrementarMinuto
                                        }
                                        disabled={
                                            minuto === "00" ||
                                            minuto === ""
                                        }
                                        className="
                                            flex
                                            h-9
                                            w-12
                                            items-center
                                            justify-center
                                            rounded-lg
                                            bg-white
                                            text-lg
                                            font-semibold
                                            text-gray-700
                                            shadow-sm
                                            transition
                                            hover:bg-gray-100
                                            disabled:cursor-not-allowed
                                            disabled:opacity-40
                                        "
                                    >
                                        −
                                    </button>
                                </div>

                                <span className="mt-2 text-xs text-gray-400">
                                    00 - 59
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* FOOTER */}
                    <div
                        className="
                            flex
                            items-center
                            justify-between
                            gap-2
                            border-t
                            border-gray-100
                            bg-gray-50
                            px-4
                            py-3
                        "
                    >
                        {/* LIMPIAR */}
                        <button
                            type="button"
                            onClick={limpiar}
                            className="
                                rounded-lg
                                border
                                border-red-500
                                bg-transparent
                                px-3
                                py-2
                                text-sm
                                font-medium
                                text-red-500
                                transition
                                hover:bg-red-500
                                hover:text-white
                            "
                        >
                            Limpiar
                        </button>

                        <div className="flex items-center gap-2">
                            {/* CANCELAR */}
                            <button
                                type="button"
                                onClick={cancelar}
                                className="
                                    rounded-lg
                                    border
                                    border-gray-300
                                    bg-white
                                    px-3
                                    py-2
                                    text-sm
                                    font-medium
                                    text-gray-700
                                    transition
                                    hover:bg-gray-100
                                "
                            >
                                Cancelar
                            </button>

                            {/* ACEPTAR */}
                            <button
                                type="button"
                                onClick={aceptar}
                                disabled={
                                    hora === "" ||
                                    minuto === ""
                                }
                                className="
                                    rounded-lg
                                    bg-[rgb(244,114,36)]
                                    px-4
                                    py-2
                                    text-sm
                                    font-medium
                                    text-white
                                    transition
                                    hover:opacity-90
                                    disabled:cursor-not-allowed
                                    disabled:opacity-50
                                "
                            >
                                Aceptar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TimePicker24h;
