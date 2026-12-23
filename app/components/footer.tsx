"use client";

import {
  Box,
  Container,
  Stack,
  Typography,
  keyframes,
} from "@mui/material";
import {
    useEffect,
    useRef,
    useState,
    type MouseEvent
} from "react";

import { useThemeMode } from "@/app/theme/ThemeProvider";

const confettiFall = keyframes`
  0% {
    transform: translate3d(0, -4px, 0) rotate(0deg);
    opacity: 1;
  }
  35% {
    transform:
      translate3d(var(--confetti-x), -55px, 0)
      rotate(180deg);
    opacity: 1;
  }
  100% {
    transform:
      translate3d(var(--confetti-fall-x), 150px, 0)
      rotate(var(--confetti-rotation));
    opacity: 0;
  }
`;

type ConfettiPiece = {
    id: number;
    x: number;
    fallX: number;
    rotation: number;
    color: string;
};

export default function Footer() {
    const [year, setYear] = useState<number>();
    const [confetti, setConfetti] = useState<Array<ConfettiPiece>>([]);
    const clickCount = useRef(0);
    const resetTimer = useRef<number | null>(null);
    const { accessibility } = useThemeMode();
    const [origin, setOrigin] = useState({x: 0, y: 0});

    useEffect(() => {
        const currentYear = new Date().getFullYear();
        setYear(currentYear);

        return () => {
            if (resetTimer.current) {
                window.clearTimeout(resetTimer.current);
            }
        };
    }, []);

    function handleConfettiClick(event: MouseEvent<HTMLButtonElement>) {
        if (accessibility.reduceMotion) return;

        const rect = event.currentTarget.getBoundingClientRect();

        setOrigin({
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
        })

        clickCount.current += 1;

        if (resetTimer.current) {
            window.clearTimeout(resetTimer.current);
        }

        resetTimer.current = window.setTimeout(() => {
            clickCount.current = 0;
        }, 1200);

        if (clickCount.current !== 5) return;

        clickCount.current = 0;

        const colors = ["#D08067", "#A7B49B", "#D0AE68", "#C3CEB9", "#D0C9B6"];
        setConfetti(
            Array.from({ length: 30 }, (_, index) => {
                const x = Math.round((Math.random() - 0.5) * 180);

                return {
                    id: Date.now() + index,
                    x: x,
                    fallX: Math.round((Math.random() - 0.5) * 180),
                    rotation: Math.round(Math.random() * 720 - 360),
                    color: colors[index % colors.length],
                };
            }),
        );

        window.setTimeout(() => setConfetti([]), 1100);
    }

  return (
    <Box
      component="footer"
      sx={{
        mt: "auto",
        bgcolor: "background.paper",
        color: "text.secondary",
        borderTop: "1px solid",
        borderColor: "divider",
      }}
    >
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          sx={{ py: 3, justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "center" } }}
        >
          <Typography
            component="button"
            type="button" 
            variant="body2"
            onClick={handleConfettiClick}
            sx={{
                position: "relative",
                border: 0,
                padding: 0,
                background: "transparent",
                color: "inherit",
                cursor: "default",
                fontFamily: "inherit",
            }}
        >
            © {year ? `${year}` : ""} HOI4 Modding Den
          </Typography>

          {confetti.map((piece) => (
            <Box
              key={piece.id}
              aria-hidden
              sx={{
                position: "fixed",
                left: origin.x,
                top: origin.y,
                width: 7,
                height: 7,
                borderRadius: "1px",
                bgcolor: piece.color,
                transformOrigin: "center",
                "--confetti-x": `${piece.x}px`,
                "--confetti-fall-x": `${piece.fallX}px`,
                "--confetti-rotation": `${piece.rotation}deg`,
                zIndex: 2000,
                animation: `${confettiFall} 1.5s ease-out forwards`,
                pointerEvents: "none",
              }}
            />
          ))}
        </Stack>
      </Container>
    </Box>
  );
}