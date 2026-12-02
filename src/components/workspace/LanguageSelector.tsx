import React from "react";
import { Code2 } from "lucide-react";
import { LanguageType } from "../../types";
import { SUPPORTED_LANGUAGES } from "../../utils/languageUtils";

interface LanguageSelectorProps {
  language: LanguageType;
  onChange: (lang: LanguageType) => void;
  disabled?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  language,
  onChange,
  disabled = false,
}) => {
  return (
    <div className="inline-flex items-center gap-1.5 bg-[#0B0F17] border border-slate-800 rounded-lg px-2.5 py-1.5">
      <Code2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
      <label htmlFor="language-selector" className="sr-only">
        Programming Language
      </label>
      <select
        id="language-selector"
        value={language}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as LanguageType)}
        className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none cursor-pointer disabled:opacity-50"
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option
            key={lang.value}
            value={lang.value}
            className="bg-[#111827] text-slate-200"
          >
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
};
