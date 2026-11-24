export const theme = {
  colors: {
    orange: "#EC9453",
    pink: "#BA726C",
    purple: "#6F3E90",
    purpleDark: "#3B1F4F",
    ink: "#24152F",
    text: "#3F3049",
    muted: "#675873",
    bg: "#F8F3F0",
    surface: "#FFFFFF",
    soft: "#F4ECE8",
    line: "#EADFDA",
    green: "#157A50",
    greenSoft: "#E3F5EC",
    yellow: "#855A00",
    yellowSoft: "#FBF1DC",
    red: "#A8262B",
    redSoft: "#FBE6E6",
    blueSoft: "#EAE7F6",
    whatsapp: "#25D366",
  },
  gradient: "linear-gradient(135deg, #EC9453 0%, #BA726C 50%, #6F3E90 100%)",
  gradientSoft:
    "linear-gradient(135deg, rgba(236,148,83,.14) 0%, rgba(186,114,108,.12) 50%, rgba(111,62,144,.14) 100%)",
  radius: { sm: "10px", md: "16px", lg: "22px", pill: "999px" },
  shadow: {
    sm: "0 1px 2px rgba(36,21,47,.05), 0 4px 14px rgba(36,21,47,.05)",
    md: "0 12px 32px rgba(36,21,47,.10)",
    lg: "0 24px 60px rgba(36,21,47,.22)",
  },
  bp: {
    sm: "@media (min-width: 560px)",
    md: "@media (min-width: 820px)",
    lg: "@media (min-width: 1080px)",
    xl: "@media (min-width: 1360px)",
  },
} as const;

export type AppTheme = typeof theme;
