// The outer columns of each tower face run along local X. The glass is
// recessed, so the exposed strip of sky shrinks towards grazing angles.
// See face() in build_exterior.py and the pitch and cover width in layout.py.
const surfaces = new Set(["Aluminium", "AlumReveal", "SpandrelMetal", "TowerGlass", "Louvre"]);

const filter = /* glsl */`
{
  vec3 eye = cameraPosition - vWp;
  vec3 tangent = vec3(wallNormal.z, 0., -wallNormal.x);
  float slope = dot(eye, tangent) / max(.1, dot(eye, wallNormal));
  // Project every sample onto the same plane, even the sides of the ribs.
  float bay = (vL.x + (.3048 - vL.z) * slope) / 1.016;
  float footprint = max(.001, fwidth(bay));
  float face = 1. - smoothstep(29.55, 29.85, abs(vL.x));
  float office = face * smoothstep(30., 32., vWp.y) * step(0., dot(eye, wallNormal));
  float side = 1. - abs(dot(inverseTransformDirection(nonPerturbedNormal, viewMatrix), wallNormal));
  float recess = smoothstep(.3048, .72, .61 - vL.z);
  float shelter = max(side * .68, recess * .86);
  // The plaza environment map alone overlights the deep window reveals.
  vec3 reflected = totalSpecular + totalDiffuse;
  reflected *= mix(vec3(1.), vec3(.21,.25,.31), shelter * office);

  vec3 ray = reflect(-normalize(eye), wallNormal);
  vec3 city = skylineReflection(ray, 3.4);
  float high = smoothstep(28., 340., vWp.y);
  float angle = 1. - sat(dot(normalize(eye),wallNormal));
  vec3 glazing = skylineReflection(ray, 1.45) * (.115 + .46 * pow(angle, 4.));
  reflected += office * mix(city * .12, glazing, recess);
  reflected *= 1. - .67 * uN * office;
  outgoingLight = reflected + totalEmissiveRadiance;

  // Once a bay approaches pixel size, integrate its 22/40 aluminium cover
  // across the pixel. A box integral avoids bands of false windows in motion.
  vec2 x = bay + vec2(-.5,.5) * footprint + .275;
  vec2 area = floor(x) * .55 + min(fract(x), vec2(.55));
  float cover = clamp((area.y - area.x) / footprint, 0., 1.);
  float reveal = min(1., abs(slope) * .408 / .4572);
  float sky = smoothstep(-.45,.65, -normalize(eye).y);
  vec3 tint = mix(vec3(.21,.235,.28), vec3(.32,.394,.50), sky);
  vec3 ambient = tint * (.26 + .26 * high) + city * .12;
  vec3 sunDir = inverseTransformDirection(directionalLights[0].direction, viewMatrix);
  vec3 key = sunLight * max(dot(sunDir,wallNormal),0.) * .058;
  // Facade variation follows the model's storeys, not a grid in screen space.
  float panel = h3(vec3(floor(bay/3.),floor((vWp.y-vL.y)*3.),wallNormal.x)).x;
  vec3 metal = (ambient + key) * (.93 + .14*panel);
  vec3 inset = mix(ambient * .12 + glazing * .65, metal * .46, reveal);
  vec3 filtered = mix(inset, metal, cover);
  // Louver bands at 41–42, 75–76 and the crown. Metres from layout.FL.
  float y = vWp.y;
  float mech = step(149.352,y)-step(157.8864,y)
             + step(277.9776,y)-step(286.512,y)
             + step(402.9456,y)-step(410.7688,y);
  filtered *= 1. - mech * .43;
  // Retain the shadow map and material variation of the actual floor below
  // the integrated profile, particularly on the recessed mechanical levels.
  float fade = smoothstep(.19, .65, footprint) * office * (1. - uN) * (1. - .8 * uS);
  fade *= mix(.63,.88,smoothstep(.65,1.5,footprint));
  outgoingLight = mix(outgoingLight, filtered, fade);
  outgoingLight *= 1. - .19 * fade;
  outgoingLight += uN * office * (1. - shelter) * vec3(.004,.009,.021) * (.4 + .6 * high);
}
`;

export function filterTower(name, shader) {
  if (!surfaces.has(name)) return;
  shader.vertexShader = 'flat varying vec3 wallNormal;\n' + shader.vertexShader.replace(
    '#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
      wallNormal = normalize(instanceMatrix[2].xyz);
    #else
      wallNormal = normal;
    #endif`);
  shader.fragmentShader = '#define WTC_SUN\nflat varying vec3 wallNormal;\nvec3 sunLight = vec3(0.);\n' + shader.fragmentShader.replace(
    '#include <opaque_fragment>', filter + '\n#include <opaque_fragment>');
}
