/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly CANISTER_ID_BACKEND?: string;
  readonly II_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare namespace NodeJS {
  interface ProcessEnv {
    CANISTER_ID_BACKEND?: string;
    II_URL?: string;
  }
}
