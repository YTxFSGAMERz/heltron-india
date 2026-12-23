/** Room-specific light transport in linear colour. Every lookup uses the
 * point on the actual mesh, so the door can open and the camera can enter. */
export const prelude = `
  varying vec3 locationWS;
  uniform float grid, lamps, ceiling, televisionOn, windowAmount, watts, supplyLight;
  uniform sampler2D dusk, gardenMirror, oak;
  uniform vec3 selectedLight;
  uniform float rotor;
  uniform float current, wave, pulse, breeze;
  // Stable world-space detail, filtered at a distance. No image-plane noise.
  float mottling(vec2 p) {
    vec3 a=fract(p.xyx*.1031);
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  // Fade unresolved fibres to their expected value. A new random value per
  // pixel on the path or between the slats shimmers on every camera step.
  float grainAt(vec2 p) {
    vec2 fp=fwidth(p);
    return mix(mottling(floor(p)),.5,smoothstep(.38,1.42,max(fp.x,fp.y)));
  }
  float edgeAt(float phase, float halfWidth) {
    float w = max(.00001,.5*fwidth(phase));
    float d = abs(fract(phase+.5)-.5);
    return mix(1.-smoothstep(halfWidth-w,halfWidth+w,d),halfWidth*2.,smoothstep(.18,.5,w));
  }
  float flowAt(float u) {
    return current*(.18+1.45*exp(-32.*abs(fract(u-wave)-.5)));
  }
  float pool(vec2 d,float s){ return exp(-dot(d,d)*s); }
  float poolLight(vec2 p){
    vec2 a = p - vec2(1.94,5.2);
    vec2 b = p - vec2(-.57,6.8);
    vec2 c = p - vec2(.94,8.15);
    float d = min(dot(a,a),min(dot(b,b),dot(c,c)));
    return .9*exp(-3.*d) + 1.1*exp(-11.*d);
  }
  float shadeSpot(vec2 p) {
    vec2 a = p - vec2(1.91,5.2);
    vec2 b = p - vec2(-.61,6.8);
    vec2 c = p - vec2(.91,8.15);
    float d = min(dot(a,a),min(dot(b,b),dot(c,c)));
    return 1.-.86*exp(-160.*d);
  }
  float porch(float x) {
    return min(min(abs(x+2.85),abs(x+.9)),min(abs(x-1.2),abs(x-2.85)));
  }
`;
export const patio = `
  vec2 st = locationWS.xz;
  float row = porch(st.x);
  float light = pool(vec2(row,st.y-2.70),2.85) + .095 * pool(vec2(row,st.y-3.35),2.);
  vec3 base = diffuseColor.rgb;
  float variation=.93+.07*sin(97.*floor(st.x/.8)+7.*floor((st.y-2.34)/.68));
  variation*=.95+.10*grainAt(st*235.);
  float edge=1.-.42*exp(-abs(st.y-2.61)*21.);
  float sky=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
  vec2 joint=(st-vec2(0.,2.34))/vec2(.8,.68);
  float bevel=1.-.47*max(edgeAt(joint.x,.009),edgeAt(joint.y,.01));
  float trim=.59+.41*smoothstep(-.015,.019,locationWS.y);
  outgoingLight = (outgoingLight * vec3(.29,.32,.47)
     + vec3(1.,.624,.34)*grid*(light*1.18 + .274)*base)*edge*variation*bevel*trim;
  outgoingLight += vec3(.048,.062,.085)*sky*edge;
`;
export const limewash = `
  vec3 p=locationWS;
  // Dark backing between the vertical oak screens, with no white glints
  // when a gap between two slats is less than one pixel wide.
  if(p.x< -3.64 && p.z>2.1 && p.y<3.17) {
    float spot=min(abs(p.x+7.65),abs(p.x+4.38));
    outgoingLight=vec3(.012,.009,.009)+vec3(.13,.054,.025)*grid*pool(vec2(spot,p.y*.4),4.5);
  } else {
    float soffit=exp(-7.*abs(p.y-5.55))+.7*exp(-6.*abs(p.y-3.04));
    outgoingLight *= vec3(.72,.80,.98)*(1.-.48*soffit)*(.96+.08*grainAt(p.xy*170.));
  }
`;
export const joinery = `
  vec3 wp=locationWS;
  if (wp.y < .029 && wp.z < 2.455 && abs(wp.x) < 3.45) {
    // Soft ambient light reaches the backing through the narrow plank seams.
    // Match the oak below waist height to avoid single-pixel black gaps.
    float contact = .35 + .65 * pool(wp.xz-vec2(-1.75,-.42),.14);
    outgoingLight = vec3(.049,.024,.013) * grid * (.28 + .36*lamps + .36*ceiling) * contact;
  } else {
  float wall=min(abs(wp.x+7.65),abs(wp.x+4.38));
  float spot=pool(vec2(wall,wp.y*.34),6.15) * step(2.,wp.z);
  float jamb = .43*pool(vec2(wall,wp.y*.28),3.4) * step(2.,wp.z);
  float cove=pool(vec2(porch(wp.x),wp.z-2.45),4.) * step(2.8,wp.y);
  float grain=.92+.08*cos(floor((wp.x+8.36)/.059)*73.);
  outgoingLight = outgoingLight * vec3(.48,.50,.69)
    + (diffuseColor.rgb + .046) * grid * vec3(1.,.52,.225) * (spot*6.5+jamb+cove*1.65);
  float contact=1.-.46*exp(-9.*abs(wp.y-3.14));
  float reveals=1.-.35*edgeAt((wp.x+8.36)/.059,.099);
  float cross=1.-.41*exp(-84.*min(abs(wp.y-1.159),abs(wp.y-1.902)))*
      (1.-smoothstep(1.14,1.29,abs(wp.x+5.89)));
  float dim=(1.-smoothstep(.0,.38,wp.y))*.2;
  outgoingLight*=mix(1.,grain*contact*cross*reveals,step(1.95,wp.z))*(1.-dim);
  }
`;
// A nine-millimetre recessed light projects to less than one pixel on
// the far side of the garden. Integrate the emitter over the footprint
// of a pixel on both its cover and the shadow gap around it.
export const thresholdLight = `
  vec3 tread = locationWS;
  if (tread.y < 0. && tread.z > 4.22) {
    float w = max(.007, fwidth(tread.y) * .76);
    float delta = abs(tread.y + .076);
    float core = exp(-pow(delta/w,2.)) * (.007 / w);
    float glow = exp(-delta * 47.);
    float endFade = 1.-smoothstep(3.69,3.78,abs(tread.x+.05));
    outgoingLight = vec3(.009,.006,.004) + vec3(1.,.514,.20) * grid * endFade * (.14*glow+core*.93);
  } else if(tread.z > 2.83 && tread.z < 2.95 && tread.y > 2.92 && tread.y < 2.965) {
    outgoingLight = vec3(3.27,1.65,.62)*grid;
  } else if (tread.x < -3.64 && tread.z > 2.16 && tread.z < 2.225) {
    float spot=min(abs(tread.x+7.65),abs(tread.x+4.38));
    outgoingLight=vec3(.009,.005,.004)+vec3(.24,.10,.034)*grid*pool(vec2(spot,tread.y*.38),5.7);
  }
`;
export const grass = `
  vec2 d = locationWS.xz;
  float shade = .31*pool(d-vec2(-4.34,3.49),.7)+.72*pool(d-vec2(-4.34,3.49),8.);
  float lit=pool(vec2(d.x-.35,d.y-4.2),.11);
  float spot=min(abs(d.x+7.65),abs(d.x+4.38));
  float wall=pool(vec2(spot*.86,d.y-2.48),.92);
  float strip=(1.-smoothstep(3.8,4.1,abs(d.x))) * exp(-6.9*abs(d.y-4.31));
  // Contact occlusion is attached to the stationary masonry, never baked
  // on an appliance or an assembly which can move.
  float t = .87+.10*sin(d.x*1.3+d.y*2.9)+.04*sin(2.1*d.x-1.15*d.y);
  // The two physical scales break the repetition on the approach.
  vec2 tilt=mat2(.91,-.41,.41,.91)*d;
  float clippings=grainAt(tilt*vec2(97.,33.));
  float flecks=grainAt(d*vec2(234.,141.));
  float tips=.58*clippings+.42*flecks;
  t*=.73+.33*tips+.40*smoothstep(.52,.91,tips);
  float wash = .65*lit+wall*2.46+1.35*strip+1.66*poolLight(d);
  float hedge = pool(vec2(d.x-6.,d.y+1.7),.28);
  float occl = shadeSpot(d)*max(.096,1.-shade-hedge*.69);
  float height = d.y - 4.65;
  float i = floor(max(0.,height/.65)+.5);
  vec2 axis = normalize(vec2(-.045-.068*i,.65));
  vec2 slab = d - vec2(.94-.045*i-.034*i*i,4.65+i*.65);
  vec2 rim=max(vec2(0.),abs(vec2(dot(axis.yx*vec2(1.,-1.),slab),dot(axis,slab))) - vec2(.56,.271));
  occl*=1.-.65*exp(-135.*dot(rim,rim));
  vec3 sun=vec3(1.,.687,.292)*(wash*grid);
  vec3 blades=diffuseColor.rgb*vec3(.79,.855,1.02);
  outgoingLight=(blades*(vec3(.51,.508,.79)+sun*vec3(1.,.91,.72))+outgoingLight*.095)*t*occl;
  outgoingLight+=vec3(.047,.046,.016)*smoothstep(.77,.982,tips)*occl*(.7+wash);
`;
export const pathStone = `
  float spill=poolLight(locationWS.xz);
  float contact=1.-.7*smoothstep(.065,.12,-locationWS.y);
  float strip=exp(-2.46*abs(locationWS.z-4.33));
  vec3 p=locationWS;
  float slab=.90+.09*sin(floor((p.z-4.3)/.65)*41.);
  float quartz=grainAt(p.xz*133.);
  slab*=.97+.13*quartz;
  contact*=.61+.39*smoothstep(-.078,-.071,p.y);
  contact*=1.-.4*exp(-abs(p.z-4.32)*24.);
  outgoingLight = diffuseColor.rgb * (vec3(.16,.19,.287)
     + vec3(.91,.61,.31)*grid*(spill*.74+strip*.51)) * contact * slab;
`;
export const fence = `
  vec3 p=locationWS;
  float poolA=pool(vec2(p.x-5.72,p.y),.83);
  float poolB=pool(vec2(p.x-8.08,p.y),1.3);
  float soil=smoothstep(-.14,.56,p.y);
  float shade=.47+.53*smoothstep(0.,.47,abs(1.32-p.y));
  outgoingLight=outgoingLight*vec3(.34,.39,.6)*shade*soil
     +diffuseColor.rgb*grid*(poolA+poolB)*vec3(1.,.42,.11);
`;
export const bark = `
  vec3 p=locationWS;
  float close=pool((p.xz-vec2(-4.34,3.49))*.44,1.);
  float edge=.87+.52*sin(p.x*5.+p.z*8.);
  float base=smoothstep(-.14,.34,p.y);
  vec3 cool=vec3(.36,.41,.62);
  float ridge=.83+.34*grainAt(p.xy*vec2(148.,42.)+p.z*91.);
  float ring=sin(p.y*7.+p.z*27.+p.x*31.);
  float crease=texture2D(oak, vec2(2.1*p.x+1.5*p.z,p.y*.35)).r;
  outgoingLight=outgoingLight*(cool+vec3(1.,.65,.36)*(.67+.33*edge)*grid*close)*(.35+.65*base)*ridge*(.73+.10*ring+.62*crease);
  outgoingLight+=vec3(.011,.015,.020)*base;
`;
export const foliage = `
  vec3 p=locationWS;
  float tint=sin(p.x*4.+p.y*3.8+p.z*2.)+.25*sin(p.x*23.+p.y*16.);
  float shadow=.39+.56*smoothstep(.4,6.8,p.y);
  float backlight=pool((p.xz-vec2(-4.01,3.49))*.35,1.);
  outgoingLight=outgoingLight*(vec3(.455,.55,.84)+
    vec3(.48,.33,.16)*grid*backlight)*(.79+.19*tint)*shadow;
  outgoingLight+=vec3(.007,.012,.020)*shadow*(1.-backlight);
`;
export const sprigs = `
  vec3 p=locationWS;
  float wall=min(abs(p.x+7.65),abs(p.x+4.38));
  float glow=pool(vec2(wall,p.z-2.44),3.9)+pool(p.xz-vec2(5.43,.46),1.04)+pool(p.xz-vec2(7.68,-3.91),1.3);
  float soil=smoothstep(-.13,.22,p.y);
  outgoingLight=outgoingLight*(vec3(.18,.32,.325)+vec3(3.,1.41,.32)*grid*glow)*soil;
`;
export const curtainGlow = `
  float folds=.77+.22*cos(locationWS.x*75.)+.092*cos(locationWS.x*27.);
  float cove = .34+.54*pool(vec2(0.,locationWS.y-4.43),2.1);
  float seat = 1.-.45*pool(vec2(locationWS.x+2.05,locationWS.y-3.72),2.);
  float light=pool(vec2(porch(locationWS.x),locationWS.y-5.30),6.6);
  outgoingLight = vec3(1.,.502,.207) * (.08+1.06*grid) * folds * (cove+.32*light) * seat;
`;
export const glass = `
  vec3 look = normalize(locationWS - cameraPosition);
  vec3 surface = inverseTransformDirection(normal,viewMatrix);
  vec3 ref = reflect(look,surface);
  // Reproject the reflected ray into the canopy proxy in the garden.
  float dist = (9.5-locationWS.z)/max(.2,ref.z);
  vec2 coord = locationWS.xy + ref.xy*dist - vec2(0.,1.48);
  vec2 mirror = vec2(.5)+coord*vec2(.0538,.1028);
  float weight = smoothstep(.33,.82,ref.z) * (1.-smoothstep(.39,.5,max(abs(mirror.x-.5),abs(mirror.y-.5))));
  vec2 env = vec2(atan(ref.z,ref.x)*.15915494+.5, .5+asin(clamp(ref.y,-1.,1.))*1.69765);
  vec3 skyColor = texture2D(dusk, env).rgb*vec3(.3,.45,.69);
  // The reflected canopy moves in the same breeze as the leaves.
  vec2 ripple = vec2(sin(breeze+mirror.y*9.), cos(2.*breeze+mirror.x*8.));
  vec3 probe = texture2D(gardenMirror,mirror+ripple*vec2(.004,.0018)*step(0.,breeze)).rgb;
  vec3 reflected=mix(skyColor,probe,weight);
  float angle=pow(1.-abs(dot(look,surface)),4.);
  float falloff=smoothstep(.84,2.87,locationWS.y);
  float edgeGlow = 1.-smoothstep(.06,.45,abs(locationWS.y-2.9));
  float pane=1.-smoothstep(2.91,3.1,locationWS.y);
  float above=smoothstep(1.85,2.78,locationWS.y);
  float grazing=.032+.105*falloff+.27*angle+.148*above;
  outgoingLight = reflected*(.98+.82*above)+outgoingLight*.041+edgeGlow*grid*vec3(.072,.039,.015);
  diffuseColor.a = windowAmount*grazing*(.30+.70*pane);
`;
// The rear panes look past two independent rows of rooftops at the same
// foothills as the front garden. Projecting along the camera ray gives each
// row parallax. A reflection of the downlights stays on the inner glass.
export const rearWindow = `
  vec3 roofs(vec3 sky, vec3 p, vec3 ray, float depth, float key) {
    vec2 wall = (p.xy + ray.xy * depth / max(.06,-ray.z));
    float parcel = wall.x*.088+key;
    float id=floor(parcel);
    vec2 address=vec2(id,key);
    float occupancy=mottling(address+.13);
    float top=3.+3.*floor(occupancy*3.);
    float roof = top + step(abs(fract(parcel)-.43),.135)*1.35;
    float factor=smoothstep(-.22,.18,roof-wall.y)*(1.-smoothstep(.47,.5,abs(fract(parcel)-.5)));
    float facing=.7+.48*mottling(address+3.41);
    float side=smoothstep(.72,.755,fract(parcel));
    vec3 paint=mix(vec3(.021,.03,.056),vec3(.048,.071,.114),key*.18);
    paint*=facing*(1.-.37*side);
    float floorEdge=smoothstep(.15,.35,abs(fract(wall.y/3.)-.5));
    paint*=1.-.16*floorEdge;
    vec2 block=vec2(id*6.+fract(parcel)*6.,wall.y/3.);
    vec2 cell=floor(block);
    vec2 uv=abs(fract(block)-.5);
    float lit=mottling(cell+key);
    vec2 glass=1.-smoothstep(vec2(.085,.11),vec2(.288,.326),uv);
    float windows=glass.x*glass.y*step(1.,wall.y)*step(wall.y,top);
    vec3 light=mix(vec3(.84,.43,.12),vec3(.23,.46,.67),step(.83,lit));
    float on=smoothstep(.64,.72,lit);
    paint+=windows*(on*light*(.18+.43*mottling(cell+7.31))-paint*.55);
    paint+=light*on*.049*exp(-10.*dot(uv,uv))*step(wall.y,top);
    return mix(sky,paint,factor);
  }
  float orchard(vec2 p) {
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(mottling(i),mottling(i+vec2(1.,0.)),f.x),
               mix(mottling(i+vec2(0.,1.)),mottling(i+1.),f.x),f.y);
  }
  vec3 throughWindow(vec3 p,float power) {
    vec3 ray=normalize(p-cameraPosition);
    p-=ray*((p.z+2.49)/min(-.01,ray.z));
    vec2 uv=vec2(atan(ray.z,ray.x)*.15915494+.728,.5+asin(clamp(ray.y,-1.,1.))*1.69765);
    vec3 hills=texture2D(dusk,uv).rgb;
    vec3 horizon=mix(vec3(.207,.168,.163),vec3(.033,.069,.18),smoothstep(.018,.48,ray.y));
    vec3 view=mix(hills*vec3(.37,.48,.71),horizon,.6);
    view=roofs(view,p,ray,107.,4.3);
    view=roofs(view,p,ray,52.,1.6);
    // Soft foreground foliage and pinpoints of warm light between leaves.
    vec2 local=p.xy+ray.xy*19./max(.06,-ray.z);
    float leaves=.48*orchard(local*1.55)+.32*orchard(local*4.6)+.2*orchard(local*11.);
    float canopy=-1.36+1.5*sin(local.x*.61)+.66*cos(local.x*1.28)+leaves*5.6;
    float tree=smoothstep(-.11,.20,canopy-local.y);
    vec3 crown=mix(vec3(.003,.008,.016),vec3(.026,.048,.042),smoothstep(.33,.79,leaves));
    view=mix(view,crown,tree*.957);
    vec2 road=local*vec2(.46,.47);
    float bulb=dot(fract(road)-.5,fract(road)-.5);
    float glow=(.42*exp(-307.*bulb)+.052*exp(-45.*bulb))*step(.77,mottling(floor(road)));
    view+=vec3(.87,.388,.089)*glow*(1.-smoothstep(-.5,3.4,local.y));
    vec3 reflection=vec3(ray.xy,-ray.z);
    float h=(2.89-p.y)/max(.035,reflection.y);
    vec2 ceilingPoint=p.xz+h*reflection.xz;
    float d=length(vec2(porch(ceilingPoint.x),min(abs(ceilingPoint.y-.03),abs(ceilingPoint.y-2.45))));
    float reflected=(.44*exp(-270.*d*d)+.072*exp(-12.*d*d))*power;
    float angle=1.-clamp(-ray.z,.05,1.);
    vec3 glass=vec3(.019,.025,.045)+power*vec3(.025,.014,.008);
    return view*.90 + glass*(.29+angle*angle) + reflected*vec3(1.,.67,.39);
  }
`;
export const leather = `
  vec3 p=locationWS;
  float share=emissiveColor.a*emissiveColor.a;
  float lit=grid*(share*lamps+(1.-share)*ceiling);
  vec3 n=normalize(inverseTransformDirection(normal,viewMatrix));
  vec3 view=normalize(cameraPosition-p);
  float edge=pow(1.-clamp(dot(n,view),0.,1.),3.);
  vec3 r=reflect(-view,n);
  vec3 lampRay=normalize(vec3(-2.44,1.65,-1.48)-p);
  vec3 windowRay=normalize(vec3(1.1,1.97,3.8)-p);
  vec3 keyRay=normalize(vec3(1.56,2.62,-1.86)-p);
  float broad=pow(max(0.,dot(r,windowRay)),5.);
  float glint=pow(max(0.,dot(r,lampRay)),13.);
  float crest=pow(max(0.,dot(r,keyRay)),16.);
  vec3 reflection=vec3(.032,.041,.059)*(.20+.8*grid)*broad
                +vec3(.168,.082,.03)*lamps*grid*glint
                +vec3(.182,.126,.084)*ceiling*grid*crest;
  float pores=.96+.08*grainAt((p.xy+vec2(.25,1.)*p.z)*390.);
  outgoingLight=outgoingLight*mix(vec3(.041,.069,.157),vec3(1.12,1.073,.99),lit)*pores
    +reflection*(.31+1.43*edge)+vec3(.038,.044,.055)*edge*(.23+.77*lit);
`;
export const lounge = `
  vec3 p=locationWS;
  // The alpha channel stores sqrt(lamp-only / both circuits) from Cycles.
  // The two lamp quantities change the actual, directionally baked light.
  float lampTransfer=emissiveColor.a*emissiveColor.a;
  float illumination=lampTransfer*lamps+(1.-lampTransfer)*ceiling;
  float floorLamp=pool((p.xz-vec2(-2.44,-1.48))*.65,.7);
  float tvGlow=pool(vec2(p.z-.39,p.y-1.53),1.3)*pool(vec2(p.x+3.21,0.),.94);
  float dark=1.-illumination*grid;
  vec3 light=vec3(.055,.097,.232)*dark*(.23+.77*grid)
    +vec3(1.065,1.,.937)*illumination*grid;
  outgoingLight=outgoingLight*light+
    vec3(.10,.042,.011)*floorLamp*lamps*grid*max(0.,1.-abs(p.y-1.64)*1.12)
    +vec3(.034,.065,.129)*tvGlow*televisionOn;
  outgoingLight*=mix(vec3(1.),vec3(1.135,1.042,.934),grid*smoothstep(.3,1.,windowAmount));
  // Matte plaster under a hot lamp, with a softer roll-off than the
  // polyurethane varnish on the boards. Keep shadow detail in the corner.
  if(p.y>.13 && (p.x<-3.245 || p.z<-2.385)) {
    float luma=dot(outgoingLight,vec3(.2126,.7152,.0722));
    float chalk=.986+.028*grainAt(vec2(p.x+p.z,p.y)*250.);
    outgoingLight*=chalk/(1.+.41*max(0.,luma-.36));
  }
  if(p.y>.079&&p.y<.089&&abs(p.x+.18)<1.78&&abs(p.z-.53)<1.077){
    vec2 d=abs(p.xz-vec2(-.18,.53));
    vec2 edge=vec2(1.775,1.068)-d;
    float t=min(edge.x,edge.y);
    float rule=(1.-smoothstep(.006,.012,abs(t-.192)))+.6*(1.-smoothstep(.004,.01,abs(t-.24)));
    float band=smoothstep(.027,.04,t)*(1.-smoothstep(.122,.134,t));
    float repeatPattern=sin(54.*(d.x+d.y))*sin(54.*(d.x-d.y));
    float thread=.938+.124*grainAt(p.xz*145.);
    float rows=cos(p.z*396.)*(1.-smoothstep(1.2,2.9,fwidth(p.z)*396.));
    float sheen=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    float selvage=smoothstep(.04,.06,t)*(1.-smoothstep(.086,.099,t));
    vec3 stripe=mix(vec3(.80,.84,.944),vec3(.42,.515,.61),.5+.5*repeatPattern);
    outgoingLight*=thread*(1.-.29*rule+.034*rows+.16*selvage)*mix(vec3(1.),stripe,band);
    outgoingLight+=vec3(.055,.047,.033)*sheen*illumination*grid;
  }
  // The original oak floorboards, coffee table, and rear window all share
  // the room lightfield. Add their view-dependent surface response in place.
  if(p.y>.002 && p.y<.041) {
    vec3 pores=texture2D(oak,p.xz*vec2(.25,.98)).rgb;
    float edge=1.-abs(dot(normal,normalize(vViewPosition)));
    float track=pool(vec2(p.x+2.06,p.z-.68),.66);
    float plank=edgeAt(p.z/.273333,.009);
    float varnish=.83+.47*pores.r+.04*grainAt(p.xz*vec2(7.,74.));
    // Sub-pixel cracks between boards pick up light from the wood edges.
    float seatHeight=pool(vec2((p.x+.44)*.54,(p.z+1.44)*1.35),2.9);
    float credenza=pool(vec2((p.x+3.01)*1.72,(p.z-.48)*.62),2.1);
    float contact=1.-.89*max(seatHeight,credenza);
    vec3 fill = vec3(.035,.017,.009)*illumination*grid*contact;
    outgoingLight=max(outgoingLight,fill)*varnish*(1.-.37*plank)
      +vec3(.105,.071,.04)*edge*edge*track*grid*ceiling;
    outgoingLight+=vec3(.062,.074,.097)*edge*edge*edge*(.12+.88*grid)*contact;
  }
  if(p.y>.373 && p.y<.503 && abs(p.x+.18)<1.03 && abs(p.z-.53)<.677){
    vec2 d=p.xz-vec2(-.18,.53);
    vec2 f=vec2(d.y+.21*d.x,d.x-.16*d.y);
    float pore=texture2D(oak,vec2(f.y*.75,3.4*f.x)).r;
    float contact=1.-.78*pool(vec2((p.x+.107)*1.7,(p.z-.63)*2.4),9.);
    contact*=1.-.61*pool(p.xz-vec2(.218,.52),123.);
    float variation=.72+.84*pore+.046*sin(93.*f.x+10.*pore);
    float edge=1.-abs(dot(normal,normalize(vViewPosition)));
    float lip=smoothstep(.494,.498,p.y);
    float base=1.-smoothstep(.374,.383,p.y);
    vec3 finish=vec3(.84,.85,.91)*variation*contact*(1.-.22*base);
    outgoingLight=outgoingLight*finish+vec3(.18,.123,.071)*edge*edge*grid*illumination*(.76+.24*lip);
  }
  // The existing scan shares a light atlas between the credenza, the
  // router and the upper fan housing. Keep contact and add detail at the
  // viewing distances of the appliance shots in world metres.
  if(p.x<-2.7 && p.x>-3.31 && p.y>.148 && p.y<.955 && p.z>-.70 && p.z<1.66){
    vec3 r=p-vec3(-2.99,.654,-.4);
    float lit=grid*(.21+.79*illumination);
    if(abs(r.z)<.131 && abs(r.x)<.161 && r.y>-.038) {
      float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5);
      float seam=1.-smoothstep(.0008,.0021,abs(r.y-.018));
      float grain=grainAt(p.xz*1260.);
      vec3 finish=vec3(.026,.031,.039)*(.93+.07*grain)+vec3(.102,.091,.078)*rim;
      if(r.y>.033){
        // Parallel cooling slots and an inset wireless mark.
        float slot=abs(fract((r.x+.11)*105.)-.5);
        float edge=clamp(fwidth(r.x)*64.,.035,.27);
        float slits=(1.-smoothstep(.16-edge,.16+edge,slot))
          *smoothstep(.017,.021,-r.x)*(1.-smoothstep(.117,.123,-r.x))
          *(1.-smoothstep(.102,.107,abs(r.z)));
        finish=mix(finish,vec3(.003,.005,.007),slits*.86);
        vec2 mark=vec2(r.z,r.x-.082);
        float d=length(mark);
        float arc=abs(fract(d/.009+.5)-.5);
        float emblem=max(1.-smoothstep(.002,.004,d),
          (1.-smoothstep(.101,.235,arc))*(1.-smoothstep(.027,.029,d))*step(abs(mark.x),-mark.y));
        finish+=vec3(.18,.174,.16)*emblem;
      }
      if(r.y>.054)finish*=.54+.38*smoothstep(.064,.07,r.y);
      outgoingLight=outgoingLight*.19+finish*(1.-.86*seam)*(.14+.86*lit);
    } else if(p.y<.615) {
      float grain=texture2D(oak,p.zy*vec2(.76,4.4)+p.x*.41).r;
      float occlusion=1.-.71*pool(r.xz,.62*36.);
      outgoingLight*= (.69+.83*grain)*occlusion;
    }
  }
  if(p.y>2.535 && p.y<2.709 && length(p.xz-vec2(-.08,-.27))<.134) {
    vec2 hub=p.xz-vec2(-.08,-.27);
    float detail=abs(fract(atan(hub.x,hub.y)*8.913)-.5);
    float vents=(1.-smoothstep(.19,.265,detail))*smoothstep(2.576,2.583,p.y)*(1.-smoothstep(2.652,2.655,p.y));
    float bevel=1.-smoothstep(.002,.004,abs(p.y-2.673));
    float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    outgoingLight=mix(vec3(.047,.040,.038)+.12*outgoingLight,vec3(.53,.32,.16),bevel);
    outgoingLight=(outgoingLight*(1.-.92*vents)+edge*vec3(.105,.071,.039))*(.19+.81*grid);
  }
  if(p.z<-2.46 && p.z>-2.52 && p.x>1.075 && p.x<3.3 && p.y>.805){
    outgoingLight=throughWindow(p,grid*illumination);
  }
  if(p.z<-.9&&p.z>-2.22&&p.y<1.13&&p.y>.56&&p.x>-1.62&&p.x<.76){
    float weave=grainAt((p.xy+p.z*.285)*289.);
    float edge=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
    outgoingLight=outgoingLight*(.935+.13*weave)+vec3(.074,.064,.055)*edge*illumination*grid;
  }
`;
export const soffit = `
  vec3 p=locationWS;
  float row=min(min(abs(p.z-2.894),abs(p.z-2.45)),min(abs(p.z-.03),abs(p.z+1.8)));
  float fixture=pool(vec2(porch(p.x),row),14.);
  float bounce=.31+.28*pool(vec2(p.x+1.95,p.z+1.41),.52)*lamps;
  float strength=grid*ceiling;
  float slot=edgeAt((p.x+3.9655)/.131,.024);
  float oil=.91+.17*grainAt(vec2((p.x+3.9655)/.131,0.));
  vec3 boards=diffuseColor.rgb*vec3(.78,.90,1.02)*(.07+.94*grid*bounce);
  outgoingLight=(boards+outgoingLight*vec3(.35,.34,.39)*(.22+.78*grid))*oil*(1.-.63*slot)
    + vec3(.15,.079,.035)*strength*fixture;
  outgoingLight+=vec3(.18,.093,.038)*strength*pool(vec2(porch(p.x),row),105.);
  outgoingLight+=vec3(1.76,.85,.274)*grid*pool(vec2(porch(p.x),p.z-2.894),127.);
  float wire=exp(-39.*abs(p.z+.72));
  outgoingLight+=vec3(.02,.34,.54)*wire*flowAt((p.x+3.318)*.66);
  outgoingLight+=vec3(.02,.14,.23)*wire*pulse;
  outgoingLight+=vec3(.16,.47,.54)*pool(p.xz-selectedLight.xy,47.)*selectedLight.z;
`;
export const network = `
  // Six separate status lamps. The traffic pair twinkles in Animated mode.
  vec2 p=vec2(locationWS.z+.4,locationWS.y-.655);
  float lamp=(p.x+.0415)*72.289;
  float d=length(vec2((fract(lamp)-.5)*.01383,p.y));
  float on=1.-smoothstep(.00165,.0036,d);
  float flicker=breeze<0.?1.:mix(.43,1.,step(.15,sin(13.*breeze+floor(lamp)*8.)));
  outgoingLight*=mix(.008,1.,on)*(lamp<2.?flicker:1.);
`;
export const bladeWood = `
  vec2 radial=locationWS.xz-vec2(-.08,-.27);
  float c=cos(rotor),s=sin(rotor);
  vec2 local=mat2(c,s,-s,c)*radial;
  float grain=texture2D(oak,vec2(length(local)*.77,atan(local.y,local.x)*2.62)).r;
  float bevel=pow(1.-abs(dot(normal,normalize(vViewPosition))),4.);
  float bounce=.52+.48*lamps+.27*ceiling;
  outgoingLight=outgoingLight*(1.+grain*.9)
    + grid*bounce*(vec3(.078,.032,.015)*(.68+grain)+vec3(.089,.057,.037)*bevel);
`;
export const keyboard = `
  vec3 p=locationWS;
  float rim=1.-abs(dot(normal,normalize(vViewPosition)));
  if (p.z>.639) {
    outgoingLight=vec3(.142,.154,.178)*(.5+.5*grid)+.034*rim;
  } else {
    vec2 uv=vec2(.5)+(p.xz-vec2(-.106,.578))/vec2(.287,.095);
    float legend=texture2D(legends,uv).r*smoothstep(.5165,.5178,p.y);
    outgoingLight+=vec3(.012+rim*.015)+grid*legend*vec3(.79,.82,.86);
  }
`;
export const shadeLinen = `
  float t=atan(locationWS.z+1.48,locationWS.x+2.44);
  float ribs=.86+.14*cos(58.*t)+.035*cos(116.*t);
  float profile=exp(-5.*abs(1.619-locationWS.y));
  outgoingLight=outgoingLight*ribs*(.36+.52*profile)*vec3(1.,.92,.81);
`;
export const serviceWood = `
  vec3 p=locationWS;
  float slat=-p.z/.063;
  float timber=mottling(vec2(floor(slat),1.74));
  vec2 grain=vec2(p.y*.41,-p.z*2.25);
  vec2 uv=grain+vec2(1.43*timber,.21*timber);
  vec3 oakLight=textureGrad(oak,uv,dFdx(grain),dFdy(grain)).rgb;
  float ridge=abs(fract(slat)-.5);
  float edge=1.-.68*smoothstep(.325,.475,ridge);
  vec2 cabinet=max(abs(p.zy-vec2(-.695,1.144))-vec2(.244,.124),vec2(0.));
  float shadow=1.-.92*exp(-207.*dot(cabinet,cabinet));
  vec2 caseEdge=max(abs(p.zy-vec2(-.71,.657))-vec2(.211,.164),vec2(0.));
  float bottom=1.-.76*exp(-52.*dot(caseEdge,caseEdge));
  float bounce=.34+.89*exp(-3.*abs(p.y-1.55));
  float strand=grainAt(vec2(-p.z*393.,p.y*16.));
  vec3 board=outgoingLight*vec3(.69,.86,1.)*(.39+oakLight*2.39)*(.86+.25*timber)
    +vec3(.055,.029,.016)*oakLight*grid;
  float spill=pool(vec2(p.y-.95,.76*(p.z+.72)),14.);
  outgoingLight=board*edge*shadow*bottom*(bounce+.36*spill*grid)*(.92+.16*strand);
  float trace=flowAt(4.38+(2.92-p.y)*.67);
  outgoingLight+=vec3(.014,.231,.346)*exp(-17.*abs(p.z+.72))*smoothstep(1.32,1.55,p.y)*trace;
`;
export const cabinet = `
  vec3 p=locationWS;
  float wear=grainAt((p.zy+vec2(.5,.19)*p.x)*940.);
  float edge=1.-abs(dot(normal,normalize(vViewPosition)));
  float side=smoothstep(3.11,3.31,p.x);
  vec2 inset=max(abs(p.zy-vec2(-.72,1.201))-vec2(.223,.104),vec2(0.));
  float ao=1.-.55*exp(-98.*length(inset))*(1.-side);
  float lower=.72+.32*smoothstep(1.05,1.345,p.y);
  outgoingLight*=mix(vec3(.91,.98,1.11),vec3(.53,.57,.7),side)*ao*lower*(.958+.084*wear);
  outgoingLight+=vec3(.05,.065,.09)*edge*edge;
`;
export const smokedGlass = `
  vec3 p=locationWS;
  vec3 n=inverseTransformDirection(normal,viewMatrix);
  vec3 view=normalize(cameraPosition-p);
  vec3 reflected=reflect(-view,n);
  float edge=1.-clamp(abs(dot(view,n)),0.,1.);
  float rim=smoothstep(1.194,1.34,p.y);
  // A soft reflection of the full-height glazing runs across smoked PMMA.
  float line=reflected.z+.39*reflected.y-.44*(p.y-1.21);
  float windowBand=smoothstep(-.68,-.45,line)*(1.-smoothstep(-.39,-.235,line));
  float key=pow(edge,4.);
  float gap=1.-.72*pool(p.zy-vec2(-.607,1.209),741.);
  vec3 glow=vec3(.008,.014,.020)*windowBand+vec3(.011,.012,.014)*rim;
  outgoingLight=(outgoingLight*.42+(.45+.55*grid)*glow+vec3(.061,.074,.094)*key)*gap;
`;
// Pilot lamp and an engraved standby symbol cut into the metal key.
export const inverterKey = `
  vec2 offset=vec2(locationWS.z+.608,locationWS.y-1.213);
  float radius=length(offset);
  float shine=.7+.3*(offset.y/.033);
  outgoingLight=outgoingLight*(.56+.41*shine)*.6;
  outgoingLight+=vec3(.035,.047,.055)*shine;
  float edge=smoothstep(.029,.031,radius);
  float ring=1.-smoothstep(.0008,.0017,abs(radius-.0138));
  ring*=1.-step(.008,offset.y)*(1.-smoothstep(.005,.006,abs(offset.x)));
  float stem=(1.-smoothstep(.0008,.0018,abs(offset.x)))*step(.0025,offset.y)*step(offset.y,.0178);
  float light=max(stem,ring)+.23*exp(-140.*abs(.012-radius));
  vec3 signalColor = supplyLight < 0. ? vec3(.95,.16,.035) :
                      (supplyLight>0.? vec3(.14,1.,.68) : vec3(.57,.82,.94));
  // With the pilot unlit, the engraved symbol still catches ambient light.
  outgoingLight += supplyLight < -1.5
    ? vec3(.25,.29,.32)*max(stem,ring)*shine
    : signalColor*light*(1.+.48*abs(supplyLight)+.62*pulse);
  outgoingLight+=vec3(.35,.41,.49)*edge*shine;
`;
export const utilityShelf = `
  vec3 p=locationWS;
  vec2 edge=max(vec2(0.),abs(p.xz-vec2(3.087,-.72))-vec2(.096,.252));
  float dist=length(edge);
  float shadow=1.-.85*exp(-36.*dist);
  float dust=grainAt(p.xz*416.);
  outgoingLight*=shadow*(.93+dust*.14);
`;
// Local coordinates on the inverter's physical display. The four digits
// read AC watts for the same load as the HTML planner and the message.
export const readoutFunctions = `
  float segment(vec2 p,vec2 a,vec2 b) {
    vec2 s=b-a;
    vec2 d=p-a-s*clamp(dot(p-a,s)/dot(s,s),0.,1.);
    return 1.-smoothstep(.042,.087,length(d));
  }
  float wattDigit(vec2 p, int d) {
    int bits=int[10](63,6,91,79,102,109,125,7,127,111)[clamp(d,0,9)];
    float v=0.;
    if((bits&1)>0)v=max(v,segment(p,vec2(.18,.875),vec2(.56,.875)));
    if((bits&2)>0)v=max(v,segment(p,vec2(.61,.82),vec2(.61,.56)));
    if((bits&4)>0)v=max(v,segment(p,vec2(.61,.44),vec2(.61,.16)));
    if((bits&8)>0)v=max(v,segment(p,vec2(.18,.105),vec2(.56,.105)));
    if((bits&16)>0)v=max(v,segment(p,vec2(.125,.17),vec2(.125,.44)));
    if((bits&32)>0)v=max(v,segment(p,vec2(.125,.56),vec2(.125,.82)));
    if((bits&64)>0)v=max(v,segment(p,vec2(.18,.5),vec2(.56,.5)));
    return v;
  }
`;
export const display = `
  vec2 loc=vec2((locationWS.z+.761)/.137,(locationWS.y-1.224)/.071)+.5;
  int slot=int(floor(loc.x*5.));
  float powerOfTen=pow(10.,float(3-slot));
  int digit=int(mod(floor(watts/powerOfTen+.0001),10.));
  vec2 st=vec2(fract(loc.x*5.),(loc.y-.5)*1.52+.5);
  float led=slot<4&&(watts>=powerOfTen||slot==3)?wattDigit(st,digit):0.;
  if(slot==4){
    float w=abs(abs(st.x-.37)-.18);
    led=1.-smoothstep(.055,.096,abs(st.y-.19-1.17*w));
    led*=step(st.x,.75)*step(.15,st.y);
  }
  vec3 wattsColor = supplyLight>0. ? vec3(.24,1.,.73) : vec3(.64,.86,.98);
  outgoingLight=vec3(.001,.009,.012)+wattsColor*led*grid*(1.+.35*pulse);
`;
