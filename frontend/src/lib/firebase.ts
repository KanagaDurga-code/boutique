// Google OAuth using Google Identity Services (GIS)
// Uses the official Google OAuth 2.0 client ID instead of Firebase

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "232358004613-685af0a6p343as4bn62ukakivhv4fclp.apps.googleusercontent.com";

// Dynamically load the Google Identity Services script
function loadGoogleScript(): Promise<void> {
    return new Promise((resolve, reject) => {
        if (document.getElementById('google-gis-script')) {
            // Script already loaded
            if ((window as any).google?.accounts) {
                resolve();
            } else {
                // Script tag exists but hasn't finished loading
                const existingScript = document.getElementById('google-gis-script');
                existingScript!.addEventListener('load', () => resolve());
                existingScript!.addEventListener('error', () => reject(new Error('Failed to load Google Identity Services script')));
            }
            return;
        }

        const script = document.createElement('script');
        script.id = 'google-gis-script';
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load Google Identity Services script'));
        document.head.appendChild(script);
    });
}

// Decode a JWT token to extract user info
function decodeJwt(token: string): any {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(jsonPayload);
    } catch (error) {
        console.error('Error decoding JWT:', error);
        throw new Error('Failed to decode Google credential');
    }
}

export interface GoogleUser {
    uid: string;
    email: string;
    displayName: string;
    photoURL: string;
}

export const signInWithGoogle = (): Promise<GoogleUser> => {
    return new Promise(async (resolve, reject) => {
        try {
            await loadGoogleScript();

            const google = (window as any).google;
            if (!google?.accounts?.id) {
                throw new Error('Google Identity Services not available');
            }

            google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: (response: any) => {
                    if (response.credential) {
                        const decoded = decodeJwt(response.credential);
                        const user: GoogleUser = {
                            uid: decoded.sub, // Google's unique user ID
                            email: decoded.email,
                            displayName: decoded.name,
                            photoURL: decoded.picture
                        };
                        resolve(user);
                    } else {
                        reject(new Error('No credential received from Google'));
                    }
                },
                auto_select: false,
                cancel_on_tap_outside: true,
            });

            // Show the One Tap / popup prompt
            google.accounts.id.prompt((notification: any) => {
                if (notification.isNotDisplayed()) {
                    // If One Tap is not displayed (e.g., blocked by browser),
                    // fall back to the button-based flow with a popup
                    console.log('One Tap not displayed, reason:', notification.getNotDisplayedReason());

                    // Use the OAuth2 popup flow as fallback
                    const client = google.accounts.oauth2.initTokenClient({
                        client_id: GOOGLE_CLIENT_ID,
                        scope: 'email profile openid',
                        callback: async (tokenResponse: any) => {
                            if (tokenResponse.access_token) {
                                try {
                                    // Fetch user info using the access token
                                    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                                        headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
                                    });
                                    const userInfo = await userInfoResponse.json();
                                    const user: GoogleUser = {
                                        uid: userInfo.sub,
                                        email: userInfo.email,
                                        displayName: userInfo.name,
                                        photoURL: userInfo.picture
                                    };
                                    resolve(user);
                                } catch (err) {
                                    reject(new Error('Failed to fetch user info from Google'));
                                }
                            } else {
                                reject(new Error('No access token received'));
                            }
                        },
                        error_callback: (error: any) => {
                            reject(new Error(error?.message || 'Google OAuth error'));
                        }
                    });
                    client.requestAccessToken();
                }
                if (notification.isSkippedMoment()) {
                    console.log('One Tap skipped, reason:', notification.getSkippedReason());
                    // Also fall back to OAuth2 popup
                    const client = google.accounts.oauth2.initTokenClient({
                        client_id: GOOGLE_CLIENT_ID,
                        scope: 'email profile openid',
                        callback: async (tokenResponse: any) => {
                            if (tokenResponse.access_token) {
                                try {
                                    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                                        headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
                                    });
                                    const userInfo = await userInfoResponse.json();
                                    const user: GoogleUser = {
                                        uid: userInfo.sub,
                                        email: userInfo.email,
                                        displayName: userInfo.name,
                                        photoURL: userInfo.picture
                                    };
                                    resolve(user);
                                } catch (err) {
                                    reject(new Error('Failed to fetch user info from Google'));
                                }
                            } else {
                                reject(new Error('No access token received'));
                            }
                        },
                        error_callback: (error: any) => {
                            reject(new Error(error?.message || 'Google OAuth error'));
                        }
                    });
                    client.requestAccessToken();
                }
            });
        } catch (error) {
            console.error('Google Sign-In Error:', error);
            reject(error);
        }
    });
};
