import React from "react";
import { Code2 } from "lucide-react";
import { LanguageType } from "../../types";
import { SUPPORTED_LANGUAGES } from "../../utils/languageUtils";

interface LanguageSelectorProps {
  language: LanguageType;
  onChange: (lang: LanguageType) => void;
  disabled?: boolean;
  variant?: "dark" | "light";
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  language,
  onChange,
  disabled = false,
}) => {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 border bg-[#0C1220] border-[#243249] text-[#F1F5FA]">
      <Code2 className="w-3.5 h-3.5 shrink-0 text-[#35C8F4]" />
      <label htmlFor="language-selector" className="sr-only">
        Programming Language
      </label>
      <select
        id="language-selector"
        value={language}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as LanguageType)}
        className="bg-transparent font-mono text-xs font-medium text-[#F1F5FA] focus:outline-none cursor-pointer disabled:opacity-50"
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option
            key={lang.value}
            value={lang.value}
            className="bg-[#0C1220] text-[#F1F5FA]"
          >
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
};
