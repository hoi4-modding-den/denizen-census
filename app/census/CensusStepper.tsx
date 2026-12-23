"use client"

import { 
    Stepper, 
        Step, 
        StepButton, 
        StepLabel 
} from "@mui/material";
import { keyframes, useTheme } from "@mui/material/styles";
import type { StepIconProps } from "@mui/material/StepIcon";
import { useEffect, useRef } from "react";


function CensusStepIcon({
    completed = false,
    error = false,
    icon,
}: StepIconProps) {
    const theme = useTheme();

    const pathRef = useRef<SVGPathElement>(null);

    useEffect(() => {
        if (!completed || !pathRef.current) return;

        const path = pathRef.current;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        path.style.strokeDasharray = "24";
        path.style.strokeDashOffset = reducedMotion ? "0" : "24";

        if (reducedMotion) return;

        const timer = window.setTimeout(() => {
            path.animate(
                [
                    { strokeDashoffset: 24 },
                    { strokeDashoffset: 0 },
                ],
                {
                    duration: 350,
                    easing: "ease-in-out",
                    fill: "forwards",
                },
            );
        }, 1500);

        return () => window.clearTimeout(timer);
    }, [completed, icon])

    return (
        <svg
            key={String(icon)}
            width="32"
            height="32"
            viewBox="0 0 32 32"
            aria-hidden="true"
        >
            <circle
                cx="16"
                cy="16"
                r="14"
                fill={completed ? theme.palette.primary.main : "none"}
                stroke = {
                    error ? theme.palette.error.main : theme.palette.primary.main
                }
                strokeWidth="2"
            />

            {completed &&(
               <path
                    ref={pathRef}
                    d="M10 16.5 L14 21 L22.5 11.5"
                    fill="none"
                    stroke={theme.palette.primary.contrastText}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            )}

            {error && (
                <path
                    d="M11 11 L21 21 M21 11 L11 21"
                    fill="none"
                    stroke={theme.palette.error.main}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            )}
        </svg>
    );
}

export type CensusStop = {
    id: string;
    label: string;
    requiredQuestionIds: string[];
    complete?: boolean;
}

type Props = {
    steps: CensusStop[];
    activeStep: number;
}

export default function CensusStepper({ steps, activeStep }: Props) {
    return (
        <Stepper
            activeStep={activeStep}
            alternativeLabel
            sx={{ mb: 2.5}}
        >
            {steps.map((step, stepIndex) => {
                const canJumpTo = stepIndex < activeStep && step.complete;

                return (
                    <Step 
                        key={step.id} 
                        completed={stepIndex <= activeStep && step.complete}
                    >
                        {canJumpTo ? (
                            <StepButton
                                type="submit"
                                name="direction"
                                value={`jump:${step.id}`}
                            >
                               <StepLabel
                                    slots={{ stepIcon: CensusStepIcon }}
                                    icon={stepIndex + 1}
                                >
                                    {step.label}
                                </StepLabel>
                            </StepButton>   
                        ) : (
                            <StepLabel
                                error={stepIndex < activeStep && !step.complete}
                                slots={{ stepIcon: CensusStepIcon }}
                                icon={stepIndex + 1}
                            >
                                {step.label}
                            </StepLabel>
                        )}
                    </Step>
                );
            })}
        </Stepper>
    )
}