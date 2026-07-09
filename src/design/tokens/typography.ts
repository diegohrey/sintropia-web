/**
 * SINTROPIA Design System — Typography Tokens (SDS)
 * Fuente: Manrope (Google Fonts)
 * Escala: Major Third (1.250)
 */

export const typography = {
  // Familia tipográfica
  fontFamily: {
    sans: '"Manrope", system-ui, -apple-system, sans-serif',
    mono: '"JetBrains Mono", "Fira Code", monospace',
  },

  // Escala de tamaños (rem)
  fontSize: {
    xs:   "0.75rem",    // 12px — labels, tags, overlines
    sm:   "0.875rem",   // 14px — captions, secondary text
    base: "1rem",       // 16px — body text
    lg:   "1.125rem",   // 18px — large body
    xl:   "1.25rem",    // 20px — subtitle
    "2xl": "1.5rem",    // 24px — card titles
    "3xl": "1.875rem",  // 30px — section subtitles
    "4xl": "2.25rem",   // 36px — title-md
    "5xl": "3rem",      // 48px — title-lg
    "6xl": "3.75rem",   // 60px — title-xl
    "7xl": "4.5rem",    // 72px — display (hero)
  },

  // Pesos
  fontWeight: {
    light:     200,
    regular:   400,
    medium:    500,
    semibold:  600,
    bold:      700,
    extrabold: 800,
    black:     900,
  },

  // Interlineado
  lineHeight: {
    none:    "1",
    tight:   "1.1",
    snug:    "1.25",
    normal:  "1.5",
    relaxed: "1.75",
    loose:   "2",
  },

  // Espaciado de letras
  letterSpacing: {
    tighter: "-0.05em",
    tight:   "-0.025em",
    normal:  "0em",
    wide:    "0.05em",
    wider:   "0.1em",
    widest:  "0.3em",   // usado en overlines (uppercase labels)
  },

  // Estilos semánticos del SDS
  styles: {
    display: {
      fontSize:      "4.5rem",   // 72px
      fontWeight:    800,
      lineHeight:    "1.05",
      letterSpacing: "-0.025em",
    },
    "title-xl": {
      fontSize:      "4rem",     // 64px
      fontWeight:    800,
      lineHeight:    "1.1",
      letterSpacing: "-0.02em",
    },
    "title-lg": {
      fontSize:      "3rem",     // 48px
      fontWeight:    700,
      lineHeight:    "1.15",
      letterSpacing: "-0.015em",
    },
    "title-md": {
      fontSize:      "2rem",     // 32px
      fontWeight:    700,
      lineHeight:    "1.2",
    },
    subtitle: {
      fontSize:   "1.25rem",    // 20px
      fontWeight: 400,
      lineHeight: "1.8",
      color:      "#475569",
    },
    overline: {
      fontSize:      "0.75rem",  // 12px
      fontWeight:    600,
      lineHeight:    "1",
      letterSpacing: "0.3em",
      textTransform: "uppercase" as const,
    },
    body: {
      fontSize:   "1rem",       // 16px
      fontWeight: 400,
      lineHeight: "1.75",
    },
    "body-sm": {
      fontSize:   "0.875rem",   // 14px
      fontWeight: 400,
      lineHeight: "1.6",
    },
    label: {
      fontSize:      "0.75rem", // 12px
      fontWeight:    600,
      letterSpacing: "0.05em",
    },
  },
} as const;

export type TypographyStyle = keyof typeof typography.styles;
