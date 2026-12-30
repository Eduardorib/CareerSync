import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { applyTheme, currentTheme, type Theme } from '@/lib/theme'

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(currentTheme)
  useEffect(() => applyTheme(theme), [theme])

  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <Button
      variant="ghost"
      onClick={() => {
        localStorage.setItem('theme', next)
        setTheme(next)
      }}
    >
      {next === 'light' ? <Sun aria-hidden /> : <Moon aria-hidden />}
      {next === 'light' ? 'Tema claro' : 'Tema escuro'}
    </Button>
  )
}
