import React, { useState } from "react";

interface EmailTagsInputProps {
  value: string[];
  onChange: (emails: string[]) => void;
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmailTagsInput({
  value,
  onChange,
}: EmailTagsInputProps) {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  const addEmail = (email: string) => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) return;

    if (!emailRegex.test(cleanEmail)) {
      setError(`"${cleanEmail}" no es un correo válido.`);
      return;
    }

    if (value.includes(cleanEmail)) {
      setError(`"${cleanEmail}" ya fue agregado.`);
      return;
    }

    setError("");
    onChange([...value, cleanEmail]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ([",", "Enter", "Tab"].includes(e.key)) {
      e.preventDefault();

      const emails = input
        .split(",")
        .map((email) => email.trim())
        .filter(Boolean);

      emails.forEach(addEmail);

      setInput("");
    }
  };

  const handleBlur = () => {
    if (!input.trim()) return;

    const emails = input
      .split(",")
      .map((email) => email.trim())
      .filter(Boolean);

    emails.forEach(addEmail);

    setInput("");
  };

  const removeEmail = (email: string) => {
    onChange(value.filter((e) => e !== email));
  };

  return (
    <div
  className={`
    flex flex-wrap items-center gap-2
    w-full min-h-[52px]
    rounded-xl border border-gray-300
    bg-white px-3 py-2
    focus-within:border-blue-500
    focus-within:ring-2
    focus-within:ring-blue-100
    transition-all
  `}
>
  {value.map((email) => (
    <span
      key={email}
      className="
        inline-flex items-center gap-2
        rounded-full
        bg-blue-50
        text-blue-700
        border border-blue-200
        px-3 py-1
        text-sm
      "
    >
      {email}

      <button
        type="button"
        onClick={() => removeEmail(email)}
        className="hover:text-red-500"
      >
        ✕
      </button>
    </span>
  ))}

  <input
    value={input}
    onChange={(e) => setInput(e.target.value)}
    onKeyDown={handleKeyDown}
    placeholder={
      value.length === 0
        ? "correo@empresa.com, otro@empresa.com"
        : ""
    }
    className="
      flex-1
      min-w-[180px]
      border-none
      bg-transparent
      outline-none
      focus:outline-none
      shadow-none
    "
  />
</div>
  );
}