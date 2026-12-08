import {defineConfig} from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch:"**/*.spec.ts",
  workers: 2,
  use:{
    baseURL:process.env.TEST_URL || "http://127.0.0.1:3421",
    launchOptions:{executablePath:process.env.CHROME_BIN},
  },
  webServer: process.env.TEST_URL ? undefined : {
    command:"npm start -- --hostname 127.0.0.1 --port 3421",
    url:"http://127.0.0.1:3421", reuseExistingServer:true
  },
});
