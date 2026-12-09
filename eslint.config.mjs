import next from "eslint-config-next";

const config = [{ ignores: ["src/generated/**", ".next/**"] }, ...next];

export default config;
