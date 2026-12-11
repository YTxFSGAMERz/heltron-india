// Capture the working specimen for the matching no-WebGL view. Requires the production preview.
import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||"playwright");
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox","--disable-dev-shm-usage","--use-gl=angle","--use-angle=gl","--enable-unsafe-swiftshader"]});
try{
 const page=await browser.newPage({viewport:{width:1280,height:820},deviceScaleFactor:1});
 await page.addInitScript(()=>{
   window.__THREE_DEVTOOLS__=new EventTarget();
   window.__THREE_DEVTOOLS__.addEventListener("observe",({detail:scene})=>{
     if(scene.isScene)scene.onAfterRender=(renderer,world,camera)=>{
       if(renderer.domElement.closest(".lab-render")&&camera.isPerspectiveCamera)window.cellCapture={renderer,world,camera};
     };
   });
 });
 await page.goto((process.env.STORY_URL||"http://127.0.0.1:3100/")+"/#working-cell");
 await page.waitForFunction(()=>window.cellCapture && document.querySelector(".cell-lab")?.dataset.render==="live");
 await page.getByRole("button",{name:"Pause particle motion"}).click();
 for(const [file,label] of Object.entries({discharge:"Discharge",charge:"Charge",sleeves:"Woven sleeve",active:"Positive material",spines:"Conducting spine",separator:"Separator",negative:"Negative plate"})){
   await page.getByRole("dialog").getByRole("button",{name:label,exact:true}).click();
   const result=await page.evaluate(async()=>{
     await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
     const {renderer,world,camera}=window.cellCapture;renderer.render(world,camera);
     const image=renderer.domElement;const bounds=image.getBoundingClientRect();
     return {data:image.toDataURL("image/webp",.93).split(",")[1],width:bounds.width,height:bounds.height};
   });
   await writeFile(new URL("../public/finder/cell/"+file+".webp",import.meta.url),Buffer.from(result.data,"base64"));
   console.log(file,result.width,result.height);
 }
}finally{await browser.close();}
