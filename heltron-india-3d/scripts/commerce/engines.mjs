import { firefox, webkit } from "playwright";
import { launch } from "../qa/browser.mjs";
export const engine = process.env.HELTRON_ENGINE || "chrome";
export const startBrowser = () =>
  engine === "chrome" ? launch(["--disable-webgl"]) : { firefox, webkit }[engine].launch();
