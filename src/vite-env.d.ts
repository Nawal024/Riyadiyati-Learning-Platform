/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_TEACHER_PIN: string;
  readonly VITE_VERIFY_SALT: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
