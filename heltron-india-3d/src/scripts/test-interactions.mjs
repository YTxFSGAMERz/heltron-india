import { execFile } from "child_process";
import path from "path";
import fs from "fs";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const brainDir = path.resolve("C:\\Users\\Admin\\.gemini\\antigravity\\brain\\53378948-d524-49bb-9b64-d8e99ffb8519\\screenshots");

// We can run a quick headless test with delay to verify the site
console.log("Interactive state screenshot validation ready.");
