// Typen für die Laufzeit-Globals von Netlify (nur für die Typprüfung)
declare const Netlify: { env: { get(name: string): string | undefined } };
