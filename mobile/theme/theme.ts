// S.Hirey Theme System - Mobile
// Matching web application purple-gradient theme

export type ThemeMode = 'light' | 'dark';

export interface Theme {
  colors: {
    // Primary Colors - Purple/Violet Gradient from Logo
    primary: string;
    primaryDark: string;
    primaryLight: string;
    accent: string;
    accentGlow: string;
    
    // Backgrounds
    background: string;
    backgroundSecondary: string;
    backgroundTertiary: string;
    backgroundCard: string;
    backgroundGlass: string;
    
    // Text Colors
    text: string;
    textSecondary: string;
    textMuted: string;
    
    // Border Colors
    border: string;
    borderSubtle: string;
    
    // Status Colors
    error: string;
    success: string;
    warning: string;
    info: string;
    
    // Utility Colors
    disabled: string;
    placeholder: string;
    overlay: string;
    shadow: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    full: number;
  };
  typography: {
    h1: {
      fontSize: number;
      fontWeight: '700' | '600' | '500' | '400';
      lineHeight: number;
    };
    h2: {
      fontSize: number;
      fontWeight: '700' | '600' | '500' | '400';
      lineHeight: number;
    };
    h3: {
      fontSize: number;
      fontWeight: '600' | '500' | '400';
      lineHeight: number;
    };
    body: {
      fontSize: number;
      fontWeight: '400' | '500';
      lineHeight: number;
    };
    bodyLarge: {
      fontSize: number;
      fontWeight: '400' | '500';
      lineHeight: number;
    };
    caption: {
      fontSize: number;
      fontWeight: '400' | '500';
      lineHeight: number;
    };
    button: {
      fontSize: number;
      fontWeight: '600' | '500';
      lineHeight: number;
    };
  };
  shadows: {
    glow: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
    card: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
    button: {
      shadowColor: string;
      shadowOffset: { width: number; height: number };
      shadowOpacity: number;
      shadowRadius: number;
      elevation: number;
    };
  };
}

// ========== LIGHT THEME - S.Hirey ==========
// Clean White/Gray with Purple Accents
export const lightTheme: Theme = {
  colors: {
    // Primary Colors - Purple/Violet (matching web)
    primary: '#7C3AED',
    primaryDark: '#6D28D9',
    primaryLight: '#8B5CF6',
    accent: '#A855F7',
    accentGlow: 'rgba(124, 58, 237, 0.25)',
    
    // Backgrounds - Clean White/Gray
    background: '#F8FAFC',
    backgroundSecondary: '#FFFFFF',
    backgroundTertiary: '#F1F5F9',
    backgroundCard: 'rgba(255, 255, 255, 0.9)',
    backgroundGlass: 'rgba(248, 250, 252, 0.8)',
    
    // Text Colors
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    
    // Border Colors
    border: 'rgba(124, 58, 237, 0.15)',
    borderSubtle: 'rgba(15, 23, 42, 0.08)',
    
    // Status Colors
    error: '#EF4444',
    success: '#10B981',
    warning: '#F59E0B',
    info: '#3B82F6',
    
    // Utility Colors
    disabled: '#CBD5E1',
    placeholder: '#94A3B8',
    overlay: 'rgba(15, 23, 42, 0.5)',
    shadow: 'rgba(15, 23, 42, 0.1)',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 6,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  typography: {
    h1: {
      fontSize: 32,
      fontWeight: '700',
      lineHeight: 40,
    },
    h2: {
      fontSize: 24,
      fontWeight: '700',
      lineHeight: 32,
    },
    h3: {
      fontSize: 20,
      fontWeight: '600',
      lineHeight: 28,
    },
    body: {
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 20,
    },
    bodyLarge: {
      fontSize: 16,
      fontWeight: '400',
      lineHeight: 24,
    },
    caption: {
      fontSize: 12,
      fontWeight: '400',
      lineHeight: 16,
    },
    button: {
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 24,
    },
  },
  shadows: {
    glow: {
      shadowColor: '#7C3AED',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.15,
      shadowRadius: 20,
      elevation: 8,
    },
    card: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.1,
      shadowRadius: 25,
      elevation: 6,
    },
    button: {
      shadowColor: '#7C3AED',
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 8,
    },
  },
};

// ========== DARK THEME - S.Hirey ==========
// Dark Navy with Purple Glow (matching web)
export const darkTheme: Theme = {
  colors: {
    // Primary Colors - Purple/Violet Gradient from Logo
    primary: '#8B5CF6',
    primaryDark: '#7C3AED',
    primaryLight: '#A78BFA',
    accent: '#C084FC',
    accentGlow: 'rgba(139, 92, 246, 0.4)',
    
    // Backgrounds - Dark Navy
    background: '#0D1117',
    backgroundSecondary: '#161B22',
    backgroundTertiary: '#21262D',
    backgroundCard: 'rgba(22, 27, 34, 1)',
    backgroundGlass: 'rgba(13, 17, 23, 0.9)',
    
    // Text Colors
    text: '#F0F6FC',
    textSecondary: '#8B949E',
    textMuted: '#6E7681',
    
    // Border Colors
    border: 'rgba(139, 92, 246, 0.2)',
    borderSubtle: 'rgba(240, 246, 252, 0.1)',
    
    // Status Colors
    error: '#F87171',
    success: '#34D399',
    warning: '#FBBF24',
    info: '#60A5FA',
    
    // Utility Colors
    disabled: '#4B5563',
    placeholder: '#6E7681',
    overlay: 'rgba(0, 0, 0, 0.7)',
    shadow: 'rgba(0, 0, 0, 0.5)',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 6,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  typography: {
    h1: {
      fontSize: 32,
      fontWeight: '700',
      lineHeight: 40,
    },
    h2: {
      fontSize: 24,
      fontWeight: '700',
      lineHeight: 32,
    },
    h3: {
      fontSize: 20,
      fontWeight: '600',
      lineHeight: 28,
    },
    body: {
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 20,
    },
    bodyLarge: {
      fontSize: 16,
      fontWeight: '400',
      lineHeight: 24,
    },
    caption: {
      fontSize: 12,
      fontWeight: '400',
      lineHeight: 16,
    },
    button: {
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 24,
    },
  },
  shadows: {
    glow: {
      shadowColor: '#8B5CF6',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.3,
      shadowRadius: 20,
      elevation: 8,
    },
    card: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.5,
      shadowRadius: 25,
      elevation: 6,
    },
    button: {
      shadowColor: '#8B5CF6',
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.4,
      shadowRadius: 20,
      elevation: 8,
    },
  },
};

export const themes = {
  light: lightTheme,
  dark: darkTheme,
};
