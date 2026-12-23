import { auth } from "@/auth";
import { redirect } from "next/navigation";
import {
  Alert, 
  Button, 
  Container, 
  FormControlLabel, 
  Paper, 
  Radio,
  RadioGroup,
  Stack, 
  Typography,
} from "@mui/material";
import { beginProviderLink, removeProviderLink, resolveLinkConflicts } from "./actions";
import { getSettingsView } from "./data";
import { Suspense } from "react";
import { connection } from "next/server";
import AccessibilitySettings from "./accessibilitySettings";


export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <Container maxWidth="md" sx={{ py: 5 }}>
          <Typography color="text.secondary">Loading settings...</Typography>
        </Container>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}

async function SettingsContent() {
    await connection();

    const session = await auth();
    if (!session?.user) redirect("/sign-in");

    const settings = await getSettingsView();

    const providerNames = {
        "google": "Google",
        "discord": "Discord",
    }

    return (
        <Container maxWidth="md" sx={{ py: 5 }}>
            <Stack spacing={3}>
                <Typography component="h1" variant="h3">Settings</Typography>

                <Paper variant="outlined" sx={{ p: 3 }}>
                <Stack spacing={2}>
                    <Typography component="h2" variant="h5">Sign-in methods</Typography>
                    {(["google", "discord"] as const).map((provider) => {
                    const linked = settings.linkedProviders.includes(provider);
                    return (
                        <Stack key={provider} direction="row"
                        sx={{ justifyContent: "space-between", alignItems: "center" }}>
                        <Typography>{provider === "google" ? "Google" : "Discord"}</Typography>
                        {linked ? (
                            <form action={removeProviderLink.bind(null, provider)}>
                            <Button type="submit" variant="outlined" disabled={settings.linkedProviders.length < 2}>
                                {settings.linkedProviders.length < 2 ? "Only sign-in method" : "Unlink"}
                            </Button>
                            </form>
                        ) : settings.linkAttempt ? (
                            <Button disabled variant="outlined">
                            Resolve pending link first
                            </Button>
                        ) : (
                            <form action={beginProviderLink.bind(null, provider)}>
                            <Button type="submit" variant="contained">Link {providerNames[provider]}</Button>
                            </form>
                        )}
                        </Stack>
                    );
                    })}
                </Stack>
                </Paper>

                {settings.linkAttempt && (
                <Paper variant="outlined" sx={{ p: 3 }}>
                    <Stack spacing={2}>
                    <Typography component="h2" variant="h5">
                        {settings.linkAttempt.conflicts.length > 0
                        ? "Choose submissions to keep"
                        : "Finish account link"}
                    </Typography>
                    {settings.linkAttempt.conflicts.length > 0 ? (
                        <Alert severity="warning">
                        Choose one response to retain for each conflicting census year.
                        Other non-conflicting submissions will be kept.
                        </Alert>
                    ) : (
                        <Alert severity="info">
                        No duplicate submissions were found. Confirm to finish linking {settings.linkAttempt.provider}.
                        </Alert>
                    )}
                    <form action={resolveLinkConflicts}>
                        {settings.linkAttempt.conflicts.map((conflict) => (
                        <Stack key={conflict.year} spacing={1} sx={{ py: 2 }}>
                            <Typography component="h3" variant="h6">
                            {conflict.year} Census
                            </Typography>
                            <RadioGroup name={`keep-${conflict.year}`}>
                            {conflict.options.map((option) => (
                                <FormControlLabel
                                key={option.identity}
                                value={option.identity}
                                control={<Radio required />}
                                label={option.label}
                                />
                            ))}
                            </RadioGroup>
                        </Stack>
                        ))}
                        <Button type="submit" variant="contained">
                        Confirm choices and link accounts
                        </Button>
                    </form>
                    </Stack>
                </Paper>
                )}

                <Paper variant="outlined" sx={{ p: 3 }}>
                    <AccessibilitySettings />
                </Paper>

                <Paper variant="outlined" sx={{ p: 3 }}>
                <Stack spacing={1}>
                    <Typography component="h2" variant="h5">Your data</Typography>
                    <Typography color="text.secondary">
                    View your submitted responses or manage them before the census closes.
                    </Typography>
                    <Button href="/census/history" variant="outlined" sx={{ alignSelf: "flex-start" }}>
                    My submissions
                    </Button>
                </Stack>
                </Paper>
            </Stack>
        </Container>
    );
}