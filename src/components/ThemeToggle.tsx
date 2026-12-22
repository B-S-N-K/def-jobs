import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const { lang } = useTranslation();

  const label =
    theme === 'dark'
      ? lang === 'cs' ? 'Přepnout na světlý režim' : 'Switch to light mode'
      : lang === 'cs' ? 'Přepnout na tmavý režim' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="inline-flex items-center justify-center p-2 rounded-md text-shield-silver hover:text-white hover:bg-shield-gray-dark transition-colors focus:outline-none"
    >
      {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}
