import {
  Container,
  Divider,
  Stack,
  Typography,
  Link as MuiLink,
} from "@mui/material";

import TableOfContents from "../components/tableOfContents";

export default function PrivacyAndTermsPage() {
  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Stack spacing={4}>
        <Stack spacing={1}>
          <TableOfContents
            items={[
              {
                id: "privacy",
                label: "Privacy Policy",
                children: [
                  { id: "information", label: "Information We Receive" },
                  { id: "responses", label: "Census Responses" },
                  { id: "usage", label: "How We Use Information" },
                  { id: "retention", label: "Storage and Retention" },
                  { id: "sharing", label: "Sharing and Disclosure" },
                  { id: "security", label: "Security" },
                  { id: "choices", label: "Your Choices and Data Requests" },
                ],
              },
              {
                id: "terms",
                label: "Terms of Service",
                children: [
                  { id: "acceptable-use", label: "Acceptable Use" },
                  { id: "authentication", label: "Account Authentication" },
                  { id: "submissions", label: "User Submissions" },
                  { id: "availability", label: "Availability" },
                ],
              },
            ]}
          />
        </Stack>
        <Stack spacing={1}>
          <Typography component="h1" variant="h3" id="privacy">
            Privacy Policy
          </Typography>
          <Typography color="text.secondary">
            Last updated: December 14, 2026
          </Typography>
        </Stack>

        <Stack spacing={2}>
          <Typography component="h2" variant="h5" id="information">
            1. Information We Receive
          </Typography>

          <Typography>
            When you sign in with Google or Discord, we receive profile
            information needed to operate the census, including your account
            identifier, name, and email address when provided by that
            provider.
          </Typography>

          <Typography>
            We use this information to authenticate you and create a
            pseudonymous census identity. We do not use provider profile
            information to publicly identify or promote census participants.
          </Typography>
        </Stack>

        <Stack spacing={2}>
          <Typography component="h2" variant="h5" id="responses">
            2. Census Responses
          </Typography>

          <Typography>
            Census responses are stored in a database and associated with a
            pseudonymous identity rather than your public provider profile.
            Signed-in users may view their own submitted responses through
            their submission history.
          </Typography>

          <Typography>
            Published results are aggregate reports. Text responses are not
            publicly published, and aggregate categories may be withheld when
            reporting could expose individual respondents or small groups.
          </Typography>
        </Stack>

        <Stack spacing={2}>
          <Typography component="h2" variant="h5" id="usage">
            3. How We Use Information
          </Typography>

          <Typography>
            We use account and census information to authenticate users,
            prevent duplicate or abusive submissions, maintain submission
            history, calculate aggregate results, and operate and secure the
            census.
          </Typography>

          <Typography>
            We do not sell personal information or use Google account
            information for advertising.
          </Typography>
        </Stack>

        <Stack spacing={2}>
          <Typography component="h2" variant="h5" id="retention">
            4. Storage and Retention
          </Typography>

          <Typography>
            Census responses and pseudonymous identities are retained while
            required to provide submission history and published census
            reports. Provider information may be retained only for the period
            required for authentication and security.
          </Typography>
        </Stack>

        <Stack spacing={2}>
          <Typography component="h2" variant="h5" id="sharing">
            5. Sharing and Disclosure
          </Typography>

          <Typography>
            We do not sell or rent personal information. Information may be
            disclosed when necessary to operate the service, comply with legal
            obligations, protect users, or investigate abuse.
          </Typography>

          <Typography>
            Aggregate census reports may be publicly accessible, but they do
            not contain provider account identifiers or individual
            submissions.
          </Typography>
        </Stack>

        <Stack spacing={2}>
          <Typography component="h2" variant="h5" id="security">
            6. Security
          </Typography>

          <Typography>
            We use reasonable technical and organizational safeguards,
            including authentication and pseudonymous identifiers. No method
            of transmission or storage is completely secure, and we cannot
            guarantee absolute security.
          </Typography>
        </Stack>

        <Stack spacing={2}>
          <Typography component="h2" variant="h5" id="choices">
            7. Your Choices and Data Requests
          </Typography>

          <Typography>
            You may revoke the application&apos;s access through your Google
            Account or Discord account settings. You may request access,
            correction, or deletion of an associated census submission by
            contacting us.
          </Typography>

          <Typography>
            For privacy requests:{" "}
            <MuiLink href="mailto:hoi4moddingden@gmail.com">
              hoi4moddingden@gmail.com
            </MuiLink>
          </Typography>
        </Stack>

        <Divider />

        <Stack spacing={1}>
          <Typography component="h1" variant="h3" id="terms">
            Terms of Service
          </Typography>
        </Stack>

        <Stack spacing={2}>
          <Typography component="h2" variant="h5" id="acceptable-use">
            1. Acceptable Use
          </Typography>

          <Typography>
            By using the census, you agree to provide truthful and appropriate
            responses when possible, submit only one response per census
            where required, and avoid attempts to abuse, disrupt, impersonate,
            or bypass the service.
          </Typography>
        </Stack>

        <Stack spacing={2}>
          <Typography component="h2" variant="h5" id="authentication">
            2. Account Authentication
          </Typography>

          <Typography>
            You may authenticate using an external account provider. You are
            responsible for maintaining the security of that account. We may
            restrict or remove access when necessary to protect the census or
            investigate abuse.
          </Typography>
        </Stack>

        <Stack spacing={2}>
          <Typography component="h2" variant="h5" id="submissions">
            3. User Submissions
          </Typography>

          <Typography>
            Do not submit unlawful, malicious, defamatory, confidential, or
            personally sensitive material. You confirm that you have the right
            to provide the information included in your responses.
          </Typography>
        </Stack>

        <Stack spacing={2}>
          <Typography component="h2" variant="h5" id="results">
            4. Published Results
          </Typography>

          <Typography>
            Aggregate reports are provided for general informational purposes.
            Results may be incomplete or filtered to protect respondent
            privacy. No provider account or individual census submission is
            represented as publicly endorsed.
          </Typography>
        </Stack>

        <Stack spacing={2}>
          <Typography component="h2" variant="h5" id="availability">
            5. Availability
          </Typography>

          <Typography>
            The service may be modified, suspended, or discontinued at any
            time. Census closing dates and reporting rules may also be updated
            to preserve fair and usable results.
          </Typography>
        </Stack>

        <Stack spacing={2}>
          <Typography component="h2" variant="h5" id="limitation">
            6. Limitation of Liability
          </Typography>

          <Typography>
            The census is provided on an &quot;as is&quot; and &quot;as
            available&quot; basis. To the maximum extent permitted by law,
            we are not responsible for indirect damages, lost data, or
            interruptions arising from use of the service.
          </Typography>
        </Stack>
      </Stack>
    </Container>
  );
}