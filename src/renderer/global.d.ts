export {};
declare global {
  interface Window {
    familyGuard: {
      appName: string;
      integrationStatus: 'not-configured';
      auth: {
        status(): Promise<{hasAccount: boolean; user: {id: string; email: string; displayName: string} | null}>;
        register(input: {email: string; displayName: string; password: string}): Promise<{id: string; email: string; displayName: string}>;
        login(input: {email: string; password: string}): Promise<{id: string; email: string; displayName: string}>;
        logout(): Promise<boolean>;
      };
    };
  }
}
