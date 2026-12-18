import * as T from "three";

// Tileable weather map. Baking the octaves once keeps cloud rendering cheap on phones.
function weatherTexture() {
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  let seed = 47329;
  const grids = [4, 8, 16, 32, 64, 128].map((n) => {
    const samples = new Float32Array(n * n);
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      samples[i] = seed / 4294967296;
    }
    return (u: number, v: number) => {
      const x = u * n,
        y = v * n,
        ix = Math.floor(x),
        iy = Math.floor(y);
      const smooth = (f: number) => f * f * (3 - 2 * f);
      const sx = smooth(x - ix),
        sy = smooth(y - iy);
      const at = (dx: number, dy: number) =>
        samples[((iy + dy) % n) * n + ((ix + dx) % n)];
      return (
        (at(0, 0) * (1 - sx) + at(1, 0) * sx) * (1 - sy) +
        (at(0, 1) * (1 - sx) + at(1, 1) * sx) * sy
      );
    };
  });
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      let cloud = 0,
        weight = 0.5;
      for (const sample of grids) {
        cloud += weight * sample(x / size, y / size);
        weight *= 0.5;
      }
      pixels[i] = Math.round(cloud * 255);
      pixels[i + 1] = Math.round(grids[2](x / size, y / size) * 255);
      pixels[i + 2] = pixels[i];
      pixels[i + 3] = 255;
    }
  const texture = new T.DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export function flightSky(cabin: T.CubeTexture) {
  const drift = { value: 0 };
  const quick = { value: false };
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      quick,
      cabin: { value: cabin },
      weather: { value: weatherTexture() },
      drift,
    },
    vertexShader: `
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 view=vec4(mat3(viewMatrix)*position,1.);
        gl_Position=projectionMatrix*view;
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader: `
      uniform samplerCube cabin;
      uniform sampler2D weather;
      uniform float drift;
      uniform bool quick;
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        vec4 surface=textureCube(cabin,d);
        if(surface.a>=.999){gl_FragColor=vec4(surface.rgb,1.);return;}
        vec3 sun=normalize(vec3(-.86,.19,-.48));
        float mu=max(dot(d,sun),0.);
        vec3 haze=mix(vec3(.77,.86,.94),vec3(1.,.87,.69),pow(mu,5.));
        vec3 col=mix(haze,vec3(.16,.43,.75),pow(clamp(d.y,0.,1.),.52));
        vec2 travel=vec2(.09,-1.)*drift;
        if(d.y>.003){
          vec2 uv=d.xz/max(.03,d.y)*.085+travel*.00006;
          float wisps=texture2D(weather,uv*vec2(.65,2.6)).r;
          col=mix(col,vec3(.95,.95,.93),smoothstep(.48,.72,wisps)*.38*smoothstep(.003,.11,d.y));
        }
        if(d.y<-.002){
          float slope=max(.012,-d.y);
          vec3 lower=mix(vec3(.28,.44,.54),haze,.24);
          // Composite slices from the bottom of the deck to its sunlit top.
          int layers=quick?5:9;
          for(int i=0;i<layers;i++){
            float height=float(i)/float(layers-1);
            vec2 p=(d.xz*(1300.-height*490.)/slope+travel)/6800.;
            float bank=texture2D(weather,p).r;
            float detail=texture2D(weather,p*3.6+vec2(.19,.36)).r;
            float field=bank*.78+detail*.22;
            float density=smoothstep(.34,.50,field-height*.19);
            float light=smoothstep(-.035,.06,field-texture2D(weather,p+sun.xz*.009).r);
            vec3 cloud=mix(vec3(.52,.64,.75),vec3(1.,.97,.90),clamp(.15+height*.58+light*.33,0.,1.));
            lower=mix(lower,cloud,density*.80);
          }
          col=mix(haze,lower,smoothstep(.002,.16,-d.y));
        }
        col+=vec3(.18,.14,.095)*pow(mu,32.)+vec3(.65,.51,.33)*smoothstep(.99965,.99993,mu);
        gl_FragColor=vec4(surface.rgb+col*(1.-surface.a),1.);
      }`,
  });
  const dome = new T.Mesh(new T.BoxGeometry(2, 2, 2), material);
  dome.frustumCulled = false;
  dome.renderOrder = 100;
  return {
    dome,
    advance(seconds: number, fast: boolean) {
      quick.value = fast;
      drift.value += seconds * 65;
    },
  };
}
