import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { Button } from "../ui";

export function GoogleSignInButton({
  disabled = false,
  onCredential,
  onError,
}: {
  disabled?: boolean;
  onCredential: (idToken: string) => Promise<void>;
  onError: (message: string) => void;
}) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (!clientId) {
    return (
      <Button
        type="button"
        variant="google"
        disabled={disabled}
        onClick={() => onError("Google sign-in is not configured. Set VITE_GOOGLE_CLIENT_ID and try again.")}
      >
        Continue with Google
      </Button>
    );
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <div className={disabled ? "pointer-events-none opacity-60" : ""} aria-disabled={disabled}>
        <GoogleLogin
          onSuccess={(response) => {
            if (!response.credential) {
              onError("Google sign-in did not return a credential. Please try again.");
              return;
            }
            void onCredential(response.credential).catch((error: unknown) => {
              onError(error instanceof Error ? error.message : "Google sign-in failed. Please try again.");
            });
          }}
          onError={() => onError("Google sign-in failed. Please try again.")}
          text="continue_with"
          shape="rectangular"
          width="360"
        />
      </div>
    </GoogleOAuthProvider>
  );
}
