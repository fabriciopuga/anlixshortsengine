import React from "react";
import { useVideoConfig } from "remotion";
import { TextReveal } from "../../animations/text-reveal/TextReveal";
import { SmoothTransition } from "../../transitions/SmoothTransition";
import brandColors from "../../../brand/colors.json";
import brandTypography from "../../../brand/typography.json";

export interface OutroSceneProps {
  lines?: string[];
  productsLabel?: string;
  durationFrames: number;
}

const CONTACTS = [
  {
    id: "linkedin",
    url: "https://www.linkedin.com/company/anlix/",
    icon: "linkedin" as const,
  },
  {
    id: "instagram",
    url: "https://www.instagram.com/anlix.io/",
    icon: "instagram" as const,
  },
  {
    id: "website",
    url: "https://www.anlix.io",
    icon: "globe" as const,
  },
];

/**
 * Official Closing Template — ANLIX ("Nossos Contatos!" + Bottom-Right Brand Sign-Off)
 * Matches the mandatory institutional end-screen reference over the official template background.
 */
export const OutroScene: React.FC<OutroSceneProps> = ({ durationFrames }) => {
  const { width, height } = useVideoConfig();
  const isLandscape = width > height;

  return (
    <SmoothTransition
      durationFrames={durationFrames}
      type="scale-soft"
      enterFrames={16}
      exitFrames={12}
      skipExit
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: isLandscape ? "80px 140px" : "160px 76px",
          boxSizing: "border-box",
          fontFamily: brandTypography.families.display.stack,
        }}
      >
        {/* Main Centered Contacts Block (faithful to official reference) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: isLandscape ? 42 : 46,
            transform: isLandscape ? "translateX(-80px) translateY(-24px)" : "translateY(-40px)",
          }}
        >
          <TextReveal delay={6} duration={20} distance={26}>
            <h2
              style={{
                margin: 0,
                fontSize: isLandscape ? 70 : 62,
                fontWeight: 700,
                letterSpacing: "-0.03em",
                lineHeight: 1.08,
                paddingLeft: isLandscape ? 18 : 8,
              }}
            >
              <span style={{ color: "#FFFFFF" }}>Nossos </span>
              <span style={{ color: brandColors.palette.pulseOrange.hex }}>Contatos!</span>
            </h2>
          </TextReveal>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: isLandscape ? 24 : 28,
            }}
          >
            {CONTACTS.map((item, idx) => (
              <TextReveal
                key={item.id}
                delay={16 + idx * 9}
                duration={18}
                distance={20}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: isLandscape ? 24 : 22,
                  }}
                >
                  <ContactCircleIcon type={item.icon} size={isLandscape ? 56 : 54} />
                  <span
                    style={{
                      fontSize: isLandscape ? 30 : 27,
                      fontWeight: 400,
                      color: "#FFFFFF",
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {item.url}
                  </span>
                </div>
              </TextReveal>
            ))}
          </div>
        </div>

        {/* Bottom-Right Official Anlix Sign-Off ("anlix / Inteligência que / acelera futuros.") */}
        <div
          style={{
            position: "absolute",
            right: isLandscape ? 56 : 48,
            bottom: isLandscape ? 42 : 112,
            textAlign: "left",
            lineHeight: 1.18,
            padding: "12px 18px",
            borderRadius: 14,
            background: "radial-gradient(ellipse at center, rgba(19, 20, 24, 0.88) 55%, rgba(19, 20, 24, 0) 100%)",
          }}
        >
          <TextReveal delay={34} duration={20} distance={16}>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div
                style={{
                  fontSize: isLandscape ? 24 : 26,
                  fontWeight: 700,
                  color: "#FFFFFF",
                  letterSpacing: "-0.02em",
                  marginBottom: 4,
                }}
              >
                anlix
              </div>
              <div
                style={{
                  fontSize: isLandscape ? 32 : 34,
                  fontWeight: 700,
                  letterSpacing: "-0.025em",
                }}
              >
                <span style={{ color: brandColors.palette.adaptiveGreen.hex }}>
                  Inteligência{" "}
                </span>
                <span style={{ color: "#FFFFFF" }}>que</span>
              </div>
              <div
                style={{
                  fontSize: isLandscape ? 32 : 34,
                  fontWeight: 700,
                  letterSpacing: "-0.025em",
                }}
              >
                <span style={{ color: brandColors.palette.pulseOrange.hex }}>
                  acelera{" "}
                </span>
                <span style={{ color: brandColors.palette.adaptiveGreen.hex }}>
                  futuros.
                </span>
              </div>
            </div>
          </TextReveal>
        </div>
      </div>
    </SmoothTransition>
  );
};

const ContactCircleIcon: React.FC<{
  type: "linkedin" | "instagram" | "globe";
  size: number;
}> = ({ type, size }) => {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: "#FFFFFF",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        boxShadow: "0 6px 18px rgba(0, 0, 0, 0.35)",
      }}
    >
      {type === "linkedin" ? (
        <svg width={size * 0.52} height={size * 0.52} viewBox="0 0 24 24" fill="none">
          <rect x="2" y="2" width="20" height="20" rx="3.5" fill="#131418" />
          <circle cx="7.4" cy="7.5" r="1.45" fill="#FFFFFF" />
          <rect x="6.15" y="10.2" width="2.5" height="7.6" fill="#FFFFFF" />
          <path
            d="M11.1 10.2h2.35v1.08c.45-.78 1.28-1.28 2.45-1.28 2.15 0 3.05 1.38 3.05 3.62v4.18h-2.5v-3.76c0-1.15-.42-1.82-1.38-1.82-.98 0-1.47.68-1.47 1.82v3.76H11.1v-7.6Z"
            fill="#FFFFFF"
          />
        </svg>
      ) : null}

      {type === "instagram" ? (
        <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none">
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="5"
            stroke="#131418"
            strokeWidth="2.2"
          />
          <circle cx="12" cy="12" r="4.1" stroke="#131418" strokeWidth="2.2" />
          <circle cx="17.3" cy="6.8" r="1.25" fill="#131418" />
        </svg>
      ) : null}

      {type === "globe" ? (
        <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke="#131418" strokeWidth="2.1" />
          <ellipse cx="12" cy="12" rx="4.2" ry="9" stroke="#131418" strokeWidth="1.9" />
          <line x1="3.4" y1="9" x2="20.6" y2="9" stroke="#131418" strokeWidth="1.8" />
          <line x1="3.4" y1="15" x2="20.6" y2="15" stroke="#131418" strokeWidth="1.8" />
        </svg>
      ) : null}
    </div>
  );
};
