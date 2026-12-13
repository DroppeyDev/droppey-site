import {build} from "esbuild";
import {readFileSync} from "node:fs";
const license=readFileSync("node_modules/three/LICENSE","utf8");
await build({entryPoints:["reveal.js"],minify:true,bundle:true,outfile:"film.js",banner:{js:"/*! THREE.JS\n"+license+"*/"},legalComments:"inline"});

