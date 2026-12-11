// Save the reference camera and axial depth for the photographic projection on the opening shot.
import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||"playwright");
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox","--use-gl=angle","--use-angle=gl","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
try {
  const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1});
  await page.addInitScript(()=>{window.__THREE_DEVTOOLS__=new EventTarget();
    window.__THREE_DEVTOOLS__.addEventListener("observe",({detail:s})=>{if(s.isScene)s.onAfterRender=(renderer,scene,camera)=>{if(scene.getObjectByName("Sliding glass door")&&camera.isPerspectiveCamera)window.depthRig={renderer,scene,camera};};});
  });
  await page.goto(process.env.STORY_URL||"http://127.0.0.1:3100/");
  await page.waitForFunction(()=>window.depthRig&&document.querySelector(".shot-sticky")?.dataset.ready==="true");
  const approach = process.argv.includes("--approach");
  if (approach) await page.evaluate(async ()=>{
    const track=document.querySelector(".shot-track"),stage=document.querySelector(".shot-sticky");
    window.scrollTo({top:Math.ceil(scrollY+track.getBoundingClientRect().top+.08*(track.offsetHeight-stage.offsetHeight)),behavior:"instant"});
    for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
  });
  const prefix=approach?"approach":"garden";
  const result=await page.evaluate(()=>{
    const {renderer,scene,camera}=window.depthRig;
    const ref={world:camera.matrixWorld.toArray(),inverseProjection:camera.projectionMatrixInverse.toArray(),lamp:null};
    scene.traverse(o=>{
      if(o.name.endsWith("photographic projection"))o.visible=false;
      if(o.userData.appliance==="led-bulb-9w"){
        const projected=o.getWorldPosition(camera.position.clone()).project(camera);
        ref.lamp=[(projected.x+1)/2,(projected.y+1)/2];
      }
    });
    const seen=new Set();
    scene.traverse(o=>{
      if(!o.isMesh)return;
      for(const m of Array.isArray(o.material)?o.material:[o.material]){
        if(seen.has(m))continue;seen.add(m);
        if(m.name==="Glass"){m.visible=false;continue;}
        m.transparent=false;m.blending=0;m.depthWrite=true;
        const prior=m.onBeforeCompile.bind(m);
        m.onBeforeCompile=(s,r)=>{
          prior(s,r);
          s.vertexShader="varying float eyeDepth;\n"+s.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\neyeDepth = -mvPosition.z;");
          s.fragmentShader="varying float eyeDepth;\n"+s.fragmentShader.replace(/}\s*$/,`float code=floor(clamp(eyeDepth/75.,0.,1.)*65535.+0.5);
          gl_FragColor=vec4(floor(code/256.)/255.,mod(code,256.)/255.,0.,1.);}`);
        };
        m.needsUpdate=true;
      }
    });
    renderer.render(scene,camera);
    return {ref,url:renderer.domElement.toDataURL("image/png").split(",")[1]};
  });
  await writeFile(new URL("../public/finder/entrance/"+prefix+"-camera.json",import.meta.url),JSON.stringify(result.ref));
  await writeFile(new URL("../public/finder/entrance/"+prefix+"-depth.png",import.meta.url),Buffer.from(result.url,"base64"));
}finally{await browser.close();}
