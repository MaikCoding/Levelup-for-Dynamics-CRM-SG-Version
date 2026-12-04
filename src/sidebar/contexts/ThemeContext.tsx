import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { createTheme, Theme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  mode: ThemeMode;
  toggleTheme: () => void;
  isDarkMode: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = 'levelup-theme-mode';

// SIEVERS-GROUP corporate design (https://www.sievers-group.com):
// signal red, black and white, square corners, bold grotesque typography.
const SIEVERS_RED = '#E10023';
const SIEVERS_RED_DARK = '#B4001C';
const SIEVERS_RED_BRIGHT = '#FF2D4B';
const SIEVERS_BLACK = '#000000';
const FONT_FAMILY =
  '"Oracle ABC", "Helvetica Neue", Helvetica, Arial, -apple-system, BlinkMacSystemFont, sans-serif';

const lightTheme = createTheme({
  shape: {
    borderRadius: 0,
  },
  typography: {
    fontFamily: FONT_FAMILY,
    h6: {
      fontWeight: 700,
      fontSize: '1rem',
    },
    button: {
      fontWeight: 700,
    },
  },
  palette: {
    mode: 'light',
    primary: {
      main: SIEVERS_RED,
      light: '#FF3355',
      dark: SIEVERS_RED_DARK,
      contrastText: '#ffffff',
    },
    secondary: {
      main: SIEVERS_BLACK,
      light: '#404040',
      dark: SIEVERS_BLACK,
      contrastText: '#ffffff',
    },
    info: {
      main: '#404040',
      light: '#757575',
      dark: SIEVERS_BLACK,
      contrastText: '#ffffff',
    },
    success: {
      main: '#107c10',
      light: '#9ad29a',
      dark: '#0c5e0c',
    },
    warning: {
      main: '#F08C23',
      light: '#FAAF64',
      dark: '#C06A0A',
    },
    error: {
      main: '#C02B0A',
      light: '#F7D4CC',
      dark: '#8F1F06',
    },
    background: {
      default: '#F5F5F5',
      paper: '#ffffff',
    },
    text: {
      primary: SIEVERS_BLACK,
      secondary: '#555555',
    },
    divider: '#E0E0E0',
    action: {
      hover: 'rgba(225, 0, 35, 0.04)',
      selected: 'rgba(225, 0, 35, 0.08)',
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          border: '1px solid #E0E0E0',
          borderRadius: 0,
          boxShadow: 'none',
          transition: 'border-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
          '&:hover': {
            borderColor: '#BDBDBD',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: '#555555',
          borderRadius: 0,
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            backgroundColor: 'rgba(225, 0, 35, 0.06)',
            color: SIEVERS_RED,
          },
          '&.Mui-disabled': {
            color: '#BDBDBD',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          textTransform: 'none',
          fontWeight: 700,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        contained: {
          backgroundColor: SIEVERS_RED,
          color: '#ffffff',
          '&:hover': {
            backgroundColor: SIEVERS_BLACK,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          fontWeight: 500,
        },
        filled: {
          backgroundColor: '#F5F5F5',
          color: SIEVERS_BLACK,
          '&:hover': {
            backgroundColor: '#E0E0E0',
          },
        },
      },
    },
  },
});

const darkTheme = createTheme({
  shape: {
    borderRadius: 0,
  },
  typography: {
    fontFamily: FONT_FAMILY,
    h6: {
      fontWeight: 700,
      fontSize: '1rem',
    },
    button: {
      fontWeight: 700,
    },
  },
  palette: {
    mode: 'dark',
    primary: {
      // Slightly brighter red keeps text/icons readable on dark backgrounds
      main: SIEVERS_RED_BRIGHT,
      light: '#FF6680',
      dark: SIEVERS_RED,
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#ffffff',
      light: '#ffffff',
      dark: '#BDBDBD',
      contrastText: SIEVERS_BLACK,
    },
    info: {
      main: '#BDBDBD',
      light: '#E0E0E0',
      dark: '#9E9E9E',
      contrastText: SIEVERS_BLACK,
    },
    success: {
      main: '#81c784',
      light: '#a5d6a7',
      dark: '#388e3c',
    },
    warning: {
      main: '#FAAF64',
      light: '#FFCC99',
      dark: '#F08C23',
    },
    error: {
      main: '#FF6E4A',
      light: '#FFB4A1',
      dark: '#C02B0A',
    },
    background: {
      default: '#0D0D0D',
      paper: '#1A1A1A',
    },
    text: {
      primary: '#ffffff',
      secondary: '#BDBDBD',
    },
    divider: '#333333',
    action: {
      hover: 'rgba(255, 45, 75, 0.08)',
      selected: 'rgba(255, 45, 75, 0.16)',
      disabled: 'rgba(255, 255, 255, 0.3)',
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#1A1A1A',
          border: '1px solid #333333',
          borderRadius: 0,
          boxShadow: 'none',
          transition: 'border-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
          '&:hover': {
            borderColor: '#555555',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
          },
          '& .MuiCardContent-root': {
            color: '#ffffff',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: '#E0E0E0',
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid #333333',
          borderRadius: 0,
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            backgroundColor: 'rgba(255, 45, 75, 0.12)',
            borderColor: SIEVERS_RED_BRIGHT,
            color: SIEVERS_RED_BRIGHT,
          },
          '&.Mui-disabled': {
            color: '#555555',
            backgroundColor: 'rgba(255, 255, 255, 0.02)',
          },
          '& .MuiSvgIcon-root': {
            color: 'inherit',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          textTransform: 'none',
          fontWeight: 700,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        contained: {
          // Original brand red keeps white button text at AA contrast
          backgroundColor: SIEVERS_RED,
          color: '#ffffff',
          '&:hover': {
            backgroundColor: SIEVERS_RED_DARK,
          },
        },
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          color: '#ffffff',
        },
        caption: {
          color: '#BDBDBD',
        },
        h6: {
          color: '#ffffff',
          fontWeight: 700,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          backgroundColor: '#1A1A1A',
          border: '1px solid #333333',
          color: '#ffffff',
          borderRadius: 0,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiInputLabel-root': {
            color: '#BDBDBD',
          },
          '& .MuiInputBase-input': {
            color: '#ffffff',
          },
          '& .MuiOutlinedInput-root': {
            '& fieldset': {
              borderColor: '#333333',
            },
            '&:hover fieldset': {
              borderColor: '#555555',
            },
            '&.Mui-focused fieldset': {
              borderColor: SIEVERS_RED_BRIGHT,
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          fontWeight: 500,
          backgroundColor: '#333333',
          color: '#ffffff',
          border: '1px solid #555555',
        },
        filled: {
          backgroundColor: '#333333',
          color: '#ffffff',
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        paper: {
          backgroundColor: '#1A1A1A',
          border: '1px solid #333333',
          borderRadius: 0,
        },
        option: {
          color: '#ffffff',
          '&:hover': {
            backgroundColor: 'rgba(255, 45, 75, 0.08)',
          },
          '&[aria-selected="true"]': {
            backgroundColor: 'rgba(255, 45, 75, 0.16)',
          },
        },
        listbox: {
          backgroundColor: '#1A1A1A',
        },
        groupLabel: {
          backgroundColor: '#333333 !important',
          color: '#ffffff !important',
          fontWeight: 700,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#1A1A1A',
          color: '#ffffff',
          borderRadius: 0,
        },
      },
    },
    MuiListSubheader: {
      styleOverrides: {
        root: {
          backgroundColor: '#333333 !important',
          color: '#ffffff !important',
          fontWeight: 700,
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: '#1A1A1A !important',
          border: '1px solid #333333',
          borderRadius: 0,
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
          '& .MuiMenuItem-root': {
            color: '#ffffff',
            '&:hover': {
              backgroundColor: 'rgba(255, 45, 75, 0.08)',
            },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          '& .MuiSelect-select': {
            color: '#ffffff !important',
          },
          '& .MuiSelect-icon': {
            color: '#BDBDBD !important',
          },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          '& .MuiInputBase-input': {
            color: '#ffffff !important',
          },
        },
      },
    },
  },
});

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>('light');

  // Load theme preference from storage on mount
  useEffect(() => {
    const loadTheme = async () => {
      try {
        // Try chrome.storage.local first (more persistent)
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
          const result = await chrome.storage.local.get([STORAGE_KEY]);
          if (result[STORAGE_KEY]) {
            setMode(result[STORAGE_KEY] as ThemeMode);
            return;
          }
        }

        // Fallback to localStorage
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && (saved === 'light' || saved === 'dark')) {
          setMode(saved as ThemeMode);
          return;
        }

        // If no preference saved, check system preference
        if (typeof window !== 'undefined' && window.matchMedia) {
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          const systemTheme = prefersDark ? 'dark' : 'light';
          setMode(systemTheme);
          // Save the detected system preference
          saveTheme(systemTheme);
        }
      } catch (error) {
        console.error('Error loading theme preference:', error);
      }
    };

    loadTheme();
  }, []);

  // Save theme preference to storage
  const saveTheme = async (newMode: ThemeMode) => {
    try {
      // Save to chrome.storage.local if available
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        await chrome.storage.local.set({ [STORAGE_KEY]: newMode });
      }

      // Also save to localStorage as fallback
      localStorage.setItem(STORAGE_KEY, newMode);
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  const toggleTheme = () => {
    const newMode = mode === 'light' ? 'dark' : 'light';
    setMode(newMode);
    saveTheme(newMode);
  };

  const theme = mode === 'light' ? lightTheme : darkTheme;
  const isDarkMode = mode === 'dark';

  const contextValue: ThemeContextType = {
    mode,
    toggleTheme,
    isDarkMode,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
