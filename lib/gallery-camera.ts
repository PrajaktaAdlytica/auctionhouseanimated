// A single camera moves along the gallery axis. The arch masks a second, deeper room.
// The two sapphires meet at the same screen position and apparent size.
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const vertex = `
    attribute vec2 corner;
    varying vec2 screen;
    void main(){
      screen=vec2(.5+.5*corner.x, .5-.5*corner.y);
      gl_Position=vec4(corner,0.,1.);
    }`;

const fragment = `
precision highp float;
varying vec2 screen;
uniform sampler2D hall, exhibit, sapphire, gems;
uniform vec2 sourceSize, axis, aperture, aim, cabinet, cabinetSize, arch;
uniform vec3 limits;
uniform vec4 roomLens;
uniform float zEye, detailMix, setting, threshold;

vec3 corridor(vec2 ray) {
  float side=limits.x/max(.00001,abs(ray.x));
  float vertical=(ray.y<0.0?limits.y:limits.z)/max(.00001,abs(ray.y));
  float hit=min(min(side,vertical),1.-zEye);
  return texture2D(hall,(axis+ray*hit/(hit+zEye))/sourceSize).rgb;
}
vec3 gemRoom() {
  vec2 uv=(screen-.5)*roomLens.zw+roomLens.xy;
  // At the threshold the near floor and ceiling extend beyond the distant back wall.
  // Compress the perspective planes at the edges to keep rays inside the photograph.
  float ceiling=sourceSize.x > sourceSize.y ? .16 : .295;
  float excess=max(0.,roomLens.w*.5-roomLens.y);
  if(uv.y<ceiling) uv.y=ceiling*(uv.y+excess)/(ceiling+excess);
  float trim=max(0.,roomLens.z*.5-.5);
  if(uv.x<.13) uv.x=.13*(uv.x+trim)/(.13+trim);
  if(uv.x>.87) uv.x=1.-.13*(1.-uv.x+trim)/(.13+trim);
  // Before the doorway fills the frame, the walls already reveal the second room.
  vec3 stone=texture2D(gems,uv).rgb;
  if(threshold>=.999) return stone;
  vec2 ray=(screen-.5)*aperture+aim;
  vec2 atDoor=ray*(1.-zEye);
  vec2 edge=vec2(abs(atDoor.x),max(-atDoor.y-arch.y,0.));
  float archMask=1.-smoothstep(arch.x-1.25,arch.x+1.25,length(edge));
  float sill=1.-smoothstep(limits.z-5.,limits.z+7.,atDoor.y);
  // Continue the herringbone underfoot when the second image runs out of floor.
  float seam=sourceSize.x > sourceSize.y ? .865 : .69;
  float foot=max(.01,roomLens.y+roomLens.w*.5-seam);
  float run=clamp((uv.y-seam)/foot,0.,1.);
  float y0=(axis.y+limits.z+14.)/sourceSize.y;
  float plank=mix(y0,.998,run);
  float across=(screen.x-.5)*aperture.x/sourceSize.x*mix(.62,1.,run);
  vec3 floorColor=texture2D(hall,vec2(.5+across,plank)).rgb;
  float floorFade=smoothstep(seam,min(seam+.12,.99),uv.y)*(1.-smoothstep(.91,1.,threshold));
  stone=mix(stone,floorColor,floorFade);
  float opening=archMask*sill;
  // A soft occlusion falls just inside the brass jamb and across the sill.
  float shade=smoothstep(arch.x-28.,arch.x,length(edge))*.38+
              smoothstep(limits.z-19.,limits.z+14.,atDoor.y)*.3;
  return mix(corridor(ray),stone*(1.-shade),opening);
}
vec3 necklace(){
      vec2 ray=(screen-.5)*aperture+aim;
      vec3 color=corridor(ray);
      // Reproject the high-resolution object at its physical location behind glass.
      vec2 face=axis+ray*(.965-zEye)/.965;
      vec2 uv=(face-cabinet)/cabinetSize+vec2(.5,.466);
      vec2 edge=min(uv,1.-uv);
      // Keep the curtain on the rear wall. Replace only glass and brass.
      float edgeX=smoothstep(.281,.292,edge.x);
      float edgeY=smoothstep(.073,.085,uv.y)*(1.-smoothstep(.875,.98,uv.y));
      float inset=edgeX*edgeY;
      float marble=edgeX*smoothstep(.836,.85,uv.y)*(1.-smoothstep(1.737,1.82,uv.y));
      color=mix(color,texture2D(hall,face/sourceSize).rgb,marble);
      vec3 objectColor=texture2D(exhibit,uv).rgb;
      vec2 gemUV=(uv-vec2(.5,.598))*vec2(4.43,4.50)+vec2(.499,.595);
      vec2 cut=min(gemUV,1.-gemUV);
      float feather=smoothstep(0.,.10,min(cut.x,cut.y));
      // Limit the high-resolution insert to the pendant and neighbouring velvet.
      feather*=1.-smoothstep(.155,.295,length((gemUV-vec2(.5,.585))*vec2(1.,.535)));
      objectColor=mix(objectColor,texture2D(sapphire,gemUV).rgb,detailMix*feather);

  return mix(color,objectColor,inset);
}
void main(){
  vec3 color;
  if(setting>=1.) color=necklace();
  else if(setting<=0.) color=gemRoom();
  else {
    // Let the light catch the facets at the join, without flashing the whole frame.
    vec2 lens=(screen-.5)*aperture/aperture.y;
    float d=length(lens*vec2(1.18,1.));
    float glint=exp(-22.*d*d)*setting*(1.-setting);
    float edge=smoothstep(.0,.28,d);
    float blend=smoothstep(edge*.48,edge*.48+.52,setting);
    color=mix(gemRoom(),necklace(),blend)+vec3(.11,.15,.21)*glint;
  }
  gl_FragColor=vec4(color,1.);
}`;
export function createGallery(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  images: HTMLImageElement[],
  mobile: boolean,
) {
  const context = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!context) throw Error("No GPU");
  const gl = context;
  const program = gl.createProgram()!,
    textures: WebGLTexture[] = [];
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader) ?? "Shader error");
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? "Program error");
  gl.useProgram(program);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const attr = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
  const loc = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = Object.fromEntries(
    ["aperture", "aim", "zEye", "detailMix", "setting", "threshold", "roomLens"].map((name) => [
      name,
      loc(name),
    ]),
  );
  images.forEach((img, i) => {
    const t = gl.createTexture()!;
    textures.push(t);
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.uniform1i(loc(["hall", "exhibit", "sapphire", "gems"][i]), i);
  });
  // Each lens has its own measured vanishing point, back wall and case.
  const [iw, ih, ax, ay, cx, cy, cw, ch] = mobile
    ? [941, 1672, 470, 782, 470, 795.5, 113, 120]
    : [1672, 941, 835.5, 474, 835.5, 483.5, 97, 105];
  const ew = (cw * 1672) / 701,
    eh = (ch * 941) / 723;
  gl.uniform2f(loc("sourceSize"), iw, ih);
  gl.uniform2f(loc("axis"), ax, ay);
  gl.uniform2f(loc("cabinet"), cx, cy);
  gl.uniform2f(loc("cabinetSize"), ew, eh);
  gl.uniform3f(loc("limits"), mobile ? 207 : 211, mobile ? 277 : 247, mobile ? 222 : 197);
  gl.uniform2f(loc("arch"), mobile ? 152 : 150, mobile ? 57 : 42);
  let w: number, h: number, fit: number;
  return {
    resize() {
      w = stage.clientWidth;
      h = stage.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.65, Math.sqrt(2300000 / (w * h)));
      canvas.width = Math.ceil(w * ratio);
      canvas.height = Math.ceil(h * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      fit = Math.max(w / iw, h / ih);
    },

    draw(position: number) {
      // 0 entrance, 1 coloured stones, 2 sapphire pendant, 3 the whole necklace.
      const enter = ease(position / 0.96);
      const focus = ease((position - 1.08) / 0.92);
      const set = ease((focus - 0.56) / 0.29);
      const reveal = ease((position - 2.04) / 0.94);
      const threshold = clamp(enter * 1.18);
      const approachScale = fit * (mobile ? 0.61 : 0.5);
      const gemFit = fit * (mobile ? 1 : 1.015);
      const stoneY = mobile ? 857 : 525;
      const stoneH = mobile ? 67 : 80;
      const macroHeight = Math.min(0.425 * h, 0.57 * w);
      const stoneHeight = gemFit * stoneH * Math.pow(macroHeight / (gemFit * stoneH), focus);
      const baseScale = 1 / mix(1 / approachScale, 1 / gemFit, enter);
      const gemScale = (baseScale * stoneHeight) / (gemFit * stoneH);
      const initialShift = (ih - h / gemFit) * (mobile ? 0.07 : 0.35);
      const gemY = mix(ih * 0.5 + initialShift * enter, stoneY, ease(focus / 0.59));
      gl.uniform4f(uniforms.roomLens, 0.5, gemY / ih, w / (gemScale * iw), h / (gemScale * ih));
      gl.uniform1f(uniforms.threshold, enter);
      gl.uniform1f(uniforms.setting, set);
      gl.uniform2f(uniforms.aperture, w / fit, h / fit);

      if (set === 0) {
        const designY = ih * 0.5 - ay + (ih - h / fit) * (mobile ? 0.03 : 0.39);
        gl.uniform2f(uniforms.aim, 0, designY * (1 - enter));
        gl.uniform1f(uniforms.zEye, Math.min(0.999, threshold));
      } else {
        const fullCase = Math.min((0.487 * h) / ch, (0.71 * w) / cw);
        const detail = stoneHeight / (eh * 0.091);
        const scale = detail * Math.pow(fullCase / detail, reveal);
        const y = cy - ay + (0.598 - 0.466) * eh * (1 - reveal) + (reveal * h * 0.036) / scale;
        gl.uniform2f(uniforms.aim, 0, (y * scale) / fit);
        gl.uniform1f(uniforms.zEye, 0.965 * (1 - fit / scale));
        gl.uniform1f(uniforms.detailMix, ease((scale / fullCase - 1.45) / 1.7));
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
    },
  };
}
