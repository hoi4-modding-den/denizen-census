import ProviderSignInButtons from "../components/signInButtons";
import { Alert, Box, Stack, Typography } from "@mui/material";
import { Suspense } from "react";

type SignInSearchParams = Promise<{ error?: string | string[] }>;

type SignInPageProps = {
    searchParams: SignInSearchParams;
};

export default async function SignInPage({searchParams}: SignInPageProps) {
    return (
        <Suspense fallback={<SignInContent />}>
            <SignInErrorContent searchParams={searchParams} />
        </Suspense>
    );
}

async function SignInErrorContent({searchParams}: SignInSearchParams) {
    const params = await searchParams;
    const error = Array.isArray(params.error) ? params.error[0] : params.error;

    return <SignInContent error={error} />;
}

function SignInContent({error}: {error?: string}) {
    return (
        <Box 
            component="main"
            sx={{
                minHeight: "70vh",
                py: { xs: 5, md: 8 },
                px: { xs: 2, sm: 3 },
            }}    
        >
            <Stack
                sx={{
                    width: "min(720px, 100%)",
                    mx: "auto",
                    alignItems: "center",
                    textAlign: "center",
                }}
                spacing={4}
            >
                {error && (
                    <Alert severity="error" sx={{ width: "100%" }}>
                        {error === "OAuthAccountNotLinked" && (
                            <>
                                This account is already linked to another provider. Please sign in with the original provider to continue.
                            </>
                        )}
                        {error === "AccessDenied" && (
                            <>
                                Access denied. Please check your credentials and try again.
                            </>
                        )}
                        {error === "Configuration" && (
                            <>
                                There is a configuration issue with the authentication provider. Please contact the site administrator.
                            </>
                        )}
                        {error === "Verification" && (
                            <>
                                There was an issue verifying your account. Please try again or contact the site administrator.
                            </>
                        )}
                        {error === "SessionRequired" && (
                            <>
                                You must be signed in to access this page. Please sign in and try again.
                            </>
                        )}
                        {error === "Default" && (
                            <>
                                An unknown error occurred during sign-in. Please try again or contact the site administrator.
                            </>
                        )}
                        {!["OAuthAccountNotLinked", "AccessDenied", "Configuration", "Verification", "SessionRequired", "Default"].includes(error) && (
                            <>
                            An error occurred during sign-in. Please try again or contact the site administrator.
                            </>
                        )}
                    </Alert>
                )}
                <Typography variant="h3" component="h1" gutterBottom>
                    Sign in to submit your responses and view your submission history.
                </Typography>
                <Stack
                    spacing={1.5}
                    aria-label="Sign in options"
                    sx={{
                        width: "min(420px, 100%)",
                    }}
                >
                    <ProviderSignInButtons spacing={3} />
                </Stack>
            </Stack>
        </Box>
    )
}