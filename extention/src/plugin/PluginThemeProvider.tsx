import OBR, { type Theme } from "@owlbear-rodeo/sdk";
import { useEffect, useState } from "react";
import {
  type Theme as MuiTheme,
  createTheme,
  ThemeProvider,
} from "@mui/material/styles";
import anironFont from "../assets/anirm___.ttf";

declare module "@mui/material/Divider" {
  interface DividerPropsVariantOverrides {
    double: true;
  }
}

function getTheme(theme?: Theme) {
  return createTheme({
    palette: {
      mode: "light",
      text: {
        primary: "#2e2424",
      },
      primary: {
        main: "#2f5233",
      },
      secondary: {
        main: "#880000",
      },
      background: {
        paper: "#ece1b8",
        default: "#ece1b8",
      },
    },
    typography: {
      fontSize: 12,
      body1: {
        fontSize: "0.75rem",
      },
      body2: {
        fontSize: "0.60rem",
      },
      h1: {
        fontFamily: "'Aniron', serif",
        fontSize: "2rem",
        color: "#880000",
      },
      h2: {
        fontFamily: "'Aniron', serif",
        fontSize: "1.25rem",
        color: "#880000",
      },
      h3: {
        fontFamily: "'Aniron', serif",
        fontSize: "1rem",
        color: "#880000",
        marginBottom: "1rem",
      },
      h4: {
        fontFamily: "'Aniron', serif",
        fontSize: "0.708rem",
      },
      h5: {
        fontFamily: "'Aniron', serif",
        fontSize: "0.5rem",
      },
      caption: {
        textTransform: "uppercase",
      },
    },
    shape: {
      borderRadius: 16,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: `
                    @font-face {
                        font-family: 'Aniron';
                        src: url(${anironFont}) format('truetype');
                        font-weight: normal;
                        font-style: normal;
                    }
                    body {
                        background-color: rgba(236, 225, 184, 0.9);
                    }
                `,
      },
      MuiButtonBase: {
        defaultProps: {
          disableRipple: true,
        },
      },
      MuiInputBase: {
        styleOverrides: {
          root: {
            fontSize: "0.75rem",
            "@media (max-width: 899.95px), (pointer: coarse)": {
              fontSize: "16px",
            },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            fontSize: "0.75rem",
            textTransform: "uppercase",
          },
        },
      },
      MuiFormHelperText: {
        styleOverrides: {
          root: {
            fontSize: "0.65rem",
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            fontSize: "0.75rem",
          },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: "#880000",
            // Linien bei Dividern mit Inhalt (::before/::after) einfärben
            "&::before, &::after": {
              borderColor: "#880000",
            },
          },
          wrapper: {
            fontFamily: "'Aniron', serif",
            fontSize: "1rem",
            color: "#880000",
            textTransform: "uppercase",
          },
        },
        variants: [
          {
            props: { variant: "double" },
            style: {
              borderStyle: "double",
              borderBottomWidth: 4,
              "&.MuiDivider-vertical": {
                borderBottomWidth: 0,
                borderRightWidth: 4,
              },
            },
          },
        ],
      },
      MuiTableCell: {
        styleOverrides: {
          // Trennlinie unter den normalen Zellen
          root: {
            borderColor: "#2e2424",
          },
          // Trennlinie unter dem Table-Header
          head: {
            borderColor: "#880000",
            fontWeight: "bold",
            fontSize: "0.85rem",
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            // Jede zweite Zeile etwas dunkler als der Hintergrund (#ece1b8)
            "&:nth-of-type(even)": {
              backgroundColor: "#ddd2a9",
            },
            // Letzte Zeile ohne Trennlinie (nur im Table-Body, nicht im Header)
            "tbody &:last-child td, tbody &:last-child th": {
              borderBottom: "none",
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundImage:
              theme?.mode === "LIGHT"
                ? "linear-gradient(rgba(0, 0, 0, 0.05), rgba(0, 0, 0, 0.05))"
                : "linear-gradient(rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0.07))",
          },
        },
      },
    },
  });
}

export function PluginThemeProvider({
  children,
}: {
  children?: React.ReactNode;
}) {
  const [theme, setTheme] = useState<MuiTheme>(() => getTheme());
  const [ready, setReady] = useState(() => OBR.isReady);

  useEffect(() => {
    if (OBR.isAvailable) {
      OBR.onReady(() => setReady(true));
    }
  }, []);

  useEffect(() => {
    if (ready) {
      const updateTheme = (theme: Theme) => {
        setTheme(getTheme(theme));
      };
      OBR.theme.getTheme().then(updateTheme);
      return OBR.theme.onChange(updateTheme);
    }
  }, [ready]);

  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
