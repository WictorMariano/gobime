import { register } from "node:module";
import React from "react";

Object.assign(globalThis, { React });
register(new URL("./css-modules-loader.mjs", import.meta.url));
